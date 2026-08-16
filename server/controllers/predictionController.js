import {
  getLatestPredictions,
  getPredictionsBySku,
  runExpiryPredictionJob,
} from "../services/predictionService.js";

export async function fetchPredictions(req, res) {
  try {
    const payload = await getLatestPredictions();
    res.json(payload);
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch expiry predictions",
      error: error.message,
    });
  }
}

export async function fetchPredictionsBySku(req, res) {
  try {
    const { sku_id: skuId } = req.params;
    const payload = await getPredictionsBySku(skuId);
    if (!payload.predictions.length) {
      return res.status(404).json({ message: `No predictions found for ${skuId}` });
    }
    res.json(payload);
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch SKU prediction",
      error: error.message,
    });
  }
}

export async function triggerPredictions(req, res) {
  try {
    const payload = await runExpiryPredictionJob();
    res.json({
      message: "Expiry prediction job completed successfully",
      ...payload,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to run prediction job",
      error: error.message,
    });
  }
}
