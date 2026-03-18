export const getPaginatedDeliveries = () => {
    return `SELECT * FROM delivery_data ORDER BY "ID" LIMIT $1 OFFSET $2`
}

export const getDeliveryCountQuery = () => {
    return `SELECT reltuples::bigint AS count FROM pg_class WHERE relname = 'delivery_data'`;
}


export const searchDeliveriesByNameQuery = () => {
    return `SELECT * FROM delivery_data WHERE "Organization" ILIKE $1 ORDER BY "ID" LIMIT $2 OFFSET $3`;
}

export const countSearchDeliveriesByNameQuery = () => {
    return `SELECT COUNT(*) FROM delivery_data WHERE "Organization" ILIKE $1`;
}

export const createNameIndexQuery = () => {
    return `CREATE INDEX IF NOT EXISTS idx_delivery_organization_trgm ON delivery_data USING GIN ("Organization" gin_trgm_ops)`;
}

export const createBtreeIndexQuery = () => {
    return `CREATE INDEX IF NOT EXISTS idx_delivery_organization_btree ON delivery_data ("Organization" text_pattern_ops)`;
}

export const enableTrigramExtensionQuery = () => {
    return `CREATE EXTENSION IF NOT EXISTS pg_trgm`;
}

export const getDeliverySuggestionsQuery = () => {
    return `SELECT DISTINCT "Organization" FROM delivery_data WHERE "Organization" ILIKE $1 ORDER BY "Organization" LIMIT 10`;
}