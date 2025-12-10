// Sound Manager for Aliguli Mane Game
// Uses Web Audio API to generate built-in sounds

let audioContext = null;
let soundsEnabled = true;

// Initialize the audio context
function initSoundSystem() {
    try {
        // Create audio context (with browser compatibility)
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!audioContext) {
            audioContext = new AudioContext();
        }

        // Resume audio context on user interaction (required by browsers)
        if (audioContext.state === 'suspended') {
            audioContext.resume();
        }

        console.log('Sound system initialized');
        return true;
    } catch (error) {
        console.warn('Web Audio API not supported:', error);
        soundsEnabled = false;
        return false;
    }
}

// Play marble movement sound (soft click)
function playMoveSound() {
    if (!soundsEnabled || !audioContext) return;

    try {
        // Resume context if needed
        if (audioContext.state === 'suspended') {
            audioContext.resume();
        }

        const now = audioContext.currentTime;

        // Create oscillator for click sound
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        // Connect nodes
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        // Configure sound: quick click at 200Hz
        oscillator.frequency.setValueAtTime(200, now);
        oscillator.type = 'sine';

        // Volume envelope: quick attack and decay
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.15, now + 0.005); // Quick attack
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05); // Quick decay

        // Play sound
        oscillator.start(now);
        oscillator.stop(now + 0.05);
    } catch (error) {
        console.warn('Error playing move sound:', error);
    }
}

// Play capture sound (success chime)
function playCaptureSound() {
    if (!soundsEnabled || !audioContext) return;

    try {
        // Resume context if needed
        if (audioContext.state === 'suspended') {
            audioContext.resume();
        }

        const now = audioContext.currentTime;

        // Create oscillator for chime sound
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        // Connect nodes
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        // Configure sound: pleasant chime with frequency sweep
        oscillator.frequency.setValueAtTime(440, now); // Start at A4
        oscillator.frequency.exponentialRampToValueAtTime(880, now + 0.1); // Sweep to A5
        oscillator.type = 'sine';

        // Volume envelope
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.2, now + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

        // Play sound
        oscillator.start(now);
        oscillator.stop(now + 0.2);
    } catch (error) {
        console.warn('Error playing capture sound:', error);
    }
}

// Play winning sound (celebratory fanfare)
function playWinSound() {
    if (!soundsEnabled || !audioContext) return;

    try {
        // Resume context if needed
        if (audioContext.state === 'suspended') {
            audioContext.resume();
        }

        const now = audioContext.currentTime;

        // Create a triumphant chord progression
        const notes = [
            { freq: 523.25, start: 0, duration: 0.3 },      // C5
            { freq: 659.25, start: 0, duration: 0.3 },      // E5
            { freq: 783.99, start: 0, duration: 0.3 },      // G5
            { freq: 1046.50, start: 0.15, duration: 0.4 }   // C6 (higher)
        ];

        notes.forEach(note => {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.setValueAtTime(note.freq, now + note.start);
            oscillator.type = 'triangle';

            const startTime = now + note.start;
            const endTime = startTime + note.duration;

            gainNode.gain.setValueAtTime(0, startTime);
            gainNode.gain.linearRampToValueAtTime(0.15, startTime + 0.02);
            gainNode.gain.exponentialRampToValueAtTime(0.01, endTime);

            oscillator.start(startTime);
            oscillator.stop(endTime);
        });
    } catch (error) {
        console.warn('Error playing win sound:', error);
    }
}

// Auto-initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSoundSystem);
} else {
    initSoundSystem();
}

// Also try to initialize on first user interaction
document.addEventListener('click', function initOnClick() {
    initSoundSystem();
    document.removeEventListener('click', initOnClick);
}, { once: true });
