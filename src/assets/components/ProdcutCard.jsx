import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Check, Plus } from "lucide-react";
import { CartContext } from "../../context/CartContext";
import { AuthContext } from "../../context/AuthContext";
import { formatPrice } from "../../utils/catalog";

export default function ProductCard({ product }) {
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const [addedBy, setAddedBy] = useState(null);
  const added = Boolean(user && addedBy === user.id);
  const timer = useRef(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const add = () => {
    if (!addToCart(product)) return;
    setAddedBy(user.id);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAddedBy(null), 1800);
  };
  return (
    <article className="product-card group">
      <Link
        to={`/product/${product.id}`}
        className="relative m-3 flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-canvas p-5"
        tabIndex={-1}
        aria-hidden="true"
      >
        <img
          src={product.image}
          alt=""
          loading="lazy"
          decoding="async"
          width="400"
          height="300"
          className="product-image h-full w-full object-contain mix-blend-multiply"
        />
        <span className="absolute right-3 bottom-3 flex size-8 items-center justify-center rounded-full bg-surface text-muted opacity-0 transition-opacity group-hover:opacity-100">
          <ArrowUpRight size={15} />
        </span>
      </Link>
      <div className="flex flex-1 flex-col px-5 pt-2 pb-5">
        <p className="text-[10px] font-semibold tracking-[0.12em] text-muted uppercase">
          {product.category}
        </p>
        <h3 className="mt-2 min-h-12 flex-1 text-sm leading-6 font-semibold">
          <Link
            className="line-clamp-2 rounded-sm hover:text-secondary-hover"
            title={product.title}
            to={`/product/${product.id}`}
          >
            {product.title}
          </Link>
        </h3>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
          <p className="text-lg font-bold tracking-tight tabular-nums">
            {formatPrice(product.price)}
          </p>
          <button
            type="button"
            onClick={add}
            disabled={!user}
            title={user ? undefined : "Sign in to add items to your cart"}
            aria-label={`Add ${product.title} to cart`}
            className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-control px-3 text-xs font-semibold disabled:bg-disabled disabled:text-disabled-ink ${user && added ? "bg-success-soft text-success" : "bg-brand text-inverse hover:bg-brand-hover active:bg-brand-active"}`}
          >
            {user && added ? (
              <Check size={15} aria-hidden="true" />
            ) : (
              <Plus size={15} aria-hidden="true" />
            )}
            <span aria-live="polite">{user && added ? "Added" : "Add to cart"}</span>
          </button>
        </div>
        {!user && (
          <Link to="/signin" state={{ returnTo: `/product/${product.id}` }} className="text-link mt-1 text-xs">
            Sign in to add items
          </Link>
        )}
      </div>
    </article>
  );
}
