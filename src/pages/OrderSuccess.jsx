import { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { formatPrice } from "../utils/catalog";
import { orderRequestMessage, whatsappUrl } from "../utils/contact";
import { AuthContext } from "../context/AuthContext";

export default function OrderSuccess() {
  const { user } = useContext(AuthContext);
  const { state } = useLocation();
  const order = state?.order;
  const hasRequest = Boolean(order?.userId === user.id && order?.items?.length && order.delivery);
  return (
    <div className="page-shell section-space">
      <div className="panel mx-auto max-w-xl p-5 text-center sm:p-10">
        <span className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-notice text-secondary">
          {hasRequest ? (
            <FaWhatsapp size={36} className="text-whatsapp" aria-hidden="true" />
          ) : (
            <ShoppingBag size={32} aria-hidden="true" />
          )}
        </span>
        <p className="eyebrow mb-3">
          {hasRequest ? "One more step" : "Your next upgrade"}
        </p>
        <h1 className="section-title">
          {hasRequest ? "Your order request is ready." : "Ready when you are."}
        </h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          {hasRequest
            ? "Open WhatsApp, review the message, and send it to our team. We will confirm availability, delivery, and payment details with you."
            : "Explore our collection, add your favourites to the cart, and send an order request to our team."}
        </p>
        {hasRequest && (
          <div className="mt-6 rounded-xl bg-canvas p-4 text-left sm:p-5">
            <h2 className="text-sm font-semibold">Your order summary</h2>
            <div className="mt-4 space-y-3">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between gap-4 text-xs leading-5"
                >
                  <span className="min-w-0">
                    {item.title} × {item.quantity}
                  </span>
                  <span className="shrink-0 font-medium">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-line pt-4 text-sm font-bold">
              <span>Total, including shipping</span>
              <span>{formatPrice(order.total)}</span>
            </div>
            <div className="mt-4 border-t border-line pt-4 text-xs leading-6 break-words text-body">
              <h2 className="font-semibold">Deliver to</h2>
              <p>{order.delivery.firstName} {order.delivery.lastName}</p>
              <p>{order.delivery.address}, {order.delivery.city}</p>
              {order.delivery.postalCode && <p>{order.delivery.postalCode}</p>}
              <p>{order.delivery.phone}</p>
            </div>
          </div>
        )}
        {hasRequest && (
          <>
            <a
              href={whatsappUrl(orderRequestMessage(order))}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary mt-6 w-full"
            >
              <FaWhatsapp size={20} aria-hidden="true" />
              Open order in WhatsApp
            </a>
            <p className="mt-3 text-xs leading-5 text-muted">
              Press Send in WhatsApp to share your request with the store.
            </p>
            <Link
              to="/checkout"
              state={{ delivery: order.delivery, userId: user.id }}
              className="text-link mt-3"
            >
              Edit order details
            </Link>
          </>
        )}
        <Link to="/#products" className="btn-secondary mt-6 w-full">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
