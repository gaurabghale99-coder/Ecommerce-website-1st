"""Refresh distinct product listings, USD reference prices, and local product photos.

Run: python scripts/import-catalog.py
Requires Python and Pillow. Listings are public retailer data, not store inventory.
"""

import argparse
import concurrent.futures
from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
import hashlib
import io
import json
from pathlib import Path
import shutil
import sys
import time
import urllib.parse
import urllib.request

from PIL import Image, ImageOps

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".catalog-cache"
OUTPUT = ROOT / "src/data/catalog.json"
IMAGES = ROOT / "public/imgs/catalog"
FX_URL = "https://open.er-api.com/v6/latest/NPR"
FEEDS = {
    "graphics": "Graphics Cards",
    "laptops": "Laptops",
    "monitors": "Monitors",
    "keyboards": "Keyboards",
    "mice": "Mouse",
}
SOURCES = {
    "pcmod": ("PC MOD NEPAL", "https://pcmodnepal.com/wp-json/wc/store/v1"),
    "technoholic": ("Technoholic Nepal", "https://technoholicnepal.com/wp-json/wc/store/v1"),
}


def fetch(url):
    if urllib.parse.urlparse(url).scheme != "https":
        raise ValueError("Catalog URLs must use HTTPS")
    for attempt in range(3):
        try:
            request = urllib.request.Request(url, headers={"User-Agent": "DigitalOfficeSystem-Catalog/1.0"})
            with urllib.request.urlopen(request, timeout=60) as response:
                return response.read(20 * 1024 * 1024)
        except Exception:
            if attempt == 2:
                raise
            time.sleep(1 + attempt)


def fetch_json(url):
    return json.loads(fetch(url))


def write_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(".tmp")
    temporary.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temporary.replace(path)


def source_key(item):
    return "technoholic" if item["feed"] == "laptops" else "pcmod"


def listing_records(selection, cached):
    if cached:
        records = {}
        for feed in FEEDS:
            for product in json.loads((CACHE / f"{feed}.json").read_text(encoding="utf-8")):
                records[("technoholic" if feed == "laptops" else "pcmod", product["id"])] = product
        rate = json.loads((CACHE / "exchange.json").read_text(encoding="utf-8"))
        return records, rate

    jobs = {}
    for key, (_, base) in SOURCES.items():
        ids = [str(item["sourceId"]) for item in selection if source_key(item) == key]
        query = urllib.parse.urlencode({"include": ",".join(ids), "per_page": 100})
        jobs[key] = f"{base}/products?{query}"
    jobs["exchange"] = FX_URL

    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as executor:
        results = dict(zip(jobs, executor.map(fetch_json, jobs.values())))
    write_json(CACHE / "latest-listings.json", results)
    records = {
        (key, product["id"]): product
        for key in SOURCES
        for product in results[key]
    }
    return records, results["exchange"]


def photo_file(product_id, index, image_url):
    photo_cache = CACHE / "photos"
    photo_cache.mkdir(parents=True, exist_ok=True)
    filename = f"product-{product_id:02d}-{index + 1}.webp"
    cached_file = photo_cache / (hashlib.sha256(image_url.encode()).hexdigest() + ".webp")
    if not cached_file.exists():
        raw = fetch(image_url)
        with Image.open(io.BytesIO(raw)) as original:
            image = ImageOps.exif_transpose(original)
            if min(image.size) < 150:
                raise ValueError(f"Image too small for product {product_id}: {image_url}")
            image.thumbnail((1100, 1100))
            mode = "RGBA" if "A" in image.getbands() or "transparency" in image.info else "RGB"
            image.convert(mode).save(cached_file, "WEBP", quality=88)
    return filename, cached_file, image_url


def refresh(cached=False):
    selection = json.loads((ROOT / "scripts/catalog-selection.json").read_text(encoding="utf-8"))
    if len(selection) != 40 or len({item["id"] for item in selection}) != 40:
        raise ValueError("Expected 40 unique catalog selections")
    CACHE.mkdir(exist_ok=True)
    records, exchange = listing_records(selection, cached)
    if exchange.get("result") != "success" or exchange.get("base_code") != "NPR":
        raise ValueError("Invalid exchange-rate response")
    rate = Decimal(str(exchange["rates"]["USD"]))
    if rate <= 0:
        raise ValueError("Invalid USD conversion rate")
    checked_at = datetime.now(timezone.utc).isoformat()
    products = []
    photo_jobs = []

    for chosen in selection:
        key = source_key(chosen)
        listing = records[(key, chosen["sourceId"])]
        prices = listing["prices"]
        currency = prices["currency_code"]
        if currency not in ("NPR", "USD"):
            raise ValueError(f"Unexpected listing currency {currency}")
        original_price = Decimal(prices["price"]) / Decimal(10 ** prices["currency_minor_unit"])
        if original_price <= 0:
            raise ValueError(f"Missing price for {chosen['title']}; previous catalog is unchanged")
        price_range = prices.get("price_range")
        if price_range and price_range["min_amount"] != price_range["max_amount"]:
            raise ValueError(f"Choose a specific fixed-price configuration for {chosen['title']}")
        converted = original_price * (rate if currency == "NPR" else Decimal(1))
        photos = [image["src"] for image in listing["images"][:2]]
        if not photos:
            raise ValueError(f"Missing product photo for {chosen['title']}")
        paths = [f"/imgs/catalog/product-{chosen['id']:02d}-{index + 1}.webp" for index in range(len(photos))]
        for index, url in enumerate(photos):
            photo_jobs.append((chosen["id"], index, url))
        products.append({
            "id": chosen["id"],
            "title": chosen["title"],
            "brand": chosen["title"].split()[0],
            "price": float(converted.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)),
            "currency": "USD",
            "category": FEEDS[chosen["feed"]],
            "description": chosen["description"],
            "image": paths[0],
            "images": paths,
            "specifications": chosen["specifications"],
            "source": {
                "name": SOURCES[key][0],
                "url": listing["permalink"],
                "productId": listing["id"],
                "originalPrice": float(original_price),
                "originalCurrency": currency,
                "checkedAt": checked_at,
                "imageUrls": photos,
            },
        })
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as executor:
        downloaded = list(executor.map(lambda job: photo_file(*job), photo_jobs))
    primary_hashes = {}
    for filename, local, _ in downloaded:
        if filename.endswith("-1.webp"):
            digest = hashlib.sha256(local.read_bytes()).hexdigest()
            if digest in primary_hashes:
                raise ValueError(f"Duplicate product photograph: {filename} and {primary_hashes[digest]}")
            primary_hashes[digest] = filename
    for category in FEEDS.values():
        if sum(product["category"] == category for product in products) != 8:
            raise ValueError(f"Expected eight distinct products in {category}")
    IMAGES.mkdir(parents=True, exist_ok=True)
    for filename, local, _ in downloaded:
        shutil.copyfile(local, IMAGES / filename)
    write_json(OUTPUT, {
        "updatedAt": checked_at,
        "currency": "USD",
        "pricing": "USD reference prices converted from public retailer listings. Confirm final price and availability with the store.",
        "exchangeRate": {
            "source": FX_URL,
            "provider": exchange.get("provider", "ExchangeRate-API"),
            "base": "NPR",
            "quote": "USD",
            "rate": float(rate),
            "publishedAt": exchange["time_last_update_utc"],
        },
        "products": products,
    })
    for product in products:
        print(f"{product['id']:02d} | {product['category']} | {product['title']} | USD {product['price']:.2f}")
    print(f"Imported {len(products)} distinct products and {len(downloaded)} local photos.")
    print(f"USD/NPR conversion: {rate}; rate published {exchange['time_last_update_utc']}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cached-listings", action="store_true", help="Reuse previously fetched listing records; download missing photos.")
    arguments = parser.parse_args()
    refresh(cached=arguments.cached_listings)
