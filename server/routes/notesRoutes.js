
const pool = require("../db/pool");
const express = require("express");
const { createHash } = require("crypto");
const router = express.Router();



router.get("/", async (request, response) => {
    try {
        const userId = request.session.userId;

        const notes = await pool.query(
            `SELECT * FROM user_notes
             WHERE user_id = $1
             ORDER BY updated_at DESC`,
            [userId]
        );

        return response.json(notes.rows);
    } catch (error) {
        console.error("Error fetching notes:", error);

        return response.status(500).json({
            error: "Failed to fetch notes",
        });
    }
});


router.post("/", async (request, response) => {
    const userId = request.session.userId;

    if (!userId) {
        return response.status(401).json({
            error: "Not signed in.",
        });
    }

    const idempotencyKey = request.get("Idempotency-Key");

    if (
        typeof idempotencyKey !== "string" ||
        idempotencyKey.length === 0 ||
        idempotencyKey.length > 255
    ) {
        return response.status(400).json({
            error: "A valid Idempotency-Key header is required.",
        });
    }

    const { animeId = null, content } = request.body ?? {};

    if (!content || typeof content !== "string" || !content.trim()) {
        return response.status(400).json({
            error: "Note content is required.",
        });
    }

    if (
        animeId !== null &&
        (!Number.isInteger(animeId) || animeId <= 0)
    ) {
        return response.status(400).json({
            error: "Invalid anime ID.",
        });
    }

    const normalizedContent = content.trim();

    const requestHash = createHash("sha256")
        .update(JSON.stringify({
            animeId,
            content: normalizedContent,
        }))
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
                    error: "This Idempotency-Key has already been used for a different request.",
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
                error: "A request with this Idempotency-Key is still being processed.",
            });
        }

        const result = await client.query(
            `INSERT INTO user_notes (user_id, anime_id, content)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [userId, animeId, normalizedContent],
        );

        const responseStatus = 201;
        const responseBody = result.rows[0];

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
                console.error("Could not roll back note transaction:", rollbackError);
            }
        }

        console.error("Error creating note:", error);

        return response.status(500).json({
            error: "Failed to create note",
        });

    } finally {
        client?.release();
    }
});



router.patch("/:id", async (request, response) => {
    try {
        const userId = request.session.userId;
        const { id } = request.params;
        const { content, animeId } = request.body;

        if (!content || typeof content !== "string" || !content.trim()) {
            return response.status(400).json({
                error: "Note content is required",
            });
        }

        if (
            animeId !== null &&
            animeId !== undefined &&
            (!Number.isInteger(animeId) || animeId <= 0)
        ) {
            return response.status(400).json({
                error: "Invalid anime ID",
            });
        }

        const updatedNote = await pool.query(
            `UPDATE user_notes
             SET content = $1,
                 anime_id = $2,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $3 AND user_id = $4
             RETURNING *`,
            [content.trim(), animeId ?? null, id, userId]
        );

        if (updatedNote.rows.length === 0) {
            return response.status(404).json({
                error: "Note not found",
            });
        }

        response.json(updatedNote.rows[0]);
    } catch (error) {
        console.error("Error updating note:", error);

        response.status(500).json({
            error: "Failed to update note",
        });
    }
});


router.delete("/:id", async (request, response) => {
    try {
        const userId = request.session.userId;
        const { id } = request.params;

        const deletedNote = await pool.query(
            `DELETE FROM user_notes
             WHERE id = $1 AND user_id = $2
             RETURNING *`,
            [id, userId]
        );

        if (deletedNote.rows.length === 0) {
            return response.status(404).json({
                error: "Note not found",
            });
        }

        response.json({
            message: "Note deleted successfully",
            note: deletedNote.rows[0],
        });
    } catch (error) {
        console.error("Error deleting note:", error);

        response.status(500).json({
            error: "Failed to delete note",
        });
    }
});


module.exports = router;