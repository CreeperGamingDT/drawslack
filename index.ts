import Matter from "matter-js";
import { config, textures  } from "./config";
import { loadLevel } from "./level";
import type { EndLvl, StartLvl } from "./level";
import type { RenderRect } from "./modules/types";
import { loadTexture } from "./load_texture";
import { clearKeyFrameState } from "./modules/keys";
import { latchIndex, latchIndexReduce, player, playerGrabControls, playerLevelControl, selectedBoxIndex } from "./player";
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
const pendingDissolves = new Set<Matter.Body>();



// init physics
const engine = Matter.Engine.create();
engine.gravity.x = 0;
engine.gravity.y = config.GRAVITY_ACCEL;

Matter.Events.on(engine, "collisionStart", event => {
    for (const pair of event.pairs) {
        let boxBody: Matter.Body | null = null;
        if (pair.bodyA === player) boxBody = pair.bodyB;
        else if (pair.bodyB === player) boxBody = pair.bodyA;

        if (!boxBody) continue;

        const box = boxes.find(candidate => candidate.body === boxBody);
        if (!box || box.dissolveProgress !== undefined) {
            const hazard = hazards.find(candidate => candidate.body === boxBody);
            if (hazard) {
                showPlayerDiedUI(placeLevel, level);
                freezePhysics = true;
            }
            continue;
        };

        box.dissolveProgress = 0;
        pendingDissolves.add(box.body);
    }
});

function resetPlayer() {
    Matter.Body.setPosition(player, startLvl);
    Matter.Body.setVelocity(player, { x: 0, y: 0 });
    Matter.Body.setAngularVelocity(player, 0);
    Matter.Body.setAngle(player, 0);
    // SOMEONE PLEASE TELL ME WHY THE PLAYER IS STILL MOVING
    
}

async function placeLevel(level: number) {
    // load level
    Matter.Composite.clear(engine.world, false, true);
    ({ hazards, walls, boxes, startLvl, endLvl } = await loadLevel(engine, level));
    resetPlayer();
    camera.x = startLvl.x;
    camera.y = startLvl.y;
    Matter.Composite.add(engine.world, player);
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
        Matter.Engine.update(engine, deltaTime * 1000); // Matter uses ms

        pendingDissolves.clear();

        for (const [i, box] of boxes.entries()) {
            if (box.dissolveProgress === undefined) continue;

            box.dissolveProgress += deltaTime / config.DISSOLVE_DURATION;
            if (box.dissolveProgress >= 1) {
                Matter.Composite.remove(engine.world, box.body);
                latchIndexReduce(i);
                boxes.splice(i, 1);

            }
        }
    }

    if (!freezePhysics) playerGrabControls(ctx, boxes, deltaTime);
    if (!freezePhysics) {
        const {success, level:newLevel} = playerLevelControl(endLvl, placeLevel, level);
        level = newLevel;
        freezePhysics = success;
    }

    render(ctx, camera, player, boxes, hazards, walls, startLvl, endLvl)

    updateCamera(player, deltaTime, freezePhysics);

    clearKeyFrameState();

    //await new Promise(resolve => setTimeout(resolve, 1000)); // yield to event loop

    if (!config.DEBUG_FRAME_STEPPER) requestAnimationFrame(gameLoop);

}

window.addEventListener("load", init);
if (config.DEBUG_FRAME_STEPPER) window.addEventListener("click", ()=>gameLoop(lastTime));

setInterval(() => {
    //Matter.Body.setVelocity(player, { x: (Math.random()+0.5)**2*20-10, y: Math.random()*-20 });
}, 5000);