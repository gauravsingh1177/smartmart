import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import { useAuth } from "./AuthContext";

const CartContext = createContext();

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD": {
      const quantity = Number(action.quantity || 1);
      return { ...state, [action.id]: (state[action.id] || 0) + quantity };
    }
    case "REMOVE": {
      if (!state[action.id]) return state;
      const quantity = Number(action.quantity || 1);
      const next = { ...state, [action.id]: state[action.id] - quantity };
      if (next[action.id] <= 0) delete next[action.id];
      return next;
    }
    case "SET_STATE":
      return action.state && typeof action.state === "object" ? action.state : {};
    case "CLEAR":
      return {};
    default:
      return state;
  }
}

function wishlistReducer(state, action) {
  switch (action.type) {
    case "TOGGLE": {
      const next = new Set(state);
      if (next.has(action.id)) next.delete(action.id);
      else next.add(action.id);
      return next;
    }
    case "SET":
      return new Set(action.ids || []);
    case "CLEAR":
      return new Set();
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const { user, token } = useAuth();
  const [cart, dispatch] = useReducer(cartReducer, {});
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [wishlist, wishlistDispatch] = useReducer(wishlistReducer, new Set());
  const [savedForLater, savedDispatch] = useReducer(cartReducer, {});
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [stateLoaded, setStateLoaded] = useState(false);
  const userKey = user?._id || user?.id;
  const storageKey = useMemo(
    () => (userKey ? `smartmart_state_${userKey}` : null),
    [userKey],
  );

  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  const requireLogin = (message = "Please login or signup to continue") => {
    if (user) return true;
    showToast(message, "error");
    window.dispatchEvent(new CustomEvent("smartmart:auth-required"));
    return false;
  };

  useEffect(() => {
    if (!user) {
      dispatch({ type: "CLEAR" });
      wishlistDispatch({ type: "CLEAR" });
      savedDispatch({ type: "CLEAR" });
      setRecentlyViewed([]);
      setSavedAddresses([]);
      setSelectedAddressId("");
      setSelectedLocation(null);
      setStateLoaded(true);
      return;
    }
    let cancelled = false;
    setStateLoaded(false);

    const hydrateUserState = async () => {
      try {
        const response = await fetch("/api/user/state", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error("Unable to load account state");
        const data = await response.json();
        if (cancelled) return;

        const safeCart =
          data?.cart && typeof data.cart === "object" ? data.cart : {};
        const safeWishlist = Array.isArray(data?.wishlist) ? data.wishlist : [];
        const safeSavedForLater =
          data?.savedForLater && typeof data.savedForLater === "object"
            ? data.savedForLater
            : {};
        const safeRecentlyViewed = Array.isArray(data?.recentlyViewed)
          ? data.recentlyViewed
          : [];
        const safeSavedAddresses = Array.isArray(data?.savedAddresses)
          ? data.savedAddresses
          : [];

        dispatch({ type: "SET_STATE", state: safeCart });
        wishlistDispatch({ type: "SET", ids: safeWishlist.map(Number) });
        savedDispatch({ type: "SET_STATE", state: safeSavedForLater });
        setRecentlyViewed(safeRecentlyViewed.map(Number).slice(0, 8));
        setSavedAddresses(safeSavedAddresses);
        setSelectedAddressId(
          typeof data?.selectedAddressId === "string"
            ? data.selectedAddressId
            : safeSavedAddresses[0]?.id || "",
        );
        setSelectedLocation(data?.selectedLocation || null);
      } catch {
        dispatch({ type: "CLEAR" });
        wishlistDispatch({ type: "CLEAR" });
        savedDispatch({ type: "CLEAR" });
        setRecentlyViewed([]);
        setSavedAddresses([]);
        setSelectedAddressId("");
        setSelectedLocation(null);
      } finally {
        if (!cancelled) setStateLoaded(true);
      }
    };

    hydrateUserState();
    return () => {
      cancelled = true;
    };
  }, [token, user]);

  useEffect(() => {
    if (!user || !token || !stateLoaded || !storageKey) return undefined;

    localStorage.setItem(
      storageKey,
      JSON.stringify({ cart, wishlist: Array.from(wishlist), recentlyViewed }),
    );

    const timeoutId = window.setTimeout(() => {
      fetch("/api/user/state", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          cart,
          wishlist: Array.from(wishlist),
          savedForLater,
          recentlyViewed,
          savedAddresses,
          selectedAddressId,
          selectedLocation,
        }),
      }).catch(() => {});
    }, 350);

    return () => window.clearTimeout(timeoutId);
  }, [
    cart,
    wishlist,
    savedForLater,
    recentlyViewed,
    savedAddresses,
    selectedAddressId,
    selectedLocation,
    stateLoaded,
    storageKey,
    token,
    user,
  ]);

  const toggleWishlist = (id) => {
    if (!requireLogin("Login required to add wishlist items")) return;
    const nextState = wishlist.has(id) ? "removed from" : "added to";
    wishlistDispatch({ type: "TOGGLE", id });
    showToast(`Item ${nextState} wishlist`, "success");
  };

  const addToCart = (id) => {
    if (!requireLogin("Login required to add products to cart")) return false;
    dispatch({ type: "ADD", id });
    return true;
  };

  const removeFromCart = (id) => {
    dispatch({ type: "REMOVE", id });
  };

  const clearCart = () => dispatch({ type: "CLEAR" });

  const saveForLater = (id) => {
    if (!requireLogin("Login required to save products for later")) return false;
    const quantity = Math.max(1, Number(cart[id] || 1));
    if (cart[id]) {
      dispatch({ type: "REMOVE", id, quantity });
    }
    savedDispatch({ type: "ADD", id, quantity });
    showToast("Moved to saved for later", "success");
    return true;
  };

  const moveSavedToCart = (id) => {
    if (!requireLogin("Login required to move saved items to cart")) return false;
    const quantity = Math.max(1, Number(savedForLater[id] || 1));
    savedDispatch({ type: "REMOVE", id, quantity });
    dispatch({ type: "ADD", id, quantity });
    showToast("Moved to cart", "success");
    return true;
  };

  const removeSavedItem = (id) => {
    savedDispatch({ type: "REMOVE", id, quantity: savedForLater[id] || 1 });
    showToast("Removed from saved items", "info");
  };

  const openProduct = (product) => {
    setSelectedProduct(product);
    setRecentlyViewed((prev) =>
      [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 8),
    );
  };

  const closeProduct = () => setSelectedProduct(null);

  return (
    <CartContext.Provider
      value={{
        cart,
        dispatch,
        addToCart,
        removeFromCart,
        clearCart,
        cartOpen,
        setCartOpen,
        toast,
        showToast,
        requireLogin,
        totalItems,
        wishlist,
        toggleWishlist,
        savedForLater,
        saveForLater,
        moveSavedToCart,
        removeSavedItem,
        selectedProduct,
        openProduct,
        closeProduct,
        recentlyViewed,
        savedAddresses,
        setSavedAddresses,
        selectedAddressId,
        setSelectedAddressId,
        selectedLocation,
        setSelectedLocation,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
