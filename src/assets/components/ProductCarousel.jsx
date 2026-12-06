import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard from "./ProdcutCard";

export default function ProductCarousel({ title, products, seeAllHref }) {
  const id = useId();
  const trackRef = useRef(null);
  const [canScroll, setCanScroll] = useState({ left: false, right: false });

  useEffect(() => {
    const track = trackRef.current;
    const updateArrows = () => {
      const left = track.scrollLeft > 2;
      const right = track.scrollWidth - track.clientWidth - track.scrollLeft > 2;
      setCanScroll((previous) =>
        previous.left === left && previous.right === right
          ? previous
          : { left, right },
      );
    };
    const frame = requestAnimationFrame(updateArrows);
    const observer = new ResizeObserver(updateArrows);
    observer.observe(track);
    track.addEventListener("scroll", updateArrows, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      track.removeEventListener("scroll", updateArrows);
    };
  }, [products]);

  const scroll = (direction) => {
    const track = trackRef.current;
    const firstCard = track.firstElementChild;
    if (!firstCard) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const step = firstCard.getBoundingClientRect().width + gap;
    const visibleCards = Math.max(1, Math.floor(track.clientWidth / step));
    track.scrollBy({
      left: direction * step * visibleCards,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };

  const handleKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      scroll(event.key === "ArrowLeft" ? -1 : 1);
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      trackRef.current.scrollTo({
        left: event.key === "Home" ? 0 : trackRef.current.scrollWidth,
        behavior: "instant",
      });
    }
  };

  return (
    <section aria-labelledby={`${id}-heading`} className="min-w-0">
      <div className="mb-3 flex items-center justify-between gap-4 px-1">
        <div>
          <h3 id={`${id}-heading`} className="text-xl font-bold tracking-tight">
            {title}
          </h3>
          <p className="mt-1 text-xs text-muted">{products.length} products</p>
        </div>
        <Link
          to={seeAllHref}
          aria-label={`See all ${title.toLowerCase()}`}
          className="text-link shrink-0 rounded-lg px-2"
        >
          See all
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <div className="relative">
        <ul
          ref={trackRef}
          id={`${id}-products`}
          aria-label={`${title} products`}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className="product-carousel-track rounded-xl"
        >
          {products.map((product) => (
            <li key={product.id} className="min-w-0 snap-start">
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
        {canScroll.left && (
          <button
            type="button"
            aria-label={`Scroll ${title.toLowerCase()} left`}
            aria-controls={`${id}-products`}
            onClick={() => scroll(-1)}
            className="absolute top-1/2 -left-3 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-surface text-secondary shadow-lg hover:border-control hover:bg-notice sm:-left-4"
          >
            <ChevronLeft size={22} aria-hidden="true" />
          </button>
        )}
        {canScroll.right && (
          <button
            type="button"
            aria-label={`Scroll ${title.toLowerCase()} right`}
            aria-controls={`${id}-products`}
            onClick={() => scroll(1)}
            className="absolute top-1/2 -right-3 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-surface text-secondary shadow-lg hover:border-control hover:bg-notice sm:-right-4"
          >
            <ChevronRight size={22} aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
