import Matter from "matter-js";
import { config, textures  } from "./config";
import { loadLevel } from "./level";
import type { EndLvl, StartLvl } from "./level";
import type { RenderRect } from "./modules/types";
import { loadTexture } from "./load_texture";
import { clearKeyFrameState } from "./modules/keys";
import { player } from "./player";
import { addPattern, addSprite, render } from "./render";
import { camera, updateCamera } from "./camera";

const c = document.getElementById("canvas") as HTMLCanvasElement;
const ctx = c.getContext("2d") as CanvasRenderingContext2D;

let lastTime = 0;

let boxes: RenderRect[] = [];
let walls: RenderRect[] = [];
let startLvl: StartLvl;
let endLvl: EndLvl;

let level = 0;

// init physics
const engine = Matter.Engine.create();
engine.gravity.x = 0;
engine.gravity.y = config.GRAVITY_ACCEL;

function resetPlayer() {
    Matter.Body.setPosition(player, startLvl);
    Matter.Body.setVelocity(player, { x: 0, y: 0 });
    Matter.Body.setAngularVelocity(player, 0);
}

async function init() {
    // load level
    ({ walls, boxes, startLvl, endLvl } = await loadLevel(engine, level));
    resetPlayer();
    Matter.Composite.add(engine.world, player);


    // load textures
    for (const texture of Object.values(textures)) {
        try {
        const textureImg = await loadTexture(texture.src);
        if (!texture.repeat) 
            addSprite(ctx, texture.src, textureImg);
        else
            addPattern(ctx, texture.src, textureImg);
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

    Matter.Engine.update(engine, deltaTime * 1000); // Matter uses ms

    render(ctx, camera, player, boxes, walls, startLvl, endLvl)

    updateCamera(player, deltaTime);

    clearKeyFrameState();

    //await new Promise(resolve => setTimeout(resolve, 1000)); // yield to event loop

    if (!config.DEBUG_FRAME_STEPPER) requestAnimationFrame(gameLoop);

}

window.addEventListener("load", init);
if (config.DEBUG_FRAME_STEPPER) window.addEventListener("click", ()=>gameLoop(lastTime));

setInterval(() => {
    //Matter.Body.setVelocity(player, { x: (Math.random()+0.5)**2*20-10, y: Math.random()*-20 });
}, 5000);