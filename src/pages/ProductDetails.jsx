import { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  ChevronRight,
  Check,
  Package,
  ShoppingBag,
} from "lucide-react";
import { products } from "../../productContent";
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/AuthContext";
import { categoryUrl, formatPrice } from "../utils/catalog";
import QuantityControl from "../assets/components/QuantityControl";
import ProductGrid from "../assets/components/ProductGrid";
import EmptyState from "../assets/components/EmptyState";
import SignInPrompt from "../assets/components/SignInPrompt";

export default function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [addedBy, setAddedBy] = useState(null);
  const added = Boolean(user && addedBy === user.id);
  const [selectedImage, setSelectedImage] = useState(0);
  const timer = useRef(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const product = products.find((item) => item.id === Number(id));
  if (!product)
    return (
      <div className="page-shell section-space">
        <EmptyState
          title="We couldn't find that product."
          description="This product link may be incorrect. Explore the collection to find your next upgrade."
        />
      </div>
    );
  const related = products.filter(
    (item) => item.category === product.category && item.id !== product.id,
  );
  const images = product.images || [product.image];
  const add = () => {
    if (!addToCart(product, quantity)) return;
    setAddedBy(user.id);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAddedBy(null), 2000);
  };
  const buyNow = () => {
    if (!addToCart(product, quantity)) return;
    navigate("/checkout");
  };
  return (
    <div className="page-shell py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link to="/#products" className="hover:text-secondary-hover">
          Shop
        </Link>
        <ChevronRight size={13} aria-hidden="true" />
        <Link to={categoryUrl(product.category)} className="hover:text-secondary-hover">
          {product.category}
        </Link>
        <ChevronRight size={13} aria-hidden="true" />
        <span aria-current="page" className="min-w-0 max-w-full truncate text-ink">
          {product.title}
        </span>
      </nav>
      <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-16">
        <div className="min-w-0">
          <div className="panel flex aspect-square items-center justify-center p-8 sm:p-12">
            <img
              src={images[selectedImage]}
              alt={product.title}
              width="600"
              height="600"
              fetchPriority="high"
              className="h-full w-full object-contain"
            />
          </div>
          {images.length > 1 && (
            <div className="mt-4 flex gap-3" role="group" aria-label="Product photos">
              {images.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => setSelectedImage(index)}
                  aria-label={`View product photo ${index + 1}`}
                  aria-pressed={selectedImage === index}
                  className={`flex size-20 items-center justify-center rounded-lg border bg-surface p-2 ${selectedImage === index ? "border-secondary ring-1 ring-secondary" : "border-line hover:border-control"}`}
                >
                  <img src={image} alt="" width="64" height="64" className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="lg:py-6">
          <p className="eyebrow">{product.category}</p>
          <h1 className="mt-4 text-2xl leading-tight font-bold tracking-tight sm:text-3xl lg:text-4xl">
            {product.title}
          </h1>
          <p className="mt-6 text-3xl font-bold tracking-tight">
            {formatPrice(product.price)}{" "}
            <span className="text-xs font-medium text-muted">USD</span>
          </p>
          <p className="mt-6 text-sm leading-8 text-body">
            {product.description}
          </p>
          {product.source && (
            <p className="mt-3 text-xs leading-6 text-muted">
              USD estimate checked {new Intl.DateTimeFormat("en-GB", {
                day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Katmandu",
              }).format(new Date(product.source.checkedAt))}.
              {" "}Final price and availability confirmed on WhatsApp.
            </p>
          )}
          <div className="mt-8 border-y border-line py-6">
            <p className="field-label">Quantity</p>
            <QuantityControl
              quantity={quantity}
              onDecrease={() => setQuantity((value) => Math.max(1, value - 1))}
              onIncrease={() => setQuantity((value) => value + 1)}
              name={product.title}
            />
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={add} disabled={!user} className="btn-primary">
                {user && added ? (
                  <Check size={18} aria-hidden="true" />
                ) : (
                  <ShoppingBag size={18} aria-hidden="true" />
                )}
                <span aria-live="polite">
                  {user && added ? `Added ${quantity} to cart` : "Add to cart"}
                </span>
              </button>
              <button type="button" onClick={buyNow} disabled={!user} className="btn-secondary border-brand text-brand hover:border-brand-hover hover:bg-selection active:bg-selection">
                Buy now
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
            {!user && <div className="mt-4"><SignInPrompt /></div>}
          </div>
          <p className="mt-5 flex items-center gap-3 text-sm text-muted">
            <Package size={19} strokeWidth={1.5} aria-hidden="true" />
            $10 flat-rate shipping per order
          </p>
          <p className="mt-3 text-sm text-muted">
            Need help choosing?{" "}
            <Link to="/#contact" className="text-link">
              Talk to us
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </p>
        </div>
      </div>
      {product.specifications?.length > 0 && (
        <section className="panel mt-10 p-5 sm:p-8" aria-labelledby="specifications-heading">
          <h2 id="specifications-heading" className="text-xl font-bold">Specifications</h2>
          <dl className="mt-5 grid gap-x-8 sm:grid-cols-2">
            {product.specifications.map(({ label, value }) => (
              <div key={label} className="min-w-0 border-t border-line py-4">
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="mt-1 text-sm leading-6 font-medium break-words">{value}</dd>
              </div>
            ))}
          </dl>
          {product.source && (
            <a
              href={product.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link mt-3"
            >
              Product reference: {product.source.name}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </section>
      )}
      {related.length > 0 && (
        <section className="pt-16 pb-4" aria-labelledby="related-heading">
          <p className="eyebrow mb-3">Keep exploring</p>
          <h2 id="related-heading" className="section-title mb-8">
            More in {product.category.toLowerCase()}.
          </h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
