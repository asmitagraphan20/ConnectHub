const express = require("express");
const router = express.Router();

const pool = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

// CREATE POST
router.post("/create", verifyToken, async (req, res) => {

    try {

        const { content, image } = req.body;

        if ((!content || !content.trim()) && !image) {
            return res.status(400).json({
                message: "Post content or image is required!"
            });
        }

        const result = await pool.query(
            `INSERT INTO posts (user_id, content, image)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [
                req.user.id,
                content || "",
                image || null
            ]
        );

        res.status(201).json({
            message: "Post created successfully!",
            post: result.rows[0]
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to create post!",
            error: error.message
        });

    }

});

// GET ALL POSTS
router.get("/all", verifyToken, async (req, res) => {

    try {

        const result = await pool.query(
            `SELECT 
                posts.id,
                posts.user_id,
                posts.content,
                posts.image,
                posts.created_at,
                users.name,
                users.profile_image
             FROM posts
             JOIN users ON posts.user_id = users.id
             ORDER BY posts.created_at DESC`
        );

        res.json({
            message: "Posts fetched successfully!",
            posts: result.rows
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to fetch posts!",
            error: error.message
        });

    }

});

// GET POSTS BY USER
router.get("/user/:id", verifyToken, async (req, res) => {

    try {

        const userId = req.params.id;

        const result = await pool.query(
            `SELECT 
                posts.*,
                users.name,
                users.profile_image
             FROM posts
             JOIN users ON posts.user_id = users.id
             WHERE posts.user_id = $1
             ORDER BY posts.created_at DESC`,
            [userId]
        );

        res.json({
            message: "User posts fetched successfully!",
            posts: result.rows
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to fetch user posts!",
            error: error.message
        });

    }

});

// UPDATE POST
router.put("/update/:id", verifyToken, async (req, res) => {

    try {

        const postId = req.params.id;
        const { content, image } = req.body;

        if ((!content || !content.trim()) && !image) {
            return res.status(400).json({
                message: "Post content or image is required!"
            });
        }

        const result = await pool.query(
            `UPDATE posts
             SET content = $1,
                 image = $2
             WHERE id = $3 AND user_id = $4
             RETURNING *`,
            [
                content || "",
                image || null,
                postId,
                req.user.id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Post not found or unauthorized!"
            });
        }

        res.json({
            message: "Post updated successfully!",
            post: result.rows[0]
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to update post!",
            error: error.message
        });

    }

});

// DELETE POST
router.delete("/delete/:id", verifyToken, async (req, res) => {

    try {

        const postId = req.params.id;

        const result = await pool.query(
            `DELETE FROM posts
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [postId, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Post not found or unauthorized!"
            });
        }

        res.json({
            message: "Post deleted successfully!"
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to delete post!",
            error: error.message
        });

    }

});

module.exports = router;

