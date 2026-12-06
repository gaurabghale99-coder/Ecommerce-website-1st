import { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, Search } from "lucide-react";
import { products } from "../../../productContent";
import { SearchContext } from "../../context/SearchContext";
import { formatPrice, matchesProductSearch } from "../../utils/catalog";

export default function ProductSearch({ onSearch }) {
  const { searchTerm, setSearchTerm } = useContext(SearchContext);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const formRef = useRef(null);
  const activeResultRef = useRef(null);
  const resultsRef = useRef(null);
  const navigate = useNavigate();
  const matches = searchTerm.trim()
    ? products.filter((product) => matchesProductSearch(product, searchTerm))
    : [];
  const showResults = isOpen && searchTerm.trim().length > 0;
  const activeProduct = showResults ? matches[activeIndex] : undefined;

  useEffect(() => {
    if (!showResults) return;
    const updateHeight = () => {
      const list = resultsRef.current;
      if (!list) return;
      const viewport = window.visualViewport;
      const bottom = viewport
        ? viewport.height + viewport.offsetTop
        : window.innerHeight;
      list.style.setProperty(
        "--search-available-height",
        `${Math.max(0, bottom - list.getBoundingClientRect().top - 12)}px`,
      );
    };
    const frame = requestAnimationFrame(updateHeight);
    const observer = new ResizeObserver(updateHeight);
    observer.observe(formRef.current);
    window.addEventListener("resize", updateHeight);
    window.visualViewport?.addEventListener("resize", updateHeight);
    window.visualViewport?.addEventListener("scroll", updateHeight);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", updateHeight);
      window.visualViewport?.removeEventListener("resize", updateHeight);
      window.visualViewport?.removeEventListener("scroll", updateHeight);
    };
  }, [showResults]);

  useEffect(() => {
    const dismiss = (event) => {
      if (!formRef.current?.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);

  useEffect(() => {
    if (showResults && activeIndex >= 0) {
      activeResultRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex, showResults]);

  const close = () => {
    setIsOpen(false);
    setActiveIndex(-1);
    onSearch();
  };

  const submitSearch = (event) => {
    event.preventDefault();
    close();
    navigate(activeProduct ? `/product/${activeProduct.id}` : "/#products");
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape" && showResults) {
      event.preventDefault();
      event.stopPropagation();
      setIsOpen(false);
      setActiveIndex(-1);
    } else if (
      (event.key === "ArrowDown" || event.key === "ArrowUp") &&
      matches.length > 0
    ) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) => {
        if (!showResults || index < 0) {
          return event.key === "ArrowDown" ? 0 : matches.length - 1;
        }
        return (
          (index + (event.key === "ArrowDown" ? 1 : -1) + matches.length) %
          matches.length
        );
      });
    }
  };

  return (
    <form
      ref={formRef}
      role="search"
      onSubmit={submitSearch}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
          setActiveIndex(-1);
        }
      }}
      className="product-search relative col-span-2 row-start-2 min-w-0 lg:col-span-1 lg:col-start-2 lg:row-start-1"
    >
      <label htmlFor="product-search" className="sr-only">
        Search products
      </label>
      <Search
        size={19}
        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
      <input
        id="product-search"
        type="search"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showResults}
        aria-controls="product-search-results"
        aria-activedescendant={
          activeProduct ? `search-product-${activeProduct.id}` : undefined
        }
        autoComplete="off"
        placeholder="Search your next upgrade…"
        value={searchTerm}
        onChange={(event) => {
          setSearchTerm(event.target.value);
          setIsOpen(true);
          setActiveIndex(-1);
          onSearch();
        }}
        onFocus={() => {
          setIsOpen(true);
          setActiveIndex(-1);
        }}
        onKeyDown={handleKeyDown}
        className="field border-control bg-canvas pr-14 pl-12"
      />
      <button
        type="submit"
        aria-label="Search products"
        className="absolute top-0.5 right-0.5 flex size-11 items-center justify-center rounded-md bg-surface text-secondary shadow-sm hover:bg-notice"
      >
        <ArrowUpRight size={19} aria-hidden="true" />
      </button>
      {showResults && (
        <div className="panel absolute top-full right-0 left-0 z-50 mt-2 overflow-hidden">
          <p
            className="border-b border-line px-4 py-3 text-xs text-muted"
            role="status"
          >
            {matches.length === 0
              ? "No products found. Try a different name or category."
              : `${matches.length} ${matches.length === 1 ? "product" : "products"} found`}
          </p>
          <ul
            ref={resultsRef}
            id="product-search-results"
            role="listbox"
            aria-label="Matching products"
            className="product-search-results overflow-y-auto overscroll-contain p-2"
          >
            {matches.map((product, index) => (
              <li key={product.id} role="presentation">
                <Link
                  ref={index === activeIndex ? activeResultRef : null}
                  id={`search-product-${product.id}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  to={`/product/${product.id}`}
                  onClick={close}
                  className={`flex items-center gap-3 rounded-lg p-3 hover:bg-surface-soft focus-visible:bg-surface-soft ${index === activeIndex ? "bg-surface-soft" : ""}`}
                >
                  <img
                    src={product.image}
                    alt=""
                    width="48"
                    height="48"
                    className="size-12 shrink-0 rounded-md bg-canvas object-contain"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink">
                      {product.title}
                    </span>
                    <span className="mt-1 block text-xs text-muted">
                      {product.category} · {formatPrice(product.price)}
                    </span>
                  </span>
                  <ArrowUpRight
                    size={16}
                    className="shrink-0 text-secondary"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}
