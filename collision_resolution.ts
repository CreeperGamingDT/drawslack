import { Box, EndLvl, Wall } from "./level";
import { resolveCollision, SATCollision } from "./modules/collisions";
import { Player } from "./player";

export function collisionDetectionAndResolution(player: Player, walls: Wall[], boxes: Box[], endLvl: EndLvl) {
    //TODO: check if player is at endLvl

    // PLAYER <---> WALL
    for (const wall of walls) {
        ////console.log(player, wall)
        const c = SATCollision(player, wall);
        if (c.isColliding) resolveCollision(player, wall, c);
    }
    // PLAYER <---> BOX
    for (const box of boxes) {
        const c = SATCollision(player, box);
        if (c.isColliding) resolveCollision(player, box, c);
        console.log(player.r)
    }
    // BOX <---> WALL
    for (const box of boxes) {
        for (const wall of walls) {
            const c = SATCollision(box, wall);
            if (c.isColliding) {
                //console.log("box-wall collision before", box, wall, c);
                resolveCollision(box, wall, c);
                //console.log("box-wall collision", box, wall, c);
            }
        }
        // BOX <---> BOX
        for (const otherBox of boxes) {
            if (box === otherBox) continue; // skip self

            const c = SATCollision(box, otherBox);
            if (c.isColliding) resolveCollision(box, otherBox, c);
        }
    }

}