import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  MessageCircle,
  Package,
  SearchX,
  SlidersHorizontal,
  X,
} from "lucide-react";
import ProductGrid from "../assets/components/ProductGrid";
import ProductCarousel from "../assets/components/ProductCarousel";
import { products } from "../../productContent";
import { SearchContext } from "../context/SearchContext";
import {
  categories,
  categoryUrl,
  formatPrice,
  matchesProductSearch,
} from "../utils/catalog";

const heroProduct = products.find((product) => product.id === 6);
const deskProduct = products.find((product) => product.id === 19);
const categoryImages = [1, 5, 11, 19, 13].map((id) =>
  products.find((product) => product.id === id),
);
const featuredIds = [5, 1, 19, 11];

export default function Home() {
  const { searchTerm, setSearchTerm } = useContext(SearchContext);
  const { search } = useLocation();
  const navigate = useNavigate();
  const [sort, setSort] = useState("featured");
  const categoryFromUrl = new URLSearchParams(search).get("category");
  const selectedCategory = categories.includes(categoryFromUrl)
    ? categoryFromUrl
    : "All";
  const isFiltered = selectedCategory !== "All" || searchTerm.trim() !== "";
  const filteredProducts = products
    .filter(
      (product) =>
        matchesProductSearch(product, searchTerm) &&
        (selectedCategory === "All" || product.category === selectedCategory),
    )
    .sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "name") return a.title.localeCompare(b.title);
      const rank = (product) =>
        featuredIds.includes(product.id)
          ? featuredIds.indexOf(product.id)
          : product.id + featuredIds.length;
      return rank(a) - rank(b);
    });
  const clearFilters = () => {
    setSearchTerm("");
    setSort("featured");
    navigate("/#products");
  };

  return (
    <>
      <section
        id="home"
        className="relative overflow-hidden border-b border-line bg-hero"
      >
        <div className="page-shell grid items-center gap-6 pt-8 pb-8 sm:gap-8 sm:pt-12 sm:pb-10 md:min-h-[480px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-6 md:py-10 lg:min-h-[560px] lg:gap-0 lg:py-12">
          <div className="relative z-10 max-w-xl">
            <p className="eyebrow flex items-center gap-3">
              <span className="h-px w-8 bg-secondary" />
              Made for your next move
            </p>
            <h1 className="mt-4 text-[clamp(2rem,8.8vw,2.75rem)] leading-[1.08] font-extrabold tracking-[-0.05em] sm:mt-6 sm:text-[clamp(2.75rem,5vw,4.5rem)] md:text-[clamp(2.25rem,4.5vw,4.5rem)]">
              Better tech.
              <br />
              <span className="text-secondary">Bigger possibilities.</span>
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-7 text-body sm:mt-6 sm:text-base">
              For the work you do. The games you love.
              <br className="hidden sm:block" /> And everything you want to
              create next.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-6">
              <Link
                to="/#products"
                onClick={() => setSearchTerm("")}
                className="btn-primary"
              >
                Shop now
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link to={categoryUrl("Laptops")} className="text-link text-ink">
                Explore laptops
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <p className="mt-6 text-xs text-body sm:mt-8">
              Laptops. Components. A better everyday setup.
            </p>
          </div>
          <div className="relative mx-auto flex aspect-[1.25] w-full max-w-xl items-center justify-center md:aspect-square">
            <div
              className="hero-orbit absolute size-[90%]"
              aria-hidden="true"
            />
            <div
              className="hero-orbit absolute size-[72%] bg-surface/35"
              aria-hidden="true"
            />
            <span className="absolute top-[4%] right-[9%] z-20 rounded-full border border-surface bg-surface/80 px-4 py-2 text-[10px] font-semibold tracking-widest text-body uppercase">
              The gaming collection
            </span>
            <Link
              to={`/product/${heroProduct.id}`}
              aria-label={`Explore ${heroProduct.title}`}
              className="relative z-10 w-full rounded-2xl px-3 pb-8"
            >
              <img
                src={heroProduct.image}
                alt={heroProduct.title}
                fetchPriority="high"
                width="600"
                height="460"
                className="hero-product w-full object-contain"
              />
            </Link>
            <Link
              to={`/product/${heroProduct.id}`}
              className="absolute right-0 bottom-0 left-0 z-20 mx-auto flex max-w-[360px] items-center justify-between gap-4 rounded-xl border border-surface bg-surface/95 px-5 py-4 shadow-card sm:bottom-3"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[9px] font-semibold tracking-widest text-muted uppercase">
                  In the spotlight
                </span>
                <span className="mt-1 line-clamp-2 text-sm font-bold">
                  {heroProduct.title}
                </span>
              </span>
              <span className="flex items-center gap-3">
                <span className="text-sm font-semibold">
                  {formatPrice(heroProduct.price)}
                </span>
                <ArrowUpRight
                  size={18}
                  className="text-secondary"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </div>
        </div>
      </section>

      <div className="border-b border-line bg-surface">
        <div className="page-shell grid gap-6 py-6 sm:grid-cols-3">
          {[
            {
              icon: Package,
              title: "One simple shipping rate",
              text: "$10 delivery per order",
            },
            {
              icon: MessageCircle,
              title: "Let's talk tech",
              text: "Find the right fit for your setup",
            },
            {
              icon: MapPin,
              title: "Your local tech destination",
              text: "Narayangarh, Bharatpur, Nepal",
            },
          ].map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="flex items-center gap-4 sm:justify-center"
            >
              <Icon
                size={23}
                strokeWidth={1.5}
                className="shrink-0 text-secondary"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-semibold">{title}</p>
                <p className="mt-1 text-[11px] text-muted">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <section
        id="categories"
        className="page-shell pt-12 sm:pt-16"
        aria-labelledby="category-heading"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow mb-3">Find your focus</p>
            <h2 id="category-heading" className="section-title">
              A place for every upgrade.
            </h2>
          </div>
          <Link to="/#products" className="text-link">
            Shop all categories
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
          {categories.map((category, index) => (
            <Link
              key={category}
              to={categoryUrl(category)}
              className={`group flex min-w-0 flex-col rounded-card border bg-surface p-4 transition duration-200 hover:border-secondary hover:shadow-card sm:p-5 ${selectedCategory === category ? "border-brand ring-1 ring-brand" : "border-line"}`}
            >
              <div className="flex h-24 items-center justify-center p-2">
                <img
                  src={categoryImages[index].image}
                  alt=""
                  width="160"
                  height="96"
                  loading="lazy"
                  className="h-full w-full object-contain transition-transform duration-200 group-hover:-translate-y-1"
                />
              </div>
              <div className="mt-4 flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold">
                    {category === "Mouse" ? "Mice" : category}
                  </h3>
                  <p className="mt-1 text-[11px] text-muted">
                    {
                      products.filter(
                        (product) => product.category === category,
                      ).length
                    }{" "}
                    products
                  </p>
                </div>
                <ArrowUpRight
                  size={16}
                  className="shrink-0 text-muted group-hover:text-secondary-hover"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section
        id="products"
        className="page-shell section-space"
        aria-labelledby="products-heading"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-3">
              {isFiltered ? "The collection" : "Selected for your setup"}
            </p>
            <h2 id="products-heading" className="section-title">
              {searchTerm.trim()
                ? "Your search results."
                : selectedCategory === "All"
                  ? "Tech worth a closer look."
                  : `Explore ${selectedCategory === "Mouse" ? "mice" : selectedCategory.toLowerCase()}.`}
            </h2>
            <p className="mt-3 text-sm text-muted">
              {isFiltered
                ? "Find the right fit. Make it yours."
                : "Everyday essentials and serious upgrades, all in one place."}
            </p>
          </div>
          <p className="text-xs text-muted" role="status">
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "product" : "products"}
          </p>
        </div>
        <div className="mb-6 flex flex-col justify-between gap-4 rounded-xl border border-line bg-surface p-3 lg:flex-row lg:items-center">
          <div
            className="flex flex-wrap gap-1"
            role="group"
            aria-label="Filter by category"
          >
            {["All", ...categories].map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={selectedCategory === category}
                onClick={() =>
                  navigate(
                    category === "All" ? "/#products" : categoryUrl(category),
                  )
                }
                className={`min-h-11 rounded-lg px-3 text-xs font-medium transition-colors ${selectedCategory === category ? "bg-brand text-inverse" : "text-body hover:bg-surface-hover hover:text-secondary-hover"}`}
              >
                {category === "All"
                  ? "All products"
                  : category === "Mouse"
                    ? "Mice"
                    : category}
              </button>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-2 border-t border-line pt-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-4">
            <SlidersHorizontal
              size={15}
              className="text-muted"
              aria-hidden="true"
            />
            <label htmlFor="product-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="product-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="min-h-11 max-w-full rounded-lg bg-surface pr-2 pl-1 text-xs font-medium"
            >
              <option value="featured">Featured first</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>
        {isFiltered && (
          <div className="mb-6 flex flex-wrap items-center gap-3 text-sm">
            <span className="text-muted">
              Showing{" "}
              {selectedCategory === "All" ? "all categories" : selectedCategory}
              {searchTerm.trim() && <> matching “{searchTerm.trim()}”</>}
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="flex min-h-11 items-center gap-1 rounded-lg px-2 font-medium text-secondary hover:bg-notice"
            >
              Clear filters
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        )}
        {!isFiltered ? (
          <div className="space-y-10 sm:space-y-12">
            {categories.map((category) => (
              <ProductCarousel
                key={`${category}-${sort}`}
                title={category === "Mouse" ? "Mice" : category}
                products={filteredProducts.filter(
                  (product) => product.category === category,
                )}
                seeAllHref={categoryUrl(category)}
              />
            ))}
          </div>
        ) : filteredProducts.length ? (
          <ProductGrid products={filteredProducts} />
        ) : (
          <div className="panel flex flex-col items-center px-6 py-16 text-center">
            <SearchX
              size={40}
              strokeWidth={1.5}
              className="mb-5 text-muted"
              aria-hidden="true"
            />
            <h3 className="text-xl font-bold">No matches this time.</h3>
            <p className="mt-3 max-w-sm text-sm leading-6 text-muted">
              Try a different product name, a broader search, or another
              category.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="btn-primary mt-6"
            >
              Reset filters
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      <section
        className="page-shell pb-12 sm:pb-16"
        aria-labelledby="setup-heading"
      >
        <div className="relative grid overflow-hidden rounded-2xl bg-secondary md:grid-cols-2">
          <div className="relative z-10 p-8 sm:p-12">
            <p className="eyebrow text-dark-muted">
              Small details. Big difference.
            </p>
            <h2
              id="setup-heading"
              className="mt-5 text-3xl leading-tight font-bold tracking-tight text-inverse sm:text-4xl"
            >
              Make your desk
              <br />
              your favourite place.
            </h2>
            <p className="mt-4 max-w-xs text-sm leading-7 text-dark-muted">
              Find the keys, clicks, and everyday essentials that make your
              setup feel like you.
            </p>
            <Link to={categoryUrl("Keyboards")} className="btn-primary mt-7">
              Explore keyboards
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="relative flex min-h-52 items-center justify-center bg-secondary-hover/50 p-6 md:p-10">
            <span className="absolute top-6 right-6 text-[10px] font-medium tracking-widest text-dark-subtle uppercase">
              The desk edit / 01
            </span>
            <Link to="/product/19" className="w-full max-w-md rounded-xl">
              <img
                src={deskProduct.image}
                alt={deskProduct.title}
                loading="lazy"
                width="500"
                height="300"
                className="w-full -rotate-6 object-contain drop-shadow-2xl"
              />
            </Link>
          </div>
        </div>
      </section>

      <section
        id="faqs"
        className="border-t border-line bg-surface"
        aria-labelledby="faq-heading"
      >
        <div className="page-shell grid gap-8 py-12 md:grid-cols-[1fr_1.5fr] sm:py-16">
          <div>
            <p className="eyebrow mb-3">A little clarity</p>
            <h2 id="faq-heading" className="section-title">
              Before you upgrade.
            </h2>
            <p className="mt-4 text-sm text-muted">
              Have another question?{" "}
              <Link to="/#contact" className="text-link">
                Get in touch
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </p>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {[
              [
                "How much is shipping?",
                "Shipping is a flat $10 per order, added to your subtotal in the cart and at checkout.",
              ],
              [
                "Where can I find you?",
                "Visit Digital Office System at Saheedchowk, Narayangarh, Bharatpur, Nepal. Call +977 9840350822 or +977 9840350742 to get in touch.",
              ],
              [
                "How do I choose the right product?",
                "Explore the categories and use search and sorting to compare products. Each product page includes the available description and price. Contact us if you need help choosing.",
              ],
              [
                "How do I place an order?",
                "Sign in or create an account, add products to your cart, and enter your delivery details at checkout. Review your order request, then open it in WhatsApp and send the message to our team. We will confirm availability, delivery, and payment details with you.",
              ],
            ].map(([question, answer]) => (
              <details key={question} className="group py-1">
                <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 text-sm font-semibold">
                  {question}
                  <span
                    className="flex size-6 shrink-0 items-center justify-center text-lg font-normal text-muted group-open:rotate-45"
                    aria-hidden="true"
                  >
                    +
                  </span>
                </summary>
                <p className="pr-8 pb-5 text-sm leading-7 text-muted">
                  {answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
