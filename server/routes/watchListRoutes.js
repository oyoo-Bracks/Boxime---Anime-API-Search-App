const pool = require("../db/pool");
const express = require("express");
const router = express.Router();


router.post("/", async (request, response) => {
    const userId = request.session.userId;

    if (!userId) {
        return response.status(401).json({ message: "Not signed in." });
    }

    const animeId = request.body?.animeId;

    if (!Number.isInteger(animeId) || animeId <= 0) {
        return response.status(400).json({ message: "A valid anime ID is required." });
    }

    try {
        const result = await pool.query(
            `INSERT INTO user_anime (user_id, anime_id)
             VALUES ($1, $2)
             RETURNING id, anime_id, status, progress, added_at, updated_at`,
            [userId, animeId],
        );

        return response.status(201).json({ entry: result.rows[0] });
    } catch (error) {
        if (error?.code === "23505") {
            return response.status(409).json({});
        }

        console.error("Could not add anime to watchlist:", error);
        return response.status(500).json({
            message: "Could not add anime to your list.",
        });
    }
});

router.get("/", async (request, response) => {
    const userId = request.session.userId;

    if (!userId) {
        return response.status(401).json({ message: "Not signed in." });
    }

    try {
        const result = await pool.query(
            `SELECT anime_id, status, progress, added_at, updated_at
             FROM user_anime
             WHERE user_id = $1
             ORDER BY updated_at DESC, added_at DESC`,
            [userId],
        );

        return response.status(200).json({ entries: result.rows });
    } catch (error) {
        console.error("Could not retrieve watchlist:", error);
        return response.status(500).json({
            message: "Could not retrieve your watchlist.",
        });
    }
});

router.delete("/:animeId", async (request, response) => {
    const userId = request.session.userId;

    if (!userId) {
        return response.status(401).json({ message: "Not signed in." });
    }

    const animeId = Number(request.params.animeId);

    if (!Number.isInteger(animeId) || animeId <= 0) {
        return response.status(400).json({ message: "A valid anime ID is required." });
    }

    try {
        const result = await pool.query(
            `DELETE FROM user_anime
             WHERE user_id = $1 AND anime_id = $2`,
            [userId, animeId],
        );

        if (result.rowCount === 0) {
            return response.status(404).json({
                message: "That anime isn't in your watchlist.",
            });
        }

        return response.status(200).json({ message: "Anime removed from your list." });
    } catch (error) {
        console.error("Could not remove anime from watchlist:", error);
        return response.status(500).json({
            message: "Could not remove anime from your list.",
        });
    }
});

router.patch("/:animeId", async (request, response) => {
    const userId = request.session.userId;

    if (!userId) {
        return response.status(401).json({ message: "Not signed in." });
    }

    const animeId = Number(request.params.animeId);
    const { status, progress } = request.body ?? {};
    const allowedStatuses = [
        "PLANNING",
        "WATCHING",
        "COMPLETED",
        "PAUSED",
        "DROPPED",
    ];

    if (!Number.isInteger(animeId) || animeId <= 0) {
        return response.status(400).json({ message: "A valid anime ID is required." });
    }

    if (
        !allowedStatuses.includes(status) ||
        !Number.isInteger(progress) ||
        progress < 0
    ) {
        return response.status(400).json({
            message: "A valid status and non-negative progress are required.",
        });
    }

    try {
        const result = await pool.query(
            `UPDATE user_anime
             SET status = $3, progress = $4, updated_at = CURRENT_TIMESTAMP
             WHERE user_id = $1 AND anime_id = $2
             RETURNING anime_id, status, progress, added_at, updated_at`,
            [userId, animeId, status, progress],
        );

        if (result.rowCount === 0) {
            return response.status(404).json({
                message: "That anime isn't in your watchlist.",
            });
        }

        return response.status(200).json({ entry: result.rows[0] });
    } catch (error) {
        console.error("Could not update watchlist entry:", error);
        return response.status(500).json({
            message: "Could not update your watchlist entry.",
        });
    }
});


module.exports = router;
