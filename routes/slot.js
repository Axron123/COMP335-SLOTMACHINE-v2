
var express = require('express');
var router = express.Router();

const {
    generateOutcome,
    calculatePayout,
    SPIN_COST
} = require('./slotMachine');

const ensureAuthenticated = require('../middleware/auth');
const pool = require('../database/db');

// Handle spin request
router.post('/', ensureAuthenticated, async function(req, res) {
    try {

        // Generate the spin result
        const outcome = generateOutcome();

        // Calculate winnings
        const payout = calculatePayout(outcome);

        // Deduct spin cost and add winnings
        const result = await pool.query(
            `UPDATE users
             SET credits = credits - $1 + $2
             WHERE id = $3 AND credits >= $1
             RETURNING credits`,
            [SPIN_COST, payout, req.user.id]
        );

        // Check whether the user has enough credits
        if (result.rows.length === 0) {
            return res.status(400).json({
                message: 'Not enough credits!'
            });
        }

        // Send the result to the client
        res.json({
            outcome: outcome,
            credits: result.rows[0].credits,
            win: payout > 0,
            payout: payout
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Something went wrong.'
        });
    }
});

module.exports = router;
