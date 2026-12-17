
const ICONS = [
    'banana',
    'cherry',
    'watermelon',
    'lemon',
    'coin'
];

const BASE_SPINNING_DURATION = 2.7;
const COLUMN_SPINNING_DURATION = 0.3;

let cols;

window.addEventListener('DOMContentLoaded', function() {
    cols = document.querySelectorAll('.col');

    setInitialItems();

    document.querySelector('.start-button')
        .addEventListener('click', spin);
});

//randomly select symbol from ICONS
function getRandomIcon() {
    return ICONS[Math.floor(Math.random() * ICONS.length)];
}

//create the HTML for a symbol
function createItem(icon) {
    if (icon === 'coin') {
        return `
            <div class="icon" data-item="${icon}">
                <div class="coin"></div>
            </div>
        `;
    }

    return `
        <div class="icon" data-item="${icon}">
            <img src="/images/${icon}.png" alt="${icon}">
        </div>
    `;
}

//fill reels with random symbols
function setInitialItems() {
    let baseItemAmount = 40;

    //loop through each coloumn/reel

    for (let i = 0; i < cols.length; i++) {
        let col = cols[i];

        //formula to add more items to subsequent reels
        let amountOfItems = baseItemAmount + (i * 3);

        let items = '';
        let firstThreeItems = '';

        //loop through items in a single column/reel
        for (let x = 0; x < amountOfItems; x++) {
            let icon = getRandomIcon();

            let item = createItem(icon);

            items += item;

            //save the first three symbols
            if (x < 3) {
                firstThreeItems += item;
            }
        }

        //duplicate the first three symbols at the end, creates seamless transition when animation jumps to original position
        col.innerHTML = items + firstThreeItems;
    }
}

/*request spin outcome from the server
async function requestOutcome() {
    try {
        const response = await fetch('/spin', {
            method: 'POST'
        });

        const data = await response.json();

        animateReels(data.outcome);

    } catch (error) {
        console.error('Error getting spin outcome:', error);
    }
}
*/


//after spin is requested, play animation until outcome is displayed


async function spin() {
    let button = document.querySelector('.start-button');

    button.disabled = true;

    try {
        const response = await fetch('/spin', {
            method: 'POST'
        });

        const data = await response.json();

        // Handle insufficient credits
        if (!response.ok) {
            document.getElementById('game-message').textContent =
                data.error || 'Unable to spin';

            if (data.credits !== undefined) {
                document.getElementById('credits').textContent = data.credits;
            }

            button.disabled = false;
            return;
        }

        // Update credits
        document.getElementById('credits').textContent = data.credits;

        // Display win or loss
        document.getElementById('game-message').textContent =
            data.win
                ? 'You won ' + data.payout + ' credits!'
                : 'No win this time!';

        let duration = BASE_SPINNING_DURATION;

        // Set animation duration for each reel
        for (let i = 0; i < cols.length; i++) {
            duration += COLUMN_SPINNING_DURATION;

            cols[i].style.animationDuration = duration + 's';

            duration += randomDuration();
        }

        // Start the reel animation
        const container = document.getElementById('container');
        container.classList.remove('spinning');
        void container.offsetWidth;
        container.classList.add('spinning');

        // Update symbols while reels are spinning
        window.setTimeout(function() {
            setResult(data.outcome);
        }, BASE_SPINNING_DURATION * 1000 / 2);

        // Stop animation and unlock button
        window.setTimeout(function() {
            container.classList.remove('spinning');
            button.disabled = false;
        }, duration * 1000);

    } catch (error) {
        console.error('Spin error:', error);

        document.getElementById('game-message').textContent =
            'Error spinning. Please try again.';

        button.disabled = false;
    }
}



function randomDuration() {
    return Math.floor(Math.random() * 10) / 100;
}
function setResult(outcome) {
    // Loop through all reels
    for (let i = 0; i < cols.length; i++) {

        let col = cols[i];
        let results = outcome[i];
        let icons = col.querySelectorAll('.icon');

        for (let j = 0; j < 3; j++) {
            let item = createItem(results[j]);

            // Replace the first three symbols
            icons[j].outerHTML = item;

            // Replace the duplicated last three symbols
            icons[icons.length - 3 + j].outerHTML = item;
        }
    }
}