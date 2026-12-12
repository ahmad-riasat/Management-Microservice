require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./config/db");
const managementRoutes = require("./routes/managementRoutes");

const app = express();


// 1. GLOBAL MIDDLEWARE

app.use(cors());
app.use(express.json());


// 2. HEALTH CHECK & API ROUTES

app.get("/api/health", (req, res) => {
  res.status(200).json({
    service: "management-service",
    status: "UP",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/management", managementRoutes);

// 3. 404 FALLBACK & GLOBAL ERROR HANDLER
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found.` });
});

app.use((err, req, res, next) => {
  console.error("Unhandled Server Error:", err);
  res.status(err.statusCode || 500).json({
    message: err.message || "Internal server error.",
  });
});


// 4. START SERVER AFTER DB CONNECTION
const PORT = process.env.PORT || 5003;

db.connect()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Management Service running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start server due to DB error:", err.message);
    process.exit(1);
  });