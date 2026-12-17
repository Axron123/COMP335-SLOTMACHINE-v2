
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcryptjs');
const pool = require('../database/db');

module.exports = function(passport) {

    passport.use(new LocalStrategy(
        async function(username, password, done) {
            try {
                // Find the user in PostgreSQL
                const result = await pool.query(
                    'SELECT id, username, password_hash, credits FROM users WHERE username = $1',
                    [username]
                );

                // Check whether the username exists
                if (result.rows.length === 0) {
                    return done(null, false);
                }

                const user = result.rows[0];

                // Compare submitted password with stored hash
                const passwordMatch = await bcrypt.compare(
                    password,
                    user.password_hash
                );

                if (!passwordMatch) {
                    return done(null, false);
                }

                // Authentication successful
                return done(null, {
                    id: user.id,
                    username: user.username,
                    credits: user.credits
                });

            } catch (error) {
                return done(error);
            }
        }
    ));

    // Store the user's ID in the session
    passport.serializeUser(function(user, done) {
        done(null, user.id);
    });

    // Retrieve the user using their ID
    passport.deserializeUser(async function(id, done) {
        try {
            const result = await pool.query(
                'SELECT id, username, credits FROM users WHERE id = $1',
                [id]
            );

            if (result.rows.length === 0) {
                return done(null, false);
            }

            done(null, result.rows[0]);

        } catch (error) {
            done(error);
        }
    });
};
