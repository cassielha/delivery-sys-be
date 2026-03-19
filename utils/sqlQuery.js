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

export const getFilteredDeliveriesQuery = (filters) => {
    const conditions = [];
    const params = [];
    let idx = 1;

    if (filters.name) {
        conditions.push(`"Organization" ILIKE $${idx++}`);
        params.push(`%${filters.name}%`);
    }
    if (filters.city) {
        conditions.push(`"City" ILIKE $${idx++}`);
        params.push(`%${filters.city}%`);
    }
    if (filters.category) {
        conditions.push(`"Category" = $${idx++}`);
        params.push(filters.category);
    }
    if (filters.minRating) {
        conditions.push(`"Rating" >= $${idx++}`);
        params.push(filters.minRating);
    }
    if (filters.maxRating) {
        conditions.push(`"Rating" <= $${idx++}`);
        params.push(filters.maxRating);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const query = `SELECT * FROM delivery_data ${where} ORDER BY "ID" LIMIT $${idx++} OFFSET $${idx}`;
    params.push(filters.limit, filters.offset);
    return { query, params };
}

export const getCountFilteredDeliveriesQuery = (filters) => {
    const conditions = [];
    const params = [];
    let idx = 1;

    if (filters.name) {
        conditions.push(`"Organization" ILIKE $${idx++}`);
        params.push(`%${filters.name}%`);
    }
    if (filters.state) {
        conditions.push(`"State" ILIKE $${idx++}`);
        params.push(`%${filters.state}%`);
    }
    if (filters.city) {
        conditions.push(`"City" ILIKE $${idx++}`)
        params.push(`%${filters.city}%`);
    }
    if (filters.category) {
        conditions.push(`"Category" = $${idx++}`)
        params.push(filters.category);
    }
    if (filters.minRating) {
        conditions.push(`"Rating" >= $${idx++}`)
        params.push(filters.minRating);
    }
    if (filters.maxRating) {
        conditions.push(`"Rating" <= $${idx++}`)
        params.push(filters.maxRating);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const query = `SELECT COUNT(*) FROM delivery_data ${where}`;
    return { query, params };
}