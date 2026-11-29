import { config } from "./config";
import { Box } from "./level";

function move(box: Box, deltaTime: number) {
    box.x += box.vx * deltaTime;
    box.y += box.vy * deltaTime;
    box.r += box.vr * deltaTime;
}

export function updateBoxes(boxes: Box[], deltaTime: number) {
    for (const box of boxes) {
        // gravity (down is positive y)
        box.vy += config.GRAVITY_ACCEL * deltaTime;

        move(box, deltaTime);
    }
}