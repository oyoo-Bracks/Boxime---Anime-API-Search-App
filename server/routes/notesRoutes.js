
const pool = require("../db/pool");
const express = require("express");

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
    try {
        const userId = request.session.userId;
        const { animeId = null, content } = request.body;

        if (!content || typeof content !== "string" || !content.trim()) {
            return response.status(400).json({
                error: "Note content is required",
            });
        }

        const newNote = await pool.query(
            `INSERT INTO user_notes (user_id, anime_id, content)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [userId, animeId, content.trim()]
        );

        response.status(201).json(newNote.rows[0]);
    } catch (error) {
        console.error("Error creating note:", error);
        response.status(500).json({
            error: "Failed to create note",
        });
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