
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

        if (!response.ok) {
            throw new Error('Failed to get spin outcome');
        }

        const data = await response.json();

        let duration = BASE_SPINNING_DURATION;

        //set animation duration for each reel
        for (let i = 0; i < cols.length; i++) {
            duration += COLUMN_SPINNING_DURATION;

            cols[i].style.animationDuration = duration + 's';

            duration += randomDuration();
        }

        //start the reel animation
        document.getElementById('container').classList.add('spinning');

        //update symbols while reels are spinning
        window.setTimeout(function() {
            setResult(data.outcome);
        }, BASE_SPINNING_DURATION * 1000 / 2);

        //stop animation and re-enable button
        window.setTimeout(function() {
            document.getElementById('container').classList.remove('spinning');
            button.disabled = false;
        }, duration * 1000);

    } catch (error) {
        console.error('Spin error:', error);
        button.disabled = false;
    }
}

function setResult(outcome) {
    //loop through all reels
    for (let i = 0; i < cols.length; i++) {

        let col = cols[i];

        let results = outcome[i];

        let icons = col.querySelectorAll('.icon');

        for (let j = 0; j < 3; j++) {
            let item = createItem(results[j]);

            //replace the first three symbols
            icons[j].outerHTML = item;

            //replace the duplicated last three symbols
            icons[icons.length - 3 + j].outerHTML = item;
        }
    }
}

function randomDuration() {
    return Math.floor(Math.random() * 10) / 100;
}
