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
             RETURNING id, anime_id, status, progress, added_at`,
            [userId, animeId],
        );

        return response.status(201).json({ entry: result.rows[0] });
    } catch (error) {
        if (error?.code === "23505") {
            return response.status(409).json({
                message: "This anime is already in your list.",
            });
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
            `SELECT anime_id, status, progress, added_at
             FROM user_anime
             WHERE user_id = $1
             ORDER BY added_at DESC`,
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

module.exports = router;