import { config } from "./config";

const playerDiedUI = document.getElementById("player-died-ui") as HTMLElement;
const restartButton = document.querySelectorAll(".restart-button") as NodeListOf<HTMLButtonElement>;

const nextLevelUI = document.getElementById("next-level-ui") as HTMLElement;
const nextLevelButton = document.getElementById("next-level-button") as HTMLButtonElement;

let restartKeyHandler: ((event: KeyboardEvent) => void) | null = null;

export function addRestartButtonListeners(placeLevel: (level: number) => Promise<void>, current_level: number) {
    if (restartKeyHandler) {
        window.removeEventListener("keydown", restartKeyHandler); // fixes a bug where the level would reset incorrectly
    }

    const restart = () => {
        nextLevelUI.style.display = "none";
        playerDiedUI.style.display = "none";
        void placeLevel(current_level);
    };

    restartButton.forEach((button) => {
        button.onclick = restart;
    });
    
    restartKeyHandler = (event) => {
        if (!event.repeat && event.key.toLowerCase() === "r") {
            restart();
        }
    };
    window.addEventListener("keydown", restartKeyHandler);
}
export function showPlayerDiedUI(placeLevel: (level: number) => Promise<void>, current_level: number) {
    playerDiedUI.style.display = "block";
    restartButton.forEach((button) => {
        button.onclick = () => {
            playerDiedUI.style.display = "none";
            placeLevel(current_level);
            addRestartButtonListeners(placeLevel, current_level);
        };
 
    });
}
export function showNextLevelUI(placeLevel: (level: number) => Promise<void>, current_level: number) {
    nextLevelUI.style.display = "block";
    nextLevelButton.onclick = () => {
        nextLevelUI.style.display = "none";
        placeLevel(Math.min(current_level + 1, config.MAX_LEVELS));
        nextLevelButton.onclick = null;
    };
}
