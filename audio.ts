const music = new Audio("./audio/music.mp3");
music.loop = true;
music.volume = 0.4;

const loseSound = new Audio("./audio/lose.wav");
const winSound = new Audio("./audio/win.wav");

function playSound(sound: HTMLAudioElement) {
    sound.currentTime = 0;
    sound.play().catch(error => {
        console.warn("Failed to play audio:", error);
    });
}

export function startMusic() {
    music.play().catch(error => {
        console.warn("Failed to play music:", error);
    });
}

export function playLoseSound() {
    playSound(loseSound);
}

export function playWinSound() {
    playSound(winSound);
}