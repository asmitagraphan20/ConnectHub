const express = require("express");
const cors = require("cors");

require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
const pool = require("./config/db");

// Auth routes
const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

// User routes
const userRoutes = require("./routes/users");
app.use("/api/users", userRoutes);

// Post routes
const postRoutes = require("./routes/posts");
app.use("/api/posts", postRoutes);

// Like routes
const likeRoutes = require("./routes/likes");
app.use("/api/likes", likeRoutes);

// Comment routes
const commentRoutes = require("./routes/comments");
app.use("/api/comments", commentRoutes);

// follow routes
const followerRoutes = require("./routes/followers");
app.use("/api/followers", followerRoutes);



// Home Route
app.get("/", (req, res) => {
    res.send("Welcome to ConnectHub Social Media Platform!");
});

// Test Database Route
app.get("/test-db", async (req, res) => {

    try {

        const result = await pool.query(
            "SELECT NOW()"
        );

        res.json({
            message: "Database Working Successfully!",
            time: result.rows[0]
        });

    } catch (error) {

        res.status(500).json({
            message: "Database Error",
            error: error.message
        });

    }

});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});