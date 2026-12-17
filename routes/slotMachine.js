const ICONS = [
    'banana',
    'cherry',
    'watermelon',
    'lemon',
    'coin'
];

//generate one random symbol
function getRandomIcon() {
    return ICONS[Math.floor(Math.random() * ICONS.length)];
}

//generate the outcome for all five reels
function generateOutcome() {
    let results = [];

    for (let i = 0; i < 5; i++) {
        let reel = [];

        //generate three symbols for this reel
        for (let j = 0; j < 3; j++) {
            reel.push(getRandomIcon());
        }

        results.push(reel);
    }

    return results;
}


const SPIN_COST = 5;

const PAYOUTS = {
    banana: 200,
    cherry: 300,
    watermelon: 500,
    lemon: 100,
    coin: 1000
};

// Calculate the payout for a spin
function calculatePayout(outcome) {

    // Get the middle symbol from each reel
    const middleRow = outcome.map(reel => reel[1]);

    // Check whether all five middle symbols match
    const allMatch = middleRow.every(
        symbol => symbol === middleRow[0]
    );

    // Return the payout if all five match
    if (allMatch) {
        return PAYOUTS[middleRow[0]];
    }

    return 0;
}


module.exports = {
    generateOutcome,
    calculatePayout,
    SPIN_COST
};