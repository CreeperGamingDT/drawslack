import { config, textures  } from "./config";
import { loadLevel } from "./level";
import type { EndLvl, StartLvl, TextObject } from "./level";
import type { RenderRect } from "./modules/types";
import { bodyPosInPixels, world } from "./modules/physics";
import { loadTexture } from "./load_texture";
import { clearKeyFrameState } from "./modules/keys";
import { latchIndexReduce, player, playerGrabControls, playerLevelControl, resetPlayer, resetPlayerGrabState } from "./player";
import { addPattern, addSprite, render } from "./render";
import { camera, updateCamera } from "./camera";
import { addRestartButtonListeners, showPlayerDiedUI } from "./ui";
import { initLevelSelection } from "./level-selection";
import { playLoseSound, playWinSound, startMusic } from "./audio";

const c = document.getElementById("canvas") as HTMLCanvasElement;
const ctx = c.getContext("2d") as CanvasRenderingContext2D;
const mainMenuUI = document.getElementById("main-menu-ui") as HTMLElement;
const startButton = document.getElementById("start-button") as HTMLButtonElement;
const levelSelect = document.getElementById("level-select") as HTMLSelectElement;
const levelSelection = initLevelSelection(levelSelect, level => {
    void placeLevel(level);
});

let lastTime = 0;
let gameStarted = false;

let boxes: RenderRect[] = [];
let walls: RenderRect[] = [];
let hazards: RenderRect[] = [];
let oneWayPlatforms: RenderRect[] = [];
let startLvl: StartLvl;
let endLvl: EndLvl;
let textObjects: TextObject[] = [];
let freezePhysics = false;

let level = levelSelection.initLevel;
let physicsDeltaTimeAccumulator = 0; // accumulates real delta time until its over PHYSICS_DELTA_TIME (then gets reduced by PHYSICS_DELTA_TIME)


// Dissolve boxes on player touch AND destroy player on hazard touch
world.on("begin-contact", contact => {
    const bodyA = contact.getFixtureA().getBody();
    const bodyB = contact.getFixtureB().getBody();
    const otherBody = bodyA === player ? bodyB : bodyB === player ? bodyA : null;
    if (!otherBody) return;

    // dissolve boxes on player touch
    const box = boxes.find(candidate => candidate.body === otherBody);
    if (box) {
        if (box.dissolveProgress === undefined) box.dissolveProgress = 0;
        return;
    }

    // player dies on hazard touch
    if (hazards.some(candidate => candidate.body === otherBody)) {
        playLoseSound();
        showPlayerDiedUI(placeLevel, level);
        freezePhysics = true;
    }
});

// One-way platform collision handling
world.on("pre-solve", contact => {
    const bodyA = contact.getFixtureA().getBody();
    const bodyB = contact.getFixtureB().getBody();

    // check if this contact involves a platform
    const platform = oneWayPlatforms.find(candidate => candidate.body === bodyA || candidate.body === bodyB);
    if (!platform) return;

    const otherBody = bodyA === platform.body ? bodyB : bodyA;
    
    // skip non-player and boxes (so skip walls and hazards)
    const box = boxes.find(candidate => candidate.body === otherBody);
    if (otherBody !== player && !box) return;
    
    // Optimization: Precompute sin and cos
    const platformAngle = platform.body.getAngle();
    const otherBodyAngle = otherBody.getAngle();
    const sin = Math.sin(platformAngle);
    const cos = Math.cos(platformAngle);

    const platformPos = bodyPosInPixels(platform.body);
    const otherBodyPos = bodyPosInPixels(otherBody);
    const dxAngle = otherBodyAngle - platformAngle;
    const dx = otherBodyPos.x - platformPos.x;
    const dy = otherBodyPos.y - platformPos.y;

    // convert to otherBodys local coords
    const otherBodyLocalY = -sin * dx + cos * dy;
    const velocity = otherBody.getLinearVelocity();
    const otherBodyLocalVelocityY = -sin * velocity.x + cos * velocity.y;
    const halfExtent = box ? 
            Math.abs(Math.sin(dxAngle)) * box.width / 2 + Math.abs(Math.cos(dxAngle)) * box.height / 2 // is box
            : config.PLAYER_SIZE / 2; // is player
    
    // disable contact if body is below
    if (otherBodyLocalY + halfExtent > -platform.height / 2 && otherBodyLocalVelocityY < 0) {
        contact.setEnabled(false); // resets after each step     
    }
});

function clearLevelBodies() {
    for (const rect of [...hazards, ...walls, ...oneWayPlatforms, ...boxes]) {
        world.destroyBody(rect.body);
    }
}

function removeDissolvedBoxes(deltaTime: number) {
    for (let i = boxes.length - 1; i >= 0; i--) {
        const box = boxes[i];
        if (box.dissolveProgress === undefined) continue;

        box.dissolveProgress += deltaTime / config.DISSOLVE_DURATION;
        if (box.dissolveProgress >= 1) {
            world.destroyBody(box.body);
            latchIndexReduce(i);
            boxes.splice(i, 1);
        };
    }
}

async function placeLevel(clevel: number) {
    // load level
    clearLevelBodies();
    ({ textObjects, hazards, walls, boxes, oneWayPlatforms, startLvl, endLvl } = await loadLevel(world, clevel));
    resetPlayer(startLvl);
    resetPlayerGrabState();
    camera.x = startLvl.x;
    camera.y = startLvl.y;
    physicsDeltaTimeAccumulator = 0;
    freezePhysics = false;  
    addRestartButtonListeners(placeLevel, clevel);
    level = clevel;
    levelSelection.recordLevelReached(clevel);
}

async function init() {
    // load level
    await placeLevel(level);
    

    // load textures
    for (const texture of Object.values(textures)) {
        try {
        const textureImg = await loadTexture(texture.src);
        if (!texture.repeat) 
            addSprite(ctx, texture.src, textureImg);
        else
            addPattern(ctx, texture.src, textureImg, texture.scale);
        } catch (error) {
            console.warn(`Failed to load texture: ${texture}`, error);
        }
    }


    // start once the user is ready
    startButton.onclick = () => {
        if (gameStarted) return;
        gameStarted = true;
        mainMenuUI.style.display = "none";
        (document.getElementById("restart-ui") as HTMLElement).style.display = "block";
        lastTime = 0;
        requestAnimationFrame(gameLoop);

        // play music after user interaction because of browser autoplay policy
        startMusic();
    };
}

async function gameLoop(timestamp: number) {
    const deltaTime = config.DEBUG_FRAME_STEPPER ? config.DEBUG_FRAME_STEPPER_SPEED : Math.min((timestamp - lastTime) / 1000, config.MAX_DELTA_TIME);
    lastTime = timestamp;

    if (!freezePhysics) {
        const {success, level:newLevel} = playerLevelControl(endLvl, placeLevel, level);
        if (success) playWinSound();
        level = newLevel;
        freezePhysics = success;
    }
    if (!freezePhysics) {
        physicsDeltaTimeAccumulator += deltaTime; // accumulate real deltaTime
        while (physicsDeltaTimeAccumulator >= config.PHYSICS_DELTA_TIME) {
            world.step(config.PHYSICS_DELTA_TIME);
            physicsDeltaTimeAccumulator -= config.PHYSICS_DELTA_TIME; // subtract when step
            playerGrabControls(ctx, boxes);
            clearKeyFrameState();
        }
        removeDissolvedBoxes(deltaTime); // make animations smooth
    }



    render(ctx, camera, player, boxes, hazards, walls, oneWayPlatforms, startLvl, endLvl, textObjects);

    updateCamera(player, deltaTime, freezePhysics);

    

    //await new Promise(resolve => setTimeout(resolve, 1000)); // yield to event loop

    if (!config.DEBUG_FRAME_STEPPER) requestAnimationFrame(gameLoop);
}

window.addEventListener("load", init);
if (config.DEBUG_FRAME_STEPPER) window.addEventListener("click", ()=>gameLoop(lastTime));
