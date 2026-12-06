import { useContext } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Trash2 } from "lucide-react";
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/AuthContext";
import { formatPrice } from "../utils/catalog";
import QuantityControl from "../assets/components/QuantityControl";
import OrderSummary from "../assets/components/OrderSummary";
import EmptyState from "../assets/components/EmptyState";
import SignInPrompt from "../assets/components/SignInPrompt";

export default function CartPage() {
  const { user } = useContext(AuthContext);
  const { cart, increaseQuantity, decreaseQuantity, removeFromCart } =
    useContext(CartContext);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <div className="page-shell section-space">
      <Link to="/#products" className="text-link mb-6">
        <ArrowLeft size={16} aria-hidden="true" />
        Continue shopping
      </Link>
      {!user ? (
        <div className="panel mx-auto max-w-xl p-5 sm:p-8">
          <h1 className="section-title mb-5">Your shopping cart.</h1>
          <SignInPrompt returnTo="/cart">
            Sign in to access your personal cart and shop with your account.
          </SignInPrompt>
          <button type="button" disabled className="btn-primary mt-5 w-full">
            Proceed to checkout
          </button>
        </div>
      ) : !cart.length ? (
        <EmptyState />
      ) : (
        <>
          <div className="mb-8 flex flex-wrap items-end gap-3">
            <h1 className="section-title">Your shopping cart.</h1>
            <span className="pb-1 text-sm text-muted">
              {count} {count === 1 ? "item" : "items"}
            </span>
          </div>
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="panel divide-y divide-line px-4 sm:px-6">
              {cart.map((product) => (
                <article
                  key={product.id}
                  className="grid grid-cols-[64px_minmax(0,1fr)] gap-x-3 gap-y-4 py-5 sm:grid-cols-[112px_minmax(0,1fr)] sm:gap-x-6 sm:py-6"
                >
                  <Link
                    to={`/product/${product.id}`}
                    className="flex aspect-square items-center rounded-xl bg-canvas p-3"
                  >
                    <img
                      src={product.image}
                      alt={product.title}
                      width="112"
                      height="112"
                      className="h-full w-full object-contain mix-blend-multiply"
                    />
                  </Link>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold tracking-widest text-muted uppercase">
                      {product.category}
                    </p>
                    <h2 className="mt-2 text-sm leading-6 font-semibold sm:text-base">
                      <Link
                        to={`/product/${product.id}`}
                        className="hover:text-secondary-hover"
                      >
                        {product.title}
                      </Link>
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                      {formatPrice(product.price)} each
                    </p>
                  </div>
                  <div className="col-span-2 flex flex-wrap items-center justify-between gap-3 sm:col-span-1 sm:col-start-2">
                    <div className="flex items-center gap-2">
                      <QuantityControl
                        quantity={product.quantity}
                        onDecrease={() => decreaseQuantity(product.id)}
                        onIncrease={() => increaseQuantity(product.id)}
                        name={product.title}
                      />
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="icon-button hover:bg-error-soft hover:text-error"
                        aria-label={`Remove ${product.title} from cart`}
                      >
                        <Trash2 size={17} aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-base font-bold tabular-nums">
                      {formatPrice(product.price * product.quantity)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
            <OrderSummary cart={cart} showCheckout />
          </div>
        </>
      )}
    </div>
  );
}
