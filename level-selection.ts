import { config } from "./config";

const STORAGE_KEY = "pulling-together-highest-level";

function getStoredHighestLevel(): number {
    const storedLevel = localStorage.getItem(STORAGE_KEY);
    const parsedLevel = Number(storedLevel);
    const highestLevel = storedLevel !== null && Number.isInteger(parsedLevel) && parsedLevel >= 1
        ? Math.min(parsedLevel, config.MAX_LEVELS)
        : 1;

    if (storedLevel !== String(highestLevel)) {
        localStorage.setItem(STORAGE_KEY, String(highestLevel));
    }

    return highestLevel;
}

export function initLevelSelection(
    select: HTMLSelectElement,
    onLevelSelected: (level: number) => void
) {
    // get the highest level the user has ever reached
    let highestLevel = getStoredHighestLevel();

    // load the dropdown up to highestLevel
    for (let level = 1; level <= highestLevel; level++) {
        const option = document.createElement("option");
        option.value = String(level);
        option.textContent = `Level ${level}`;
        select.append(option);
    }

    // set the default to the highest level
    select.value = String(highestLevel);
    
    // handle level selection
    select.addEventListener("change", () => {
        const selectedLevel = Number(select.value);
        if (selectedLevel < 1 || selectedLevel > config.MAX_LEVELS) throw new RangeError(`Level must be between 1 and ${config.MAX_LEVELS}.`);

        onLevelSelected(selectedLevel);
    });

    return {
        initLevel: highestLevel,
        recordLevelReached(level: number) {
            if (level < 1 || level > config.MAX_LEVELS) throw new RangeError(`Level must be between 1 and ${config.MAX_LEVELS}.`);
            
            // only save if its a new highest
            highestLevel = Math.max(highestLevel, level);
            localStorage.setItem(STORAGE_KEY, String(highestLevel));
        },
    };
}