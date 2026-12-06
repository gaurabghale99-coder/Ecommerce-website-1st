import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { LockKeyhole, X } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import { CartContext } from "../../context/CartContext";
import { PurchaseContext } from "../../context/PurchaseContext";
import AuthForm from "./AuthForm";

function LoginDialog({ purchase, onClose }) {
  const dialogRef = useRef(null);
  const [register, setRegister] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    const trigger = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    dialog.querySelector("input")?.focus({ preventScroll: true });
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="purchase-auth-title"
      aria-describedby="purchase-auth-description"
      className="purchase-auth-dialog"
      onCancel={onClose}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
      }}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface px-6 py-4 sm:px-8">
        <img
          src="/imgs/brand/dos-logo.png"
          alt="Digital Office System"
          width="361"
          height="135"
          className="h-10 w-auto rounded bg-logo object-contain p-1"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign-in popup"
          className="icon-button"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="p-6 sm:p-8">
        <p id="purchase-auth-description" className="mb-6 flex items-start gap-2 rounded-lg bg-notice p-3 text-sm leading-6 text-notice-ink">
          <LockKeyhole size={18} className="mt-1 shrink-0" aria-hidden="true" />
          {purchase.intent === "buy"
            ? "Sign in to buy this item. We'll take you to checkout when you're ready."
            : "Sign in to add this item to your cart. Your selection is saved while you sign in."}
        </p>
        <AuthForm
          key={register ? "register" : "login"}
          modal
          register={register}
          onSwitchMode={() => setRegister((current) => !current)}
        />
      </div>
    </dialog>
  );
}

export default function PurchaseAuthProvider({ children }) {
  const { user } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);
  const [purchase, setPurchase] = useState(null);
  const [notice, setNotice] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const close = useCallback(() => setPurchase(null), []);

  const requestPurchase = (product, quantity = 1, intent = "add") => {
    if (!user) {
      setNotice("");
      setPurchase({ product, quantity, intent, locationKey: location.key });
      return false;
    }
    if (!addToCart(product, quantity)) return false;
    if (intent === "buy") navigate("/checkout");
    return true;
  };

  useEffect(() => {
    if (!purchase) return;
    let cancelled = false;
    // Complete after the authenticated cart is available; cancel on navigation.
    queueMicrotask(() => {
      if (cancelled) return;
      if (purchase.locationKey !== location.key) {
        close();
      } else if (user && addToCart(purchase.product, purchase.quantity)) {
        close();
        if (purchase.intent === "buy") navigate("/checkout");
        else setNotice(`${purchase.product.title} added to your cart.`);
      }
    });
    return () => { cancelled = true; };
  }, [user, purchase, addToCart, close, location.key, navigate]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  return (
    <PurchaseContext.Provider value={{ requestPurchase }}>
      {children}
      {purchase && purchase.locationKey === location.key && !user && (
        <LoginDialog purchase={purchase} onClose={close} />
      )}
      <div role="status" aria-live="polite" aria-atomic="true">
        {notice && (
          <div className="fixed right-4 bottom-4 left-4 z-50 rounded-xl border border-notice-line bg-notice px-5 py-4 text-sm text-notice-ink shadow-lg sm:left-auto sm:max-w-sm">
            {notice}
          </div>
        )}
      </div>
    </PurchaseContext.Provider>
  );
}
