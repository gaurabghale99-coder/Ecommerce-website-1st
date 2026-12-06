import { createContext, useCallback, useContext, useState } from "react";
import { AuthContext } from "./AuthContext";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  // Each account has its own cart during this app session. Guests have no cart.
  const [accountCarts, setAccountCarts] = useState({});
  const userId = user?.id;
  const cart = userId ? accountCarts[userId] || [] : [];
  const setCart = useCallback((update) => {
    if (!userId) return false;
    setAccountCarts((current) => ({
      ...current,
      [userId]: update(current[userId] || []),
    }));
    return true;
  }, [userId]);

  const addToCart = (product, quantity = 1) => {
    const amount = Number.isFinite(quantity)
      ? Math.max(1, Math.floor(quantity))
      : 1;
    return setCart((currentCart) => {
      const existingProduct = currentCart.find(
        (item) => item.id === product.id,
      );

      if (existingProduct) {
        return currentCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + amount }
            : item,
        );
      }

      return [...currentCart, { ...product, quantity: amount }];
    });
  };

  const increaseQuantity = (id) => {
    setCart((currentCart) =>
      currentCart.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    );
  };

  const decreaseQuantity = (id) => {
    setCart((currentCart) =>
      currentCart.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity - 1) }
          : item,
      ),
    );
  };

  const removeFromCart = (id) => {
    setCart((currentCart) => currentCart.filter((item) => item.id !== id));
  };

  const clearCart = useCallback(() => {
    setCart(() => []);
  }, [setCart]);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
