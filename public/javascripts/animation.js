
const ICONS = [
    'banana',
    'cherry',
    'watermelon',
    'lemon',
    'coin'
];

const BASE_SPINNING_DURATION = 2.7;
const COLUMN_SPINNING_DURATION = 0.3;
const ITEM_HEIGHT = 100;

let cols;

window.addEventListener('DOMContentLoaded', function() {
    cols = document.querySelectorAll('.col');

    setInitialItems();

    const spinButton = document.querySelector('.start-button');
    spinButton.disabled = true;

    spinButton.addEventListener('click', spin);

    setupAuthentication();

    checkSession();
});


// --------------------------------------
// AUTHENTICATION
// --------------------------------------

function setupAuthentication() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const showRegisterButton = document.getElementById('show-register');

    // Show the registration form
    showRegisterButton.addEventListener('click', function() {
        loginForm.style.display = 'none';
        registerForm.style.display = 'flex';
        showRegisterButton.style.display = 'none';

        document.querySelector('#login-panel h2').textContent =
            'CREATE ACCOUNT';

        document.getElementById('login-message').textContent = '';
    });

    // Register a new account
    registerForm.addEventListener('submit', async function(event) {
        event.preventDefault();

        const username = document.getElementById('register-username').value;
        const password = document.getElementById('register-password').value;
        const message = document.getElementById('login-message');

        try {
            const response = await fetch('/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (!response.ok) {
                message.textContent = data.message;
                return;
            }

            message.textContent = 'Account created! Please log in.';

            registerForm.style.display = 'none';
            loginForm.style.display = 'flex';
            showRegisterButton.style.display = 'block';

            document.querySelector('#login-panel h2').textContent =
                'PLAYER LOGIN';

            document.getElementById('username').value = username;
            document.getElementById('password').value = '';

        } catch (error) {
            console.error(error);
            message.textContent = 'Unable to connect to server.';
        }
    });

    // Log in an existing account
    loginForm.addEventListener('submit', async function(event) {
        event.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const message = document.getElementById('login-message');

        try {
            const response = await fetch('/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (!response.ok) {
                message.textContent = data.message;
                return;
            }

            updatePlayerInterface(data.user);

        } catch (error) {
            console.error(error);
            message.textContent = 'Unable to connect to server.';
        }
    });
}


// Check whether the player is already logged in
async function checkSession() {
    try {
        const response = await fetch('/auth/me');

        if (!response.ok) {
            return;
        }

        const data = await response.json();

        updatePlayerInterface(data.user);

    } catch (error) {
        console.error('Unable to check session:', error);
    }
}


// Update the interface after login
function updatePlayerInterface(user) {
    document.getElementById('login-panel').style.display = 'none';

    document.getElementById('credits').textContent =
        `Credits: ${user.credits}`;

    document.querySelector('.start-button').disabled = false;
}


// --------------------------------------
// REEL SYMBOLS
// --------------------------------------

function getRandomIcon() {
    return ICONS[Math.floor(Math.random() * ICONS.length)];
}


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


// Fill the reels with random symbols
function setInitialItems() {
    const baseItemAmount = 40;

    for (let i = 0; i < cols.length; i++) {
        const col = cols[i];
        const amountOfItems = baseItemAmount + (i * 3);

        let items = '';
        let firstThreeItems = '';

        for (let x = 0; x < amountOfItems; x++) {
            const icon = getRandomIcon();
            const item = createItem(icon);

            items += item;

            if (x < 3) {
                firstThreeItems += item;
            }
        }

        col.innerHTML = items + firstThreeItems;
    }
}


// --------------------------------------
// SPINNING
// --------------------------------------

async function spin() {
    const button = document.querySelector('.start-button');
    const message = document.getElementById('game-message');
    const creditsDisplay = document.getElementById('credits');

    button.disabled = true;

    try {
        const response = await fetch('/spin', {
            method: 'POST'
        });

        const data = await response.json();

        if (!response.ok) {
            message.textContent = data.message || 'Unable to spin!';
            return;
        }

        creditsDisplay.textContent = `Credits: ${data.credits}`;

        if (data.win) {
            message.textContent = `You won ${data.payout} credits!`;
        } else {
            message.textContent = 'No win. Try again!';
        }

        setResult(data.outcome);

        await animateReels();

    } catch (error) {
        console.error(error);
        message.textContent = 'Something went wrong!';

    } finally {
        button.disabled = false;
    }
}


// Animate all five reels
async function animateReels() {
    const animations = [];

    for (let i = 0; i < cols.length; i++) {
        const col = cols[i];
        const icons = col.querySelectorAll('.icon');

        const distance = (icons.length - 3) * ITEM_HEIGHT;

        const duration =
            (BASE_SPINNING_DURATION + i * COLUMN_SPINNING_DURATION) * 1000;

        const animation = col.animate(
            [
                { transform: 'translateY(0)' },
                { transform: `translateY(-${distance}px)` }
            ],
            {
                duration: duration,
                easing: 'cubic-bezier(0.15, 0.85, 0.25, 1)'
            }
        );

        animations.push(animation.finished);
    }

    await Promise.all(animations);

    cols.forEach(function(col) {
        col.style.transform = 'translateY(0)';
    });
}


// --------------------------------------
// SETTING THE RESULT
// --------------------------------------

function setResult(outcome) {
    for (let i = 0; i < cols.length; i++) {
        const col = cols[i];
        const results = outcome[i];

        const icons = col.querySelectorAll('.icon');

        for (let j = 0; j < 3; j++) {
            const item = createItem(results[j]);

            icons[j].outerHTML = item;
            icons[icons.length - 3 + j].outerHTML = item;
        }
    }
}
