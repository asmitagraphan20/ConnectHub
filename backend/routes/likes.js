const express = require("express");
const router = express.Router();

const pool = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

// LIKE POST
router.post("/like/:postId", verifyToken, async (req, res) => {

    try {

        const postId = req.params.postId;
        const userId = req.user.id;

        // Check whether post exists
        const post = await pool.query(
            "SELECT id FROM posts WHERE id = $1",
            [postId]
        );

        if (post.rows.length === 0) {
            return res.status(404).json({
                message: "Post not found!"
            });
        }

        // Insert like
        const result = await pool.query(
            `INSERT INTO likes (post_id, user_id)
             VALUES ($1, $2)
             ON CONFLICT (post_id, user_id) DO NOTHING
             RETURNING *`,
            [postId, userId]
        );

        if (result.rows.length === 0) {
            return res.json({
                message: "You have already liked this post!"
            });
        }

        res.status(201).json({
            message: "Post liked successfully!",
            like: result.rows[0]
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to like post!",
            error: error.message
        });

    }

});

// UNLIKE POST
router.delete("/unlike/:postId", verifyToken, async (req, res) => {

    try {

        const postId = req.params.postId;
        const userId = req.user.id;

        const result = await pool.query(
            `DELETE FROM likes
             WHERE post_id = $1 AND user_id = $2
             RETURNING *`,
            [postId, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "You have not liked this post!"
            });
        }

        res.json({
            message: "Post unliked successfully!"
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to unlike post!",
            error: error.message
        });

    }

});

// GET TOTAL LIKES
router.get("/count/:postId", verifyToken, async (req, res) => {

    try {

        const postId = req.params.postId;

        const result = await pool.query(
            `SELECT COUNT(*) AS total_likes
             FROM likes
             WHERE post_id = $1`,
            [postId]
        );

        res.json({
            message: "Likes count fetched successfully!",
            total_likes: Number(result.rows[0].total_likes)
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to fetch likes!",
            error: error.message
        });

    }

});

// CHECK USER LIKE
router.get("/check/:postId", verifyToken, async (req, res) => {

    try {

        const postId = req.params.postId;
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT id FROM likes
             WHERE post_id = $1 AND user_id = $2`,
            [postId, userId]
        );

        res.json({
            liked: result.rows.length > 0
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to check like status!",
            error: error.message
        });

    }

});

module.exports = router;