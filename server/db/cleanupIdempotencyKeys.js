
const pool = require("./pool");

async function cleanupIdempotencyKeys() {
    try {
        const result = await pool.query(
            `DELETE FROM idempotency_keys
             WHERE expires_at <= CURRENT_TIMESTAMP`,
        );

        console.log(
            `Cleaned up ${result.rowCount} expired idempotency keys.`,
        );
    } catch (error) {
        console.error(
            "Could not clean up expired idempotency keys:",
            error,
        );
    }
}

module.exports = cleanupIdempotencyKeys;
