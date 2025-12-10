// Aliguli Mane Game Logic
// Game State
let pits = Array(14).fill(5);
let stores = [0, 0];
let currentPlayer = 1;
let isAnimating = false;
let gameOver = false;

// Game Mode (read from URL parameters)
const urlParams = new URLSearchParams(window.location.search);
const gameMode = urlParams.get('mode') || 'pvp';
const aiDifficulty = urlParams.get('difficulty') || 'beginner';
console.log(`Game Mode: ${gameMode}${gameMode === 'pvc' ? ` (AI: ${aiDifficulty})` : ''}`);

// AI Move Trigger
async function triggerAIMove() {
  if (gameMode !== 'pvc' || currentPlayer !== 2 || gameOver || isAnimating) {
    return;
  }

  console.log("Triggering AI move...");
  await sleep(800); // Small delay for realism

  // Check if AI function exists
  if (typeof getAIMove !== 'function') {
    console.error("AI function not loaded!");
    return;
  }

  const aiPit = getAIMove();
  if (aiPit !== null) {
    console.log(`AI selected pit: ${aiPit}`);
    await handlePitClick(aiPit);
  }
}

// --- DEBUG UTILS ---
function updateDebugInfo() {
  document.getElementById('debug-player').textContent = `CP: ${currentPlayer}`;
  document.getElementById('debug-anim').textContent = `Anim: ${isAnimating}`;
}

function forceEndTurn() {
  isAnimating = false;
  currentPlayer = currentPlayer === 1 ? 2 : 1;
  updateStatus(`Player ${currentPlayer}'s Turn (Forced)`);
  renderBoard();
  updateScores();
  updateDebugInfo();
  alert("Turn forced ended. Animation reset.");
}

// --- UTILITIES ---

// Clockwise Sowing Index Calculation
function getNextIndex(current) {
  // 0 -> 1 -> 2 -> ... -> 13 -> 0
  return (current + 1) % 14;
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// --- INITIALIZATION & RENDERING ---

function initGame() {
  renderBoard();
  updateScores();
  updateDebugInfo();

  // Update labels for PvC mode
  if (gameMode === 'pvc') {
    document.getElementById('player2Score').parentElement.querySelector('.store-header').innerHTML =
      'Computer Score: <span class="score-badge" id="player2Score">0</span>';
  }
}

function getPitCenter(index) {
  const el = document.getElementById(typeof index === 'number' ? `pit-${index}` : index);
  if (!el) return { x: 0, y: 0, rect: { left: 0, top: 0, width: 0, height: 0 } };
  const rect = el.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
    rect: rect
  };
}

function renderStoreMarbles(storeIndex, count) {
  const storeElement = document.getElementById(`player${storeIndex + 1}StoreContainer`);
  const scoreDisplay = document.getElementById(`player${storeIndex + 1}Score`);

  const marbleArea = storeElement;

  Array.from(marbleArea.children).forEach(child => {
    if (!child.classList.contains('store-header')) {
      child.remove();
    }
  });

  scoreDisplay.textContent = count;

  for (let i = 0; i < count; i++) {
    const marble = document.createElement("div");
    marble.className = "marble";
    marble.style.width = "18px";
    marble.style.height = "18px";
    marbleArea.appendChild(marble);
  }
}

function renderBoard() {
  const p1Row = document.getElementById("player1Row");
  const p2Row = document.getElementById("player2Row");
  p1Row.innerHTML = "";
  p2Row.innerHTML = "";

  for (let i = 0; i < 7; i++) {
    p1Row.appendChild(createPitElement(i, pits[i], 1));
  }
  for (let i = 13; i >= 7; i--) {
    p2Row.appendChild(createPitElement(i, pits[i], 2));
  }
}

function updateScores() {
  renderStoreMarbles(0, stores[0]);
  renderStoreMarbles(1, stores[1]);

  const p1Store = document.getElementById("player1StoreContainer");
  const p2Store = document.getElementById("player2StoreContainer");

  if (!gameOver) {
    if (currentPlayer === 1) {
      p1Store.style.boxShadow = '0 0 30px rgba(251, 191, 36, 0.7)';
      p2Store.style.boxShadow = 'none';
    } else {
      p2Store.style.boxShadow = '0 0 30px rgba(251, 191, 36, 0.7)';
      p1Store.style.boxShadow = 'none';
    }
  } else {
    p1Store.style.boxShadow = 'none';
    p2Store.style.boxShadow = 'none';
  }
}

function updateStatus(msg) {
  document.getElementById("turnIndicator").textContent = msg;
  updateDebugInfo();
}

function animateMarbleFlight(fromIndex, toIndex, isCapture = false) {
  return new Promise(resolve => {
    // Play appropriate sound
    if (isCapture) {
      playCaptureSound();
    } else {
      playMoveSound();
    }

    let endPos;
    if (isCapture) {
      // If toIndex is a string, treat it as the target store ID
      // Otherwise default to current player's store
      const storeId = (typeof toIndex === 'string') ? toIndex : `player${currentPlayer}StoreContainer`;
      endPos = getPitCenter(storeId);
    } else {
      endPos = getPitCenter(toIndex);
    }

    const startPos = getPitCenter(fromIndex);

    const flyer = document.createElement("div");
    flyer.className = "flying-marble";
    if (isCapture) flyer.style.opacity = '0.7';

    flyer.style.left = (startPos.x - 13) + "px";
    flyer.style.top = (startPos.y - 13) + "px";

    document.body.appendChild(flyer);
    flyer.offsetHeight;

    flyer.style.left = (endPos.x - 13) + "px";
    flyer.style.top = (endPos.y - 13) + "px";
    flyer.style.transform = isCapture ? "scale(0.8)" : "scale(1.2)";

    setTimeout(() => {
      flyer.remove();
      resolve();
    }, 400);
  });
}

// --- INTERACTION HANDLER ---

async function handlePitClick(index) {
  console.log(`Clicked pit ${index}. CurrentPlayer: ${currentPlayer}, isAnimating: ${isAnimating}, gameOver: ${gameOver}`);

  if (gameOver) {
    console.log("Click ignored due to game over");
    return;
  }

  const seedCount = pits[index];
  const pitOwner = index < 7 ? 1 : 2; // 1 for 0-6, 2 for 7-13

  console.log(`Pit ${index} owner: ${pitOwner}, Seeds: ${seedCount}`);

  // RULE: 4-Seed Manual Capture (can happen ANYTIME, even during animation)
  if (seedCount === 4) {
    // Verify the pit belongs to the player trying to capture
    console.log("4-seed capture attempt");
    updateStatus(`Player ${pitOwner} manually captured 4 seeds from Pit ${index}!`);

    // Temporarily set animation flag to prevent interference
    const wasAnimating = isAnimating;
    isAnimating = true;
    updateDebugInfo();

    const targetStoreId = `player${pitOwner}StoreContainer`;

    for (let i = 0; i < 4; i++) {
      await animateMarbleFlight(index, targetStoreId, true);
    }

    stores[pitOwner - 1] += 4;
    pits[index] = 0;

    updateScores();
    isAnimating = wasAnimating; // Restore previous animation state
    renderBoard();
    updateDebugInfo();
    return;
  }

  // Standard Move (Sowing) - only if not animating
  if (isAnimating) {
    console.log("Click ignored - animation in progress");
    return;
  }

  if (currentPlayer === pitOwner && seedCount > 0) {
    console.log("Valid move triggered");
    handleMove(index);
  } else {
    console.log("Move invalid: Not player's turn or empty pit");
  }
}

function createPitElement(index, seedCount, owner) {
  const pit = document.createElement("div");
  pit.className = "pit";
  pit.dataset.index = index;
  pit.id = `pit-${index}`;

  // Standard move: only on player's turn and not animating
  const isStandardMove = currentPlayer === owner && seedCount > 0 && !isAnimating;

  // 4-seed capture: can be done ANYTIME (even during animation or other player's turn)
  const is4SeedCapture = seedCount === 4 && owner === (index < 7 ? 1 : 2);

  const canClick = !gameOver && (isStandardMove || is4SeedCapture);

  if (!canClick) {
    pit.classList.add("disabled");
  } else {
    // Use both onclick and addEventListener for better compatibility
    pit.onclick = () => handlePitClick(index);
    pit.style.cursor = 'pointer';
  }

  for (let i = 0; i < seedCount; i++) {
    const marble = document.createElement("div");
    marble.className = "marble";
    marble.style.transform = `rotate(${Math.random() * 360}deg)`;
    marble.style.pointerEvents = 'none'; // Prevent marbles from blocking clicks
    pit.appendChild(marble);
  }

  const label = document.createElement("div");
  label.className = "pit-count-badge";
  label.textContent = seedCount;
  label.style.pointerEvents = 'none'; // Prevent label from blocking clicks
  pit.appendChild(label);

  return pit;
}

// --- CORE GAME LOGIC ---

async function handleMove(startIndex) {
  if (isAnimating || gameOver) return;

  isAnimating = true;
  updateDebugInfo();
  console.log("Starting move from index:", startIndex);

  try {
    let seedsInHand = pits[startIndex];
    pits[startIndex] = 0;

    renderBoard();

    let currentIndex = startIndex;
    let prevIndex = startIndex;

    while (true) {
      // 1. SOWING PHASE (Clockwise)
      console.log("Sowing phase. Seeds:", seedsInHand);
      while (seedsInHand > 0) {
        currentIndex = getNextIndex(currentIndex); // CLOCKWISE

        await animateMarbleFlight(prevIndex, currentIndex);

        pits[currentIndex]++;
        seedsInHand--;
        prevIndex = currentIndex;

        renderBoard();
        await sleep(50);
      }

      // 2. LANDING/CHECK PHASE
      const landingPit = currentIndex;
      const nextPit = getNextIndex(landingPit);

      console.log(`Landed at ${landingPit} (Seeds: ${pits[landingPit]}). Next pit: ${nextPit} (Seeds: ${pits[nextPit]})`);

      // --- STOP/CAPTURE CONDITION CHECK (Next Pit is Empty) ---
      if (pits[nextPit] === 0) {
        // P_next is empty -> Capture from P_next_next
        const capturePit = getNextIndex(nextPit);
        const oppositeCapturePit = 13 - capturePit;

        const capturedSeeds1 = pits[capturePit];
        const capturedSeeds2 = pits[oppositeCapturePit];
        const totalCaptured = capturedSeeds1 + capturedSeeds2;

        console.log(`Next pit empty. Checking capture at ${capturePit}...`);

        if (totalCaptured > 0) {
          updateStatus(`CAPTURE! P${currentPlayer} captures P${capturePit} and P${oppositeCapturePit} (Total: ${totalCaptured} seeds)!`);
          await sleep(600);

          // Animate Capture Pit 1
          for (let i = 0; i < capturedSeeds1; i++) {
            await animateMarbleFlight(capturePit, null, true);
          }

          // Animate Capture Pit 2
          for (let i = 0; i < capturedSeeds2; i++) {
            await animateMarbleFlight(oppositeCapturePit, null, true);
          }

          // Update Model State
          stores[currentPlayer - 1] += totalCaptured;
          pits[capturePit] = 0;
          pits[oppositeCapturePit] = 0;

          renderBoard();
          updateScores();
        } else {
          updateStatus(`Turn ends. Next pit (${nextPit}) is empty, but target pits are empty too.`);
          await sleep(600);
        }

        // Turn ends.
        break;
      } else {
        // --- CONTINUOUS SOWING (Next Pit is NOT Empty) ---
        // We continue playing! Pick up seeds from the NEXT pit.
        console.log("Continuing from next pit:", nextPit);
        updateStatus(`P${currentPlayer} continues! Taking ${pits[nextPit]} seeds from pit ${nextPit}...`);
        await sleep(400);

        seedsInHand = pits[nextPit];
        pits[nextPit] = 0;

        // Start next sowing from the pit that was just emptied (nextPit)
        prevIndex = nextPit;
        currentIndex = nextPit;
        renderBoard();

        continue; // Restart the outer while(true) loop
      }
    }

    if (!checkGameOver()) {
      currentPlayer = currentPlayer === 1 ? 2 : 1;
      const playerLabel = (gameMode === 'pvc' && currentPlayer === 2) ? 'Computer' : `Player ${currentPlayer}`;
      updateStatus(`${playerLabel}'s Turn`);

      // Trigger AI move if it's computer's turn
      if (gameMode === 'pvc' && currentPlayer === 2) {
        setTimeout(() => triggerAIMove(), 500);
      }
    }
    updateScores();
  } catch (e) {
    console.error("Game Error:", e);
    alert("An error occurred: " + e.message);
  } finally {
    isAnimating = false;
    renderBoard(); // Render AFTER resetting animation flag to re-enable clicks
    updateDebugInfo();
  }
}

function checkGameOver() {
  const p1Empty = pits.slice(0, 7).every(x => x === 0);
  const p2Empty = pits.slice(7).every(x => x === 0);

  if (p1Empty || p2Empty) {
    gameOver = true;

    // Collect remaining seeds
    if (p1Empty) stores[1] += pits.slice(7).reduce((a, b) => a + b, 0);
    else stores[0] += pits.slice(0, 7).reduce((a, b) => a + b, 0);

    pits.fill(0);
    renderBoard();
    updateScores();

    // Determine winner
    let winner = stores[0] > stores[1] ? "Player 1" : (stores[1] > stores[0] ? (gameMode === 'pvc' ? "Computer" : "Player 2") : "Tie");

    // Show winning modal with delay for dramatic effect
    setTimeout(() => {
      showWinModal(winner, stores[0], stores[1]);
    }, 800);

    return true;
  }
  return false;
}

function resetGame() {
  pits.fill(5);
  stores = [0, 0];
  currentPlayer = 1;
  gameOver = false;
  isAnimating = false;

  document.getElementById("turnIndicator").style.background = "#fbbf24";
  document.getElementById("turnIndicator").style.color = "#451a03";
  document.getElementById("turnIndicator").textContent = "Player 1's Turn";

  initGame();
}

// === WINNING MODAL FUNCTIONS ===

function showWinModal(winner, score1, score2) {
  // Play winning sound
  playWinSound();

  // Save game to database
  saveGameToDatabase(winner, score1, score2);

  // Update modal content
  const winTitle = document.getElementById('winTitle');
  const finalScore1 = document.getElementById('finalScore1');
  const finalScore2 = document.getElementById('finalScore2');
  const player2Label = document.getElementById('player2Label');

  if (winner === "Tie") {
    winTitle.textContent = "It's a Tie!";
  } else {
    winTitle.textContent = `${winner} Wins!`;
  }

  finalScore1.textContent = score1;
  finalScore2.textContent = score2;

  // Update Player 2 label if in PvC mode
  if (gameMode === 'pvc') {
    player2Label.textContent = 'Computer';
  } else {
    player2Label.textContent = 'Player 2';
  }

  // Show modal
  const modal = document.getElementById('winModal');
  modal.classList.remove('hidden');

  // Create confetti
  createConfetti();
}

async function saveGameToDatabase(winner, score1, score2) {
  // Get player names
  const player1 = sessionStorage.getItem('username') || 'Player 1';
  const player2 = gameMode === 'pvc' ? 'Computer' : 'Player 2';

  try {
    const response = await fetch('/api/games/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        player1: player1,
        player2: player2,
        winner: winner,
        player1_score: score1,
        player2_score: score2,
        game_mode: gameMode
      })
    });

    if (response.ok) {
      console.log('Game saved to database successfully');
    } else {
      console.warn('Failed to save game to database');
    }
  } catch (error) {
    console.error('Error saving game:', error);
  }
}

function closeWinModal() {
  const modal = document.getElementById('winModal');
  modal.classList.add('hidden');

  // Clear confetti
  const confettiContainer = document.getElementById('confettiContainer');
  confettiContainer.innerHTML = '';
}

function createConfetti() {
  const container = document.getElementById('confettiContainer');
  container.innerHTML = ''; // Clear existing confetti

  // Create 50 confetti pieces
  for (let i = 0; i < 50; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';

    // Random horizontal position
    const randomX = Math.random() * 100;
    confetti.style.left = randomX + '%';

    // Random horizontal drift
    const drift = (Math.random() - 0.5) * 200;
    confetti.style.setProperty('--x-offset', drift + 'px');

    // Random delay for staggered effect
    const delay = Math.random() * 0.5;
    confetti.style.animationDelay = delay + 's';

    // Random size
    const size = 8 + Math.random() * 6;
    confetti.style.width = size + 'px';
    confetti.style.height = size + 'px';

    container.appendChild(confetti);
  }
}

// Start the game when page loads
initGame();
