import { useMemo, useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { useProducts } from "../context/ProductsContext";
import { categories } from "../data";
import { isAdminRole, isStaffRole } from "../utils/roles";
import "./AdminPage.css";

const AdminPage = ({ setPage }) => {
  const { user } = useAuth();
  const { products, refresh: fetchProducts } = useProducts();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userActivities, setUserActivities] = useState([]);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [applyMessage, setApplyMessage] = useState("");
  const [applyingKey, setApplyingKey] = useState(null);
  const [userDetailTab, setUserDetailTab] = useState("overview");
  const [userActionLoading, setUserActionLoading] = useState(false);
  const [userActionMessage, setUserActionMessage] = useState("");
  const [expenseReport, setExpenseReport] = useState(null);
  const [expenseReportOptions, setExpenseReportOptions] = useState({
    reportType: "last_90_days",
    month: String(new Date().getMonth() + 1).padStart(2, "0"),
    year: String(new Date().getFullYear()),
    channel: "preview",
  });
  const [aiPreview, setAiPreview] = useState(null);
  const [inventoryDecision, setInventoryDecision] = useState(null);
  const [dashboardInsight, setDashboardInsight] = useState(null);
  const [dashboardInsightLoading, setDashboardInsightLoading] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [formMessageType, setFormMessageType] = useState("success");
  const [dashboardFocus, setDashboardFocus] = useState("products");
  const [analyticsFilter, setAnalyticsFilter] = useState({
    type: "category",
    value: null,
  });
  const [predictionsData, setPredictionsData] = useState({
    summary: null,
    alerts: [],
    predictions: [],
  });
  const [batchesData, setBatchesData] = useState([]);
  const [batchMessage, setBatchMessage] = useState("");
  const [batchLoading, setBatchLoading] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [batchForm, setBatchForm] = useState({
    product_id: "",
    batch_id: "",
    manufacturing_date: "",
    expiry_date: "",
    stock_quantity: "",
    price: "",
  });
  const [predictionsLoading, setPredictionsLoading] = useState(false);
  const [predictionMessage, setPredictionMessage] = useState("");
  const [predictionFilter, setPredictionFilter] = useState("ALL");
  const [selectedPrediction, setSelectedPrediction] = useState(null);
  const [adminOrders, setAdminOrders] = useState([]);
  const [orderMetrics, setOrderMetrics] = useState(null);
  const [inventoryAlerts, setInventoryAlerts] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderActionMessage, setOrderActionMessage] = useState("");
  const [productForm, setProductForm] = useState({
    name: "",
    brand: "",
    price: "",
    unit: "",
    image: "",
    expiryDate: "",
    manufacturingDate: "",
    status: "active",
    cat: "",
    stock: "",
    costPrice: "",
    expiryInDays: "",
    dailySalesAvg: "",
    storageCondition: "",
    isPerishable: null,
    description: "",
  });

  const formatDateForInput = (value) => {
    if (!value) return "";
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString().slice(0, 10);
  };
  const canManageProducts = isAdminRole(user?.role);

  const fetchUsers = useCallback(async () => {
    try {
      const token = localStorage.getItem("smartmart_token");
      const response = await fetch("/api/auth/admin/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  }, []);

  useEffect(() => {
    if (isStaffRole(user?.role)) {
      fetchProducts();
      fetchUsers();
    }
  }, [fetchProducts, fetchUsers, user?.role]);

  const fetchExpiryPredictions = useCallback(async () => {
    try {
      setPredictionsLoading(true);
      const token = localStorage.getItem("smartmart_token");
      const response = await fetch("/api/predictions", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to load expiry predictions");
      }
      setPredictionsData({
        summary: data.summary || null,
        alerts: data.alerts || [],
        predictions: data.predictions || [],
      });
    } catch (error) {
      console.error("Error fetching expiry predictions:", error);
      setPredictionsData({
        summary: null,
        alerts: [],
        predictions: [],
      });
    } finally {
      setPredictionsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isStaffRole(user?.role)) {
      fetchExpiryPredictions();
    }
  }, [fetchExpiryPredictions, user?.role]);

  const fetchInventoryBatches = useCallback(async () => {
    try {
      setBatchLoading(true);
      const token = localStorage.getItem("smartmart_token");
      const response = await fetch("/api/inventory-batches", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to load batches");
      }
      setBatchesData(data.batches || []);
    } catch (error) {
      console.error("Error fetching batches:", error);
      setBatchesData([]);
    } finally {
      setBatchLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isStaffRole(user?.role)) {
      fetchInventoryBatches();
    }
  }, [fetchInventoryBatches, user?.role]);

  useEffect(() => {
    if (
      !isStaffRole(user?.role) ||
      !productForm.name ||
      !productForm.brand ||
      !productForm.price
    ) {
      setAiPreview(null);
      return;
    }
    if (!canManageProducts) return;

    const timeoutId = window.setTimeout(async () => {
      try {
        const token = localStorage.getItem("smartmart_token");
        const response = await fetch("/api/products/admin/preview", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...productForm,
            price: parseFloat(productForm.price),
          }),
        });
        if (!response.ok) {
          setAiPreview(null);
          return;
        }
        const data = await response.json();
        setAiPreview(data);
        setInventoryDecision(data.inventoryInsight || null);
        setProductForm((current) => ({
          ...current,
          cat: current.cat || data.cat || "",
          expiryDate:
            current.expiryDate || formatDateForInput(data.expiryDate),
          storageCondition:
            current.storageCondition || data.storageCondition || "normal",
          isPerishable:
            typeof current.isPerishable === "boolean"
              ? current.isPerishable
              : Boolean(data.isPerishable),
          description: current.description || data.description || "",
        }));
      } catch {
        setAiPreview(null);
        setInventoryDecision(null);
      }
    }, 450);

    return () => window.clearTimeout(timeoutId);
  }, [canManageProducts, productForm, user?.role]);

  useEffect(() => {
    if (!aiPreview || !productForm.name || !productForm.price || !isStaffRole(user?.role)) return;

    const timeoutId = window.setTimeout(async () => {
      try {
        const token = localStorage.getItem("smartmart_token");
        const response = await fetch("/api/analytics/inventory-optimization", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: productForm.name,
            category: productForm.cat || aiPreview.cat,
            expiry_in_days: Number(aiPreview.expiryInDays || productForm.expiryInDays || 0),
            quantity: Number(aiPreview.stock || productForm.stock || 0),
            price: Number(productForm.price || aiPreview.price || 0),
            cost_price: Number(aiPreview.costPrice || productForm.costPrice || 0),
            daily_sales_avg: Number(
              aiPreview.dailySalesAvg || productForm.dailySalesAvg || 0,
            ),
            storage_condition:
              productForm.storageCondition || aiPreview.storageCondition || "normal",
            is_perishable:
              productForm.isPerishable == null
                ? aiPreview.isPerishable
                : productForm.isPerishable,
          }),
        });
        if (!response.ok) return;
        setInventoryDecision(await response.json());
      } catch {
        // keep last successful suggestion visible
      }
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [aiPreview, productForm, user?.role]);

  const activeOffers = useMemo(
    () =>
      products.filter(
        (product) =>
          product.disc > 0 &&
          product.inventoryInsight?.status !== "expired",
      ),
    [products],
  );
  const expiringProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          product.exp ||
          (product.expiryInDays != null && product.expiryInDays <= 7),
      ),
    [products],
  );
  const topPerformers = useMemo(
    () =>
      [...products]
        .sort(
          (a, b) =>
            (b.reviews || 0) + (b.rating || 0) * 100 -
            ((a.reviews || 0) + (a.rating || 0) * 100),
        )
        .slice(0, 6),
    [products],
  );
  const recentProducts = useMemo(
    () =>
      [...products]
        .sort(
          (a, b) =>
            new Date(b.updatedAt || b.createdAt || 0) -
            new Date(a.updatedAt || a.createdAt || 0),
        )
        .slice(0, 6),
    [products],
  );
  const dashboardItems =
    dashboardFocus === "offers"
      ? activeOffers
      : dashboardFocus === "expiry"
        ? expiringProducts
        : dashboardFocus === "performance"
          ? topPerformers
          : products;
  const categoryBreakdown = useMemo(
    () =>
      Object.entries(
        products.reduce((acc, product) => {
          acc[product.cat] = (acc[product.cat] || 0) + 1;
          return acc;
        }, {}),
      ),
    [products],
  );
  const priceBreakdown = useMemo(
    () => [
      {
        label: "Under ₹50",
        match: (product) => product.price < 50,
      },
      {
        label: "₹50 - ₹100",
        match: (product) => product.price >= 50 && product.price < 100,
      },
      {
        label: "₹100 - ₹250",
        match: (product) => product.price >= 100 && product.price < 250,
      },
      {
        label: "Over ₹250",
        match: (product) => product.price >= 250,
      },
    ],
    [],
  );
  const analyticsItems =
    analyticsFilter.type === "price" && analyticsFilter.value
      ? products.filter(
          priceBreakdown.find((item) => item.label === analyticsFilter.value)
            ?.match || (() => true),
        )
      : analyticsFilter.value
        ? products.filter((product) => product.cat === analyticsFilter.value)
        : products;
  const highRiskPredictionCount = predictionsData.summary?.high_risk || 0;
  const predictionActionsRequired =
    predictionsData.summary?.actions_required || 0;
  const filteredPredictions = useMemo(() => {
    const items = predictionsData.predictions || [];
    if (predictionFilter === "HIGH") {
      return items.filter((item) => item.risk_level === "HIGH");
    }
    if (predictionFilter === "MEDIUM") {
      return items.filter((item) => item.risk_level === "MEDIUM");
    }
    if (predictionFilter === "LOW") {
      return items.filter((item) => item.risk_level === "LOW");
    }
    if (predictionFilter === "ACTION_REQUIRED") {
      return items.filter(
        (item) =>
          item.risk_level !== "LOW" ||
          !String(item.recommended_action || "")
            .toLowerCase()
            .includes("no action"),
      );
    }
    return items;
  }, [predictionFilter, predictionsData.predictions]);

  const getPredictionOfferPlan = useCallback((prediction) => {
    if (!prediction) return "AI will suggest an offer once prediction data is available.";
    if (prediction.risk_level === "HIGH") {
      if ((prediction.days_left ?? 0) <= 3) {
        return "Create a 35% to 45% flash deal, pin it in top offers, and target recent buyers of this category with same-day notifications.";
      }
      return "Launch a 25% to 35% bundle or limited-time discount, add homepage exposure, and retarget category shoppers who clicked but did not purchase.";
    }
    if (prediction.risk_level === "MEDIUM") {
      return "Run a 10% to 20% promotion, place it in category highlights, and send reminder offers to customers who previously bought similar items.";
    }
    return "Keep this item visible in regular merchandising and monitor demand before adding any discount.";
  }, []);

  const getPredictionReason = useCallback((prediction) => {
    if (!prediction) return "";
    const daysLeft = prediction.days_left ?? 0;
    const avgSales = prediction.avg_daily_sales ?? 0;
    const predicted = prediction.predicted_sales_till_expiry ?? 0;
    const waste = prediction.waste_probability_percent ?? 0;
    return `This batch has ${daysLeft} day${daysLeft === 1 ? "" : "s"} left, recent daily sales are ${avgSales}, and only ${predicted} unit${predicted === 1 ? "" : "s"} are expected to sell before expiry. Estimated waste exposure is ${waste}%.`;
  }, []);

  const openPredictionDetail = useCallback((prediction) => {
    setSelectedPrediction(prediction);
  }, []);

  const openPredictionFromAlert = useCallback(
    (alert) => {
      const normalizedAlert = String(alert || "").toLowerCase();
      const match = (predictionsData.predictions || []).find((item) => {
        const productName = String(item.product_name || "").toLowerCase();
        const skuId = String(item.sku_id || "").toLowerCase();
        const batchId = String(item.batch_id || "").toLowerCase();
        return (
          (productName && normalizedAlert.includes(productName)) ||
          (skuId && normalizedAlert.includes(skuId)) ||
          (batchId && normalizedAlert.includes(batchId))
        );
      });
      if (match) {
        setPredictionFilter(match.risk_level || "ALL");
        setSelectedPrediction(match);
      }
    },
    [predictionsData.predictions],
  );

  useEffect(() => {
    if (!selectedPrediction) return;
    const updatedMatch = (predictionsData.predictions || []).find(
      (item) =>
        item.batch_id === selectedPrediction.batch_id &&
        item.sku_id === selectedPrediction.sku_id,
    );
    if (updatedMatch) {
      setSelectedPrediction(updatedMatch);
    }
  }, [predictionsData.predictions, selectedPrediction]);

  const runExpiryPrediction = async () => {
    try {
      setPredictionsLoading(true);
      setPredictionMessage("");
      const token = localStorage.getItem("smartmart_token");
      const response = await fetch("/api/run-prediction", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to run expiry prediction");
      }
      setPredictionMessage(data.message || "Expiry prediction run completed.");
      setPredictionsData({
        summary: data.summary || null,
        alerts: data.alerts || [],
        predictions: data.predictions || [],
      });
    } catch (error) {
      console.error("Error running expiry prediction:", error);
      setPredictionMessage(error.message);
    } finally {
      setPredictionsLoading(false);
    }
  };

  const resetBatchForm = () => {
    setEditingBatch(null);
    setBatchMessage("");
    setBatchForm({
      product_id: "",
      batch_id: "",
      manufacturing_date: "",
      expiry_date: "",
      stock_quantity: "",
      price: "",
    });
  };

  const startEditingBatch = (batch) => {
    setEditingBatch(batch);
    setBatchForm({
      product_id: batch.product_id || "",
      batch_id: batch.batch_id || "",
      manufacturing_date: batch.manufacturing_date
        ? new Date(batch.manufacturing_date).toISOString().slice(0, 10)
        : "",
      expiry_date: batch.expiry_date
        ? new Date(batch.expiry_date).toISOString().slice(0, 10)
        : "",
      stock_quantity: String(batch.stock_quantity ?? ""),
      price: String(batch.price ?? ""),
    });
    setActiveTab("batches");
  };

  const handleBatchSubmit = async (e) => {
    e.preventDefault();
    try {
      setBatchLoading(true);
      setBatchMessage("");
      const token = localStorage.getItem("smartmart_token");
      const response = await fetch(
        editingBatch
          ? `/api/inventory-batches/${editingBatch.batch_id}`
          : "/api/inventory-batches",
        {
          method: editingBatch ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...batchForm,
            stock_quantity: Number(batchForm.stock_quantity),
            price: Number(batchForm.price),
          }),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to save batch");
      }
      const nextMessage = editingBatch
        ? "Inventory batch updated successfully."
        : "Inventory batch created successfully.";
      resetBatchForm();
      setBatchMessage(nextMessage);
      fetchInventoryBatches();
      fetchProducts();
      fetchExpiryPredictions();
    } catch (error) {
      console.error("Error saving batch:", error);
      setBatchMessage(error.message);
    } finally {
      setBatchLoading(false);
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFormMessage("");

    try {
      if (!canManageProducts) {
        throw new Error("Your role can view admin analytics but cannot create or edit products.");
      }
      const token = localStorage.getItem("smartmart_token");
      const url = editingProduct
        ? `/api/products/admin/${editingProduct.id}`
        : "/api/products/admin";

      const method = editingProduct ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...productForm,
          price: parseFloat(productForm.price),
          expiryDate: productForm.expiryDate || null,
          manufacturingDate: productForm.manufacturingDate || null,
          stock: parseInt(productForm.stock || aiPreview?.stock || 0, 10),
          costPrice: parseFloat(productForm.costPrice || aiPreview?.costPrice || 0),
          expiryInDays: parseInt(productForm.expiryInDays || aiPreview?.expiryInDays || 0, 10),
          dailySalesAvg: parseFloat(
            productForm.dailySalesAvg || aiPreview?.dailySalesAvg || 0,
          ),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || data.error || "Product could not be saved.");
      }

      setInventoryDecision(data.inventoryInsight || null);
      setAiPreview(data);
      setFormMessageType("success");
      setFormMessage(
        editingProduct
          ? "Product updated. AI refreshed the remaining product details."
          : "Product added successfully. AI generated inventory and expiry guidance."
      );
      fetchProducts();
      resetProductForm(false);
      setActiveTab("products");
    } catch (error) {
      console.error("Error saving product:", error);
      setFormMessageType("error");
      setFormMessage(error.message || "Unable to save product right now.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product?"))
      return;

    try {
      const token = localStorage.getItem("smartmart_token");
      const response = await fetch(`/api/products/admin/${productId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        fetchProducts();
      }
    } catch (error) {
      console.error("Error deleting product:", error);
    }
  };

  const handleUserRoleUpdate = async (userId, newRole) => {
    try {
      const token = localStorage.getItem("smartmart_token");
      const response = await fetch(`/api/auth/admin/users/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: newRole }),
      });

      if (response.ok) {
        fetchUsers();
      }
    } catch (error) {
      console.error("Error updating user role:", error);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      const token = localStorage.getItem("smartmart_token");
      const response = await fetch(`/api/auth/admin/users/${userId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        fetchUsers();
      }
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const fetchUserActivities = async (userId) => {
    try {
      const token = localStorage.getItem("smartmart_token");
      const [eventsRes, statsRes, purchaseRes, expenseRes] = await Promise.all([
        fetch(`/api/analytics/behavior-events/${userId}?limit=40`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`/api/analytics/behavior-stats/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`/api/analytics/purchase-history/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`/api/analytics/customer-expense/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const events = eventsRes.ok ? await eventsRes.json() : [];
      const stats = statsRes.ok ? await statsRes.json() : null;
      const purchaseData = purchaseRes.ok
        ? await purchaseRes.json()
        : { history: [] };
      const expense = expenseRes.ok ? await expenseRes.json() : null;

      setUserActivities({ events, stats, purchases: purchaseData, expense });
    } catch (error) {
      console.error("Error fetching user activities:", error);
      setUserActivities({
        events: [],
        stats: null,
        purchases: { history: [] },
        expense: null,
      });
    }
  };

  const fetchAISuggestions = async (userId) => {
    try {
      const token = localStorage.getItem("smartmart_token");
      const response = await fetch(`/api/analytics/recommendations/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = response.ok ? await response.json() : null;
      if (!data) {
        setAiSuggestions([]);
        return;
      }

      if (Array.isArray(data)) {
        setAiSuggestions(data);
        return;
      }

      const normalized = [];
      if (data.segment) {
        normalized.push({
          title: `Customer segment: ${data.segment}`,
          description: `Focus on ${data.segment.replaceAll("_", " ")} journey optimizations.`,
        });
      }
      if (
        Array.isArray(data.recommendedOffers) &&
        data.recommendedOffers.length
      ) {
        data.recommendedOffers.forEach((offer, idx) => {
          const desc =
            typeof offer === "string"
              ? offer
              : `${offer.type || "offer"}${offer.value != null ? `: ${offer.value}` : ""} (score ${offer.relevanceScore ?? "—"})`;
          const pct = offer.value ?? 10;
          normalized.push({
            title: `Recommended Offer ${idx + 1}`,
            description: desc,
            suggestionType: "offer",
            offerId: offer.offerId,
            offer: {
              percentage: pct,
              product:
                data.preferredCategories?.[0] || "customer favourites",
            },
            notification: {
              message: `Send ${pct}% personalized offer via SMS`,
              time: "Send now",
            },
          });
        });
      }
      if (data.nextAction) {
        normalized.push({
          title: "Next Best Action",
          description: data.nextAction,
          suggestionType: "nextAction",
          notification: {
            message: data.nextAction,
            time: "Immediate",
          },
        });
      }
      if (
        Array.isArray(data.preferredCategories) &&
        data.preferredCategories.length
      ) {
        normalized.push({
          title: "Preferred Categories",
          description: data.preferredCategories.join(", "),
        });
      }

      setAiSuggestions(normalized);
    } catch (error) {
      console.error("Error fetching AI suggestions:", error);
      setAiSuggestions([]);
    }
  };

  const openDashboardInsight = async (product, source = "product", prediction = null) => {
    try {
      setDashboardInsightLoading(true);
      const token = localStorage.getItem("smartmart_token");
      const response = await fetch(`/api/analytics/admin/product-insight/${product.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to load product insight");
      }
      setDashboardInsight({
        ...data,
        source,
        prediction: prediction || data.prediction || null,
      });
    } catch (error) {
      console.error("Error loading dashboard insight:", error);
      setDashboardInsight({
        source,
        product,
        analytics: null,
        prediction,
        topCustomers: [],
        suggestions: [error.message],
        placement: "Insight unavailable right now.",
        campaignIdea: "Try refreshing once the analytics service catches up.",
      });
    } finally {
      setDashboardInsightLoading(false);
    }
  };

  const applySuggestion = async (userId, suggestion, index) => {
    const key = `${userId}-${index}`;
    setApplyingKey(key);
    setApplyMessage("");
    try {
      const token = localStorage.getItem("smartmart_token");
      const response = await fetch(`/api/analytics/apply-suggestion/${userId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          suggestionType: suggestion.suggestionType || "general",
          offerId: suggestion.offerId,
          title: suggestion.title,
          description: suggestion.description,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Apply failed");
      setApplyMessage(data.smsPreview || data.message || "Suggestion applied.");
      await fetchAISuggestions(userId);
    } catch (error) {
      setApplyMessage(error.message || "Could not apply suggestion.");
    } finally {
      setApplyingKey(null);
    }
  };

  const viewUserDetails = async (user) => {
    setSelectedUser(user);
    setApplyMessage("");
    setUserActionMessage("");
    setUserDetailTab("overview");
    setExpenseReport(null);
    await Promise.all([
      fetchUserActivities(user._id),
      fetchAISuggestions(user._id),
    ]);
  };

  const generateExpenseReport = async () => {
    if (!selectedUser) return;
    setUserActionLoading(true);
    setUserActionMessage("");
    try {
      const token = localStorage.getItem("smartmart_token");
      const response = await fetch(
        `/api/analytics/customer-expense/${selectedUser._id}/generate-report`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(expenseReportOptions),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to build expense report.");
      }
      setExpenseReport(data);
      setUserActionMessage(data.previewMessage || "Expense report generated.");
      setUserDetailTab("expenses");
    } catch (error) {
      setUserActionMessage(error.message || "Unable to build expense report.");
    } finally {
      setUserActionLoading(false);
    }
  };

  const updateUserStatus = async (payload, successMessage) => {
    if (!selectedUser) return;
    setUserActionLoading(true);
    setUserActionMessage("");
    try {
      const token = localStorage.getItem("smartmart_token");
      const response = await fetch(`/api/auth/admin/users/${selectedUser._id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to update user status.");
      }
      setSelectedUser(data);
      setUsers((current) =>
        current.map((item) => (item._id === data._id ? data : item)),
      );
      setUserActionMessage(successMessage);
    } catch (error) {
      setUserActionMessage(error.message || "Unable to update user.");
    } finally {
      setUserActionLoading(false);
    }
  };

  const resetProductForm = (clearMessage = true) => {
    setProductForm({
      name: "",
      brand: "",
      price: "",
      unit: "",
      image: "",
      expiryDate: "",
      manufacturingDate: "",
      status: "active",
      cat: "",
      stock: "",
      costPrice: "",
      expiryInDays: "",
      dailySalesAvg: "",
      storageCondition: "",
      isPerishable: null,
      description: "",
    });
    setEditingProduct(null);
    setAiPreview(null);
    setInventoryDecision(null);
    if (clearMessage) {
      setFormMessage("");
      setFormMessageType("success");
    }
  };

  const startEditingProduct = (product) => {
    setProductForm({
      name: product.name,
      brand: product.brand,
      price: product.price.toString(),
      unit: product.unit || product.sub || "",
      image: product.image || "",
      expiryDate: formatDateForInput(product.expiryDate),
      manufacturingDate: formatDateForInput(product.manufacturingDate),
      status: product.status || "active",
      cat: product.cat || "",
      stock: String(product.stock ?? ""),
      costPrice: String(product.costPrice ?? ""),
      expiryInDays: String(product.expiryInDays ?? ""),
      dailySalesAvg: String(product.dailySalesAvg ?? ""),
      storageCondition: product.storageCondition || "normal",
      isPerishable: Boolean(product.isPerishable),
      description: product.description || "",
    });
    setEditingProduct(product);
    setActiveTab("add-product");
  };

  const fetchAdminOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const token = localStorage.getItem("smartmart_token");
      const [ordersRes, metricsRes, invRes] = await Promise.all([
        fetch("/api/business/orders", { headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/business/order-metrics", { headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/business/inventory-dashboard", { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      setAdminOrders(ordersRes.ok ? await ordersRes.json() : []);
      setOrderMetrics(metricsRes.ok ? await metricsRes.json() : null);
      const inv = invRes.ok ? await invRes.json() : null;
      setInventoryAlerts(inv?.alerts || []);
    } catch (e) {
      console.error(e);
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  const updateOrderStatus = async (orderId, status) => {
    try {
      setOrderActionMessage("");
      const token = localStorage.getItem("smartmart_token");
      const res = await fetch(`/api/business/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Status update failed");
      }
      const updated = await res.json();
      setSelectedOrder(updated);
      setOrderActionMessage(`Order moved to ${updated.status}.`);
      await fetchAdminOrders();
    } catch (e) {
      setOrderActionMessage(e.message);
    }
  };

  useEffect(() => {
    if (isStaffRole(user?.role) && activeTab === "dashboard") {
      fetchAdminOrders();
    }
  }, [user?.role, activeTab, fetchAdminOrders]);

  if (!isStaffRole(user?.role)) {
    return (
      <div className="admin-access-denied">
        <h2>Access Denied</h2>
        <p>You need admin privileges to access this page.</p>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <button
          type="button"
          onClick={() => setPage("home")}
          style={{
            border: "1px solid #d8deea",
            background: "#fff",
            color: "#344054",
            borderRadius: 10,
            padding: "8px 12px",
            fontWeight: 700,
            marginBottom: 12,
            cursor: "pointer",
          }}
        >
          ← Back to home
        </button>
        <h1>SmartMart Admin Panel</h1>
        <div className="admin-tabs">
          <button
            className={activeTab === "dashboard" ? "active" : ""}
            onClick={() => setActiveTab("dashboard")}
          >
            Dashboard
          </button>
          <button
            className={activeTab === "products" ? "active" : ""}
            onClick={() => setActiveTab("products")}
          >
            Products ({products.length})
          </button>
          {canManageProducts && (
            <button
              className={activeTab === "add-product" ? "active" : ""}
              onClick={() => {
                resetProductForm();
                setActiveTab("add-product");
              }}
            >
              {editingProduct ? "Edit Product" : "Add Product"}
            </button>
          )}
          <button
            className={activeTab === "orders" ? "active" : ""}
            onClick={() => {
              setActiveTab("orders");
              fetchAdminOrders();
            }}
          >
            Orders
          </button>
          <button
            className={activeTab === "users" ? "active" : ""}
            onClick={() => setActiveTab("users")}
          >
            Users ({users.length})
          </button>
          <button
            className={activeTab === "analytics" ? "active" : ""}
            onClick={() => setActiveTab("analytics")}
          >
            Analytics
          </button>
          <button
            className={activeTab === "predictions" ? "active" : ""}
            onClick={() => {
              setActiveTab("predictions");
              fetchExpiryPredictions();
            }}
          >
            Expiry AI
          </button>
          <button
            className={activeTab === "batches" ? "active" : ""}
            onClick={() => {
              setActiveTab("batches");
              fetchInventoryBatches();
            }}
          >
            Batches
          </button>
          <button
            onClick={() => setPage("decision-center")}
            style={{
              background: "linear-gradient(135deg, #ff2d73 0%, #7c2ae8 100%)",
              color: "white",
              border: "none",
              borderRadius: 8,
              padding: "12px 20px",
              cursor: "pointer",
              fontWeight: 600,
            }}
            title="AI Decision Center"
          >
            🧠 Decision Center
          </button>
          <button
            onClick={() => setPage("ai-analytics")}
            style={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              border: "none",
              borderRadius: 8,
              padding: "12px 20px",
              cursor: "pointer",
              fontWeight: 500,
            }}
            title="AI Analytics & Intelligence"
          >
            🤖 AI Analytics
          </button>
        </div>
      </div>

      <div className="admin-content">
        {activeTab === "dashboard" && (
          <div className="dashboard">
            <div className="stats-grid">
              <div
                className="stat-card"
                onClick={() => setDashboardFocus("products")}
                style={{ cursor: "pointer" }}
              >
                <h3>Total Products</h3>
                <p className="stat-number">{products.length}</p>
              </div>
              <div className="stat-card">
                <h3>Total Users</h3>
                <p className="stat-number">{users.length}</p>
              </div>
              {orderMetrics && (
                <>
                  <div className="stat-card" onClick={() => setActiveTab("orders")} style={{ cursor: "pointer" }}>
                    <h3>Total Orders</h3>
                    <p className="stat-number">{orderMetrics.total}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Today&apos;s Orders</h3>
                    <p className="stat-number">{orderMetrics.today}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Revenue</h3>
                    <p className="stat-number">₹{orderMetrics.revenue}</p>
                  </div>
                </>
              )}
              <div
                className="stat-card"
                onClick={() => setDashboardFocus("offers")}
                style={{ cursor: "pointer" }}
              >
                <h3>Active Offers</h3>
                <p className="stat-number">{activeOffers.length}</p>
              </div>
              <div
                className="stat-card"
                onClick={() => setDashboardFocus("expiry")}
                style={{ cursor: "pointer" }}
              >
                <h3>Expiring Soon</h3>
                <p className="stat-number">{expiringProducts.length}</p>
              </div>
              <div
                className="stat-card"
                onClick={() => setActiveTab("predictions")}
                style={{ cursor: "pointer" }}
              >
                <h3>High Expiry Risk</h3>
                <p className="stat-number">{highRiskPredictionCount}</p>
              </div>
            </div>
            {inventoryAlerts.length > 0 && (
              <div
                style={{
                  marginTop: 18,
                  padding: 14,
                  background: "#fff7ed",
                  border: "1px solid #fed7aa",
                  borderRadius: 12,
                }}
              >
                <h3 style={{ margin: "0 0 10px", fontSize: 15 }}>Inventory alerts</h3>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.6 }}>
                  {inventoryAlerts.slice(0, 6).map((alert) => (
                    <li key={`${alert.productId}-${alert.type}`}>{alert.message}</li>
                  ))}
                </ul>
              </div>
            )}
            <div
              style={{
                marginTop: 24,
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
                gap: 18,
              }}
            >
              <div className="analytics-card">
                <h3 style={{ marginTop: 0 }}>Recent Activity</h3>
                {recentProducts.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => openDashboardInsight(product, "recent")}
                    style={{
                      width: "100%",
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      padding: "10px 0",
                      borderBottom: "1px solid #eef2f7",
                      borderTop: "none",
                      borderLeft: "none",
                      borderRight: "none",
                      background: "transparent",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <span>{product.name}</span>
                    <span style={{ color: "#667085" }}>
                      ₹{product.price}
                    </span>
                  </button>
                ))}
              </div>
              <div className="analytics-card">
                <h3 style={{ marginTop: 0 }}>Best Performing</h3>
                {topPerformers.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => openDashboardInsight(product, "performance")}
                    style={{
                      width: "100%",
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      padding: "10px 0",
                      borderBottom: "1px solid #eef2f7",
                      borderTop: "none",
                      borderLeft: "none",
                      borderRight: "none",
                      background: "transparent",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <span>{product.name}</span>
                    <span style={{ color: "#1f9b46", fontWeight: 700 }}>
                      {product.rating}★
                    </span>
                  </button>
                ))}
              </div>
              <div className="analytics-card">
                <h3 style={{ marginTop: 0 }}>Expiry AI Queue</h3>
                {(predictionsData.predictions || []).slice(0, 4).map((item) => {
                  const productMatch =
                    products.find((product) => product.skuId === item.sku_id) ||
                    products.find((product) => product.name === item.product_name);
                  return (
                  <button
                    key={item.batch_id}
                    type="button"
                    onClick={() =>
                      productMatch &&
                      openDashboardInsight(productMatch, "expiry-queue", item)
                    }
                    style={{
                      width: "100%",
                      padding: "10px 0",
                      borderBottom: "1px solid #eef2f7",
                      borderTop: "none",
                      borderLeft: "none",
                      borderRight: "none",
                      background: "transparent",
                      cursor: productMatch ? "pointer" : "default",
                      textAlign: "left",
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>
                      {item.product_name} · {item.risk_level}
                    </div>
                    <div style={{ color: "#667085", fontSize: 13 }}>
                      {item.recommended_action}
                    </div>
                  </button>
                );
                })}
                {!predictionsData.predictions?.length && (
                  <div style={{ color: "#667085", fontSize: 13 }}>
                    Run the prediction job to generate expiry actions.
                  </div>
                )}
              </div>
              <div
                className="analytics-card"
                onClick={() => setDashboardFocus("expiry")}
                style={{ cursor: "pointer" }}
              >
                <h3 style={{ marginTop: 0 }}>Expiry Suggestions</h3>
                {expiringProducts.slice(0, 4).map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => openDashboardInsight(product, "expiry-suggestion")}
                    style={{
                      width: "100%",
                      padding: "10px 0",
                      borderBottom: "1px solid #eef2f7",
                      borderTop: "none",
                      borderLeft: "none",
                      borderRight: "none",
                      background: "transparent",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>{product.name}</div>
                    <div style={{ color: "#667085", fontSize: 13 }}>
                    {product.inventoryInsight?.recommended_action ||
                        "Monitor stock and push a short-term offer."}
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div className="analytics-card" style={{ marginTop: 24 }}>
              <h3 style={{ marginTop: 0, marginBottom: 14 }}>
                {dashboardInsight
                  ? `${dashboardInsight.product?.name || "Product"} AI Detail`
                  : "AI Detail Panel"}
              </h3>
              {dashboardInsightLoading && (
                <div style={{ color: "#667085" }}>Loading product insight...</div>
              )}
              {!dashboardInsightLoading && !dashboardInsight && (
                <div style={{ color: "#667085" }}>
                  Tap any item in Recent Activity, Best Performing, Expiry AI Queue, or Expiry Suggestions to open full details and action ideas.
                </div>
              )}
              {!dashboardInsightLoading && dashboardInsight && (
                <div style={{ display: "grid", gap: 16 }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12 }}>
                    <div className="stat-card">
                      <h3>Clicks</h3>
                      <p className="stat-number">{dashboardInsight.analytics?.clickCount || 0}</p>
                    </div>
                    <div className="stat-card">
                      <h3>Purchases</h3>
                      <p className="stat-number">{dashboardInsight.analytics?.purchaseCount || 0}</p>
                    </div>
                    <div className="stat-card">
                      <h3>Conversion</h3>
                      <p className="stat-number">
                        {Math.round((dashboardInsight.analytics?.conversionRate || 0) * 100)}%
                      </p>
                    </div>
                    <div className="stat-card">
                      <h3>Expiry Risk</h3>
                      <p className="stat-number">
                        {dashboardInsight.prediction?.risk_level || "LOW"}
                      </p>
                    </div>
                  </div>
                  <div>
                    <strong>Placement</strong>
                    <div style={{ color: "#667085", marginTop: 6 }}>
                      {dashboardInsight.placement}
                    </div>
                  </div>
                  <div>
                    <strong>Campaign Idea</strong>
                    <div style={{ color: "#667085", marginTop: 6 }}>
                      {dashboardInsight.campaignIdea}
                    </div>
                  </div>
                  <div>
                    <strong>AI Suggestions</strong>
                    <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
                      {(dashboardInsight.suggestions || []).map((suggestion) => (
                        <div
                          key={suggestion}
                          style={{
                            padding: 12,
                            borderRadius: 12,
                            background: "#f8fafc",
                            border: "1px solid #e5e7eb",
                            color: "#334155",
                          }}
                        >
                          {suggestion}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <strong>Target Customers</strong>
                    <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
                      {(dashboardInsight.topCustomers || []).length ? (
                        dashboardInsight.topCustomers.map((customer) => (
                          <div
                            key={`${customer.email}-${customer.lastPurchaseDate}`}
                            style={{
                              padding: 12,
                              borderRadius: 12,
                              background: "#fff",
                              border: "1px solid #e5e7eb",
                            }}
                          >
                            <div style={{ fontWeight: 700 }}>{customer.email}</div>
                            <div style={{ color: "#667085", fontSize: 14, marginTop: 4 }}>
                              Segment: {customer.segment} · Orders: {customer.orders} · Spend on this SKU: ₹{Math.round(customer.spend)}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div style={{ color: "#667085" }}>
                          No buyer cluster found yet for this product.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="analytics-card" style={{ marginTop: 24 }}>
              <h3 style={{ marginTop: 0, marginBottom: 14 }}>
                {dashboardFocus === "offers"
                  ? "Active Offer Items"
                  : dashboardFocus === "expiry"
                    ? "Products Requiring Expiry Action"
                    : dashboardFocus === "performance"
                      ? "Top Performing Products"
                      : "All Products"}
              </h3>
              <div className="products-table">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Discount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboardItems.slice(0, 12).map((product) => (
                      <tr key={product.id}>
                        <td>{product.name}</td>
                        <td>{product.cat}</td>
                        <td>₹{product.price}</td>
                        <td>{product.disc || 0}%</td>
                        <td>
                          {product.inventoryInsight?.status ||
                            (product.exp ? "high_risk" : "safe")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "products" && (
          <div className="products-management">
            {!canManageProducts && (
              <p style={{ color: "#667085", marginBottom: 14 }}>
                Your role can review products here, but only admin roles can add,
                edit, or delete catalog items.
              </p>
            )}
            <div className="products-table">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Discount</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>{product.id}</td>
                      <td>{product.name}</td>
                      <td>{product.cat}</td>
                      <td>₹{product.price}</td>
                      <td>{product.stock ?? "—"}</td>
                      <td>{product.disc}%</td>
                      <td>
                        {canManageProducts ? (
                          <>
                            <button
                              className="edit-btn"
                              onClick={() => startEditingProduct(product)}
                            >
                              Edit
                            </button>
                            <button
                              className="delete-btn"
                              onClick={() => handleDeleteProduct(product.id)}
                            >
                              Delete
                            </button>
                          </>
                        ) : (
                          <span style={{ color: "#98a2b3", fontWeight: 600 }}>
                            View only
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {activeTab === "add-product" && (
          <div className="product-form">
            <h2>{editingProduct ? "Edit Product" : "Add New Product"}</h2>
            <p style={{ marginTop: -8, marginBottom: 20, color: "#667085" }}>
              Enter only the essentials. SmartMart AI will infer the remaining
              product details automatically.
            </p>
            <form onSubmit={handleProductSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    value={productForm.name}
                    onChange={(e) =>
                      setProductForm({ ...productForm, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Brand</label>
                  <input
                    type="text"
                    value={productForm.brand}
                    onChange={(e) =>
                      setProductForm({ ...productForm, brand: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Price</label>
                  <input
                    type="number"
                    step="0.01"
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm({ ...productForm, price: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Unit</label>
                  <input
                    type="text"
                    value={productForm.unit}
                    onChange={(e) =>
                      setProductForm({ ...productForm, unit: e.target.value })
                    }
                    required
                    placeholder="500 g / 1 L / 1 pack"
                  />
                </div>
                <div className="form-group">
                  <label>Image URL</label>
                  <input
                    type="url"
                    value={productForm.image}
                    onChange={(e) =>
                      setProductForm({ ...productForm, image: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Expiry Date</label>
                  <input
                    type="date"
                    value={productForm.expiryDate}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        expiryDate: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Manufacturing Date</label>
                  <input
                    type="date"
                    value={productForm.manufacturingDate}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        manufacturingDate: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              {aiPreview && (
                <div
                  style={{
                    marginBottom: 18,
                    border: "1px solid #e5e7eb",
                    borderRadius: 14,
                    padding: 16,
                    background: "#fffdf8",
                  }}
                >
                  <h3 style={{ marginTop: 0, marginBottom: 12 }}>
                    Editable AI Product Suggestions
                  </h3>
                  <p style={{ marginTop: 0, marginBottom: 16, color: "#667085" }}>
                    You enter the essentials. AI estimates stock, cost, sales pace,
                    and shelf-life using matching catalog data and product history.
                  </p>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "minmax(180px, 220px) minmax(0, 1fr)",
                      gap: 16,
                      alignItems: "start",
                      marginBottom: 16,
                    }}
                  >
                    <div
                      style={{
                        border: "1px solid #e5e7eb",
                        borderRadius: 12,
                        padding: 12,
                        background: "#fff",
                      }}
                    >
                      {productForm.image || aiPreview.image ? (
                        <img
                          src={productForm.image || aiPreview.image}
                          alt={productForm.name || aiPreview.name}
                          style={{
                            width: "100%",
                            height: 160,
                            objectFit: "cover",
                            borderRadius: 10,
                            marginBottom: 10,
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            height: 160,
                            borderRadius: 10,
                            background: "#f3f4f6",
                            display: "grid",
                            placeItems: "center",
                            color: "#667085",
                            marginBottom: 10,
                          }}
                        >
                          No preview image
                        </div>
                      )}
                      <div style={{ fontWeight: 700 }}>{productForm.name || aiPreview.name}</div>
                      <div style={{ color: "#667085", fontSize: 13, marginTop: 4 }}>
                        {productForm.brand || aiPreview.brand} · {(productForm.cat || aiPreview.cat || "uncategorized").toUpperCase()}
                      </div>
                    </div>
                    <div
                      style={{
                        border: "1px solid #e5e7eb",
                        borderRadius: 12,
                        padding: 12,
                        background: "#fff",
                      }}
                    >
                      <div style={{ fontWeight: 700, marginBottom: 8 }}>AI baseline</div>
                      <div style={{ display: "grid", gap: 8, color: "#475467", fontSize: 14 }}>
                        <div>MRP suggestion: ₹{aiPreview.mrp}</div>
                        <div>Discount suggestion: {aiPreview.disc}%</div>
                        <div>Rating seed: {aiPreview.rating}</div>
                        <div>Reviews seed: {aiPreview.reviews}</div>
                        <div>Tags: {(aiPreview.tags || []).join(", ") || "—"}</div>
                        <div>
                          Expiry tracking:{" "}
                          {productForm.expiryDate
                            ? `Using ${productForm.expiryDate}`
                            : `${aiPreview.expiryInDays} day estimated window`}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Category</label>
                      <select
                        value={productForm.cat}
                        onChange={(e) =>
                          setProductForm({ ...productForm, cat: e.target.value })
                        }
                      >
                        <option value="">Select category</option>
                        {[
                          ...categories.map((category) => ({
                            id: category.id,
                            name: category.name,
                          })),
                          { id: "household", name: "Household Cleaning" },
                          { id: "personal", name: "Personal Hygiene" },
                          { id: "laundry", name: "Laundry Care" },
                          { id: "baby", name: "Baby Care" },
                          { id: "cafe", name: "Cafe" },
                        ].map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Suggested MRP</label>
                      <input value={`₹${aiPreview.mrp}`} readOnly />
                    </div>
                    <div className="form-group">
                      <label>Status</label>
                      <select
                        value={productForm.status}
                        onChange={(e) =>
                          setProductForm({
                            ...productForm,
                            status: e.target.value,
                          })
                        }
                      >
                        <option value="active">Active</option>
                        <option value="draft">Draft</option>
                        <option value="out_of_stock">Out of stock</option>
                        <option value="discontinued">Discontinued</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Storage Condition</label>
                      <select
                        value={productForm.storageCondition}
                        onChange={(e) =>
                          setProductForm({
                            ...productForm,
                            storageCondition: e.target.value,
                          })
                        }
                      >
                        <option value="normal">Normal</option>
                        <option value="refrigerated">Refrigerated</option>
                        <option value="frozen">Frozen</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Perishable</label>
                      <select
                        value={
                          productForm.isPerishable == null
                            ? ""
                            : productForm.isPerishable
                              ? "yes"
                              : "no"
                        }
                        onChange={(e) =>
                          setProductForm({
                            ...productForm,
                            isPerishable:
                              e.target.value === ""
                                ? null
                                : e.target.value === "yes",
                          })
                        }
                      >
                        <option value="">Select</option>
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </div>
                    <div
                      className="form-group full-width"
                      style={{
                        border: "1px solid #e5e7eb",
                        borderRadius: 12,
                        padding: 16,
                        background: "#fff",
                      }}
                    >
                      <label style={{ display: "block", marginBottom: 12 }}>
                        AI operational estimates
                      </label>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                          gap: 12,
                        }}
                      >
                        {[
                          {
                            title: "Current stock estimate",
                            value: `${aiPreview.aiSuggestions?.stock?.value ?? aiPreview.stock ?? "—"} units`,
                            reason:
                              aiPreview.aiSuggestions?.stock?.reason ||
                              "Estimated from similar catalog items.",
                          },
                          {
                            title: "Estimated cost price",
                            value: `₹${aiPreview.aiSuggestions?.costPrice?.value ?? aiPreview.costPrice ?? "—"}`,
                            reason:
                              aiPreview.aiSuggestions?.costPrice?.reason ||
                              "Estimated from category margin trends.",
                          },
                          {
                            title: "Average daily sales",
                            value: `${aiPreview.aiSuggestions?.dailySalesAvg?.value ?? aiPreview.dailySalesAvg ?? "—"} units/day`,
                            reason:
                              aiPreview.aiSuggestions?.dailySalesAvg?.reason ||
                              "Estimated from recent sales history.",
                          },
                          {
                            title: "Shelf-life window",
                            value: productForm.expiryDate
                              ? `${aiPreview.expiryInDays ?? "—"} days left`
                              : `${aiPreview.aiSuggestions?.expiryWindow?.value ?? aiPreview.expiryInDays ?? "—"} days`,
                            reason:
                              aiPreview.aiSuggestions?.expiryWindow?.reason ||
                              "Estimated from similar products.",
                          },
                        ].map((item) => (
                          <div
                            key={item.title}
                            style={{
                              border: "1px solid #eaecf0",
                              borderRadius: 12,
                              padding: 12,
                              background: "#fcfcfd",
                            }}
                          >
                            <div
                              style={{
                                fontSize: 12,
                                fontWeight: 700,
                                color: "#667085",
                                textTransform: "uppercase",
                                marginBottom: 6,
                              }}
                            >
                              {item.title}
                            </div>
                            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>
                              {item.value}
                            </div>
                            <div style={{ fontSize: 13, color: "#475467", lineHeight: 1.5 }}>
                              {item.reason}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="form-group full-width">
                      <label>Description</label>
                      <textarea
                        value={productForm.description}
                        onChange={(e) =>
                          setProductForm({
                            ...productForm,
                            description: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
              )}
              {formMessage && (
                <div
                  style={{
                    marginBottom: 16,
                    padding: 14,
                    borderRadius: 12,
                    background:
                      formMessageType === "error" ? "#fff1f3" : "#eefaf2",
                    color:
                      formMessageType === "error" ? "#b42318" : "#11643a",
                    fontWeight: 600,
                  }}
                >
                  {formMessage}
                </div>
              )}
              {inventoryDecision && (
                <div
                  style={{
                    marginBottom: 18,
                    border: "1px solid #e5e7eb",
                    borderRadius: 14,
                    padding: 16,
                    background: "#fafbff",
                  }}
                >
                  <h3 style={{ marginTop: 0, marginBottom: 10 }}>
                    AI Inventory Decision
                  </h3>
                  <p style={{ margin: "4px 0" }}>
                    Status: <strong>{inventoryDecision.status}</strong> | Sell
                    through: <strong>{inventoryDecision.sell_through}</strong>
                  </p>
                  <p style={{ margin: "4px 0" }}>
                    Action: {inventoryDecision.recommended_action}
                  </p>
                  <p style={{ margin: "4px 0" }}>
                    Discount: {inventoryDecision.discount_percent}% | Priority:{" "}
                    {inventoryDecision.priority_level}
                  </p>
                </div>
              )}
              <div className="form-actions">
                <button type="submit" disabled={loading}>
                  {loading
                    ? "Saving..."
                    : editingProduct
                      ? "Update Product"
                      : "Add Product"}
                </button>
                <button type="button" onClick={resetProductForm}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === "orders" && (
          <div className="users-management">
            <h2>Order management</h2>
            {ordersLoading && <p>Loading orders…</p>}
            {orderMetrics && (
              <p style={{ fontSize: 13, color: "#667085" }}>
                Total {orderMetrics.total} · Today {orderMetrics.today} · Pending{" "}
                {orderMetrics.pending} · Completed {orderMetrics.completed} · Cancelled{" "}
                {orderMetrics.cancelled}
              </p>
            )}
            <div className="users-table">
              <table>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {adminOrders.map((order) => (
                    <tr
                      key={order._id}
                      className="clickable-row"
                      onClick={() => {
                        setSelectedOrder(order);
                        setOrderActionMessage("");
                      }}
                    >
                      <td>#{String(order._id).slice(-6).toUpperCase()}</td>
                      <td>{order.email || order.userId?.email || "—"}</td>
                      <td>₹{Math.round(order.totalAmount || 0)}</td>
                      <td>
                        <span className={`status-badge ${order.status}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>{new Date(order.createdAt).toLocaleString()}</td>
                      <td>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedOrder(order);
                            setOrderActionMessage("");
                          }}
                        >
                          Details
                        </button>
                        {order.status === "pending" && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateOrderStatus(order._id, "processing");
                            }}
                          >
                            Process
                          </button>
                        )}
                        {order.status === "processing" && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateOrderStatus(order._id, "shipped");
                            }}
                          >
                            Ship
                          </button>
                        )}
                        {order.status === "shipped" && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateOrderStatus(order._id, "delivered");
                            }}
                          >
                            Deliver
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!adminOrders.length && !ordersLoading && <p>No orders yet.</p>}
            </div>
          </div>
        )}

        {activeTab === "users" && (
          <div className="users-management">
            <div className="users-table">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((managedUser) => (
                    <tr key={managedUser._id}>
                      <td>{managedUser.name}</td>
                      <td>{managedUser.email}</td>
                      <td>
                        <select
                          value={managedUser.role}
                          onChange={(e) =>
                            handleUserRoleUpdate(
                              managedUser._id,
                              e.target.value,
                            )
                          }
                        >
                          <option value="user">Customer</option>
                          <option value="manager">Manager</option>
                          <option value="store_admin">Store Admin</option>
                          <option value="super_admin">Super Admin</option>
                          <option value="admin">Admin (legacy)</option>
                        </select>
                      </td>
                      <td>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            padding: "6px 10px",
                            borderRadius: 999,
                            background:
                              managedUser.status === "blocked"
                                ? "#fee4e2"
                                : managedUser.status === "review"
                                  ? "#fff3d6"
                                  : "#eafaf0",
                            color:
                              managedUser.status === "blocked"
                                ? "#b42318"
                                : managedUser.status === "review"
                                  ? "#b54708"
                                  : "#067647",
                            fontWeight: 700,
                            fontSize: 12,
                          }}
                        >
                          {managedUser.status || "active"}
                          {managedUser.fraudFlag ? " · flagged" : ""}
                        </span>
                      </td>
                      <td>
                        {new Date(managedUser.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <button
                          className="edit-btn"
                          onClick={() => viewUserDetails(managedUser)}
                          style={{ marginRight: "5px" }}
                        >
                          View
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => handleDeleteUser(managedUser._id)}
                          disabled={
                            String(managedUser._id) ===
                            String(user?._id || user?.id)
                          }
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {selectedUser && (
          <div className="user-details-modal">
            <div className="user-details-header">
              <h2>User Details: {selectedUser.name}</h2>
              <button
                onClick={() => setSelectedUser(null)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "20px",
                  cursor: "pointer",
                  color: "#666",
                }}
              >
                ×
              </button>
            </div>

            <div className="user-details-content">
              <div className="user-info">
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                    gap: 12,
                    marginBottom: 18,
                  }}
                >
                  <div className="prediction-metric">
                    <span>Email</span>
                    <strong>{selectedUser.email}</strong>
                  </div>
                  <div className="prediction-metric">
                    <span>Role</span>
                    <strong>{selectedUser.role}</strong>
                  </div>
                  <div className="prediction-metric">
                    <span>Status</span>
                    <strong>{selectedUser.status || "active"}</strong>
                  </div>
                  <div className="prediction-metric">
                    <span>Joined</span>
                    <strong>{new Date(selectedUser.createdAt).toLocaleDateString()}</strong>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 10,
                    marginBottom: 16,
                  }}
                >
                  {[
                    { id: "overview", label: "Overview" },
                    { id: "expenses", label: "Expense tracking" },
                    { id: "offers", label: "Generated offers" },
                    { id: "activity", label: "Activity" },
                    { id: "actions", label: "Actions" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setUserDetailTab(tab.id)}
                      style={{
                        border: "1px solid #d0d5dd",
                        borderRadius: 999,
                        padding: "9px 14px",
                        background:
                          userDetailTab === tab.id ? "#111827" : "#fff",
                        color: userDetailTab === tab.id ? "#fff" : "#344054",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {userActionMessage && (
                  <div
                    style={{
                      marginBottom: 16,
                      padding: "10px 12px",
                      borderRadius: 10,
                      background: "#eef4ff",
                      color: "#1d4ed8",
                      fontWeight: 600,
                    }}
                  >
                    {userActionMessage}
                  </div>
                )}

                {userDetailTab === "overview" && (
                  <>
                    <h3>User Overview</h3>
                    {userActivities.stats && (
                      <p style={{ fontSize: 13, color: "#555" }}>
                        Interactions: {userActivities.stats.totalInteractions ?? 0} ·
                        Views: {userActivities.stats.byType?.views ?? 0} · Clicks:{" "}
                        {userActivities.stats.byType?.clicks ?? 0}
                      </p>
                    )}
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                        gap: 12,
                      }}
                    >
                      <div className="prediction-metric">
                        <span>Total spent</span>
                        <strong>₹{Math.round(userActivities.expense?.totalSpent || 0)}</strong>
                      </div>
                      <div className="prediction-metric">
                        <span>Orders</span>
                        <strong>{userActivities.expense?.orderCount ?? 0}</strong>
                      </div>
                      <div className="prediction-metric">
                        <span>Monthly pace</span>
                        <strong>₹{Math.round(userActivities.expense?.impliedMonthlyBudget || 0)}</strong>
                      </div>
                      <div className="prediction-metric">
                        <span>Visit signals</span>
                        <strong>{userActivities.expense?.visitSignals ?? 0}</strong>
                      </div>
                    </div>
                  </>
                )}

                {userDetailTab === "expenses" && (
                  <>
                    <h3>Expense Tracking</h3>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                        gap: 12,
                        marginBottom: 14,
                      }}
                    >
                      <div className="form-group">
                        <label>Report window</label>
                        <select
                          value={expenseReportOptions.reportType}
                          onChange={(e) =>
                            setExpenseReportOptions((current) => ({
                              ...current,
                              reportType: e.target.value,
                            }))
                          }
                        >
                          <option value="last_30_days">Last 30 days</option>
                          <option value="last_90_days">Last 90 days</option>
                          <option value="last_180_days">Last 180 days</option>
                          <option value="monthly">Specific month</option>
                        </select>
                      </div>
                      {expenseReportOptions.reportType === "monthly" && (
                        <>
                          <div className="form-group">
                            <label>Month</label>
                            <input
                              type="month"
                              value={`${expenseReportOptions.year}-${expenseReportOptions.month}`}
                              onChange={(e) => {
                                const [year, month] = e.target.value.split("-");
                                setExpenseReportOptions((current) => ({
                                  ...current,
                                  year,
                                  month,
                                }));
                              }}
                            />
                          </div>
                        </>
                      )}
                      <div className="form-group">
                        <label>Send via</label>
                        <select
                          value={expenseReportOptions.channel}
                          onChange={(e) =>
                            setExpenseReportOptions((current) => ({
                              ...current,
                              channel: e.target.value,
                            }))
                          }
                        >
                          <option value="preview">Preview only</option>
                          <option value="email">Email preview</option>
                          <option value="phone">Phone/SMS preview</option>
                        </select>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="apply-suggestion-btn"
                      disabled={userActionLoading}
                      onClick={generateExpenseReport}
                    >
                      {userActionLoading ? "Generating…" : "Make expense report"}
                    </button>
                    {(expenseReport || userActivities.expense) && (
                      <div
                        style={{
                          marginTop: 16,
                          padding: 14,
                          borderRadius: 12,
                          background: "#f8fafc",
                          border: "1px solid #e5e7eb",
                        }}
                      >
                        <h4 style={{ marginTop: 0 }}>
                          {expenseReport?.title || "Live expense summary"}
                        </h4>
                        <p style={{ margin: "4px 0" }}>
                          Total spent: ₹
                          {Math.round(
                            expenseReport?.totals?.totalSpent ||
                              userActivities.expense?.totalSpent ||
                              0,
                          )}{" "}
                          · Orders:{" "}
                          {expenseReport?.totals?.totalOrders ??
                            userActivities.expense?.orderCount ??
                            0}
                        </p>
                        <p style={{ margin: "4px 0" }}>
                          Average order value: ₹
                          {Math.round(
                            expenseReport?.totals?.averageOrderValue ||
                              userActivities.purchases?.averageOrderValue ||
                              0,
                          )}
                        </p>
                        <p style={{ margin: "8px 0 0", color: "#475467" }}>
                          {expenseReport?.previewMessage ||
                            userActivities.expense?.smsPreview}
                        </p>
                      </div>
                    )}
                    {userActivities.expense && (
                      <button
                        type="button"
                        className="apply-suggestion-btn"
                        style={{ marginTop: 12 }}
                        disabled={applyingKey != null}
                        onClick={() =>
                          applySuggestion(
                            selectedUser._id,
                            {
                              suggestionType: "expense_sms",
                              title: "Expense SMS",
                              description:
                                expenseReport?.previewMessage ||
                                userActivities.expense.smsPreview,
                            },
                            99,
                          )
                        }
                      >
                        Send expense summary
                      </button>
                    )}
                  </>
                )}

                {userDetailTab === "activity" && (
                  <>
                    <h3>Full User Activity</h3>
                    <div className="activity-section">
                      <h4>
                        Recent digital behaviour ({userActivities.events?.length || 0} events)
                      </h4>
                      <div className="activity-list">
                        {(userActivities.events || []).map((activity, index) => (
                          <div key={index} className="activity-item">
                            <span className="activity-type">{activity.eventType}</span>
                            <span className="activity-product">
                              {activity.productName || activity.pageUrl || "—"}
                            </span>
                            <span className="activity-time">
                              {new Date(
                                activity.timestamp || activity.createdAt,
                              ).toLocaleString()}
                            </span>
                          </div>
                        ))}
                        {(!userActivities.events || userActivities.events.length === 0) && (
                          <p>No recent activities</p>
                        )}
                      </div>
                    </div>
                    <div className="activity-section">
                      <h4>
                        Purchase history (
                        {userActivities.purchases?.totalPurchases ??
                          userActivities.purchases?.history?.length ??
                          0}{" "}
                        purchases)
                      </h4>
                      <div className="activity-list">
                        {(userActivities.purchases?.history || []).map((purchase, index) => (
                          <div key={index} className="activity-item">
                            <span className="purchase-amount">₹{purchase.totalAmount}</span>
                            <span className="purchase-items">
                              {(purchase.products || []).length} lines
                            </span>
                            <span className="purchase-time">
                              {new Date(purchase.createdAt).toLocaleString()}
                            </span>
                          </div>
                        ))}
                        {(!userActivities.purchases?.history ||
                          userActivities.purchases.history.length === 0) && (
                          <p>No purchase history</p>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {userDetailTab === "offers" && (
                  <>
                    <h3>Offer Generation for This User</h3>
                    <p style={{ color: "#667085", marginTop: 0 }}>
                      Generated from segment, purchase history, activity level, and preferred categories.
                    </p>
                    {applyMessage && (
                      <div
                        style={{
                          marginBottom: 12,
                          padding: "10px 12px",
                          borderRadius: 10,
                          background: "#eff6ff",
                          color: "#1d4ed8",
                          fontWeight: 600,
                        }}
                      >
                        {applyMessage}
                      </div>
                    )}
                    <div className="suggestions-list">
                      {aiSuggestions.length > 0 ? (
                        aiSuggestions.map((suggestion, index) => (
                          <div key={index} className="suggestion-item">
                            <div className="suggestion-content">
                              <h4>{suggestion.title}</h4>
                              <p>{suggestion.description}</p>
                              {suggestion.offer && (
                                <div className="suggestion-offer">
                                  <strong>Recommended Offer:</strong>{" "}
                                  {suggestion.offer.percentage}% off on{" "}
                                  {suggestion.offer.product}
                                </div>
                              )}
                              {suggestion.notification && (
                                <div className="suggestion-notification">
                                  <strong>Notification:</strong>{" "}
                                  {suggestion.notification.message} at{" "}
                                  {suggestion.notification.time}
                                </div>
                              )}
                            </div>
                            <button
                              type="button"
                              className="apply-suggestion-btn"
                              disabled={
                                applyingKey === `${selectedUser._id}-${index}` ||
                                !suggestion.suggestionType
                              }
                              onClick={() =>
                                applySuggestion(selectedUser._id, suggestion, index)
                              }
                            >
                              {applyingKey === `${selectedUser._id}-${index}`
                                ? "Applying…"
                                : suggestion.suggestionType
                                  ? "Apply"
                                  : "Info only"}
                            </button>
                          </div>
                        ))
                      ) : (
                        <p>No AI suggestions available. User needs more activity data.</p>
                      )}
                    </div>
                  </>
                )}

                {userDetailTab === "actions" && (
                  <>
                    <h3>Admin Actions</h3>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                        gap: 12,
                      }}
                    >
                      <button
                        type="button"
                        className="apply-suggestion-btn"
                        disabled={userActionLoading}
                        onClick={generateExpenseReport}
                      >
                        Generate expense report
                      </button>
                      <button
                        type="button"
                        className="apply-suggestion-btn"
                        disabled={userActionLoading}
                        onClick={() =>
                          updateUserStatus(
                            {
                              fraudFlag: true,
                              fraudReason:
                                "Marked by admin for unusual behavior review.",
                              status: "review",
                            },
                            "User marked for fraud review.",
                          )
                        }
                      >
                        Mark suspicious
                      </button>
                      <button
                        type="button"
                        className="apply-suggestion-btn"
                        style={{ background: "#dc2626" }}
                        disabled={userActionLoading}
                        onClick={() =>
                          updateUserStatus(
                            {
                              status: "blocked",
                              fraudFlag: true,
                              fraudReason: "Blocked by admin after review.",
                            },
                            "User blocked and marked as fraud risk.",
                          )
                        }
                      >
                        Block user
                      </button>
                      <button
                        type="button"
                        className="apply-suggestion-btn"
                        style={{ background: "#1d4ed8" }}
                        disabled={userActionLoading}
                        onClick={() =>
                          updateUserStatus(
                            { status: "active", fraudFlag: false, fraudReason: "" },
                            "User restored to active status.",
                          )
                        }
                      >
                        Restore active
                      </button>
                    </div>
                    <div
                      style={{
                        marginTop: 16,
                        padding: 14,
                        border: "1px solid #e5e7eb",
                        borderRadius: 12,
                        background: "#fafafa",
                      }}
                    >
                      <strong>Current review note:</strong>{" "}
                      {selectedUser.fraudReason || "No fraud or risk note added yet."}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "predictions" && (
          <div className="analytics">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                marginBottom: 20,
                flexWrap: "wrap",
              }}
            >
              <div>
                <h2 style={{ marginBottom: 6 }}>Product Expiry Prediction</h2>
                <div style={{ color: "#667085" }}>
                  Batch-level risk scoring, waste probability, and recommended actions.
                </div>
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={fetchExpiryPredictions}
                  style={{
                    border: "1px solid #d0d5dd",
                    background: "#fff",
                    borderRadius: 10,
                    padding: "10px 14px",
                    cursor: "pointer",
                    fontWeight: 700,
                  }}
                >
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={runExpiryPrediction}
                  disabled={predictionsLoading}
                  style={{
                    border: "none",
                    background: "#111827",
                    color: "#fff",
                    borderRadius: 10,
                    padding: "10px 14px",
                    cursor: "pointer",
                    fontWeight: 700,
                  }}
                >
                  {predictionsLoading ? "Running..." : "Run Prediction"}
                </button>
              </div>
            </div>

            {predictionMessage && (
              <div
                style={{
                  marginBottom: 18,
                  padding: 14,
                  borderRadius: 12,
                  background: "#eefaf2",
                  color: "#11643a",
                  fontWeight: 600,
                }}
              >
                {predictionMessage}
              </div>
            )}

            <div className="stats-grid" style={{ marginBottom: 24 }}>
              <div
                className={`stat-card interactive ${predictionFilter === "ALL" ? "selected" : ""}`}
                onClick={() => setPredictionFilter("ALL")}
              >
                <h3>Total Batches</h3>
                <p className="stat-number">
                  {predictionsData.summary?.total_batches || 0}
                </p>
              </div>
              <div
                className={`stat-card interactive ${predictionFilter === "HIGH" ? "selected" : ""}`}
                onClick={() => setPredictionFilter("HIGH")}
              >
                <h3>High Risk</h3>
                <p className="stat-number">
                  {predictionsData.summary?.high_risk || 0}
                </p>
              </div>
              <div
                className={`stat-card interactive ${predictionFilter === "MEDIUM" ? "selected" : ""}`}
                onClick={() => setPredictionFilter("MEDIUM")}
              >
                <h3>Medium Risk</h3>
                <p className="stat-number">
                  {predictionsData.summary?.medium_risk || 0}
                </p>
              </div>
              <div
                className={`stat-card interactive ${predictionFilter === "ACTION_REQUIRED" ? "selected" : ""}`}
                onClick={() => setPredictionFilter("ACTION_REQUIRED")}
              >
                <h3>Actions Required</h3>
                <p className="stat-number">{predictionActionsRequired}</p>
              </div>
            </div>

            <div className="analytics-grid">
              <div className="analytics-card">
                <h3>High Priority Alerts</h3>
                {(predictionsData.alerts || []).length > 0 ? (
                  predictionsData.alerts.map((alert) => (
                    <button
                      key={alert}
                      type="button"
                      className="prediction-alert-btn"
                      onClick={() => openPredictionFromAlert(alert)}
                      style={{
                        padding: "10px 0",
                        borderBottom: "1px solid #e5e7eb",
                        color: "#b42318",
                        fontSize: 14,
                      }}
                    >
                      {alert}
                    </button>
                  ))
                ) : (
                  <div style={{ color: "#667085" }}>
                    No critical expiry alerts right now.
                  </div>
                )}
              </div>
              <div className="analytics-card">
                <h3>Risk Distribution</h3>
                <div className="category-stats">
                  {[
                    ["LOW", predictionsData.summary?.low_risk || 0],
                    ["MEDIUM", predictionsData.summary?.medium_risk || 0],
                    ["HIGH", predictionsData.summary?.high_risk || 0],
                  ].map(([label, count]) => (
                    <button
                      key={label}
                      type="button"
                      className={`category-stat prediction-risk-btn ${
                        predictionFilter === label ? "active" : ""
                      }`}
                      onClick={() => setPredictionFilter(label)}
                    >
                      <span>{label}</span>
                      <span>{count} batches</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="analytics-card prediction-detail-panel" style={{ marginTop: 24 }}>
              <div className="prediction-detail-header">
                <div>
                  <h3 style={{ margin: "0 0 6px" }}>
                    {selectedPrediction
                      ? `${selectedPrediction.product_name} · ${selectedPrediction.batch_id}`
                      : "Expiry AI detail"}
                  </h3>
                  <div style={{ color: "#667085", fontSize: 14 }}>
                    {selectedPrediction
                      ? getPredictionReason(selectedPrediction)
                      : "Tap any alert, risk tile, or batch row to inspect the expiry reason, urgency, and AI action plan."}
                  </div>
                </div>
                <div className="prediction-filter-badge">
                  Showing {filteredPredictions.length} batch
                  {filteredPredictions.length === 1 ? "" : "es"} · {predictionFilter}
                </div>
              </div>

              {selectedPrediction && (
                <div className="prediction-detail-grid">
                  <div className="prediction-metric">
                    <span>Status</span>
                    <strong>{selectedPrediction.risk_level}</strong>
                  </div>
                  <div className="prediction-metric">
                    <span>Days left</span>
                    <strong>{selectedPrediction.days_left}</strong>
                  </div>
                  <div className="prediction-metric">
                    <span>Predicted sales</span>
                    <strong>{selectedPrediction.predicted_sales_till_expiry}</strong>
                  </div>
                  <div className="prediction-metric">
                    <span>Waste risk</span>
                    <strong>{selectedPrediction.waste_probability_percent}%</strong>
                  </div>
                  <div className="prediction-metric full">
                    <span>Recommended action</span>
                    <strong>{selectedPrediction.recommended_action}</strong>
                  </div>
                  <div className="prediction-metric full">
                    <span>AI quick-sale plan</span>
                    <strong>{getPredictionOfferPlan(selectedPrediction)}</strong>
                  </div>
                </div>
              )}
            </div>

            <div className="analytics-card" style={{ marginTop: 24 }}>
              <div
                style={{
                  marginBottom: 14,
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                <h3 style={{ margin: 0 }}>Batch Predictions</h3>
                <div style={{ color: "#667085", fontSize: 13 }}>
                  Click any batch to inspect expiry reasoning and action ideas.
                </div>
              </div>
              <div className="products-table">
                <table>
                  <thead>
                    <tr>
                      <th>SKU</th>
                      <th>Product</th>
                      <th>Batch</th>
                      <th>Days Left</th>
                      <th>Avg Daily Sales</th>
                      <th>Predicted Sales</th>
                      <th>Waste %</th>
                      <th>Risk</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPredictions.map((item) => (
                      <tr
                        key={`${item.sku_id}-${item.batch_id}`}
                        className={`clickable-row ${
                          selectedPrediction?.batch_id === item.batch_id &&
                          selectedPrediction?.sku_id === item.sku_id
                            ? "selected-row"
                            : ""
                        }`}
                        onClick={() => openPredictionDetail(item)}
                      >
                        <td>{item.sku_id}</td>
                        <td>{item.product_name}</td>
                        <td>{item.batch_id}</td>
                        <td>{item.days_left}</td>
                        <td>{item.avg_daily_sales}</td>
                        <td>{item.predicted_sales_till_expiry}</td>
                        <td>{item.waste_probability_percent}%</td>
                        <td>{item.risk_level}</td>
                        <td>{item.recommended_action}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!predictionsLoading &&
                  filteredPredictions.length === 0 && (
                    <div style={{ padding: 12, color: "#667085" }}>
                      No prediction results in this filter yet. Try another risk view or run the prediction job again.
                    </div>
                  )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "batches" && (
          <div className="analytics">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                marginBottom: 20,
                flexWrap: "wrap",
              }}
            >
              <div>
                <h2 style={{ marginBottom: 6 }}>Inventory Batches</h2>
                <div style={{ color: "#667085" }}>
                  Manage batch-level stock, manufacturing dates, and expiry windows.
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetBatchForm();
                  fetchInventoryBatches();
                }}
                style={{
                  border: "1px solid #d0d5dd",
                  background: "#fff",
                  borderRadius: 10,
                  padding: "10px 14px",
                  cursor: "pointer",
                  fontWeight: 700,
                }}
              >
                Refresh
              </button>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(320px, 420px) minmax(0, 1fr)",
                gap: 20,
                alignItems: "start",
              }}
            >
              <div className="analytics-card">
                <h3>{editingBatch ? "Edit Batch" : "Add Batch"}</h3>
                {batchMessage && (
                  <div
                    style={{
                      marginBottom: 16,
                      padding: 12,
                      borderRadius: 10,
                      background: "#eefaf2",
                      color: "#11643a",
                      fontWeight: 600,
                    }}
                  >
                    {batchMessage}
                  </div>
                )}
                <form onSubmit={handleBatchSubmit}>
                  <div className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
                    {!editingBatch && (
                      <div className="form-group">
                        <label>Product</label>
                        <select
                          value={batchForm.product_id}
                          onChange={(e) =>
                            setBatchForm({ ...batchForm, product_id: e.target.value })
                          }
                          required
                        >
                          <option value="">Select a product</option>
                          {products.map((product) => (
                            <option key={product.id} value={product._id}>
                              {product.name} ({product.cat})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    {!editingBatch && (
                      <div className="form-group">
                        <label>Batch ID</label>
                        <input
                          type="text"
                          value={batchForm.batch_id}
                          onChange={(e) =>
                            setBatchForm({ ...batchForm, batch_id: e.target.value })
                          }
                          placeholder="Optional - auto-generated if left blank"
                        />
                      </div>
                    )}
                    <div className="form-group">
                      <label>Manufacturing Date</label>
                      <input
                        type="date"
                        value={batchForm.manufacturing_date}
                        onChange={(e) =>
                          setBatchForm({
                            ...batchForm,
                            manufacturing_date: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Expiry Date</label>
                      <input
                        type="date"
                        value={batchForm.expiry_date}
                        onChange={(e) =>
                          setBatchForm({ ...batchForm, expiry_date: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Stock Quantity</label>
                      <input
                        type="number"
                        min="0"
                        value={batchForm.stock_quantity}
                        onChange={(e) =>
                          setBatchForm({
                            ...batchForm,
                            stock_quantity: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Price</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={batchForm.price}
                        onChange={(e) =>
                          setBatchForm({ ...batchForm, price: e.target.value })
                        }
                        required
                      />
                    </div>
                  </div>
                  <div className="form-actions">
                    <button type="submit" disabled={batchLoading}>
                      {batchLoading
                        ? "Saving..."
                        : editingBatch
                          ? "Update Batch"
                          : "Create Batch"}
                    </button>
                    <button type="button" onClick={resetBatchForm}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>

              <div className="analytics-card">
                <h3>Existing Batches</h3>
                <div className="products-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Batch</th>
                        <th>Product</th>
                        <th>Expiry</th>
                        <th>Stock</th>
                        <th>Price</th>
                        <th>Source</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {batchesData.map((batch) => (
                        <tr key={batch.batch_id}>
                          <td>{batch.batch_id}</td>
                          <td>{batch.product_name}</td>
                          <td>
                            {new Date(batch.expiry_date).toLocaleDateString()}
                          </td>
                          <td>{batch.stock_quantity}</td>
                          <td>₹{batch.price}</td>
                          <td>{batch.source}</td>
                          <td>
                            <button
                              className="edit-btn"
                              onClick={() => startEditingBatch(batch)}
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!batchLoading && batchesData.length === 0 && (
                    <div style={{ padding: 12, color: "#667085" }}>
                      No inventory batches found.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "analytics" && (
          <div className="analytics">
            <h2>Analytics Dashboard</h2>
            <div className="analytics-grid">
              <div className="analytics-card">
                <h3>Products by Category</h3>
                <div className="category-stats">
                  {categoryBreakdown.map(([category, count]) => (
                    <div
                      key={category}
                      className="category-stat"
                      onClick={() =>
                        setAnalyticsFilter({ type: "category", value: category })
                      }
                      style={{ cursor: "pointer" }}
                    >
                      <span>{category}</span>
                      <span>{count} products</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="analytics-card">
                <h3>Price Range Distribution</h3>
                <div className="price-stats">
                  {priceBreakdown.map((range) => (
                    <div
                      key={range.label}
                      className="price-stat"
                      onClick={() =>
                        setAnalyticsFilter({ type: "price", value: range.label })
                      }
                      style={{ cursor: "pointer" }}
                    >
                      <span>{range.label}</span>
                      <span>{products.filter(range.match).length}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="analytics-card" style={{ marginTop: 24 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  marginBottom: 14,
                }}
              >
                <h3 style={{ margin: 0 }}>
                  Filtered Items{" "}
                  {analyticsFilter.value ? `- ${analyticsFilter.value}` : ""}
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setAnalyticsFilter({ type: "category", value: null })
                  }
                  style={{
                    border: "1px solid #e5e7eb",
                    background: "#fff",
                    borderRadius: 10,
                    padding: "8px 12px",
                    cursor: "pointer",
                  }}
                >
                  Clear
                </button>
              </div>
              <div className="products-table">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Discount</th>
                      <th>Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analyticsItems.slice(0, 16).map((product) => (
                      <tr key={product.id}>
                        <td>{product.name}</td>
                        <td>{product.cat}</td>
                        <td>₹{product.price}</td>
                        <td>{product.disc || 0}%</td>
                        <td>{product.rating || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="user-details-modal" onClick={() => setSelectedOrder(null)}>
          <div onClick={(e) => e.stopPropagation()}>
            <div className="user-details-header">
              <div>
                <h2 style={{ margin: 0 }}>
                  Order #{String(selectedOrder._id).slice(-6).toUpperCase()}
                </h2>
                <div style={{ color: "#667085", marginTop: 6 }}>
                  {selectedOrder.email || selectedOrder.userId?.email || "—"} ·{" "}
                  {new Date(selectedOrder.createdAt).toLocaleString()}
                </div>
              </div>
              <button type="button" onClick={() => setSelectedOrder(null)}>
                Close
              </button>
            </div>

            {orderActionMessage && (
              <div
                style={{
                  marginBottom: 16,
                  padding: 12,
                  borderRadius: 10,
                  background: "#eefaf2",
                  color: "#11643a",
                  fontWeight: 600,
                }}
              >
                {orderActionMessage}
              </div>
            )}

            <div className="stats-grid" style={{ marginBottom: 20 }}>
              <div className="stat-card">
                <h3>Amount</h3>
                <p className="stat-number">₹{Math.round(selectedOrder.totalAmount || 0)}</p>
              </div>
              <div className="stat-card">
                <h3>Status</h3>
                <p className="stat-number" style={{ textTransform: "capitalize" }}>
                  {selectedOrder.status}
                </p>
              </div>
              <div className="stat-card">
                <h3>Items</h3>
                <p className="stat-number">
                  {(selectedOrder.products || []).reduce(
                    (sum, item) => sum + Number(item.quantity || 0),
                    0,
                  )}
                </p>
              </div>
            </div>

            <div className="analytics-card" style={{ marginBottom: 20 }}>
              <h3 style={{ marginTop: 0 }}>Order items</h3>
              <div className="products-table">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Qty</th>
                      <th>Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedOrder.products || []).map((item, index) => (
                      <tr key={`${item.productId}-${index}`}>
                        <td>{item.productName}</td>
                        <td>{item.category || "—"}</td>
                        <td>{item.quantity}</td>
                        <td>₹{Math.round(item.price || 0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="analytics-grid" style={{ marginBottom: 20 }}>
              <div className="analytics-card">
                <h3 style={{ marginTop: 0 }}>Delivery</h3>
                <p style={{ margin: "8px 0" }}>
                  {selectedOrder.shippingAddress?.line1 || "No address"}
                </p>
                <p style={{ margin: "8px 0", color: "#667085" }}>
                  {selectedOrder.shippingAddress?.city || "—"} ·{" "}
                  {selectedOrder.shippingAddress?.pincode || "—"}
                </p>
              </div>
              <div className="analytics-card">
                <h3 style={{ marginTop: 0 }}>Payment</h3>
                <p style={{ margin: "8px 0" }}>
                  Method: {selectedOrder.paymentMethod || "cod"}
                </p>
                <p style={{ margin: "8px 0", color: "#667085" }}>
                  Delivery fee: ₹{Math.round(selectedOrder.deliveryFee || 0)}
                </p>
              </div>
            </div>

            <div className="form-actions">
              {selectedOrder.status === "pending" && (
                <button
                  type="button"
                  onClick={() => updateOrderStatus(selectedOrder._id, "processing")}
                >
                  Mark Processing
                </button>
              )}
              {selectedOrder.status === "processing" && (
                <button
                  type="button"
                  onClick={() => updateOrderStatus(selectedOrder._id, "shipped")}
                >
                  Mark Shipped
                </button>
              )}
              {selectedOrder.status === "shipped" && (
                <button
                  type="button"
                  onClick={() => updateOrderStatus(selectedOrder._id, "delivered")}
                >
                  Mark Delivered
                </button>
              )}
              {["pending", "processing", "shipped"].includes(selectedOrder.status) && (
                <button
                  type="button"
                  onClick={() => updateOrderStatus(selectedOrder._id, "cancelled")}
                >
                  Cancel Order
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
