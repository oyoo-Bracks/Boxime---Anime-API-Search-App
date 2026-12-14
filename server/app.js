const cleanupIdempotencyKeys = require("./db/cleanupIdempotencyKeys");

const path = require("path");


require("dotenv").config();

if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET is required.");
}

if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required.");
}

const pool = require("./db/pool");
const express = require("express");
const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);
const sessionStore = new PgSession({
    pool: pool,
    createTableIfMissing: true,
});
const watchlistRouter = require("./routes/watchListRoutes");
const authRouter = require("./routes/authRoutes");
const favoritesRouter = require("./routes/favoritesRoutes");
const notesRouter = require("./routes/notesRoutes");
const app = express();
const CLEANUP_INTERVAL = 60 * 60 * 1000;
cleanupIdempotencyKeys();
setInterval(cleanupIdempotencyKeys, CLEANUP_INTERVAL);
const clientDistPath = path.join(__dirname, "../client/dist");
const port = process.env.PORT || 3000;



app.use(express.json());

if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

app.use(
    session({
        store: sessionStore,
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 1000 * 60 * 60 * 24,
        },
    }),
);

app.use(express.static(clientDistPath));

app.use("/api/watchlist", watchlistRouter);
app.use("/api/auth", authRouter);
app.use("/api/favorites", favoritesRouter);
app.use("/api/notes", notesRouter);


app.get("/api/health", (request, response) => {
    response.json({ status: "ok", message: "Boxime API is running" });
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

app.get("/{*splat}", (request, response) => {
    response.sendFile(path.join(clientDistPath, "index.html"));
});

app.listen(port, "0.0.0.0", () => {
    console.log(`Server listening on port ${port}`);
});
