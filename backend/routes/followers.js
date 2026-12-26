const express = require("express");
const router = express.Router();

const pool = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

// FOLLOW USER
router.post("/follow/:userId", verifyToken, async (req, res) => {

    try {

        const followerId = req.user.id;
        const followingId = req.params.userId;

        // Check user exists
        const user = await pool.query(
            "SELECT id FROM users WHERE id = $1",
            [followingId]
        );

        if (user.rows.length === 0) {
            return res.status(404).json({
                message: "User not found!"
            });
        }

        // Prevent following yourself
        if (followerId == followingId) {
            return res.status(400).json({
                message: "You cannot follow yourself!"
            });
        }

        // Insert follow relationship
        const result = await pool.query(
            `INSERT INTO followers (follower_id, following_id)
             VALUES ($1, $2)
             ON CONFLICT (follower_id, following_id) DO NOTHING
             RETURNING *`,
            [followerId, followingId]
        );

        if (result.rows.length === 0) {
            return res.json({
                message: "You are already following this user!"
            });
        }

        res.status(201).json({
            message: "User followed successfully!",
            follow: result.rows[0]
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to follow user!",
            error: error.message
        });

    }

});

// UNFOLLOW USER
router.delete("/unfollow/:userId", verifyToken, async (req, res) => {

    try {

        const followerId = req.user.id;
        const followingId = req.params.userId;

        const result = await pool.query(
            `DELETE FROM followers
             WHERE follower_id = $1
             AND following_id = $2
             RETURNING *`,
            [followerId, followingId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "You are not following this user!"
            });
        }

        res.json({
            message: "User unfollowed successfully!"
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to unfollow user!",
            error: error.message
        });

    }

});

// GET FOLLOWERS LIST
router.get("/followers/:userId", verifyToken, async (req, res) => {

    try {

        const userId = req.params.userId;

        const result = await pool.query(
            `SELECT
                users.id,
                users.name,
                users.email,
                users.bio,
                users.profile_image
             FROM followers
             JOIN users
             ON followers.follower_id = users.id
             WHERE followers.following_id = $1
             ORDER BY followers.created_at DESC`,
            [userId]
        );

        res.json({
            message: "Followers fetched successfully!",
            total_followers: result.rows.length,
            followers: result.rows
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to fetch followers!",
            error: error.message
        });

    }

});

// GET FOLLOWING LIST
router.get("/following/:userId", verifyToken, async (req, res) => {

    try {

        const userId = req.params.userId;

        const result = await pool.query(
            `SELECT
                users.id,
                users.name,
                users.email,
                users.bio,
                users.profile_image
             FROM followers
             JOIN users
             ON followers.following_id = users.id
             WHERE followers.follower_id = $1
             ORDER BY followers.created_at DESC`,
            [userId]
        );

        res.json({
            message: "Following fetched successfully!",
            total_following: result.rows.length,
            following: result.rows
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to fetch following!",
            error: error.message
        });

    }

});

// GET FOLLOWERS AND FOLLOWING COUNT
router.get("/count/:userId", verifyToken, async (req, res) => {

    try {

        const userId = req.params.userId;

        const result = await pool.query(
            `SELECT
                (SELECT COUNT(*)
                 FROM followers
                 WHERE following_id = $1) AS followers,

                (SELECT COUNT(*)
                 FROM followers
                 WHERE follower_id = $1) AS following`,
            [userId]
        );

        res.json({
            message: "Follow counts fetched successfully!",
            followers: Number(result.rows[0].followers),
            following: Number(result.rows[0].following)
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to fetch follow counts!",
            error: error.message
        });

    }

});

// CHECK FOLLOW STATUS
router.get("/check/:userId", verifyToken, async (req, res) => {

    try {

        const followerId = req.user.id;
        const followingId = req.params.userId;

        const result = await pool.query(
            `SELECT id FROM followers
             WHERE follower_id = $1
             AND following_id = $2`,
            [followerId, followingId]
        );

        res.json({
            isFollowing: result.rows.length > 0
        });

    } catch (error) {

        res.status(500).json({
            message: "Unable to check follow status!",
            error: error.message
        });

    }

});

module.exports = router;