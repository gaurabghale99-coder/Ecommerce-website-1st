import { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowUpRight,
  ChevronDown,
  Menu,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { CartContext } from "../../context/CartContext";
import { AuthContext } from "../../context/AuthContext";
import { categories, categoryUrl } from "../../utils/catalog";
import Brand from "./Brand";
import ProductSearch from "./ProductSearch";

export default function Navbar() {
  const [open, setOpen] = useState(null);
  const { cart } = useContext(CartContext);
  const { user, logout, storageError } = useContext(AuthContext);
  const location = useLocation();
  const headerRef = useRef(null);
  const accountButtonRef = useRef(null);
  const menuButtonRef = useRef(null);
  const categoryFromUrl = new URLSearchParams(location.search).get("category");
  const selectedCategory = categories.includes(categoryFromUrl)
    ? categoryFromUrl
    : null;
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const header = headerRef.current;
    const observer = new ResizeObserver(() => {
      document.documentElement.style.setProperty(
        "--store-header-height",
        `${header.getBoundingClientRect().height}px`,
      );
    });
    observer.observe(header);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--store-header-height");
    };
  }, []);

  useEffect(() => {
    const dismiss = (event) => {
      if (event.type === "keydown" && event.key === "Escape" && open) {
        (open === "account"
          ? accountButtonRef
          : menuButtonRef
        ).current?.focus();
        setOpen(null);
      } else if (
        event.type === "pointerdown" &&
        !headerRef.current?.contains(event.target)
      )
        setOpen(null);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", dismiss);
    };
  }, [open]);

  const close = () => setOpen(null);
  const accountLinks = (
    <>
      {user ? (
        <>
          <Link
            to="/myaccount"
            onClick={close}
            className="flex min-h-11 items-center rounded-lg px-3 text-sm hover:bg-surface-soft"
          >
            My account
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              close();
            }}
            className="flex min-h-11 items-center rounded-lg px-3 text-left text-sm hover:bg-surface-soft"
          >
            Sign out
          </button>
        </>
      ) : (
        <>
          <Link
            to="/signin"
            onClick={close}
            className="flex min-h-11 items-center rounded-lg px-3 text-sm hover:bg-surface-soft"
          >
            Sign in
          </Link>
          <Link
            to="/signup"
            onClick={close}
            className="flex min-h-11 items-center rounded-lg px-3 text-sm hover:bg-surface-soft"
          >
            Create account
          </Link>
        </>
      )}
    </>
  );
  const navLinks = categories.map((category) => (
    <Link
      key={category}
      to={categoryUrl(category)}
      onClick={close}
      aria-current={
        location.pathname === "/" && selectedCategory === category
          ? "page"
          : undefined
      }
      className={`flex min-h-12 items-center border-b-2 px-1 text-sm font-medium whitespace-nowrap hover:text-secondary-hover ${location.pathname === "/" && selectedCategory === category ? "border-brand text-brand" : "border-transparent text-secondary"}`}
    >
      {category === "Mouse" ? "Mice" : category}
    </Link>
  ));

  return (
    <header
      ref={headerRef}
      className="store-header sticky top-0 z-40 border-b border-line bg-surface"
    >
      <div className="header-notice bg-secondary text-dark-muted">
        <div className="page-shell flex min-h-7 items-center justify-center gap-4 text-[11px] sm:min-h-8 sm:justify-between">
          <p className="hidden sm:block">Good tech. Great possibilities.</p>
          <Link
            to="/#contact"
            className="flex min-h-7 items-center gap-1.5 hover:text-inverse sm:min-h-8"
          >
            Visit us in Narayangarh{" "}
            <ArrowUpRight size={12} aria-hidden="true" />
          </Link>
        </div>
      </div>
      <div className="header-layout page-shell relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 py-2 sm:gap-x-6 sm:gap-y-3 sm:py-3 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-x-8 lg:py-5">
        <Brand />
        <ProductSearch key={location.key} onSearch={close} />
        <div className="header-actions col-start-2 row-start-1 flex items-center gap-1 sm:gap-4 lg:col-start-3">
          <div className="header-account relative hidden sm:block">
            <button
              ref={accountButtonRef}
              type="button"
              onClick={() => setOpen(open === "account" ? null : "account")}
              aria-expanded={open === "account"}
              aria-controls="account-links"
              aria-label={user ? `Account for ${user.fullName}` : "Account"}
              className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-secondary hover:bg-surface-soft"
            >
              <UserRound size={21} aria-hidden="true" />
              <span className="max-w-24 truncate">
                {user ? user.fullName.split(/\s+/)[0] : "Account"}
              </span>
              <ChevronDown size={13} aria-hidden="true" />
            </button>
            {open === "account" && (
              <div
                id="account-links"
                className="panel absolute top-full right-0 z-50 mt-3 grid w-48 p-2"
              >
                {accountLinks}
              </div>
            )}
          </div>
          <Link
            to="/cart"
            onClick={close}
            aria-label={`Shopping cart, ${cartItemCount} ${cartItemCount === 1 ? "item" : "items"}`}
            aria-current={location.pathname === "/cart" ? "page" : undefined}
            className="relative flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 text-sm text-secondary hover:bg-surface-soft"
          >
            <ShoppingBag size={22} aria-hidden="true" />
            <span className="hidden lg:inline">Cart</span>
            {cartItemCount > 0 && (
              <span
                className="flex min-w-5 items-center justify-center rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-bold text-inverse"
                aria-hidden="true"
              >
                {cartItemCount}
              </span>
            )}
          </Link>
          <button
            ref={menuButtonRef}
            type="button"
            aria-label={
              open === "mobile" ? "Close navigation" : "Open navigation"
            }
            aria-expanded={open === "mobile"}
            aria-controls="mobile-navigation"
            onClick={() => setOpen(open === "mobile" ? null : "mobile")}
            className="icon-button lg:hidden"
          >
            {open === "mobile" ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>
      <nav
        aria-label="Main navigation"
        className="hidden border-t border-line lg:block"
      >
        <div className="page-shell flex items-center gap-8">
          <Link
            to="/#products"
            onClick={close}
            aria-current={
              location.pathname === "/" && !selectedCategory
                ? "page"
                : undefined
            }
            className={`flex min-h-12 items-center gap-2 border-b-2 pr-6 text-sm font-semibold ${location.pathname === "/" && !selectedCategory ? "border-brand text-brand" : "border-transparent text-secondary"}`}
          >
            Shop all
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          {navLinks}
          <Link
            to="/#contact"
            onClick={close}
            className="ml-auto text-xs text-muted hover:text-secondary-hover"
          >
            Need a hand?
          </Link>
        </div>
      </nav>
      {open === "mobile" && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="mobile-navigation absolute right-0 left-0 overflow-y-auto overscroll-contain border-y border-line bg-surface p-4 shadow-lg lg:hidden"
        >
          <Link
            to="/#products"
            onClick={close}
            className="flex min-h-12 items-center text-sm font-semibold text-secondary"
          >
            Shop all products
          </Link>
          {navLinks}
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-line pt-4">
            {accountLinks}
            <Link className="text-link" to="/#faqs" onClick={close}>
              FAQs
            </Link>
            <Link className="text-link" to="/#contact" onClick={close}>
              Contact us
            </Link>
          </div>
        </nav>
      )}
      {user && storageError && (
        <p role="alert" className="page-shell py-3 text-sm text-error">
          {storageError}
        </p>
      )}
    </header>
  );
}
