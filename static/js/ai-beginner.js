// AI Beginner - Random Strategy
// Makes completely random valid moves

function getAIMove() {
    console.log("AI (Beginner) is thinking...");

    // Get all valid pits for Player 2 (pits 7-13)
    const validPits = [];
    for (let i = 7; i <= 13; i++) {
        if (pits[i] > 0) {
            validPits.push(i);
        }
    }

    if (validPits.length === 0) {
        console.log("AI has no valid moves");
        return null;
    }

    // Pick a random pit
    const randomIndex = Math.floor(Math.random() * validPits.length);
    const selectedPit = validPits[randomIndex];

    console.log(`AI (Beginner) selected pit ${selectedPit} randomly from ${validPits.length} options`);
    return selectedPit;
}

// Check for 4-seed capture opportunity
function checkFor4SeedCapture() {
    for (let i = 7; i <= 13; i++) {
        if (pits[i] === 4) {
            console.log(`AI (Beginner) found 4-seed capture at pit ${i}`);
            return i;
        }
    }
    return null;
}
