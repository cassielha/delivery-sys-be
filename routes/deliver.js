import express from "express";
import { getDeliveriesWithPagination, searchDeliveries, getDeliverySuggestions } from "../controllers/deliver.js";

const router = express.Router();

router.get("/pagination", getDeliveriesWithPagination);

router.get("/search", searchDeliveries);

router.get("/suggestions", getDeliverySuggestions);

export default router;
