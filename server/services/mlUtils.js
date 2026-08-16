function euclidean(a, b) {
  const left = Array.isArray(a) ? a : [];
  const right = Array.isArray(b) ? b : [];
  const dims = Math.max(left.length, right.length);
  let sum = 0;
  for (let i = 0; i < dims; i += 1) {
    const lv = Number(left[i] ?? 0);
    const rv = Number(right[i] ?? 0);
    sum += (lv - rv) ** 2;
  }
  return Math.sqrt(sum);
}

export function kMeansClustering(points, k = 4, maxIterations = 25) {
  const safePoints = (points || [])
    .filter((point) => Array.isArray(point) && point.length > 0)
    .map((point) => point.map((value) => Number(value ?? 0)));

  if (!safePoints.length) return { clusters: [], centroids: [], labels: [] };

  const dims = safePoints[0].length;
  const clusterCount = Math.max(1, Math.min(k, safePoints.length));
  let centroids = safePoints.slice(0, clusterCount).map((p) => [...p]);
  while (centroids.length < clusterCount) {
    centroids.push(new Array(dims).fill(0));
  }
  let labels = new Array(safePoints.length).fill(0);

  for (let iter = 0; iter < maxIterations; iter += 1) {
    const sums = Array.from({ length: clusterCount }, () => new Array(dims).fill(0));
    const counts = new Array(clusterCount).fill(0);
    let changed = false;

    for (let i = 0; i < safePoints.length; i += 1) {
      let best = 0;
      let bestDist = Infinity;
      for (let c = 0; c < clusterCount; c += 1) {
        const dist = euclidean(safePoints[i], centroids[c]);
        if (dist < bestDist) {
          bestDist = dist;
          best = c;
        }
      }
      if (labels[i] !== best) changed = true;
      labels[i] = best;
      counts[best] += 1;
      for (let d = 0; d < dims; d += 1) sums[best][d] += safePoints[i][d];
    }

    for (let c = 0; c < clusterCount; c += 1) {
      if (counts[c] > 0) {
        centroids[c] = sums[c].map((v) => v / counts[c]);
      } else if (safePoints[c]) {
        centroids[c] = [...safePoints[c]];
      }
    }
    if (!changed) break;
  }

  const clusters = Array.from({ length: clusterCount }, (_, idx) => ({
    id: idx,
    size: labels.filter((l) => l === idx).length,
    centroid: centroids[idx],
  }));

  return { clusters, centroids, labels };
}

export function apriori(transactions, minSupport = 0.05, minConfidence = 0.3) {
  const itemCounts = new Map();
  const pairCounts = new Map();
  const n = transactions.length || 1;

  for (const basket of transactions) {
    const unique = [...new Set(basket)];
    for (const item of unique) {
      itemCounts.set(item, (itemCounts.get(item) || 0) + 1);
    }
    for (let i = 0; i < unique.length; i += 1) {
      for (let j = i + 1; j < unique.length; j += 1) {
        const key = [unique[i], unique[j]].sort().join(" + ");
        pairCounts.set(key, (pairCounts.get(key) || 0) + 1);
      }
    }
  }

  const rules = [];
  for (const [pair, count] of pairCounts.entries()) {
    const support = count / n;
    if (support < minSupport) continue;
    const [a, b] = pair.split(" + ");
    const confAtoB = count / (itemCounts.get(a) || 1);
    const confBtoA = count / (itemCounts.get(b) || 1);
    if (confAtoB >= minConfidence) {
      rules.push({
        antecedent: a,
        consequent: b,
        support: Number((support * 100).toFixed(1)),
        confidence: Number((confAtoB * 100).toFixed(1)),
      });
    }
    if (confBtoA >= minConfidence) {
      rules.push({
        antecedent: b,
        consequent: a,
        support: Number((support * 100).toFixed(1)),
        confidence: Number((confBtoA * 100).toFixed(1)),
      });
    }
  }

  return rules.sort((x, y) => y.confidence - x.confidence).slice(0, 20);
}

function linearFit(xs, ys) {
  const n = xs.length;
  if (n < 2) return { slope: 0, intercept: ys[0] || 0 };
  const sumX = xs.reduce((a, b) => a + b, 0);
  const sumY = ys.reduce((a, b) => a + b, 0);
  const sumXY = xs.reduce((s, x, i) => s + x * ys[i], 0);
  const sumXX = xs.reduce((s, x) => s + x * x, 0);
  const denom = n * sumXX - sumX * sumX;
  if (denom === 0) return { slope: 0, intercept: sumY / n };
  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

export function randomForestRegression(samples, targetWeeks = 1, trees = 8) {
  if (!samples.length) {
    return { prediction: 0, confidence: 0, modelUsed: "random_forest", reasoning: [] };
  }

  const predictions = [];
  const xs = samples.map((_, i) => i + 1);
  const ys = samples.map((s) => s.value);

  for (let t = 0; t < trees; t += 1) {
    const bootX = [];
    const bootY = [];
    for (let i = 0; i < xs.length; i += 1) {
      const idx = Math.floor(Math.random() * xs.length);
      bootX.push(xs[idx]);
      bootY.push(ys[idx]);
    }
    const { slope, intercept } = linearFit(bootX, bootY);
    predictions.push(Math.max(0, intercept + slope * (xs.length + targetWeeks)));
  }

  const mean =
    predictions.reduce((a, b) => a + b, 0) / Math.max(predictions.length, 1);
  const variance =
    predictions.reduce((s, p) => s + (p - mean) ** 2, 0) /
    Math.max(predictions.length, 1);
  const std = Math.sqrt(variance);
  const confidence = Math.min(
    98,
    Math.max(55, Math.round(100 - (std / Math.max(mean, 1)) * 40)),
  );

  const recentTrend =
    ys.length >= 2 ? ys[ys.length - 1] - ys[ys.length - 2] : 0;
  const reasoning = [];
  if (recentTrend > 0) reasoning.push("Recent sales trend is positive.");
  else if (recentTrend < 0) reasoning.push("Recent sales trend is declining.");
  else reasoning.push("Sales have been stable recently.");
  reasoning.push(`Random forest ensemble (${trees} trees) averaged ${predictions.length} estimates.`);
  if (std < mean * 0.15) reasoning.push("Low variance across trees increases confidence.");
  else reasoning.push("Higher variance across trees — monitor closely.");

  return {
    prediction: Math.round(mean),
    confidence,
    modelUsed: "random_forest",
    reasoning,
    treeSpread: Number(std.toFixed(2)),
  };
}

export function linearRegressionForecast(samples, horizon = 7) {
  const xs = samples.map((_, i) => i + 1);
  const ys = samples.map((s) => s.value);
  const { slope, intercept } = linearFit(xs, ys);
  const prediction = Math.max(0, Math.round(intercept + slope * (xs.length + horizon)));
  const residuals = ys.map((y, i) => Math.abs(y - (intercept + slope * xs[i])));
  const mae = residuals.reduce((a, b) => a + b, 0) / Math.max(residuals.length, 1);
  const confidence = Math.min(95, Math.max(60, Math.round(100 - mae * 5)));
  const reasoning = [
    slope > 0 ? "Historical growth detected." : slope < 0 ? "Historical decline detected." : "Flat historical trend.",
    `Linear regression projected ${horizon}-day demand.`,
  ];
  return { prediction, confidence, modelUsed: "linear_regression", reasoning };
}
