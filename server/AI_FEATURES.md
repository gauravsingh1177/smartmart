# 🤖 SmartMart AI Features Documentation

## Overview
This document describes all AI-powered features integrated into the SmartMart e-commerce platform.

---

## 1. **Automated Behavior Tracking & Digital Heatmap**

### What It Does
- Automatically tracks user interactions (clicks, hovers, scrolls, views)
- Creates a digital heatmap showing which products get the most attention
- Identifies "hot" (high-traffic) and "cold" (low-traffic) product areas
- Captures user behavior: device type, time spent, scroll depth

### How It Works
```
User visits SmartMart
→ BehaviorTracker script initializes
→ All interactions are logged
→ Data sent to /api/analytics/track-behavior
→ ProductAnalytics updated in real-time
→ Admin sees heatmap in AI Analytics dashboard
```

### Key Data Points
- **View Count**: How many times a product is viewed
- **Click Count**: How many times a product is clicked
- **Hover Time**: How long users hover over a product
- **Scroll Depth**: How far down the page users scroll
- **Conversion Rate**: Views → Purchases ratio

### Admin Access
Navigate to: **Admin Panel → 🤖 AI Analytics → Heatmap**

Identifies products as:
- 🔴 **HOT** (>100 clicks) - Trending products
- 🟡 **WARM** (50-100 clicks) - Moderately popular
- 🔵 **COLD** (<50 clicks) - Needs repositioning

---

## 2. **Predictive Demand Forecasting**

### What It Does
- Predicts future product demand based on historical sales
- Identifies seasonal trends and patterns
- Forecasts stockout and waste risks
- Recommends optimal inventory levels

### How It Works
```
Historical Sales Data
→ Analyze trends & patterns
→ Apply forecasting model
→ Predict demand for next 12 weeks
→ Calculate stockout/waste risk
→ Generate recommendations
```

### Risk Levels
- **Stockout Risk**: Likelihood of running out of stock
  - HIGH: Order immediately
  - MEDIUM: Order this week
  - LOW: Monitor

- **Waste Risk**: Likelihood of product expiry
  - HIGH: Mark for discount (expiry coming)
  - MEDIUM: Monitor closely
  - LOW: Standard management

### Admin Access
Navigate to: **Admin Panel → 🤖 AI Analytics → Inventory Forecast**

---

## 3. **Customer Behavior Segmentation**

### What It Does
- Automatically categorizes customers into 7 segments
- Calculates segment scores and lifetime value
- Identifies churn risk customers
- Recommends personalized offers

### Customer Segments

| Segment | Criteria | Characteristics |
|---------|----------|-----------------|
| **VIP** | High lifetime value | Best customers, frequent buyers, high spend |
| **Frequent Buyer** | Multiple purchases | Regular customers, consistent spend |
| **Deal Chaser** | High discount usage | Price-sensitive, respond to offers |
| **Browser** | High views, low purchases | Research-focused, needs incentive |
| **At-Risk** | Inactive recently | Churn likely, needs re-engagement |
| **New** | Recent registration | First-time buyers, building loyalty |
| **Inactive** | No recent activity | Dormant accounts, needs activation |

### Calculations
```
Lifetime Value = Total Spend
Purchase Frequency = Orders / Days as Customer
Engagement Score = Views + Clicks + Purchases
Churn Risk = Days Since Last Purchase / Average Purchase Interval
Segment Score = Weighted combination of all metrics
```

### Admin Access
Navigate to: **Admin Panel → 🤖 AI Analytics → Customer Segments**

---

## 4. **Personalized Marketing Automation**

### What It Does
- Automatically triggers targeted marketing based on customer behavior
- Sends personalized emails/SMS
- Generates custom offers based on segment
- Tracks campaign performance

### Automation Triggers

1. **Abandoned Cart**
   - **Trigger**: Item added to cart but not purchased
   - **Action**: Send reminder email within 2 hours
   - **Offer**: 10-15% discount

2. **Product Recommendation**
   - **Trigger**: Viewed similar products
   - **Action**: "Customers who viewed X also bought Y"
   - **Offer**: Bundle discount

3. **Personalized Offer**
   - **Trigger**: Customer segment identified
   - **Action**: Segment-specific offer
   - **Examples**:
     - VIP: Exclusive early access to new products
     - Deal Chaser: Flash sale notifications
     - New: Welcome offer (15% off first order)
     - At-Risk: Win-back offer (20% off)

4. **Birthday Offer**
   - **Trigger**: Customer birthday
   - **Action**: Special birthday discount
   - **Offer**: 20% off + free shipping

5. **Milestone**
   - **Trigger**: Customer reaches spending milestone ($500, $1000, etc.)
   - **Action**: Tier upgrade notification
   - **Offer**: VIP status, exclusive benefits

### Campaign Performance Tracking
- Open Rate: % of emails opened
- Click Rate: % of clicks from opens
- Conversion Rate: % who made purchase
- ROI: Revenue generated vs cost

### Admin Access
Navigate to: **Admin Panel → 🤖 AI Analytics → Marketing Campaigns**

---

## 5. **Product Analytics & Performance Tracking**

### What It Does
- Tracks real-time product metrics
- Calculates conversion rates
- Identifies trending vs declining products
- Provides recommendations for optimization

### Metrics Tracked

```
Product Analytics = {
  viewCount,           // Total page views
  clickCount,          // Total product clicks
  purchaseCount,       // Total purchases
  uniqueVisitors,      // Unique users
  conversionRate,      // (Purchases / Views) * 100
  averageTimeSpent,    // Avg seconds viewing
  bounceRate,          // % who leave without action
  revenue,             // Total sales revenue
  trend,               // trending, stable, declining
  seasonalDemand       // high, medium, low
}
```

### Trend Classification
- **Trending** 📈: Increasing views/sales
- **Stable** ➡️: Consistent performance
- **Declining** 📉: Decreasing views/sales

### Admin Access
Navigate to: **Admin Panel → 🤖 AI Analytics → Dashboard**

---

## 6. **Purchase History & Customer Insights**

### What It Does
- Maintains detailed purchase history for each customer
- Calculates customer lifetime value
- Identifies preferred categories
- Provides personalized recommendations

### Data Collected Per Customer
```
PurchaseHistory = {
  totalPurchases,     // Number of orders
  totalSpent,         // Lifetime spending
  averageOrderValue,  // Avg $ per order
  preferredCategories, // Top categories
  visitCount,         // Store visits
  purchaseFrequency,  // frequent, occasional, rare
  lastPurchaseDate,   // When they last bought
}
```

### Use Cases
- **Personalized Homepage**: Show preferred categories first
- **Recommendations**: "You usually buy X, here's Y"
- **Smart Discounts**: Offer discounts on categories they buy
- **Churn Prevention**: Offer incentives before customer becomes inactive

### API Endpoint
```
GET /api/analytics/purchase-history/:userId
GET /api/analytics/recommendations/:userId
```

---

## 7. **Dashboard Summary & Quick Stats**

### What It Does
- Provides overview of all AI metrics
- Highlights problems needing attention
- Shows business KPIs
- Enables quick decision-making

### Key Dashboard Metrics
- **Total Products**: Active product count
- **Total Customers**: Registered customers
- **At-Risk Customers**: Churn-likely count
- **High Stockout Risk**: Products to reorder
- **Active Campaigns**: Running marketing campaigns
- **Avg Conversion Rate**: Overall store performance

### Admin Access
Navigate to: **Admin Panel → 🤖 AI Analytics → Dashboard**

---

## API Reference

### 1. Track User Behavior
```
POST /api/analytics/track-behavior
Body: {
  eventType: "view|click|hover|scroll",
  productId: 1,
  productName: "Product Name",
  category: "Electronics",
  timeSpent: 30,
  scrollDepth: 75,
  deviceType: "desktop"
}
```

### 2. Get Heatmap Data
```
GET /api/analytics/heatmap
Response: Array of products with hotness levels
```

### 3. Get Customer Segments
```
GET /api/analytics/customer-segments
Response: {
  totalCustomers,
  bySegment: { VIP, frequent_buyer, ... },
  segments: [...]
}
```

### 4. Get Inventory Forecasts
```
GET /api/analytics/inventory-forecasts
Response: {
  totalProducts,
  riskSummary: { highStockoutRisk, highWasteRisk },
  forecasts: [...]
}
```

### 5. Get Dashboard Summary
```
GET /api/analytics/dashboard-summary
(Admin only)
Response: {
  totalProducts,
  totalCustomers,
  atRiskCustomers,
  highStockoutRisk,
  activeCampaigns,
  avgConversionRate
}
```

### 6. Get Product Analytics
```
GET /api/analytics/product-analytics
Response: Array of products with detailed metrics
```

### 7. Get Customer Purchase History
```
GET /api/analytics/purchase-history/:userId
Response: {
  totalPurchases,
  totalSpent,
  averageOrderValue,
  preferredCategories,
  history: [...]
}
```

### 8. Get Personalized Recommendations
```
GET /api/analytics/recommendations/:userId
Response: {
  segment,
  recommendedOffers: [...],
  nextAction,
  preferredCategories
}
```

### 9. Get Behavior Stats
```
GET /api/analytics/behavior-stats/:userId
Response: {
  totalInteractions,
  byType: { views, clicks, hovers, scrolls },
  averageTimeSpent,
  topCategories,
  topProducts
}
```

### 10. Get Marketing Campaigns
```
GET /api/analytics/marketing-campaigns
(Admin only)
Response: Array of campaigns with performance data
```

### 11. Create Marketing Campaign
```
POST /api/analytics/marketing-campaigns
Body: {
  campaignName,
  campaignType,
  targetSegments,
  message: { subject, body, cta, channel },
  offer: { type, value },
  status,
  startDate,
  endDate
}
```

---

## Database Models

### 1. CustomerBehavior
```javascript
{
  userId,
  email,
  eventType,
  productId,
  productName,
  category,
  timeSpent,
  scrollDepth,
  deviceType,
  pageUrl,
  timestamp
}
```

### 2. PurchaseHistory
```javascript
{
  userId,
  email,
  products: [],
  totalAmount,
  totalDiscount,
  status,
  visitCount,
  averageSpend,
  purchaseFrequency
}
```

### 3. ProductAnalytics
```javascript
{
  productId,
  productName,
  category,
  viewCount,
  clickCount,
  purchaseCount,
  conversionRate,
  trend,
  seasonalDemand,
  weeklyStats,
  monthlyStats
}
```

### 4. CustomerSegment
```javascript
{
  userId,
  email,
  segment,
  segmentScore,
  lifetimeValue,
  purchaseCount,
  churnRisk,
  recommendedOffers,
  nextBestAction
}
```

### 5. InventoryForecast
```javascript
{
  productId,
  productName,
  currentStock,
  forecastedDemand,
  stockoutRisk,
  wasteRisk,
  recommendedOrder
}
```

### 6. MarketingAutomation
```javascript
{
  campaignId,
  campaignName,
  campaignType,
  targetSegments,
  triggerCondition,
  message,
  offer,
  status,
  targetAudience,
  performance
}
```

---

## Implementation Flow

### For Customers
1. Customer visits SmartMart
2. BehaviorTracker initializes silently
3. All interactions tracked automatically
4. Customer data collected in real-time
5. AI models analyze behavior
6. Personalized recommendations generated
7. Targeted offers sent automatically

### For Admins
1. Login to Admin Panel
2. Click "🤖 AI Analytics" button
3. View real-time metrics and recommendations
4. Make data-driven business decisions
5. Create targeted marketing campaigns
6. Optimize inventory based on forecasts
7. Monitor campaign performance

---

## Best Practices

### For Optimal AI Insights
1. **Keep Data Fresh**: Ensure regular data imports
2. **Monitor Trends**: Check dashboard weekly
3. **Act on Alerts**: Address stockout/churn alerts promptly
4. **Test Offers**: A/B test different marketing messages
5. **Optimize Layout**: Move products based on heatmap
6. **Personalize**: Use segment data for targeted experiences

### For Customer Privacy
- Anonymous tracking by default
- User data encrypted in storage
- GDPR compliant data handling
- User consent for email/SMS
- Easy data export/deletion options

---

## Future Enhancements

- [ ] Real-time recommendation engine on product pages
- [ ] Chatbot for personalized customer support
- [ ] Image recognition for visual search
- [ ] Voice-based shopping
- [ ] Predictive price optimization
- [ ] Competitor price monitoring
- [ ] Stock sync with physical stores (if applicable)
- [ ] Advanced ML models (LSTM, XGBoost)
- [ ] Natural language processing for reviews
- [ ] Sentiment analysis from customer feedback

---

## Support & Questions

For issues or questions about AI features, contact the development team or check the API documentation above.

**Last Updated**: April 20, 2026
**Version**: 1.0.0
