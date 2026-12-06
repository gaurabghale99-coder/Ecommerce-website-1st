import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Info, MapPin, ShoppingBag } from "lucide-react";
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/AuthContext";
import { formatPrice } from "../utils/catalog";
import OrderSummary from "../assets/components/OrderSummary";
import EmptyState from "../assets/components/EmptyState";
import FormField from "../assets/components/FormField";

export default function Checkout() {
  const { cart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const { state } = useLocation();
  const delivery = state?.userId === user.id ? state.delivery || {} : {};
  const [firstName, ...lastName] = user.fullName.split(/\s+/);
  const subtotal = cart.reduce(
    (sum, product) => sum + product.price * product.quantity,
    0,
  );
  const handlePlaceOrder = (event) => {
    event.preventDefault();
    if (!user || !cart.length) return;
    const invalid = [...event.currentTarget.elements].filter(
      (field) =>
        field.willValidate &&
        (!field.validity.valid || (field.required && !field.value.trim())),
    );
    if (invalid.length) {
      setErrors(
        Object.fromEntries(
          invalid.map((field) => [
            field.name,
            field.validationMessage || "This field is required.",
          ]),
        ),
      );
      invalid[0].focus();
      return;
    }
    const order = {
      userId: user.id,
      items: cart.map((item) => ({ ...item })),
      delivery: Object.fromEntries(
        [...new FormData(event.currentTarget)].map(([name, value]) => [
          name,
          value.trim(),
        ]),
      ),
      subtotal,
      shipping: 10,
      total: subtotal + 10,
    };
    navigate("/order-success", { state: { order } });
  };
  const clearError = (event) => {
    const name = event.target.name;
    if (errors[name])
      setErrors((current) => ({ ...current, [name]: undefined }));
  };
  return (
    <div className="page-shell section-space">
      <Link to="/cart" className="text-link mb-6">
        <ArrowLeft size={16} aria-hidden="true" />
        Back to cart
      </Link>
      {!cart.length ? (
        <EmptyState
          title="Nothing to check out just yet."
          description="Add a product to your cart, then come back to review your order."
        />
      ) : (
        <>
          <div className="mb-8">
            <p className="eyebrow mb-3">The final details</p>
            <h1 className="section-title">Checkout.</h1>
            <p className="mt-3 text-sm text-muted">
              Review your items and add your delivery details.
              <span className="mt-2 block break-all">Signed in as {user.email}</span>
            </p>
          </div>
          <div className="mb-8 flex items-start gap-3 rounded-xl border border-notice-line bg-notice p-4 text-sm leading-6 text-notice-ink">
            <Info size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p>
              <strong>Order with us on WhatsApp.</strong> Review your request,
              then send it to our team on WhatsApp. We will confirm availability,
              delivery, and payment details with you.
            </p>
          </div>
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-6">
              <section
                className="panel p-5 sm:p-8"
                aria-labelledby="delivery-heading"
              >
                <h2
                  id="delivery-heading"
                  className="flex items-center gap-3 text-lg font-bold"
                >
                  <MapPin size={21} className="text-secondary" aria-hidden="true" />
                  Delivery details
                </h2>
                <p className="mt-2 text-xs text-muted">
                  Fields marked * are required to prepare your order request.
                </p>
                <form
                  id="checkout-form"
                  onSubmit={handlePlaceOrder}
                  onChange={clearError}
                  noValidate
                  className="mt-6 grid gap-5 sm:grid-cols-2"
                >
                  <FormField
                    id="firstName"
                    defaultValue={delivery.firstName ?? firstName}
                    label="First name *"
                    autoComplete="given-name"
                    required
                    maxLength={80}
                    error={errors.firstName}
                  />
                  <FormField
                    id="lastName"
                    defaultValue={delivery.lastName ?? lastName.join(" ")}
                    label="Last name *"
                    autoComplete="family-name"
                    required
                    maxLength={80}
                    error={errors.lastName}
                  />
                  <FormField
                    id="email"
                    defaultValue={delivery.email ?? user.email}
                    label="Email address *"
                    type="email"
                    autoComplete="email"
                    required
                    error={errors.email}
                  />
                  <FormField
                    id="phone"
                    defaultValue={delivery.phone || ""}
                    label="Phone number *"
                    type="tel"
                    autoComplete="tel"
                    required
                    minLength={6}
                    maxLength={30}
                    error={errors.phone}
                  />
                  <FormField
                    id="address"
                    defaultValue={delivery.address || ""}
                    label="Street address *"
                    autoComplete="street-address"
                    required
                    maxLength={200}
                    className="sm:col-span-2"
                    error={errors.address}
                  />
                  <FormField
                    id="city"
                    defaultValue={delivery.city || ""}
                    label="City *"
                    autoComplete="address-level2"
                    required
                    maxLength={80}
                    error={errors.city}
                  />
                  <FormField
                    id="postalCode"
                    defaultValue={delivery.postalCode || ""}
                    label="Postal code (optional)"
                    autoComplete="postal-code"
                    maxLength={20}
                  />
                  {Object.values(errors).some(Boolean) && (
                    <p
                      role="alert"
                      className="text-sm text-error sm:col-span-2"
                    >
                      Please check the highlighted fields before continuing.
                    </p>
                  )}
                </form>
              </section>
              <section
                className="panel p-5 sm:p-8"
                aria-labelledby="review-heading"
              >
                <div className="mb-4 flex items-center justify-between gap-4">
                  <h2
                    id="review-heading"
                    className="flex items-center gap-3 text-lg font-bold"
                  >
                    <ShoppingBag
                      size={21}
                      className="text-secondary"
                      aria-hidden="true"
                    />
                    Your items
                  </h2>
                  <Link to="/cart" className="text-link">
                    Edit cart
                  </Link>
                </div>
                <div className="divide-y divide-line">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-[48px_minmax(0,1fr)] items-start gap-x-3 gap-y-2 py-4 sm:grid-cols-[64px_minmax(0,1fr)_auto] sm:items-center sm:gap-4"
                    >
                      <img
                        src={item.image}
                        alt=""
                        width="64"
                        height="64"
                        className="row-span-2 size-12 rounded-lg bg-canvas object-contain p-2 mix-blend-multiply sm:row-span-1 sm:size-16"
                      />
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/product/${item.id}`}
                          className="text-sm leading-6 font-semibold hover:text-secondary-hover"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-1 text-xs text-muted">
                          Quantity: {item.quantity}
                        </p>
                      </div>
                      <p className="col-start-2 text-sm font-semibold tabular-nums sm:col-start-3">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
            <OrderSummary cart={cart}>
              <button
                type="submit"
                form="checkout-form"
                className="btn-primary mt-6 w-full"
              >
                Review order request
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <p className="mt-3 text-center text-xs leading-5 text-muted">
                Your order details will be prepared for WhatsApp.
              </p>
            </OrderSummary>
          </div>
        </>
      )}
    </div>
  );
}
