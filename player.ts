import { Circle, type Body } from "planck";
import { config } from "./config";
import { mouse } from "./modules/keys";
import { bodyPosInPixels, pointToMeters, toMeters, world } from "./modules/physics";
import type { RenderRect } from "./modules/types";
import { camera } from "./camera";
import { mouseToWorldPos } from "./mouse_to_world";
import type { EndLvl } from "./level";
import { showNextLevelUI } from "./ui";

export let latchIndex = -1;
export let selectedBoxIndex = -1;
export function resetPlayerGrabState() {
    latchIndex = -1;
    selectedBoxIndex = -1;
}
function playerLatchPhysics(box: RenderRect) {
    // Pull the box toward the player (but not the player toward the box as an intentional bug)
    const playerPos = bodyPosInPixels(player);
    const boxPos = bodyPosInPixels(box.body);
    const dx = playerPos.x - boxPos.x;
    const dy = playerPos.y - boxPos.y;
    const distance = Math.hypot(dx, dy);

    if (distance > 0) {
        const directionX = dx / distance;
        const directionY = dy / distance;

        // decrease force as distance decreases
        const playerSpeed = player.getLinearVelocity().lengthSquared();
        const force = box.body.getMass() * config.LATCH_BOX_ACCELERATION + (playerSpeed * config.LATCH_BOX_PLAYER_SPEED_FACTOR);
        box.body.applyForceToCenter({
            x: directionX * force,
            y: directionY * force,
        });
    }
    
}
export function latchIndexReduce(i: number) {
    if (i === latchIndex) latchIndex = -1;
    else if (i < latchIndex) latchIndex--;

    if (i === selectedBoxIndex) selectedBoxIndex = -1;
    else if (i < selectedBoxIndex) selectedBoxIndex--;
}
function getNearestBoxIndex(ctx: CanvasRenderingContext2D, boxes: RenderRect[]): number {
            const mouseToWorld = mouseToWorldPos(ctx.canvas, mouse, camera);
        // latch to box nearest to mouse
        const nearestBox = boxes.reduce<{ boxIndex: number, distSquared: number }>((nearest, box, boxIndex) => {
            // ignore dissolving boxes
            if (box.dissolveProgress !== undefined) {
                return nearest;
            }

            const boxPos = bodyPosInPixels(box.body);
            const dx = boxPos.x - mouseToWorld.x;
            const dy = boxPos.y - mouseToWorld.y;
            const distSquared = dx * dx + dy * dy;
            
            if (distSquared < nearest.distSquared) {
                return { boxIndex, distSquared };
            }
            return nearest;
        }, { boxIndex: -1, distSquared: Infinity });
        return nearestBox.boxIndex;
}
export function playerGrabControls(ctx: CanvasRenderingContext2D, boxes: RenderRect[]) {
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

        if (latchIndex !== -1) playerLatchPhysics(boxes[latchIndex]);
        
    }

}

export function playerLevelControl(endLvl: EndLvl, placeLevel: (level: number) => Promise<void>, current_level: number) {
    // the end of the level does not actually exist in the world (they wont find out right?)
    const playerPos = bodyPosInPixels(player);
    if (playerPos.x > endLvl.x - config.END_LVL_SIZE / 2 &&
        playerPos.x < endLvl.x + config.END_LVL_SIZE / 2 &&
        playerPos.y > endLvl.y - config.END_LVL_SIZE / 2 &&
        playerPos.y < endLvl.y + config.END_LVL_SIZE / 2) {
        showNextLevelUI(placeLevel, current_level);
        return {success: true, level: current_level + 1};
    }
    return {success: false, level: current_level};
}

const playerRadius = toMeters(config.PLAYER_SIZE / 2);
export const player: Body = world.createDynamicBody({angularDamping: config.PLAYER_ROLL_DAMPING});
player.createFixture(new Circle(playerRadius), {
    density: config.PLAYER_MASS / (Math.PI * playerRadius * playerRadius),
    restitution: config.PLAYER_ELASTICITY,
    friction: config.PLAYER_FRICTION,
});
export function resetPlayer(pos: { x: number; y: number }) {
    player.setTransform(pointToMeters(pos), 0);
    player.setLinearVelocity({ x: 0, y: 0 });
    player.setAngularVelocity(0);
    player.setAwake(true);
}