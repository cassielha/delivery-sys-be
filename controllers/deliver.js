import { query } from "../utils/connectToDB.js";
import { getPaginatedDeliveries, getDeliveryCountQuery, searchDeliveriesByNameQuery, countSearchDeliveriesByNameQuery, getDeliverySuggestionsQuery, getFilteredDeliveriesQuery, getCountFilteredDeliveriesQuery } from "../utils/sqlQuery.js";
import { createError } from "../utils/error.js";
import { CACHE_DURATION } from "../constants/constants.js";

let deliveryCountCache = {
    count: null,
    timestamp: 0
};

export async function getDeliveriesWithPagination(req, res, next) {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const { rows: deliveries } = await query(getPaginatedDeliveries(), [limit, offset]);

        let total;
        const now = Date.now();

        if (deliveryCountCache.count !== null && (now - deliveryCountCache.timestamp < CACHE_DURATION)) {
            total = deliveryCountCache.count;
        } else {
            const { rows: countResult } = await query(getDeliveryCountQuery());
            total = parseInt(countResult[0].count);
            deliveryCountCache = { count: total, timestamp: now };
        }
        const totalPages = Math.ceil(total / limit);

        res.status(200).json({
            deliveries,
            pagination: {
                total,
                page,
                limit,
                totalPages
            }
        });
    } catch (error) {
        console.log(error.message);
        return next(createError(400, `Could not get deliveries with pagination: ${error.message}`));
    }
}

export async function searchDeliveries(req, res, next) {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const filters = {
            name: req.query.name || "",
            state: req.query.state || "",
            city: req.query.city || "",
            category: req.query.category || "",
            minRating: req.query.minRating ? parseFloat(req.query.minRating) : null,
            maxRating: req.query.maxRating ? parseFloat(req.query.maxRating) : null,
            startDate: req.query.startDate || "",
            endDate: req.query.endDate || "",
            sortBy: req.query.sortBy || "",
            sortOrder: req.query.sortOrder || "",
            limit,
            offset
        };

        const { query: deliveriesQuery, params: deliveriesParams } = getFilteredDeliveriesQuery(filters);
        const { query: countQuery, params: countParams } = getCountFilteredDeliveriesQuery(filters);

        const { rows: deliveries } = await query(deliveriesQuery, deliveriesParams);
        const { rows: countResult } = await query(countQuery, countParams);

        const total = parseInt(countResult[0].count);
        const totalPages = Math.ceil(total / limit);

        res.status(200).json({
            deliveries,
            pagination: {
                total,
                page,
                limit,
                totalPages
            }
        });
    } catch (error) {
        console.log(error.message);
        return next(createError(400, `Could not search deliveries: ${error.message}`));
    }
}

export async function getDeliverySuggestions(req, res, next) {
    try {
        const name = req.query.name || "";

        if (!name.trim()) {
            return res.status(200).json([]);
        }

        const searchPattern = `${name}%`;

        const { rows } = await query(getDeliverySuggestionsQuery(), [searchPattern]);

        const suggestions = rows.map(row => row.Organization);

        res.status(200).json(suggestions);
    } catch (error) {
        console.log(error.message);
        return next(createError(400, `Could not get suggestions: ${error.message}`));
    }
}

