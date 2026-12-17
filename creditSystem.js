
const SPIN_COST = 5;

const PAYOUTS = {
    banana: 20,
    cherry: 30,
    watermelon: 50,
    lemon: 10,
    coin: 100
};

//This is to see where it goes delete later
const playerCredits = new Map();

//shows oo your balance
function getCredits(playerId) {
    if (!playerCredits.has(playerId)) {
        playerCredits.set(playerId, 100);
    }

    return playerCredits.get(playerId);
}

//charges you a fee
function chargeSpin(playerId) {
    let balance = getCredits(playerId);

    if (balance < SPIN_COST) {
        return {
            success: false,
            balance: balance
        };
    }

    balance -= SPIN_COST;
    playerCredits.set(playerId, balance);

    return {
        success: true,
        balance: balance
    };
}

//Credits for wins
function awardCredits(playerId, outcome) {
    const middleRow = outcome.map(reel => reel[1]);

    const allMatch = middleRow.every(
        symbol => symbol === middleRow[0]
    );

    let payout = 0;

    if (allMatch) {
        payout = PAYOUTS[middleRow[0]] || 0;
    }

    let balance = getCredits(playerId) + payout;

    playerCredits.set(playerId, balance);

    return {
        payout: payout,
        balance: balance
    };
}

module.exports = {
    getCredits,
    chargeSpin,
    awardCredits,
    SPIN_COST
};
