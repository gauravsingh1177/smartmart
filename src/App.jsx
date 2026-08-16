import { useCallback, useEffect, useRef, useState } from "react";
import { ProductsProvider } from "./context/ProductsContext";
import { CartProvider } from "./context/CartContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ChatProvider } from "./context/ChatContext";
import Navbar from "./components/NavbarNew";
import CartDrawer from "./components/CartDrawer";
import ProductModal from "./components/ProductModal";
import Toast from "./components/Toast";
import Footer from "./components/Footer";
import Chatbot from "./components/Chatbot";
import HomePage from "./pages/HomePage";
import CategoriesPage from "./pages/CategoriesPage";
import OffersPage from "./pages/OffersPage";
import CollectionPage from "./pages/CollectionPage";
import AdminPage from "./pages/AdminPage";
import AIAnalytics from "./pages/AIAnalytics";
import DecisionCenter from "./pages/DecisionCenter";
import OrdersPage from "./pages/OrdersPage";
import CafeTab from "./pages/tabs/CafeTab";
import HomeTab from "./pages/tabs/HomeTab";
import ToysTab from "./pages/tabs/ToysTab";
import FreshTab from "./pages/tabs/FreshTab";
import ElectronicsTab from "./pages/tabs/ElectronicsTab";
import MobilesTab from "./pages/tabs/MobilesTab";
import BeautyTab from "./pages/tabs/BeautyTab";
import FashionTab from "./pages/tabs/FashionTab";
import "./pages/AdminPage.css";
import "./pages/DecisionCenter.css";
import "./styles/Chatbot.css";
import "./utils/BehaviorTracker.js";

function AppShell() {
  const { user } = useAuth();
  const [page, setPage] = useState("home");
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCollection, setActiveCollection] = useState(null);
  const [categoriesInitial, setCategoriesInitial] = useState(null);
  const currentUserId = user?._id || user?.id || "guest";
  const lastUserIdRef = useRef(currentUserId);

  const trackPage = useCallback(
    (nextPage, nextTab = activeTab) => {
      if (typeof window !== "undefined" && window.smartmartTrackPage) {
        window.smartmartTrackPage(nextPage, nextTab);
      }
    },
    [activeTab],
  );

  const navigateTo = (nextPage) => {
    setPage(nextPage);
    if (nextPage !== "home") setSearchQuery("");
    if (nextPage !== "collection") setActiveCollection(null);
    if (nextPage !== "categories") setCategoriesInitial(null);
    trackPage(nextPage, nextPage === "home" ? activeTab : "all");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetToHome = () => {
    setPage("home");
    setActiveTab("all");
    setSearchQuery("");
    setActiveCollection(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openCollection = (collection) => {
    setActiveCollection(collection);
    setPage("collection");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openCategory = (categoryId) => {
    setCategoriesInitial(categoryId);
    setPage("categories");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    if (lastUserIdRef.current !== currentUserId) {
      lastUserIdRef.current = currentUserId;
      resetToHome();
    }
  }, [currentUserId]);

  useEffect(() => {
    const handleChatbotSearch = (event) => {
      const nextQuery = String(event?.detail?.query || "").trim();
      if (!nextQuery) return;
      setSearchQuery(nextQuery);
      setActiveTab("all");
      setPage("home");
    };

    window.addEventListener("smartmart:search-request", handleChatbotSearch);
    return () => window.removeEventListener("smartmart:search-request", handleChatbotSearch);
  }, []);

  useEffect(() => {
    trackPage(page, activeTab);
  }, [activeTab, page, trackPage]);

  return (
    <div style={{ background: "#f6f7fb", minHeight: "100vh" }}>
      <Navbar
        page={page}
        setPage={navigateTo}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      {page === "home" && activeTab === "all" && (
        <HomePage
          searchQuery={searchQuery}
          setPage={navigateTo}
          openCollection={openCollection}
          openCategory={openCategory}
        />
      )}
      {page === "home" && activeTab === "cafe" && (
        <CafeTab searchQuery={searchQuery} setPage={navigateTo} />
      )}
      {page === "home" && activeTab === "home" && (
        <HomeTab searchQuery={searchQuery} setPage={navigateTo} />
      )}
      {page === "home" && activeTab === "toys" && (
        <ToysTab searchQuery={searchQuery} setPage={navigateTo} />
      )}
      {page === "home" && activeTab === "fresh" && (
        <FreshTab searchQuery={searchQuery} setPage={navigateTo} />
      )}
      {page === "home" && activeTab === "electronics" && (
        <ElectronicsTab searchQuery={searchQuery} setPage={navigateTo} />
      )}
      {page === "home" && activeTab === "mobiles" && (
        <MobilesTab searchQuery={searchQuery} setPage={navigateTo} />
      )}
      {page === "home" && activeTab === "beauty" && (
        <BeautyTab searchQuery={searchQuery} setPage={navigateTo} />
      )}
      {page === "home" && activeTab === "fashion" && (
        <FashionTab searchQuery={searchQuery} setPage={navigateTo} />
      )}
      {page === "categories" && (
        <CategoriesPage initialCategory={categoriesInitial} setPage={navigateTo} />
      )}
      {page === "offers" && <OffersPage />}
      {page === "collection" && <CollectionPage collection={activeCollection} />}
      {page === "admin" && <AdminPage setPage={navigateTo} />}
      {page === "ai-analytics" && <AIAnalytics setPage={navigateTo} />}
      {page === "decision-center" && <DecisionCenter setPage={navigateTo} />}
      {page === "orders" && <OrdersPage setPage={navigateTo} />}

      <CartDrawer setPage={navigateTo} />
      <ProductModal />
      <Toast />
      <Chatbot />
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ProductsProvider>
      <AuthProvider>
        <CartProvider>
          <ChatProvider>
            <AppShell />
          </ChatProvider>
        </CartProvider>
      </AuthProvider>
    </ProductsProvider>
  );
}
