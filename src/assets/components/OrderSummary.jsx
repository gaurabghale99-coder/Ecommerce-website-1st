import { useContext } from "react";
import { ArrowRight, Package } from "lucide-react";
import { Link } from "react-router-dom";
import { formatPrice } from "../../utils/catalog";
import { AuthContext } from "../../context/AuthContext";
import SignInPrompt from "./SignInPrompt";

export default function OrderSummary({ cart, children, showCheckout = false }) {
  const { user } = useContext(AuthContext);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const shipping = subtotal > 0 ? 10 : 0;
  return (
    <aside className="panel min-w-0 self-start p-5 sm:p-6 lg:sticky lg:top-[calc(var(--store-header-height,12rem)+1rem)]">
      <h2 className="text-lg font-bold">Order summary</h2>
      <dl className="mt-6 space-y-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Subtotal</dt>
          <dd className="font-medium tabular-nums">{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Shipping</dt>
          <dd className="font-medium tabular-nums">{formatPrice(shipping)}</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-line pt-5 text-lg font-bold">
          <dt>
            Total <span className="text-xs font-normal text-muted">USD</span>
          </dt>
          <dd className="tabular-nums">{formatPrice(subtotal + shipping)}</dd>
        </div>
      </dl>
      {showCheckout && user && cart.length > 0 ? (
        <Link to="/checkout" className="btn-primary mt-6 w-full">
          Proceed to checkout
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      ) : showCheckout ? (
        <>
          <button type="button" disabled className="btn-primary mt-6 w-full">Proceed to checkout</button>
          {!user && <div className="mt-4"><SignInPrompt returnTo="/checkout" /></div>}
        </>
      ) : null}
      {children}
      <p className="mt-6 flex items-center gap-2 border-t border-line pt-5 text-xs leading-5 text-muted">
        <Package size={17} className="shrink-0" aria-hidden="true" />
        Flat-rate shipping: $10 per order.
      </p>
    </aside>
  );
}
