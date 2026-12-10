
const pool = require("../db/pool");
const express = require("express");

const router = express.Router();

router.post("/", async (request, response) => {
    const userId = request.session.userId;

    if (!userId) {
        return response.status(401).json({
            message: "Not signed in.",
        });
    }

    const animeId = request.body?.animeId;

    if (!Number.isInteger(animeId) || animeId <= 0) {
        return response.status(400).json({
            message: "A valid anime ID is required.",
        });
    }

    try {
        const result = await pool.query(
            `INSERT INTO user_favorites (user_id, anime_id)
             VALUES ($1, $2)
             RETURNING id, anime_id, created_at`,
            [userId, animeId],
        );

        return response.status(201).json({
            favorite: result.rows[0],
        });
    } catch (error) {
        if (error?.code === "23505") {
            return response.status(409).json({
                message: "This anime is already in your favorites.",
            });
        }

        console.error("Could not add anime to favorites:", error);

        return response.status(500).json({
            message: "Could not add anime to your favorites.",
        });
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
