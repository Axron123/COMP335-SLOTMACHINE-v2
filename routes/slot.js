var express = require('express');
var router = express.Router();

const { generateOutcome } = require('../utils/slotMachine');

//handle spin request
router.post('/', function(req, res) {
    let outcome = generateOutcome();

    res.json({ outcome: outcome });
});

module.exports = router;