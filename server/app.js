const express = require("express");
const app = express();
const port = 3000;
const cors = require("cors");
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.get("/", (request, response) => {
    response.send("Boxime API is running");
});

app.get("/api/health", (request, response) => {
    response.json({ status: "ok", message: "Boxime API is running" });
});

app.post("/api/echo", (request, response) => {
    response.json({ received: request.body });
});

app.listen(port, () => {
    console.log(`Server listening at http://localhost:${port}`);
});