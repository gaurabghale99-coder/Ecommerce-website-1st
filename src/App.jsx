import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import ProductDetails from "./pages/ProductDetails";
import CartPage from "./pages/CartPage";
import Navbar from "./assets/components/Navbar";
import Footer from "./assets/components/Footer";
import EmptyState from "./assets/components/EmptyState";
import { CartProvider } from "./context/CartContext";
import { SearchProvider } from "./context/SearchContext";
import { AuthProvider } from "./context/AuthContext";
import RequireAuth from "./assets/components/RequireAuth";
import SignIn from "./pages/SignIn";
import MyAccount from "./pages/MyAccount";
import SignUp from "./pages/SignUp";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import PurchaseAuthProvider from "./assets/components/PurchaseAuthProvider";

function RouteEffects() {
  const { hash, pathname, search, key } = useLocation();
  useEffect(() => {
    const labels = {
      "/": "Tech for your next possibility",
      "/cart": "Shopping cart",
      "/signin": "Sign in",
      "/signup": "Create account",
      "/checkout": "Checkout",
      "/myaccount": "My account",
      "/order-success": "Your order request",
    };
    document.title = `${labels[pathname] || "Explore products"} | Digital Office System`;
    const frame = requestAnimationFrame(() => {
      const target =
        hash && document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target)
        target.scrollIntoView({
          block: "start",
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "instant"
            : "smooth",
        });
      else window.scrollTo({ top: 0, behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, pathname, search, key]);
  return null;
}

function ProductRoute() {
  const { pathname } = useLocation();
  return <ProductDetails key={pathname} />;
}

export default function App() {
  return (
    <AuthProvider>
      <SearchProvider>
        <CartProvider>
          <BrowserRouter>
            <PurchaseAuthProvider>
            <RouteEffects />
            <a
              href="#main-content"
              className="sr-only fixed top-2 left-2 z-50 rounded-lg bg-brand-blue p-4 text-inverse focus:not-sr-only"
            >Skip to content</a>
            <Navbar />
            <main id="main-content" tabIndex={-1} className="min-h-[55vh]">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/product/:id" element={<ProductRoute />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/signin" element={<SignIn />} />
                <Route
                  path="/myaccount"
                  element={
                    <RequireAuth>
                      <MyAccount />
                    </RequireAuth>
                  }
                />
                <Route path="/signup" element={<SignUp />} />
                <Route
                  path="/checkout"
                  element={
                    <RequireAuth>
                      <Checkout />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/order-success"
                  element={
                    <RequireAuth>
                      <OrderSuccess />
                    </RequireAuth>
                  }
                />
                <Route
                  path="*"
                  element={
                    <div className="page-shell section-space">
                      <EmptyState
                        title="This page took a different turn."
                        description="The page you're looking for isn't here. Let's get you back to the collection."
                      />
                    </div>
                  }
                />
              </Routes>
            </main>
            <Footer />
            </PurchaseAuthProvider>
          </BrowserRouter>
        </CartProvider>
      </SearchProvider>
    </AuthProvider>
  );
}
