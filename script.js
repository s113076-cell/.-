const ball = document.getElementById('ball');
const scoreDisplay = document.getElementById('score');
const powerBar = document.getElementById('power-bar');
const hoop = document.getElementById('hoop');

let score = 0;
let isShooting = false;
let power = 0;
let powerInterval;

// --- Game Constants (will be updated) ---
let GAME_WIDTH = 800;
let GAME_HEIGHT = 600;
let BALL_DIAMETER = 50;
let BALL_RADIUS = BALL_DIAMETER / 2;
let HOOP_RIGHT_EDGE, HOOP_TOP_EDGE, RIM_LEFT_EDGE, RIM_HOOP_LINE_Y;
let BACKBOARD_LEFT_EDGE, BACKBOARD_RIGHT_EDGE, BACKBOARD_TOP_EDGE, BACKBOARD_BOTTOM_EDGE;

// Function to update constants based on hoop's position
function updateConstants() {
    const hoopRect = hoop.getBoundingClientRect();
    const gameRect = hoop.parentElement.getBoundingClientRect();

    GAME_WIDTH = gameRect.width;
    GAME_HEIGHT = gameRect.height;
    
    HOOP_TOP_EDGE = hoopRect.top - gameRect.top;
    HOOP_RIGHT_EDGE = hoopRect.right - gameRect.left;

    const RIM_TOP_OFFSET = 60;
    const RIM_WIDTH = 80;
    RIM_LEFT_EDGE = HOOP_RIGHT_EDGE - RIM_WIDTH;
    RIM_HOOP_LINE_Y = HOOP_TOP_EDGE + RIM_TOP_OFFSET;

    const BACKBOARD_WIDTH = 15;
    const BACKBOARD_HEIGHT = 150;
    BACKBOARD_LEFT_EDGE = HOOP_RIGHT_EDGE;
    BACKBOARD_RIGHT_EDGE = BACKBOARD_LEFT_EDGE + BACKBOARD_WIDTH;
    BACKBOARD_TOP_EDGE = HOOP_TOP_EDGE;
    BACKBOARD_BOTTOM_EDGE = BACKBOARD_TOP_EDGE + BACKBOARD_HEIGHT;
}


// Ball properties
let posX = 50;
let posY = 60; 
let prevPosY = posY;
let velX = 0;
let velY = 0;
const gravity = -0.5;


window.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || isShooting) return;
    if (!powerInterval) {
        power = 0;
        powerInterval = setInterval(() => {
            if (power < 100) {
                power += 2;
                powerBar.style.width = `${power}%`;
            }
        }, 20);
    }
});

window.addEventListener('keyup', (e) => {
    if (e.code !== 'Space' || isShooting) return;

    clearInterval(powerInterval);
    powerInterval = null;

    if (power > 0) {
        isShooting = true;
        velX = 8 + (power / 100) * 9;
        velY = 15 + (power / 100) * 12;
        prevPosY = posY;
        requestAnimationFrame(animate);
    }
});

function getBallCenter() {
    const ballBottom = posY;
    const ballLeft = posX;
    return {
        x: ballLeft + BALL_RADIUS,
        y: GAME_HEIGHT - ballBottom - BALL_RADIUS
    };
}

function increaseDifficulty() {
    // Calculate new random position for the hoop, relative to game size
    // Top: between 15% and 50% of game height
    const newTop = Math.floor(Math.random() * (GAME_HEIGHT * 0.35)) + (GAME_HEIGHT * 0.15);
    // Right: between 10% and 40% of game width
    const newRight = Math.floor(Math.random() * (GAME_WIDTH * 0.3)) + (GAME_WIDTH * 0.1);

    hoop.style.top = `${newTop}px`;
    hoop.style.right = `${newRight}px`;

    // IMPORTANT: Update constants to reflect the new position
    setTimeout(updateConstants, 50); // Use a small timeout to ensure DOM has updated
}

function animate() {
    if (!isShooting) return;

    const prevBallCenter = getBallCenter();

    velY += gravity;
    posX += velX;
    posY += velY;

    const ballCenter = getBallCenter();
    const ballBottom = ballCenter.y + BALL_RADIUS;
    const prevBallBottom = prevBallCenter.y + BALL_RADIUS;

        // --- Unified Hoop Interaction Logic ---
        if (
            velY < 0 && // Ball is going down
            prevBallCenter.y < RIM_HOOP_LINE_Y &&
            ballCenter.y >= RIM_HOOP_LINE_Y
        ) {
            // The ball's center has crossed the hoop line. Now, where did it cross?
            const t = (RIM_HOOP_LINE_Y - prevBallCenter.y) / (ballCenter.y - prevBallCenter.y);
            const intersectionX = prevBallCenter.x + t * (ballCenter.x - prevBallCenter.x);
    
            // Define the actual opening vs the rim structure
            const rimThickness = 5; // A virtual thickness for the rim metal
            const openingLeft = RIM_LEFT_EDGE + rimThickness;
                    const openingRight = HOOP_RIGHT_EDGE - rimThickness;
            
                    if (intersectionX > openingLeft && intersectionX < openingRight) {
                        // --- IT'S A SCORE ---
                        score++;
                        scoreDisplay.textContent = `Score: ${score}`;
            
                                    if (score > 0 && score % 3 === 0) {
                                        increaseDifficulty();
                                    }            
                        resetShot();
                        return;
            
                    } else if (intersectionX > RIM_LEFT_EDGE && intersectionX < HOOP_RIGHT_EDGE) {
                        // --- IT'S A BOUNCE OFF THE RIM ---
                        velY *= -0.7; // Bounce with energy loss
                    }
                }
            
                // Backboard collision
                if (
                    ballCenter.x + BALL_RADIUS > BACKBOARD_LEFT_EDGE &&
                    ballCenter.x - BALL_RADIUS < BACKBOARD_RIGHT_EDGE &&
                    ballCenter.y > BACKBOARD_TOP_EDGE &&
                    ballCenter.y < BACKBOARD_BOTTOM_EDGE &&
                    velX > 0
                ) {
                    velX *= -0.8; 
                    posX = BACKBOARD_LEFT_EDGE - BALL_DIAMETER - 1;
                }    // Ground or off-screen right collision
    if (posY < 0 || posX > GAME_WIDTH) {
        resetShot();
        return;
    }
    
    // Left wall collision
    if (posX < 0) {
        velX *= -0.8;
    }

    ball.style.left = `${posX}px`;
    ball.style.bottom = `${posY}px`;

    requestAnimationFrame(animate);
}

function resetShot() {
    isShooting = false;
    power = 0;
    powerBar.style.width = '0%';
    posX = 50;
    posY = 60;
    ball.style.left = `${posX}px`;
    ball.style.bottom = `${posY}px`;
}

// Initial setup
updateConstants();