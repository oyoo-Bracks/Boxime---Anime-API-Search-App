
const pool = require("./pool");

async function cleanupIdempotencyKeys() {
    try {
        await pool.query(
            `DELETE FROM idempotency_keys
             WHERE expires_at <= CURRENT_TIMESTAMP`,
        );
    } catch (error) {
        console.error(
            "Could not clean up expired idempotency keys:",
            error,
        );
    }
}

module.exports = cleanupIdempotencyKeys;
