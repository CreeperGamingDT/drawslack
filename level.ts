import Matter from "matter-js";
import { config, level_colors } from "./config";
import { getCenter } from "./modules/center";
import { checkColor } from "./modules/colors";
import type { Point, RenderRect } from "./modules/types";

type StartLvl = Point;
type EndLvl = Point;

type LevelObject = {
    name: string; // never used
    width: number;
    height: number;
    x: number;
    y: number;
    rotation: number; // in radians
    color: string; // only used for type getting
    alpha: number; // never used
    shape: string; // never used
    image: string | null; // never used
    imageName: string | null; // never used
}
function matterAddRect(engine: Matter.Engine, obj: LevelObject, options: Matter.IChamferableBodyDefinition): RenderRect {
    const body = Matter.Bodies.rectangle(
      obj.x + obj.width / 2,
      obj.y + obj.height / 2,
      obj.width,
      obj.height,
      options
    );
    // for some reason, isStatic = true -> sets frictions = 1 and resitution = 0
    body.friction = options.friction ?? body.friction;
    body.restitution = options.restitution ?? body.restitution;
    Matter.Composite.add(engine.world, body);
    return { body, width: obj.width, height: obj.height };
}

async function loadLevel(engine: Matter.Engine, levelID: number) {
    const levelData = await fetch(`levels/${levelID}.json`).then(res => res.json());

    let walls: RenderRect[] = [];
    let boxes: RenderRect[] = [];
    let hazards: RenderRect[] = [];
    let startLvl: StartLvl | null = null;
    let endLvl: EndLvl | null = null;
    levelData.map((obj: LevelObject) => {

        obj.rotation = (obj.rotation ?? 0) * (Math.PI / 180); // convert to radians


        if (checkColor(obj.color, level_colors.WALL)) {
            walls.push(matterAddRect(engine, obj, { mass: config.WALL_MASS, restitution: config.WALL_ELASTICITY, isStatic: true, angle: obj.rotation, friction: config.WALL_FRICTION, frictionStatic: config.WALL_STATIC_FRICTION }));
        } else if (checkColor(obj.color, level_colors.HAZARD)) {
            hazards.push(matterAddRect(engine, obj, { mass: config.WALL_MASS, restitution: config.WALL_ELASTICITY, isStatic: true, angle: obj.rotation, friction: config.WALL_FRICTION, frictionStatic: config.WALL_STATIC_FRICTION }));
        } else if (checkColor(obj.color, level_colors.BOX)) {
            obj.width -= 1 // avoids collision with walls
            obj.height -= 1 // avoids collision with walls
            boxes.push(matterAddRect(engine, obj, { mass: config.BOX_MASS, restitution: config.BOX_ELASTICITY, friction: config.BOX_FRICTION, frictionStatic: config.BOX_STATIC_FRICTION, angle: obj.rotation }));
        } else if (startLvl === null && checkColor(obj.color, level_colors.START_LVL)) {
            startLvl = getCenter(obj) as StartLvl;
        } else if (endLvl === null && checkColor(obj.color, level_colors.END_LVL)) {
            endLvl = getCenter(obj) as EndLvl;
        }
    });

    console.log(boxes, walls, hazards, startLvl, endLvl);

    if (startLvl === null || endLvl === null) {
        throw new Error("Level must have a start and end point.");
    }

    return { hazards, boxes, walls, startLvl, endLvl };
}
export { loadLevel, StartLvl, EndLvl };