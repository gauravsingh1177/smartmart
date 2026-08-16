// Utility to track user behavior and send to analytics
export class BehaviorTracker {
  constructor() {
    this.isTracking = false;
    this.currentProduct = null;
    this.sessionStart = Date.now();
    this.hoverTimeout = null;
    this.lastPagePath = null;
  }

  initialize() {
    if (typeof window === "undefined") return;

    this.isTracking = true;

    this.trackPageView(window.location.pathname);

    document.addEventListener("click", (e) => this.handleClick(e));
    document.addEventListener("mouseover", (e) => this.handleHover(e));
    document.addEventListener(
      "scroll",
      this.debounce(() => this.trackScroll(), 1000),
    );

    window.addEventListener("beforeunload", () => this.trackSessionEnd());
  }

  trackVirtualPage(page, activeTab = "all") {
    const path = BehaviorTracker.buildAppPath(page, activeTab);
    if (path === this.lastPagePath) return;
    this.lastPagePath = path;
    this.trackPageView(path);
  }

  static buildAppPath(page, activeTab = "all") {
    if (page === "home") {
      return activeTab === "all" ? "/app/home" : `/app/home/${activeTab}`;
    }
    if (page === "collection") return "/app/collection";
    if (page === "admin") return "/app/admin";
    if (page === "ai-analytics") return "/app/ai-analytics";
    return `/app/${page}`;
  }

  trackPageView(pageUrl = window.location.pathname) {
    this.sendAnalytics({
      eventType: "view",
      pageUrl,
      timeSpent: 0,
    });
  }

  handleClick(event) {
    const target = event.target.closest("[data-product-id]");
    if (target) {
      const productId = target.getAttribute("data-product-id");
      const productName = target.getAttribute("data-product-name");
      const category = target.getAttribute("data-category");

      this.sendAnalytics({
        eventType: "click",
        productId: parseInt(productId, 10),
        productName,
        category,
        pageUrl: this.lastPagePath || window.location.pathname,
      });
    }
  }

  handleHover(event) {
    const target = event.target.closest("[data-product-id]");
    if (target) {
      clearTimeout(this.hoverTimeout);
      this.hoverTimeout = setTimeout(() => {
        const productId = target.getAttribute("data-product-id");
        const productName = target.getAttribute("data-product-name");
        const category = target.getAttribute("data-category");

        this.sendAnalytics({
          eventType: "hover",
          productId: parseInt(productId, 10),
          productName,
          category,
          pageUrl: this.lastPagePath || window.location.pathname,
          timeSpent: 2,
        });
      }, 2000);
    }
  }

  trackScroll() {
    const scrollDepth =
      (window.scrollY /
        (document.documentElement.scrollHeight - window.innerHeight)) *
      100;

    this.sendAnalytics({
      eventType: "scroll",
      scrollDepth: Math.round(scrollDepth),
      pageUrl: this.lastPagePath || window.location.pathname,
    });
  }

  trackSessionEnd() {
    const timeSpent = Math.round((Date.now() - this.sessionStart) / 1000);

    this.sendAnalytics({
      eventType: "session_end",
      timeSpent,
      pageUrl: this.lastPagePath || window.location.pathname,
    });
  }

  sendAnalytics(data) {
    const token = localStorage.getItem("smartmart_token");

    fetch("/api/analytics/track-behavior", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify({
        ...data,
        deviceType: this.getDeviceType(),
      }),
    }).catch((error) => console.log("Analytics tracking:", error.message));
  }

  getDeviceType() {
    const width = window.innerWidth;
    if (width <= 768) return "mobile";
    if (width <= 1024) return "tablet";
    return "desktop";
  }

  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }
}

const tracker = new BehaviorTracker();
if (typeof window !== "undefined") {
  tracker.initialize();
  window.smartmartTrackPage = (page, activeTab) =>
    tracker.trackVirtualPage(page, activeTab);
}

export default tracker;
