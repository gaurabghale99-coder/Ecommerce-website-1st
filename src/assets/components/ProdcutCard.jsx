import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Plus } from "lucide-react";
import { PurchaseContext } from "../../context/PurchaseContext";
import { AuthContext } from "../../context/AuthContext";
import { formatPrice } from "../../utils/catalog";
import LoadingImage from "./LoadingImage";

export default function ProductCard({ product }) {
  const { requestPurchase } = useContext(PurchaseContext);
  const { user } = useContext(AuthContext);
  const [addedBy, setAddedBy] = useState(null);
  const added = Boolean(user && addedBy === user.id);
  const timer = useRef(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const add = () => {
    if (!requestPurchase(product)) return;
    setAddedBy(user.id);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAddedBy(null), 1800);
  };
  return (
    <article className="product-card group">
      <Link
        to={`/product/${product.id}`}
        className="relative m-3 flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-canvas p-5 dark:bg-product-stage"
        tabIndex={-1}
        aria-hidden="true"
      >
        <LoadingImage
          src={product.image}
          alt=""
          loading="lazy"
          decoding="async"
          width="400"
          height="300"
          className="product-image h-full w-full object-contain mix-blend-multiply"
        />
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
      </div>
    </article>
  );
}
