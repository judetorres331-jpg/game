const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const ballsLeftElement = document.getElementById("ballsLeft");
const powerFillElement = document.getElementById("powerFill");
const resetBtn = document.getElementById("resetBtn");
const newBallBtn = document.getElementById("newBallBtn");
const colorDots = document.querySelectorAll('.color-dot');

// Game constants
const BALL_RADIUS = 10;
const CUP_RADIUS = 25;
const CUP_HEIGHT = 40;
const GRAVITY = 0.2;
const FRICTION = 0.98;

// Character properties
const CHAR_WIDTH = 40;
const CHAR_HEIGHT = 90;
const CHAR_SPEED = 3;

// Game state
let score = 0;
let totalCups = 10;
let ballsLeft = 10;
let cups = [];
let ball = null;
let isDragging = false;
let dragStart = { x: 0, y: 0 };
let dragEnd = { x: 0, y: 0 };
let power = 0;
let cupColor = 'red'; // Changed default to red
let gameActive = true;
let lastTime = 0;
let particles = [];
let trajectoryPoints = [];
let characterX = 200;
let characterY = 500;
let armAngle = 0;
let armSwingDirection = 1;
let keys = {};
window.shiftKey = false; // Added missing shiftKey property

// Initialize cups in a diagonal line from far to near on the right side
function initCups() {
  cups = [];
  const startX = canvas.width - 150; // Right side of screen
  const startY = 100; // Top of screen
  
  // Create cups in a diagonal line from far (top-right) to near (bottom-right)
  for (let i = 0; i < totalCups; i++) {
    cups.push({
      x: startX - (i * 15), // Move left as we go down
      y: startY + (i * 40), // Move down as we go
      radius: CUP_RADIUS,
      height: CUP_HEIGHT,
      filled: false,
      color: cupColor
    });
  }
}

// Create a new ball
function createBall() {
  if (ballsLeft <= 0) return;
  
  ball = {
    x: characterX + 15,
    y: characterY - 30,
    radius: BALL_RADIUS,
    vx: 0,
    vy: 0,
    active: true,
    held: true
  };
  
  ballsLeft--;
  ballsLeftElement.textContent = ballsLeft;
}

// Draw Mario-style character with more realistic features
function drawPlayer() {
  ctx.save();
  
  // Update arm angle for animation
  armAngle += 0.1 * armSwingDirection;
  if (armAngle > 0.5 || armAngle < -0.5) {
    armSwingDirection *= -1;
  }
  
  // Draw shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(characterX, characterY + 15, CHAR_WIDTH/2, CHAR_WIDTH/6, 0, 0, Math.PI * 2);
  ctx.fill();
  
  // Body (overalls)
  ctx.fillStyle = '#E52521'; // Red
  ctx.fillRect(characterX - CHAR_WIDTH/2, characterY - CHAR_HEIGHT, CHAR_WIDTH, CHAR_HEIGHT);
  
  // Overalls straps
  ctx.fillStyle = '#2160DE'; // Blue
  ctx.fillRect(characterX - CHAR_WIDTH/2, characterY - CHAR_HEIGHT, 10, 30);
  ctx.fillRect(characterX + CHAR_WIDTH/2 - 10, characterY - CHAR_HEIGHT, 10, 30);
  
  // Overalls buttons
  ctx.fillStyle = '#FFD700'; // Gold
  ctx.beginPath();
  ctx.arc(characterX - 5, characterY - CHAR_HEIGHT + 45, 3, 0, Math.PI * 2);
  ctx.arc(characterX + 5, characterY - CHAR_HEIGHT + 45, 3, 0, Math.PI * 2);
  ctx.fill();
  
  // Head with more realistic shape
  ctx.fillStyle = '#F9CF00'; // Yellow
  ctx.beginPath();
  ctx.arc(characterX, characterY - CHAR_HEIGHT - 15, 20, 0, Math.PI * 2);
  ctx.fill();
  
  // Hat with more detail
  ctx.fillStyle = '#E52521'; // Red
  ctx.fillRect(characterX - 20, characterY - CHAR_HEIGHT - 35, 40, 10);
  ctx.fillRect(characterX - 15, characterY - CHAR_HEIGHT - 45, 30, 15);
  
  // Hat emblem
  ctx.fillStyle = 'white';
  ctx.font = '10px "Press Start 2P"';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('M', characterX, characterY - CHAR_HEIGHT - 38);
  
  // Eyes with more detail
  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.arc(characterX - 7, characterY - CHAR_HEIGHT - 18, 4, 0, Math.PI * 2);
  ctx.arc(characterX + 7, characterY - CHAR_HEIGHT - 18, 4, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = 'black';
  ctx.beginPath();
  ctx.arc(characterX - 5, characterY - CHAR_HEIGHT - 18, 2, 0, Math.PI * 2);
  ctx.arc(characterX + 5, characterY - CHAR_HEIGHT - 18, 2, 0, Math.PI * 2);
  ctx.fill();
  
  // Add eye highlights
  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.arc(characterX - 6, characterY - CHAR_HEIGHT - 19, 1, 0, Math.PI * 2);
  ctx.arc(characterX + 6, characterY - CHAR_HEIGHT - 19, 1, 0, Math.PI * 2);
  ctx.fill();
  
  // More detailed mustache
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(characterX, characterY - CHAR_HEIGHT - 8, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  
  // Nose
  ctx.fillStyle = '#F9CF00';
  ctx.beginPath();
  ctx.arc(characterX, characterY - CHAR_HEIGHT - 10, 4, 0, Math.PI * 2);
  ctx.fill();
  
  // Mouth
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(characterX, characterY - CHAR_HEIGHT - 3, 5, 0, Math.PI);
  ctx.fill();
  
  // Arms with more realistic hands
  ctx.fillStyle = '#F9CF00'; // Yellow
  
  // Left arm
  ctx.save();
  ctx.translate(characterX - 25, characterY - CHAR_HEIGHT + 20);
  ctx.rotate(-armAngle);
  ctx.fillRect(0, 0, 15, 8);
  
  // Realistic left hand
  ctx.fillStyle = '#F9CF00';
  ctx.beginPath();
  ctx.ellipse(0, 4, 6, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  
  // Fingers
  ctx.fillStyle = '#F9CF00';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(-2 + i * 1.5, -3, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  
  // Right arm (throwing arm)
  ctx.save();
  ctx.translate(characterX + 10, characterY - CHAR_HEIGHT + 20);
  ctx.rotate(armAngle);
  ctx.fillRect(0, 0, 15, 8);
  
  // Realistic right hand
  ctx.fillStyle = '#F9CF00';
  ctx.beginPath();
  ctx.ellipse(0, 4, 6, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  
  // Fingers
  ctx.fillStyle = '#F9CF00';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(-2 + i * 1.5, -3, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  
  // Legs with more detail
  ctx.fillStyle = '#2160DE'; // Blue
  ctx.fillRect(characterX - 15, characterY - 10, 12, 25);
  ctx.fillRect(characterX + 3, characterY - 10, 12, 25);
  
  // Realistic shoes with details
  ctx.fillStyle = '#8B4513'; // Brown
  ctx.fillRect(characterX - 17, characterY + 15, 16, 8);
  ctx.fillRect(characterX + 1, characterY + 15, 16, 8);
  
  // Shoe details
  ctx.fillStyle = '#5D2906';
  ctx.fillRect(characterX - 17, characterY + 18, 16, 2);
  ctx.fillRect(characterX + 1, characterY + 18, 16, 2);
  
  // Shoe laces
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(characterX - 10, characterY + 16);
  ctx.lineTo(characterX - 5, characterY + 16);
  ctx.stroke();
  
  ctx.beginPath();
  ctx.moveTo(characterX + 8, characterY + 16);
  ctx.lineTo(characterX + 13, characterY + 16);
  ctx.stroke();
  
  // Add texture to clothing
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
  ctx.lineWidth = 1;
  
  // Overalls texture
  ctx.beginPath();
  ctx.moveTo(characterX - CHAR_WIDTH/2 + 5, characterY - CHAR_HEIGHT + 40);
  ctx.lineTo(characterX + CHAR_WIDTH/2 - 5, characterY - CHAR_HEIGHT + 40);
  ctx.stroke();
  
  ctx.beginPath();
  ctx.moveTo(characterX, characterY - CHAR_HEIGHT + 20);
  ctx.lineTo(characterX, characterY - CHAR_HEIGHT + 60);
  ctx.stroke();
  
  ctx.restore();
}

// Draw realistic beer pong cups with 3D effect
function drawCups() {
  cups.forEach(cup => {
    ctx.save();
    
    // Choose color based on cup state
    let cupBaseColor;
    if (cup.filled) {
      cupBaseColor = '#94a3b8'; // Gray for filled cups
    } else {
      switch(cup.color) {
        case 'blue': cupBaseColor = '#3498db'; break;
        case 'red': cupBaseColor = '#e74c3c'; break;
        case 'green': cupBaseColor = '#2ecc71'; break;
        case 'yellow': cupBaseColor = '#f1c40f'; break;
      }
    }
    
    // Draw cup as a conical shape (more like real beer pong cups)
    const cupBottomRadius = cup.radius * 0.7;
    
    // Draw cup sides with gradient for 3D effect
    const gradient = ctx.createLinearGradient(
      cup.x - cup.radius, cup.y,
      cup.x + cup.radius, cup.y
    );
    gradient.addColorStop(0, cup.filled ? '#cbd5e1' : lightenColor(cupBaseColor, 30));
    gradient.addColorStop(0.5, cupBaseColor);
    gradient.addColorStop(1, cup.filled ? '#94a3b8' : darkenColor(cupBaseColor, 20));
    
    ctx.fillStyle = gradient;
    
    // Draw the conical shape of the cup
    ctx.beginPath();
    ctx.moveTo(cup.x - cup.radius, cup.y);
    ctx.lineTo(cup.x - cupBottomRadius, cup.y + cup.height);
    ctx.lineTo(cup.x + cupBottomRadius, cup.y + cup.height);
    ctx.lineTo(cup.x + cup.radius, cup.y);
    ctx.closePath();
    ctx.fill();
    
    // Draw the top rim of the cup (thicker for realism)
    ctx.beginPath();
    ctx.ellipse(cup.x, cup.y, cup.radius, cup.radius * 0.6, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Draw the bottom of the cup
    ctx.beginPath();
    ctx.ellipse(cup.x, cup.y + cup.height, cupBottomRadius, cupBottomRadius * 0.6, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Draw beer if filled
    if (cup.filled) {
      // Beer liquid with gradient
      const beerGradient = ctx.createLinearGradient(
        cup.x, cup.y,
        cup.x, cup.y + cup.height * 0.7
      );
      beerGradient.addColorStop(0, '#FFD700'); // Light gold at top
      beerGradient.addColorStop(1, '#D4AF37'); // Darker gold at bottom
      
      ctx.beginPath();
      ctx.moveTo(cup.x - cup.radius * 0.8, cup.y + 5);
      ctx.lineTo(cup.x - cupBottomRadius * 0.8, cup.y + cup.height * 0.7);
      ctx.lineTo(cup.x + cupBottomRadius * 0.8, cup.y + cup.height * 0.7);
      ctx.lineTo(cup.x + cup.radius * 0.8, cup.y + 5);
      ctx.closePath();
      ctx.fillStyle = beerGradient;
      ctx.fill();
      
      // Beer foam with bubbles
      ctx.beginPath();
      ctx.ellipse(cup.x, cup.y + 5, cup.radius * 0.8, cup.radius * 0.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 248, 231, 0.9)';
      ctx.fill();
      
      // Beer bubbles
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.arc(
          cup.x - cup.radius * 0.6 + Math.random() * cup.radius * 1.2, 
          cup.y + 10 + Math.random() * cup.height * 0.6, 
          1 + Math.random() * 2, 
          0, 
          Math.PI * 2
        );
        ctx.fill();
      }
    }
    
    // Cup reflection
    ctx.beginPath();
    ctx.ellipse(cup.x - cup.radius/3, cup.y - cup.radius/3, cup.radius/4, cup.radius/6, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.fill();
    
    ctx.restore();
  });
}

// Helper function to lighten a color
function lightenColor(color, percent) {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, ((num >> 16) & 0xff) + amt);
  const G = Math.min(255, ((num >> 8) & 0xff) + amt);
  const B = Math.min(255, (num & 0xff) + amt);
  return `#${((1 << 24) + (R << 16) + (G << 8) + B).toString(16).slice(1)}`;
}

// Helper function to darken a color
function darkenColor(color, percent) {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, ((num >> 16) & 0xff) - amt);
  const G = Math.max(0, ((num >> 8) & 0xff) - amt);
  const B = Math.max(0, (num & 0xff) - amt);
  return `#${((1 << 24) + (R << 16) + (G << 8) + B).toString(16).slice(1)}`;
}

// Draw ball with Mario-style
function drawBall() {
  if (!ball || !ball.active) return;
  
  ctx.save();
  
  // If ball is held by character, position it in hand
  if (ball.held) {
    ball.x = characterX + 15 + Math.cos(armAngle) * 15;
    ball.y = characterY - 60 + Math.sin(armAngle) * 15;
  }
  
  // Ball shadow
  ctx.beginPath();
  ctx.arc(ball.x, ball.y + 2, ball.radius, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
  ctx.fill();
  
  // Main ball with gradient
  const gradient = ctx.createRadialGradient(
    ball.x - ball.radius/3, ball.y - ball.radius/3, 1,
    ball.x, ball.y, ball.radius
  );
  gradient.addColorStop(0, '#ff6b6b');
  gradient.addColorStop(1, '#E52521');
  
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fillStyle = gradient;
  ctx.fill();
  
  // Ball highlight
  ctx.beginPath();
  ctx.arc(ball.x - ball.radius/3, ball.y - ball.radius/3, ball.radius/3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.fill();
  
  // Mario "M" on the ball
  ctx.fillStyle = 'white';
  ctx.font = `${ball.radius}px 'Press Start 2P'`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('M', ball.x, ball.y);
  
  ctx.restore();
}

// Draw aiming line
function drawAimingLine() {
  if (!isDragging || !ball) return;
  
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(ball.x, ball.y);
  ctx.lineTo(dragEnd.x, dragEnd.y);
  ctx.stroke();
  
  // Draw power indicator
  const dx = ball.x - dragEnd.x;
  const dy = ball.y - dragEnd.y;
  const dist = Math.min(Math.sqrt(dx*dx + dy*dy), 100);
  power = dist / 100;
  
  powerFillElement.style.width = `${power * 100}%`;
  
  ctx.restore();
}

// Draw trajectory prediction
function drawTrajectory() {
  if (!isDragging || !ball) return;
  
  trajectoryPoints = [];
  const dx = (ball.x - dragEnd.x) * 0.1;
  const dy = (ball.y - dragEnd.y) * 0.1;
  
  let predX = ball.x;
  let predY = ball.y;
  let predVx = dx;
  let predVy = dy;
  
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 215, 0, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(predX, predY);
  
  for (let i = 0; i < 100; i++) {
    predVy += GRAVITY;
    predX += predVx;
    predY += predVy;
    predVx *= FRICTION;
    predVy *= FRICTION;
    
    trajectoryPoints.push({x: predX, y: predY});
    ctx.lineTo(predX, predY);
    
    // Stop if hitting floor
    if (predY > canvas.height - BALL_RADIUS) break;
  }
  
  ctx.stroke();
  
  // Draw dots at trajectory points
  for (let i = 0; i < trajectoryPoints.length; i += 5) {
    ctx.beginPath();
    ctx.arc(trajectoryPoints[i].x, trajectoryPoints[i].y, 2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 215, 0, 0.8)';
    ctx.fill();
  }
  
  ctx.restore();
}

// Draw particles
function drawParticles() {
  particles.forEach((p, index) => {
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    
    // Update particle
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.05;
    p.alpha -= 0.01;
    
    // Remove dead particles
    if (p.alpha <= 0) {
      particles.splice(index, 1);
    }
  });
}

// Create explosion particles
function createExplosion(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 5,
      vy: (Math.random() - 0.5) * 5,
      size: Math.random() * 3 + 1,
      color: color,
      alpha: 1
    });
  }
}

// Update ball physics
function updateBall() {
  if (!ball || !ball.active || ball.held) return;
  
  // Apply gravity
  ball.vy += GRAVITY;
  
  // Update position
  ball.x += ball.vx;
  ball.y += ball.vy;
  
  // Apply friction
  ball.vx *= FRICTION;
  ball.vy *= FRICTION;
    
  // Floor collision
  if (ball.y > canvas.height - ball.radius) {
    ball.y = canvas.height - ball.radius;
    ball.vy = -ball.vy * 0.6; // Bounce with energy loss
    
    // If barely moving, stop the ball
    if (Math.abs(ball.vy) < 0.5) {
      ball.active = false;
    }
  }
  
  // Wall collisions
  if (ball.x < ball.radius) {
    ball.x = ball.radius;
    ball.vx = -ball.vx * 0.8;
  } else if (ball.x > canvas.width - ball.radius) {
    ball.x = canvas.width - ball.radius;
    ball.vx = -ball.vx * 0.8;
  }
  
  // Cup collisions - more realistic detection for conical cups
  cups.forEach(cup => {
    if (cup.filled) return;
    
    // Calculate the cone's properties
    const cupBottomRadius = cup.radius * 0.7;
    const cupSlope = (cup.radius - cupBottomRadius) / cup.height;
    
    // Calculate the ball's position relative to the cup
    const dx = ball.x - cup.x;
    const dy = ball.y - cup.y;
    
    // Calculate the expected radius of the cup at the ball's y-level
    const cupRadiusAtBallY = cup.radius - cupSlope * dy;
    
    // Check if ball is within the cup's conical shape
    const distance = Math.sqrt(dx*dx);
    
    if (dy > 0 && dy < cup.height && distance < cupRadiusAtBallY) {
      // Ball is inside the cup
      cup.filled = true;
      score++;
      scoreElement.textContent = score;
      
      // Create success particles
      createExplosion(cup.x, cup.y, '#2ecc71', 20);
      
      // Check for win condition
      if (score >= totalCups) {
        setTimeout(() => {
          alert('YOU WIN! Perfect game!');
          resetGame();
        }, 1000);
      }
      
      // Ball disappears after scoring
      ball.active = false;
    }
  });
  
  // Check if ball is out of bounds and stopped
  if (!ball.active && ball.y >= canvas.height - ball.radius - 5) {
    if (ballsLeft <= 0 && score < totalCups) {
      setTimeout(() => {
        alert('GAME OVER! Try again!');
        resetGame();
      }, 1000);
    }
  }
}

// Update character position based on keys pressed
function updateCharacter() {
  if (keys['a'] || keys['ArrowLeft']) {
    characterX -= CHAR_SPEED;
    if (characterX < CHAR_WIDTH/2) characterX = CHAR_WIDTH/2;
  }
  if (keys['d'] || keys['ArrowRight']) {
    characterX += CHAR_SPEED;
    if (characterX > canvas.width - CHAR_WIDTH/2) characterX = canvas.width - CHAR_WIDTH/2;
  }
  if (keys['w'] || keys['ArrowUp']) {
    characterY -= CHAR_SPEED;
    if (characterY < CHAR_HEIGHT + 20) characterY = CHAR_HEIGHT + 20;
  }
  if (keys['s'] || keys['ArrowDown']) {
    characterY += CHAR_SPEED;
    if (characterY > canvas.height - 10) characterY = canvas.height - 10;
  }
}

// Reset the game
function resetGame() {
  score = 0;
  ballsLeft = 3;
  scoreElement.textContent = score;
  ballsLeftElement.textContent = ballsLeft;
  initCups();
  createBall();
}

// Game loop
function gameLoop(timestamp) {
  const deltaTime = timestamp - lastTime;
  lastTime = timestamp;
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  updateCharacter();
  
  // Draw a simple floor
  ctx.fillStyle = '#4a7c59';
  ctx.fillRect(0, canvas.height - 20, canvas.width, 20);
  
  drawCups();
  drawPlayer();
  
  if (ball) {
    updateBall();
    drawBall();
  }
  
  drawAimingLine();
  if (isDragging && window.shiftKey) {
    drawTrajectory();
  }
  
  drawParticles();
  
  requestAnimationFrame(gameLoop);
}

// Initialize game
function init() {
  initCups();
  createBall();
  
  // Event listeners
  canvas.addEventListener('mousedown', handleMouseDown);
  canvas.addEventListener('mousemove', handleMouseMove);
  canvas.addEventListener('mouseup', handleMouseUp);
  
  resetBtn.addEventListener('click', resetGame);
  newBallBtn.addEventListener('click', createBall);
  
  // Keyboard events for movement
  window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (e.key === 'Shift') window.shiftKey = true;
  });
  
  window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
    if (e.key === 'Shift') window.shiftKey = false;
  });
  
  // Cup color selection
  colorDots.forEach(dot => {
    dot.addEventListener('click', () => {
      colorDots.forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
     
      cupColor = dot.getAttribute('data-color');
      initCups();
    });
  });
  
  // Start game loop
  requestAnimationFrame(gameLoop);
}

// Mouse event handlers
function handleMouseDown(e) {
  if (!ball || !ball.active || !ball.held) return;
  
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  // Check if click is on the ball
  const dx = x - ball.x;
  const dy = y - ball.y;
  const distance = Math.sqrt(dx*dx + dy*dy);
  
  if (distance <= ball.radius) {
    isDragging = true;
    dragStart.x = ball.x;
    dragStart.y = ball.y;
    dragEnd.x = ball.x;
    dragEnd.y = ball.y;
  }
}

function handleMouseMove(e) {
  if (!isDragging) return;
  
  const rect = canvas.getBoundingClientRect();
  dragEnd.x = e.clientX - rect.left;
  dragEnd.y = e.clientY - rect.top;
}

function handleMouseUp() {
  if (!isDragging || !ball) return;
  
  isDragging = false;
  
  // Calculate velocity based on drag distance
  const dx = (ball.x - dragEnd.x) * 0.1;
  const dy = (ball.y - dragEnd.y) * 0.1;
  
  // Apply velocity to ball and release it
  ball.vx = dx;
  ball.vy = dy;
  ball.held = false;
  
  // Reset power meter
  powerFillElement.style.width = '0%';
}

// Start the game
init();