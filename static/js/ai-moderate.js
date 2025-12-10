// AI Moderate - Basic Strategy
// 70% strategic, 30% random
// Looks for captures and 4-seed opportunities

function getAIMove() {
    console.log("AI (Moderate) is thinking...");

    // Always check for 4-seed capture first
    const fourSeedPit = checkFor4SeedCapture();
    if (fourSeedPit !== null) {
        console.log(`AI (Moderate) taking 4-seed capture at pit ${fourSeedPit}`);
        return fourSeedPit;
    }

    // 70% of the time, use strategy
    if (Math.random() < 0.7) {
        const strategicMove = findStrategicMove();
        if (strategicMove !== null) {
            console.log(`AI (Moderate) using strategic move: pit ${strategicMove}`);
            return strategicMove;
        }
    }

    // Fall back to random move
    return getRandomMove();
}

function findStrategicMove() {
    const validPits = [];
    for (let i = 7; i <= 13; i++) {
        if (pits[i] > 0) {
            validPits.push(i);
        }
    }

    if (validPits.length === 0) return null;

    // Evaluate each move
    let bestMove = null;
    let bestScore = -1;

    for (const pit of validPits) {
        const score = evaluateMove(pit);
        if (score > bestScore) {
            bestScore = score;
            bestMove = pit;
        }
    }

    return bestMove;
}

function evaluateMove(pitIndex) {
    let score = 0;
    const seeds = pits[pitIndex];

    // Simulate where the last seed will land
    let currentIndex = pitIndex;
    for (let i = 0; i < seeds; i++) {
        currentIndex = (currentIndex + 1) % 14;
    }

    const nextPit = (currentIndex + 1) % 14;

    // Check if this move leads to a capture
    if (pits[nextPit] === 0) {
        const capturePit = (nextPit + 1) % 14;
        const oppositeCapturePit = 13 - capturePit;
        const captureAmount = pits[capturePit] + pits[oppositeCapturePit];
        score += captureAmount * 10; // Heavily favor captures
    }

    // Prefer moves that continue (next pit has seeds)
    if (pits[nextPit] > 0) {
        score += 5;
    }

    // Add small random factor
    score += Math.random() * 2;

    return score;
}

function getRandomMove() {
    const validPits = [];
    for (let i = 7; i <= 13; i++) {
        if (pits[i] > 0) {
            validPits.push(i);
        }
    }

    if (validPits.length === 0) return null;

    const randomIndex = Math.floor(Math.random() * validPits.length);
    console.log(`AI (Moderate) using random move: pit ${validPits[randomIndex]}`);
    return validPits[randomIndex];
}

function checkFor4SeedCapture() {
    for (let i = 7; i <= 13; i++) {
        if (pits[i] === 4) {
            return i;
        }
    }
    return null;
}
