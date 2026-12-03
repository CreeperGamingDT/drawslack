import { type BodyType, Box, type World } from "planck";
import { config, level_colors } from "./config";
import { getCenter } from "./modules/center";
import { checkColor } from "./modules/colors";
import { pointToMeters, toMeters } from "./modules/physics";
import type { Point, RenderRect } from "./modules/types";

type StartLvl = Point;
type EndLvl = Point;
type TextObject = {
    text: string;
    startX: number;
    startY: number;
}

type LevelObject = {
    name: string; // never used
    width: number;
    height: number;
    x: number;
    y: number;
    text?: string; // used for text objects
    rotation: number; // in degrees
    color: string; // only used for type getting
    alpha: number; // never used
    shape: string; // never used
    image: string | null; // never used
    imageName: string | null; // never used
}
function addRectToWorld(world: World, obj: LevelObject, options: { type?: BodyType; friction?: number; restitution?: number; mass?: number }): RenderRect {
    // default values
    if (options.type === undefined) options.type = "dynamic";
    if (options.friction === undefined) options.friction = 0.1;
    if (options.mass === undefined) options.mass = 0;
    if (options.restitution === undefined) options.restitution = 0.2;
    
    const center = getCenter(obj)
    const w = toMeters(obj.width);
    const h = toMeters(obj.height);

    const body = world.createBody({
        type: options.type,
        position: pointToMeters({
            x: center.x,
            y: center.y,
        }),
        angle: obj.rotation,
    });
    body.createFixture(new Box(w / 2, h / 2), {
        density: options.mass / (w * h),
        friction: options.friction,
        restitution: options.restitution,
    });
    return { body, width: obj.width, height: obj.height };
}

async function loadLevel(world: World, levelID: number) {
    const levelData: LevelObject[] = await fetch(`${import.meta.env.BASE_URL}levels/${levelID}.json`).then(res => res.json());

    let walls: RenderRect[] = [];
    let boxes: RenderRect[] = [];
    let hazards: RenderRect[] = [];
    let oneWayPlatforms: RenderRect[] = [];
    let startLvl: StartLvl | null = null;
    let endLvl: EndLvl | null = null;
    let textObjects: TextObject[] = [];
    levelData.map((obj: LevelObject) => {

        obj.rotation = (obj.rotation ?? 0) * (Math.PI / 180); // convert to radians

        if (checkColor(obj.color, level_colors.WALL)) {
            walls.push(addRectToWorld(world, obj, { restitution: config.WALL_ELASTICITY, type: "static", friction: config.WALL_FRICTION }));
        } else if (checkColor(obj.color, level_colors.HAZARD)) {
            hazards.push(addRectToWorld(world, obj, { restitution: config.WALL_ELASTICITY, type: "static", friction: config.WALL_FRICTION }));
        } else if (checkColor(obj.color, level_colors.ONE_WAY_PLATFORM)) {
            oneWayPlatforms.push(addRectToWorld(world, obj, { restitution: config.WALL_ELASTICITY, type: "static", friction: config.WALL_FRICTION }));
        } else if (checkColor(obj.color, level_colors.BOX)) {
            obj.width -= 2 // avoids collision with walls
            obj.height -= 2 // avoids collision with walls
            boxes.push(addRectToWorld(world, obj, { mass: config.BOX_MASS, restitution: config.BOX_ELASTICITY, type: "dynamic", friction: config.BOX_FRICTION }));
        } else if (checkColor(obj.color, level_colors.TEXT_OBJECT)) {
            textObjects.push({ text: obj.text || "", startX: obj.x, startY: obj.y });
        }
        else if (startLvl === null && checkColor(obj.color, level_colors.START_LVL)) {
            startLvl = getCenter(obj) as StartLvl;
        } else if (endLvl === null && checkColor(obj.color, level_colors.END_LVL)) {
            endLvl = getCenter(obj) as EndLvl;
        }
    });

    if (startLvl === null || endLvl === null) {
        throw new Error("Level must have a start and end point.");
    }

    return { textObjects, hazards, boxes, walls, oneWayPlatforms, startLvl, endLvl };
}
export { loadLevel, StartLvl, EndLvl, TextObject };