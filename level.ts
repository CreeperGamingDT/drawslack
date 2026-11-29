import { config, level_colors } from "./config";
import { getCenter } from "./modules/aabb";
import { getInvInertia } from "./modules/collisions";
import { checkColor } from "./modules/colors";
import type { Box, Point } from "./modules/types";

type StartLvl = Point;
type EndLvl = Point;
type Wall = Box;

type LevelObject = {
    name: string; // never used
    width: number;
    height: number;
    w: number; // for convenience (width is used in the level editor)
    h: number; // for convenience (height is used in the level editor)
    x: number;
    y: number;
    r: number; // for convenience (rotation is used in the level editor)
    vr: number; // used for physics
    vx: number; // used for physics
    vy: number; // used for physics
    invMass: number; // used for physics
    invInertia: number; // used for physics
    elasticity: number; // used for physics
    rotation: number; // in radians
    color: string; // only used for type getting
    alpha: number; // never used
    shape: string; // never used
    image: string | null; // never used
    imageName: string | null; // never used
}

async function loadLevel(levelID: number) {
    const levelData = await fetch(`levels/${levelID}.json`).then(res => res.json());

    let walls: Wall[] = [];
    let boxes: Box[] = [];
    let startLvl: StartLvl | null = null;
    let endLvl: EndLvl | null = null;
    levelData.map((obj: LevelObject) => {
        obj.w = obj.width; // for convenience
        obj.h = obj.height; // for convenience
        obj.rotation = (obj.rotation ?? 0) * (Math.PI / 180); // convert to radians
        obj.r = obj.rotation; // for convenience
        
        obj.vr = 0; //default
        obj.vx = 0; //default
        obj.vy = 0; //default
        obj.invInertia = 0; // default (calculated later)

        if (checkColor(obj.color, level_colors.WALL)) {
            obj.invMass = config.WALL_INV_MASS;
            obj.elasticity = config.WALL_ELASTICITY;

            const objAsWall = {...obj, type: "box"} as Wall;
            objAsWall.invInertia = getInvInertia(objAsWall);
            walls.push(objAsWall);
        } else if (checkColor(obj.color, level_colors.BOX)) {
            obj.invMass = config.BOX_INV_MASS;
            obj.elasticity = config.BOX_ELASTICITY;

            const objAsBox = {...obj, type: "box"} as Box;
            objAsBox.invInertia = getInvInertia(objAsBox);
            boxes.push(objAsBox);
        } else if (startLvl === null && checkColor(obj.color, level_colors.START_LVL)) {
            startLvl = getCenter(obj) as StartLvl;
        } else if (endLvl === null && checkColor(obj.color, level_colors.END_LVL)) {
            endLvl = getCenter(obj) as EndLvl;
        }
    });

    console.log(boxes, walls, startLvl, endLvl);

    if (startLvl === null || endLvl === null) {
        throw new Error("Level must have a start and end point.");
    }

    return { boxes, walls, startLvl, endLvl };
}
export { loadLevel, Box, Wall, StartLvl, EndLvl };