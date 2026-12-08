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

module.exports = { generateOutcome };