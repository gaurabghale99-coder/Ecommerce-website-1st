import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const catalog = JSON.parse(readFileSync(path.join(root, "src/data/catalog.json"), "utf8"));
const { products } = catalog;
const categories = ["Graphics Cards", "Laptops", "Monitors", "Keyboards", "Mouse"];
assert.equal(products.length, 40);
assert.equal(new Set(products.map((product) => product.id)).size, 40);
assert.equal(new Set(products.map((product) => product.title.toLowerCase())).size, 40);
assert.equal(new Set(products.map((product) => product.source.url)).size, 40);
assert.ok(Number.isFinite(Date.parse(catalog.updatedAt)));
assert.equal(catalog.currency, "USD");
assert.ok(catalog.exchangeRate.rate > 0);
const photoHashes = new Set();
let photoCount = 0;

for (const product of products) {
  assert.ok(product.price > 0, `Invalid price: ${product.title}`);
  assert.ok(!product.isBundle && !/bundle/i.test(product.title));
  assert.ok(product.description.length > 60);
  assert.ok(product.specifications.length >= 5);
  assert.equal(new Set(product.specifications.map(({ label }) => label)).size, product.specifications.length);
  assert.ok(product.specifications.every(({ label, value }) => label && value));
  assert.ok(["pcmodnepal.com", "technoholicnepal.com"].includes(new URL(product.source.url).hostname));
  assert.ok(product.source.originalPrice > 0);
  const referencePrice = product.source.originalPrice *
    (product.source.originalCurrency === "NPR" ? catalog.exchangeRate.rate : 1);
  assert.ok(Math.abs(referencePrice - product.price) <= 0.0051, `Conversion mismatch: ${product.title}`);
  assert.equal(product.source.checkedAt, catalog.updatedAt);
  assert.equal(product.images[0], product.image);
  for (const image of product.images) {
    assert.match(image, /^\/imgs\/catalog\/product-\d+-\d+\.webp$/);
    const bytes = readFileSync(path.join(root, "public", image));
    assert.equal(bytes.subarray(8, 12).toString(), "WEBP");
    photoCount += 1;
    if (image === product.image) {
      const hash = createHash("sha256").update(bytes).digest("hex");
      assert.ok(!photoHashes.has(hash), `Repeated product photo: ${product.title}`);
      photoHashes.add(hash);
    }
  }
}
for (const category of categories) {
  assert.equal(products.filter((product) => product.category === category).length, 8);
}
console.log(`Catalog checks passed: 40 distinct models, 8 per category, ${photoCount} photos, source references, specifications, and USD conversions.`);
