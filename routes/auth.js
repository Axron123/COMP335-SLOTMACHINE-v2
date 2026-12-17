const express = require('express');
const router = express.Router();

const bcrypt = require('bcryptjs');
const pool = require('../database/db');
const passport = require('passport');

router.post('/register', async function(req, res) {
    try {
        const { username, password } = req.body;

        // Validate input
        if (!username || !password) {
            return res.status(400).json({
                message: 'Username and password are required.'
            });
        }

        // Hash the password
        const passwordHash = await bcrypt.hash(password, 10);

        // Insert the new user into PostgreSQL
        const result = await pool.query(
            'INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING id, username, credits',
            [username, passwordHash]
        );

        res.status(201).json({
            message: 'Account created successfully!',
            user: result.rows[0]
        });

    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Username already exists.'
            });
        }

        console.error(error);

        res.status(500).json({
            message: 'Something went wrong.'
        });
    }
});

// Login endpoint
router.post('/login', function(req, res, next) {

    passport.authenticate('local', function(err, user) {

        // Handle authentication errors
        if (err) {
            return next(err);
        }

        // Invalid username or password
        if (!user) {
            return res.status(401).json({
                message: 'Invalid username or password.'
            });
        }

        // Create login session
        req.logIn(user, function(err) {

            if (err) {
                return next(err);
            }

            res.json({
                message: 'Login successful!',
                user: {
                    id: user.id,
                    username: user.username,
                    credits: user.credits
                }
            });
        });

    })(req, res, next);
});

// Get currently authenticated user
router.get('/me', function(req, res) {

    if (!req.isAuthenticated()) {
        return res.status(401).json({
            message: 'You are not logged in.'
        });
    }

    res.json({
        user: {
            id: req.user.id,
            username: req.user.username,
            credits: req.user.credits
        }
    });
});

// Logout endpoint
router.post('/logout', function(req, res, next) {

    req.logout(function(err) {

        if (err) {
            return next(err);
        }

        res.json({
            message: 'Logged out successfully!'
        });
    });
});
module.exports = router;