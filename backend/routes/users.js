const express = require("express");
const router = express.Router();

const pool = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

// GET USER PROFILE
router.get("/profile", verifyToken, async (req, res) => {

    try {

        const userId = req.user.id;

        const result = await pool.query(
            `SELECT id, name, email, bio, profile_image, created_at
             FROM users
             WHERE id = $1`,
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found!"
            });
        }

        res.json({
            message: "Profile fetched successfully!",
            user: result.rows[0]
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to fetch profile!",
            error: error.message
        });

    }

});

// GET OTHER USER PROFILE
router.get("/profile/:id", verifyToken, async (req, res) => {

    try {

        const userId = req.params.id;

        const result = await pool.query(
            `SELECT id, name, bio, profile_image, created_at
             FROM users
             WHERE id = $1`,
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found!"
            });
        }

        res.json({
            message: "User profile fetched successfully!",
            user: result.rows[0]
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to fetch user profile!",
            error: error.message
        });

    }

});

// UPDATE USER PROFILE
router.put("/update-profile", verifyToken, async (req, res) => {

    try {

        const userId = req.user.id;

        const { name, bio, profile_image } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Name is required!"
            });
        }

        const result = await pool.query(
            `UPDATE users
             SET name = $1,
                 bio = $2,
                 profile_image = $3
             WHERE id = $4
             RETURNING id, name, email, bio, profile_image`,
            [
                name.trim(),
                bio || "",
                profile_image || null,
                userId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found!"
            });
        }

        res.json({
            message: "Profile updated successfully!",
            user: result.rows[0]
        });

    } catch (error) {

        res.status(500).json({
            message: "Profile update failed!",
            error: error.message
        });

    }

});

// GET ALL USERS
router.get("/all", verifyToken, async (req, res) => {

    try {

        const result = await pool.query(
            `SELECT id, name, email, bio, profile_image
             FROM users
             WHERE id <> $1
             ORDER BY id DESC`,
            [req.user.id]
        );

        res.json({
            message: "Users fetched successfully!",
            users: result.rows
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to fetch users!",
            error: error.message
        });

    }

});

// SEARCH USERS
router.get("/search", verifyToken, async (req, res) => {

    try {

        const { name } = req.query;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Please enter a search name!"
            });
        }

        const result = await pool.query(
            `SELECT id, name, email, bio, profile_image
             FROM users
             WHERE name ILIKE $1
             AND id <> $2`,
            [`%${name.trim()}%`, req.user.id]
        );

        res.json({
            message: "Search completed successfully!",
            users: result.rows
        });

    } catch (error) {

        res.status(500).json({
            message: "Search failed!",
            error: error.message
        });

    }

});

module.exports = router;