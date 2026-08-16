import PurchaseHistory from "../models/PurchaseHistory.js";
import Product from "../models/Product.js";
import { apriori } from "./mlUtils.js";

export async function getMarketBasketRecommendations(limit = 12) {
  const orders = await PurchaseHistory.find({ status: { $ne: "cancelled" } })
    .select("products")
    .limit(500)
    .lean();

  const baskets = orders
    .map((order) =>
      (order.products || [])
        .map((line) => line.productName)
        .filter(Boolean),
    )
    .filter((basket) => basket.length >= 2);

  const rules = apriori(baskets, 0.03, 0.25);

  const bundles = [];
  const seen = new Set();

  for (const rule of rules) {
    const key = `${rule.antecedent}|${rule.consequent}`;
    if (seen.has(key)) continue;
    seen.add(key);
    bundles.push({
      type: "frequently_bought_together",
      primary: rule.antecedent,
      recommended: rule.consequent,
      support: rule.support,
      confidence: rule.confidence,
      message: `Customers who buy ${rule.antecedent} also buy ${rule.consequent} (${rule.confidence}% confidence).`,
    });
    if (bundles.length >= limit) break;
  }

  if (!bundles.length) {
    const topProducts = await Product.find()
      .sort({ reviews: -1 })
      .limit(4)
      .select("name cat")
      .lean();
    if (topProducts.length >= 2) {
      bundles.push({
        type: "starter_bundle",
        primary: topProducts[0].name,
        recommended: topProducts[1].name,
        support: 0,
        confidence: 0,
        message: `Suggested bundle: ${topProducts[0].name} + ${topProducts[1].name} (${topProducts[0].cat} category pair).`,
      });
    }
  }

  return {
    algorithm: "apriori",
    ruleCount: rules.length,
    bundles,
    crossSell: bundles.slice(0, 6),
    upsell: bundles
      .filter((b) => b.confidence >= 40)
      .slice(0, 4)
      .map((b) => ({
        ...b,
        type: "upsell",
        message: `Upsell ${b.recommended} when customer adds ${b.primary}.`,
      })),
  };
}
