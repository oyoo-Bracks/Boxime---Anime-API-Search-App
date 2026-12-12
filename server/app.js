require("dotenv").config();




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
const port = process.env.PORT || 3000;
const cors = require("cors");

app.use(
    cors({
        origin: [
            "http://localhost:5173",
            "http://192.168.1.10:5173",
        ],
        credentials: true,
    }),
);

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

app.use("/api/watchlist", watchlistRouter);
app.use("/api/auth", authRouter);
app.use("/api/favorites", favoritesRouter);
app.use("/api/notes", notesRouter);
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

app.listen(port, "0.0.0.0", () => {
    console.log(`Server listening on port ${port}`);
});
