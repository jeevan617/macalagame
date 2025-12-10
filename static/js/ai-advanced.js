// AI Advanced - Smart Strategy
// 95% strategic, 5% random
// Plans ahead, blocks opponent, maximizes captures

function getAIMove() {
    console.log("AI (Advanced) is thinking...");

    // Always check for 4-seed capture first
    const fourSeedPit = checkFor4SeedCapture();
    if (fourSeedPit !== null) {
        console.log(`AI (Advanced) taking 4-seed capture at pit ${fourSeedPit}`);
        return fourSeedPit;
    }

    // 95% of the time, use advanced strategy
    if (Math.random() < 0.95) {
        const strategicMove = findBestMove();
        if (strategicMove !== null) {
            console.log(`AI (Advanced) using best move: pit ${strategicMove}`);
            return strategicMove;
        }
    }

    // Rare random move for unpredictability
    return getRandomMove();
}

function findBestMove() {
    const validPits = [];
    for (let i = 7; i <= 13; i++) {
        if (pits[i] > 0) {
            validPits.push(i);
        }
    }

    if (validPits.length === 0) return null;

    let bestMove = null;
    let bestScore = -Infinity;

    for (const pit of validPits) {
        const score = evaluateMoveAdvanced(pit);
        if (score > bestScore) {
            bestScore = score;
            bestMove = pit;
        }
    }

    console.log(`AI (Advanced) evaluated ${validPits.length} moves, best score: ${bestScore.toFixed(2)}`);
    return bestMove;
}

function evaluateMoveAdvanced(pitIndex) {
    let score = 0;
    const seeds = pits[pitIndex];

    // Simulate the move
    let currentIndex = pitIndex;
    let tempPits = [...pits];
    let seedsInHand = tempPits[pitIndex];
    tempPits[pitIndex] = 0;

    // Simulate sowing
    while (seedsInHand > 0) {
        currentIndex = (currentIndex + 1) % 14;
        tempPits[currentIndex]++;
        seedsInHand--;
    }

    const landingPit = currentIndex;
    const nextPit = (landingPit + 1) % 14;

    // Evaluate capture potential
    if (tempPits[nextPit] === 0) {
        const capturePit = (nextPit + 1) % 14;
        const oppositeCapturePit = 13 - capturePit;
        const captureAmount = tempPits[capturePit] + tempPits[oppositeCapturePit];

        if (captureAmount > 0) {
            score += captureAmount * 15; // High value for captures
            console.log(`  Pit ${pitIndex}: Captures ${captureAmount} seeds (+${captureAmount * 15})`);
        }
    }

    // Evaluate continuation potential
    if (tempPits[nextPit] > 0) {
        score += tempPits[nextPit] * 3; // Value continuing moves
        console.log(`  Pit ${pitIndex}: Continues with ${tempPits[nextPit]} seeds (+${tempPits[nextPit] * 3})`);
    }

    // Check if move creates 4-seed opportunity for us
    for (let i = 7; i <= 13; i++) {
        if (tempPits[i] === 4) {
            score += 20; // High value for creating 4-seed
            console.log(`  Pit ${pitIndex}: Creates 4-seed at pit ${i} (+20)`);
        }
    }

    // Block opponent's 4-seed opportunities
    for (let i = 0; i < 7; i++) {
        if (tempPits[i] === 4) {
            score -= 15; // Penalize moves that give opponent 4-seed
            console.log(`  Pit ${pitIndex}: Gives opponent 4-seed at pit ${i} (-15)`);
        }
    }

    // Prefer moves that result in more seeds on our side
    let ourSeeds = 0;
    for (let i = 7; i <= 13; i++) {
        ourSeeds += tempPits[i];
    }
    score += ourSeeds * 0.5;

    // Avoid leaving opponent with easy captures
    const opponentCaptureRisk = evaluateOpponentCaptures(tempPits);
    score -= opponentCaptureRisk * 5;
    if (opponentCaptureRisk > 0) {
        console.log(`  Pit ${pitIndex}: Opponent capture risk ${opponentCaptureRisk} (-${opponentCaptureRisk * 5})`);
    }

    // Small random factor for variety
    score += Math.random() * 1;

    return score;
}

function evaluateOpponentCaptures(tempPits) {
    let risk = 0;

    // Check each opponent pit
    for (let i = 0; i < 7; i++) {
        if (tempPits[i] === 0) continue;

        const seeds = tempPits[i];
        let currentIndex = i;

        // Simulate opponent's move
        for (let j = 0; j < seeds; j++) {
            currentIndex = (currentIndex + 1) % 14;
        }

        const nextPit = (currentIndex + 1) % 14;

        // Check if opponent can capture
        if (tempPits[nextPit] === 0) {
            const capturePit = (nextPit + 1) % 14;
            const oppositeCapturePit = 13 - capturePit;
            const potentialCapture = tempPits[capturePit] + tempPits[oppositeCapturePit];
            risk += potentialCapture;
        }
    }

    return risk;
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
    console.log(`AI (Advanced) using random move: pit ${validPits[randomIndex]}`);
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
