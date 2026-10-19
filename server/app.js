require("dotenv").config();
const bcrypt = require("bcrypt");
const pool = require("./db/pool");
const express = require("express");
const session = require("express-session");
const watchlistRouter = require("./routes/watchListRoutes");
const app = express();
const port = 3000;
const cors = require("cors");

app.use(
    cors({
        origin: "http://localhost:5173",
        credentials: true,
    }),
);

app.use(express.json());

app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            maxAge: 1000 * 60 * 60 * 24,
        },
    }),
);

app.use("/api/watchlist", watchlistRouter);

app.get("/", (request, response) => {
    response.send("Boxime API is running");
});

app.get("/api/health", (request, response) => {
    response.json({ status: "ok", message: "Boxime API is running" });
});

app.post("/api/echo", (request, response) => {
    response.json({ received: request.body });
});

app.get("/api/db-health", async (request, response) => {
    try {
        const result = await pool.query("SELECT NOW() AS database_time");
        response.json({
            status: "ok",
            databaseTime: result.rows[0].database_time,
        });
    } catch (error) {
        console.error("Database connection failed:", error);
        response.status(500).json({ status: "error", message: "Database connection failed" });
    }
});

app.post("/api/auth/signup", async (request, response) => {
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
        return response.status(400).json({
            message:
                "Enter a display name (1 to 40 characters), a username (3 to 24 letters, numbers, or underscores), a valid email, and a password (at least 8 characters).",
        });
    } else {
        try {
            const passwordHash = await bcrypt.hash(password, 10);

            const result = await pool.query(
                `INSERT INTO users (username, display_name, email, password_hash)
                VALUES ($1, $2, $3, $4)
                RETURNING id, username, display_name, email, created_at`,
                [normalizedUsername, cleanDisplayName, normalizedEmail, passwordHash],
            );

            return response.status(201).json({
                user: result.rows[0],
            });
        } catch (error) {
            if (error?.code === "23505") {
                return response.status(409).json({
                    message: "That username or email is already registered.",
                });
            }

            console.error("User registration failed:", error);
            return response.status(500).json({
                message: "Could not create account.",
            });
        }
    }
});

app.post("/api/auth/login", async (request, response) => {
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

        request.session.userId = user.id;

        return response.status(200).json({
            user: {
                id: user.id,
                username: user.username,
                displayName: user.display_name,
            },
        });
    } catch (error) {
        console.error("User login failed:", error);
        return response.status(500).json({
            message: "Could not log in.",
        });
    }
});

app.post("/api/auth/logout", (request, response) => {
    request.session.destroy((error) => {
        if (error) {
            console.error("Logout failed:", error);
            return response.status(500).json({
                message: "Could not log out.",
            });
        }

        response.clearCookie("connect.sid");

        return response.status(200).json({
            message: "Logged out successfully.",
        });
    });
});

app.get("/api/auth/me", async (request, response) => {
    const userId = request.session.userId;

    if (!userId) {
        return response.status(401).json({
            message: "Not signed in.",
        });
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
            return response.status(401).json({
                message: "Not signed in.",
            });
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
        return response.status(500).json({
            message: "Could not retrieve account.",
        });
    }
});


app.listen(port, () => {
    console.log(`Server listening at http://localhost:${port}`);
});