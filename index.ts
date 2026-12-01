import { config, textures  } from "./config";
import { loadLevel } from "./level";
import type { EndLvl, StartLvl } from "./level";
import type { RenderRect } from "./modules/types";
import { world } from "./modules/physics";
import { loadTexture } from "./load_texture";
import { clearKeyFrameState } from "./modules/keys";
import { latchIndexReduce, player, playerGrabControls, playerLevelControl, resetPlayer, resetPlayerGrabState } from "./player";
import { addPattern, addSprite, render } from "./render";
import { camera, updateCamera } from "./camera";
import { addRestartButtonListeners, showPlayerDiedUI } from "./ui";

const c = document.getElementById("canvas") as HTMLCanvasElement;
const ctx = c.getContext("2d") as CanvasRenderingContext2D;

let lastTime = 0;

let boxes: RenderRect[] = [];
let walls: RenderRect[] = [];
let hazards: RenderRect[] = [];
let startLvl: StartLvl;
let endLvl: EndLvl;
let freezePhysics = false;

let level = 1;
let physicsDeltaTimeAccumulator = 0; // accumulates real delta time until its over PHYSICS_DELTA_TIME (then gets reduced by PHYSICS_DELTA_TIME)



world.on("begin-contact", contact => {
    const bodyA = contact.getFixtureA().getBody();
    const bodyB = contact.getFixtureB().getBody();
    const otherBody = bodyA === player ? bodyB : bodyB === player ? bodyA : null;
    if (!otherBody) return;

    const box = boxes.find(candidate => candidate.body === otherBody);
    if (box) {
        if (box.dissolveProgress === undefined) box.dissolveProgress = 0;
        return;
    }

    if (hazards.some(candidate => candidate.body === otherBody)) {
        showPlayerDiedUI(placeLevel, level);
        freezePhysics = true;
    }
});

function clearLevelBodies() {
    for (const rect of [...hazards, ...walls, ...boxes]) {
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

async function placeLevel(level: number) {
    // load level
    clearLevelBodies();
    ({ hazards, walls, boxes, startLvl, endLvl } = await loadLevel(world, level));
    resetPlayer(startLvl);
    resetPlayerGrabState();
    camera.x = startLvl.x;
    camera.y = startLvl.y;
    physicsDeltaTimeAccumulator = 0;
    freezePhysics = false;  
    addRestartButtonListeners(placeLevel, level);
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

    // start game loop
    requestAnimationFrame(gameLoop);
}

async function gameLoop(timestamp: number) {
    const deltaTime = config.DEBUG_FRAME_STEPPER ? config.DEBUG_FRAME_STEPPER_SPEED : Math.min((timestamp - lastTime) / 1000, config.MAX_DELTA_TIME);
    lastTime = timestamp;

    if (!freezePhysics) {
        const {success, level:newLevel} = playerLevelControl(endLvl, placeLevel, level);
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



    render(ctx, camera, player, boxes, hazards, walls, startLvl, endLvl)

    updateCamera(player, deltaTime, freezePhysics);

    

    //await new Promise(resolve => setTimeout(resolve, 1000)); // yield to event loop

    if (!config.DEBUG_FRAME_STEPPER) requestAnimationFrame(gameLoop);

}

window.addEventListener("load", init);
if (config.DEBUG_FRAME_STEPPER) window.addEventListener("click", ()=>gameLoop(lastTime));
