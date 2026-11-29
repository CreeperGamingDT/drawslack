import { updateBoxes } from "./boxes";
import { collisionDetectionAndResolution } from "./collision_resolution";
import { config, textures  } from "./config";
import { Box, EndLvl, loadLevel, StartLvl, Wall } from "./level";
import { loadTexture } from "./load_texture";
import { clearKeyFrameState } from "./modules/keys";
import { player } from "./player";
import { addPattern, addSprite, render } from "./render";

const c = document.getElementById("canvas") as HTMLCanvasElement;
const ctx = c.getContext("2d") as CanvasRenderingContext2D;

let lastTime = 0;

let boxes: Box[] = [];
let walls: Wall[] = [];
let startLvl: StartLvl;
let endLvl: EndLvl;

let level = 0;

async function init() {
    // load level
    ({ boxes, walls, startLvl, endLvl } = await loadLevel(level));
    player.x = startLvl.x;
    player.y = startLvl.y;
    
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

    player.update(deltaTime);

    
    updateBoxes(boxes, deltaTime);
    collisionDetectionAndResolution(player, walls, boxes, endLvl);

    render(ctx, player, boxes, walls, startLvl, endLvl)

    clearKeyFrameState();

    //await new Promise(resolve => setTimeout(resolve, 1000)); // yield to event loop

    if (!config.DEBUG_FRAME_STEPPER) requestAnimationFrame(gameLoop);

}

window.addEventListener("load", init);
if (config.DEBUG_FRAME_STEPPER) window.addEventListener("click", ()=>gameLoop(lastTime));