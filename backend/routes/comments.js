const express = require("express");
const router = express.Router();

const pool = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

// ADD COMMENT
router.post("/add/:postId", verifyToken, async (req, res) => {

    try {

        const postId = req.params.postId;
        const userId = req.user.id;
        const { comment } = req.body;

        if (!comment || !comment.trim()) {
            return res.status(400).json({
                message: "Comment cannot be empty!"
            });
        }

        // Check post exists
        const post = await pool.query(
            "SELECT id FROM posts WHERE id = $1",
            [postId]
        );

        if (post.rows.length === 0) {
            return res.status(404).json({
                message: "Post not found!"
            });
        }

        // Insert comment
        const result = await pool.query(
            `INSERT INTO comments (post_id, user_id, comment)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [postId, userId, comment.trim()]
        );

        res.status(201).json({
            message: "Comment added successfully!",
            comment: result.rows[0]
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to add comment!",
            error: error.message
        });

    }

});

// GET COMMENTS
router.get("/post/:postId", verifyToken, async (req, res) => {

    try {

        const postId = req.params.postId;

        const result = await pool.query(
            `SELECT
                comments.id,
                comments.post_id,
                comments.user_id,
                comments.comment,
                comments.created_at,
                users.name,
                users.profile_image
             FROM comments
             JOIN users ON comments.user_id = users.id
             WHERE comments.post_id = $1
             ORDER BY comments.created_at ASC`,
            [postId]
        );

        res.json({
            message: "Comments fetched successfully!",
            comments: result.rows
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to fetch comments!",
            error: error.message
        });

    }

});

// UPDATE COMMENT
router.put("/update/:id", verifyToken, async (req, res) => {

    try {

        const commentId = req.params.id;
        const { comment } = req.body;

        if (!comment || !comment.trim()) {
            return res.status(400).json({
                message: "Comment cannot be empty!"
            });
        }

        const result = await pool.query(
            `UPDATE comments
             SET comment = $1
             WHERE id = $2 AND user_id = $3
             RETURNING *`,
            [comment.trim(), commentId, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Comment not found or unauthorized!"
            });
        }

        res.json({
            message: "Comment updated successfully!",
            comment: result.rows[0]
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to update comment!",
            error: error.message
        });

    }

});

// DELETE COMMENT
router.delete("/delete/:id", verifyToken, async (req, res) => {

    try {

        const commentId = req.params.id;

        const result = await pool.query(
            `DELETE FROM comments
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [commentId, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Comment not found or unauthorized!"
            });
        }

        res.json({
            message: "Comment deleted successfully!"
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to delete comment!",
            error: error.message
        });

    }

});

module.exports = router;