import Matter from "matter-js";
import { config } from "./config";
import { getInvInertia } from "./modules/collisions";
import { key, mouse } from "./modules/keys";
import { RenderRect } from "./modules/types";
import { camera } from "./camera";
import { mouseToWorldPos } from "./mouse_to_world";
import { EndLvl } from "./level";
import { showNextLevelUI } from "./ui";

export let latchIndex = -1;
export let selectedBoxIndex = -1;
function playerLatchPhysics(latchIndex: number, box: RenderRect, deltaTime: number) {
    // box moves toward player
    const dx = player.position.x - box.body.position.x;
    const dy = player.position.y - box.body.position.y;
    const distance = Math.hypot(dx, dy);

    if (distance > 0) {
        const directionX = dx / distance;
        const directionY = dy / distance;

        // decrease force as distance decreases
        const forceMultiplier = 1//Math.min(distance / config.LATCH_MAX_DISTANCE, 1);
        const force = config.LATCH_BOX_SPEED * forceMultiplier;
        //console.log(force, forceMultiplier);

        Matter.Body.applyForce(box.body, box.body.position, {
            x: directionX * force,
            y: directionY * force
        });
    }
    
}
export function latchIndexReduce(i: number) {
    if (i < latchIndex) latchIndex--;
    if (i < selectedBoxIndex) selectedBoxIndex--;
}
function getNearestBoxIndex(ctx: CanvasRenderingContext2D, boxes: RenderRect[]): number {
            const mouseToWorld = mouseToWorldPos(ctx.canvas, mouse, camera);
        // latch to box nearest to mouse
        const nearestBox = boxes.reduce<{ boxIndex: number, distSquared: number }>((nearest, box, boxIndex) => {
            // ignore dissolving boxes
            if (box.dissolveProgress !== undefined) {
                return nearest;
            }

            const dx = box.body.position.x - mouseToWorld.x;
            const dy = box.body.position.y - mouseToWorld.y;
            const distSquared = dx * dx + dy * dy;
            
            if (distSquared < nearest.distSquared) {
                return { boxIndex, distSquared };
            }
            return nearest;
        }, { boxIndex: -1, distSquared: config.LATCH_MAX_DISTANCE * config.LATCH_MAX_DISTANCE });
        return nearestBox.boxIndex;
}
export function playerGrabControls(ctx: CanvasRenderingContext2D, boxes: RenderRect[], deltaTime: number) {
    // if the current latched box is dissolving
    if (latchIndex !== -1 && boxes[latchIndex]?.dissolveProgress !== undefined) {
        latchIndex = -1;
    }
    if (!mouse[0]) {
        selectedBoxIndex = getNearestBoxIndex(ctx, boxes);
        if (latchIndex !== -1) {
            latchIndex = -1;
        }
    } else {
        
        if (mouse.click[0]) {
            latchIndex = selectedBoxIndex;
            selectedBoxIndex = -1;
        }

        if (latchIndex !== -1) playerLatchPhysics(latchIndex, boxes[latchIndex], deltaTime);
        
    }

}

export function playerLevelControl(endLvl: EndLvl, placeLevel: (level: number) => Promise<void>, current_level: number) {
    if (player.position.x > endLvl.x - config.END_LVL_SIZE / 2 &&
        player.position.x < endLvl.x + config.END_LVL_SIZE / 2 &&
        player.position.y > endLvl.y - config.END_LVL_SIZE / 2 &&
        player.position.y < endLvl.y + config.END_LVL_SIZE / 2) {
        showNextLevelUI(placeLevel, current_level);
        return {success: true, level: current_level + 1};
    }
    return {success: false, level: current_level};
}

export const player = Matter.Bodies.circle(0, 0, config.PLAYER_SIZE / 2, { angle: 0, restitution: config.PLAYER_ELASTICITY, mass: config.PLAYER_MASS, friction: config.PLAYER_FRICTION, frictionAir: 0, frictionStatic: 0 });