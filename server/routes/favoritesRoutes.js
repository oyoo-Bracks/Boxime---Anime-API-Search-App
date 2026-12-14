
const pool = require("../db/pool");
const express = require("express");
const { createHash } = require("crypto");
const router = express.Router();

router.post("/", async (request, response) => {
    const userId = request.session.userId;

    if (!userId) {
        return response.status(401).json({
            message: "Not signed in.",
        });
    }

    const idempotencyKey = request.get("Idempotency-Key");

    if (
        typeof idempotencyKey !== "string" ||
        idempotencyKey.length === 0 ||
        idempotencyKey.length > 255
    ) {
        return response.status(400).json({
            message: "A valid Idempotency-Key header is required.",
        });
    }

    const animeId = request.body?.animeId;

    if (!Number.isInteger(animeId) || animeId <= 0) {
        return response.status(400).json({
            message: "A valid anime ID is required.",
        });
    }

    const requestHash = createHash("sha256")
        .update(JSON.stringify({ animeId }))
        .digest("hex");

    let client;

    try {
        client = await pool.connect();

        await client.query("BEGIN");

        const keyResult = await client.query(
            `INSERT INTO idempotency_keys
                (user_id, idempotency_key, request_hash)
             VALUES ($1, $2, $3)
             ON CONFLICT (user_id, idempotency_key)
             DO UPDATE SET
                request_hash = EXCLUDED.request_hash,
                response_status = NULL,
                response_body = NULL,
                created_at = CURRENT_TIMESTAMP,
                expires_at = CURRENT_TIMESTAMP + INTERVAL '24 hours'
             WHERE idempotency_keys.expires_at <= CURRENT_TIMESTAMP
             RETURNING id`,
            [userId, idempotencyKey, requestHash],
        );

        if (keyResult.rowCount === 0) {
            const existingKeyResult = await client.query(
                `SELECT request_hash, response_status, response_body
                 FROM idempotency_keys
                 WHERE user_id = $1 AND idempotency_key = $2`,
                [userId, idempotencyKey],
            );

            const existingKey = existingKeyResult.rows[0];

            if (existingKey.request_hash !== requestHash) {
                await client.query("ROLLBACK");

                return response.status(409).json({
                    message: "This Idempotency-Key has already been used for a different request.",
                });
            }

            if (existingKey.response_status !== null) {
                await client.query("COMMIT");

                return response
                    .status(existingKey.response_status)
                    .json(existingKey.response_body);
            }

            await client.query("ROLLBACK");

            return response.status(409).json({
                message: "A request with this Idempotency-Key is still being processed.",
            });
        }

        const result = await client.query(
            `INSERT INTO user_favorites (user_id, anime_id)
             VALUES ($1, $2)
             ON CONFLICT (user_id, anime_id) DO NOTHING
             RETURNING id, anime_id, created_at`,
            [userId, animeId],
        );

        const responseStatus = result.rowCount === 0 ? 409 : 201;

        const responseBody =
            result.rowCount === 0
                ? { message: "This anime is already in your favorites." }
                : { favorite: result.rows[0] };

        await client.query(
            `UPDATE idempotency_keys
             SET response_status = $3, response_body = $4
             WHERE user_id = $1 AND idempotency_key = $2`,
            [userId, idempotencyKey, responseStatus, responseBody],
        );

        await client.query("COMMIT");

        return response.status(responseStatus).json(responseBody);

    } catch (error) {
        if (client) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error(
                    "Could not roll back favorites transaction:",
                    rollbackError,
                );
            }
        }

        console.error("Could not add anime to favorites:", error);

        return response.status(500).json({
            message: "Could not add anime to your favorites.",
        });

    } finally {
        client?.release();
    }
});

router.get("/", async (request, response) => {
    const userId = request.session.userId;

    if (!userId) {
        return response.status(401).json({
            message: "Not signed in.",
        });
    }

    try {
        const result = await pool.query(
            `SELECT anime_id, created_at
             FROM user_favorites
             WHERE user_id = $1
             ORDER BY created_at DESC`,
            [userId],
        );

        return response.status(200).json({
            favorites: result.rows,
        });
    } catch (error) {
        console.error("Could not retrieve favorites:", error);

        return response.status(500).json({
            message: "Could not retrieve your favorites.",
        });
    }
});

router.delete("/:animeId", async (request, response) => {
    const userId = request.session.userId;

    if (!userId) {
        return response.status(401).json({
            message: "Not signed in.",
        });
    }

    const animeId = Number(request.params.animeId);

    if (!Number.isInteger(animeId) || animeId <= 0) {
        return response.status(400).json({
            message: "A valid anime ID is required.",
        });
    }

    try {
        const result = await pool.query(
            `DELETE FROM user_favorites
             WHERE user_id = $1 AND anime_id = $2`,
            [userId, animeId],
        );

        if (result.rowCount === 0) {
            return response.status(404).json({
                message: "That anime isn't in your favorites.",
            });
        }

        return response.status(200).json({
            message: "Anime removed from your favorites.",
        });
    } catch (error) {
        console.error("Could not remove anime from favorites:", error);

        return response.status(500).json({
            message: "Could not remove anime from your favorites.",
        });
    }
});

module.exports = router;
