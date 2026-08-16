import {
  createInventoryBatch,
  listInventoryBatches,
  updateInventoryBatch,
} from "../services/predictionService.js";

export async function fetchInventoryBatches(req, res) {
  try {
    const batches = await listInventoryBatches();
    res.json({ batches });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch inventory batches",
      error: error.message,
    });
  }
}

export async function createBatch(req, res) {
  try {
    const batch = await createInventoryBatch(req.body || {});
    res.status(201).json(batch);
  } catch (error) {
    res.status(400).json({
      message: "Unable to create inventory batch",
      error: error.message,
    });
  }
}

export async function updateBatch(req, res) {
  try {
    const batch = await updateInventoryBatch(req.params.batch_id, req.body || {});
    res.json(batch);
  } catch (error) {
    res.status(400).json({
      message: "Unable to update inventory batch",
      error: error.message,
    });
  }
}
