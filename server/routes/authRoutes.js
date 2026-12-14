const bcrypt = require("bcrypt");
const express = require("express");
const pool = require("../db/pool");
const { loginLimiter, signupLimiter } = require("../middleware/rateLimiters");

const router = express.Router();

router.post("/signup", signupLimiter, async (request, response) => {
    const { username, displayName, email, password } = request.body ?? {};

    const normalizedUsername =
        typeof username === "string" ? username.trim().toLowerCase() : "";

    const normalizedEmail =
        typeof email === "string" ? email.trim().toLowerCase() : "";

    const cleanDisplayName =
        typeof displayName === "string" ? displayName.trim() : "";

    const usernameIsValid = /^[a-z0-9_]{3,24}$/.test(normalizedUsername);

    const displayNameIsValid =
        cleanDisplayName.length >= 1 && cleanDisplayName.length <= 40;

    const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);

    const passwordIsValid =
        typeof password === "string" &&
        password.trim() !== "" &&
        password.length >= 8 &&
        Buffer.byteLength(password, "utf8") <= 72;



    if (!usernameIsValid || !emailIsValid || !passwordIsValid || !displayNameIsValid) {

        if (!usernameIsValid) {
            return response.status(400).json({
                message:
                    "Username must be 3 to 24 characters long and can only contain letters, numbers, or underscores.",
            });
        }

        if (!displayNameIsValid) {
            return response.status(400).json({
                message:
                    "Display name must be between 1 and 40 characters long.",
            });
        }

        if (!emailIsValid) {
            return response.status(400).json({
                message: "Please enter a valid email address.",
            });
        }

        if (!passwordIsValid) {
            return response.status(400).json({
                message: "Password must be at least 8 characters long.",
            });
        }

        return response.status(400).json({
            message:
                "Enter a display name (1 to 40 characters), a username (3 to 24 letters, numbers, or underscores), a valid email, and a password (at least 8 characters).",
        });
    }

    try {
        const passwordHash = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users (username, display_name, email, password_hash)
             VALUES ($1, $2, $3, $4)
             RETURNING id, username, display_name, email, created_at`,
            [normalizedUsername, cleanDisplayName, normalizedEmail, passwordHash],
        );

        const newUser = result.rows[0];

        request.session.regenerate((error) => {
            if (error) {
                console.error("Could not regenerate signup session:", error);

                return response.status(500).json({
                    message: "Account created, but could not establish a session.",
                });
            }

            request.session.userId = newUser.id;

            request.session.save((error) => {
                if (error) {
                    console.error("Could not save signup session:", error);

                    return response.status(500).json({
                        message: "Account created, but could not establish a session.",
                    });
                }

                return response.status(201).json({ user: newUser });
            });
        });

    } catch (error) {
        if (error?.code === "23505") {
            return response.status(409).json({
                message: "That username or email is already registered.",
            });
        }

        console.error("User registration failed:", error);
        return response.status(500).json({ message: "Could not create account." });
    }
});

router.post("/login", loginLimiter, async (request, response) => {
    const { username, password } = request.body ?? {};

    const normalizedUsername =
        typeof username === "string" ? username.trim().toLowerCase() : "";
    const passwordIsPresent =
        typeof password === "string" && password.length > 0;

    if (!normalizedUsername || !passwordIsPresent) {
        return response.status(400).json({
            message: "Username and password are required.",
        });
    }

    try {
        const result = await pool.query(
            `SELECT id, username, display_name, password_hash
             FROM users
             WHERE username = $1`,
            [normalizedUsername],
        );

        const user = result.rows[0];

        if (!user) {
            return response.status(401).json({
                message: "Invalid username or password.",
            });
        }

        const passwordMatches = await bcrypt.compare(password, user.password_hash);

        if (!passwordMatches) {
            return response.status(401).json({
                message: "Invalid username or password.",
            });
        }

        request.session.regenerate((error) => {
            if (error) {
                console.error("Could not regenerate login session:", error);

                return response.status(500).json({
                    message: "Could not establish a login session.",
                });
            }

            request.session.userId = user.id;

            request.session.save((error) => {
                if (error) {
                    console.error("Could not save login session:", error);

                    return response.status(500).json({
                        message: "Could not establish a login session.",
                    });
                }

                return response.status(200).json({
                    user: {
                        id: user.id,
                        username: user.username,
                        displayName: user.display_name,
                    },
                });
            });
        });
    } catch (error) {
        console.error("User login failed:", error);
        return response.status(500).json({ message: "Could not log in." });
    }
});

router.post("/logout", (request, response) => {
    request.session.destroy((error) => {
        if (error) {
            console.error("Logout failed:", error);
            return response.status(500).json({ message: "Could not log out." });
        }

        response.clearCookie("connect.sid");

        return response.status(200).json({ message: "Logged out successfully." });
    });
});

router.get("/me", async (request, response) => {
    const userId = request.session.userId;

    if (!userId) {
        return response.status(401).json({ message: "Not signed in." });
    }

    try {
        const result = await pool.query(
            `SELECT id, username, display_name, email
             FROM users
             WHERE id = $1`,
            [userId],
        );

        const user = result.rows[0];

        if (!user) {
            return response.status(401).json({ message: "Not signed in." });
        }

        return response.status(200).json({
            user: {
                id: user.id,
                username: user.username,
                displayName: user.display_name,
                email: user.email,
            },
        });
    } catch (error) {
        console.error("Could not retrieve signed-in user:", error);
        return response.status(500).json({ message: "Could not retrieve account." });
    }
});

module.exports = router;
