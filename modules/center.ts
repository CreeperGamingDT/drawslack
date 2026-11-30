import { Point, Rect } from "./types";

export function getCenter(obj: Rect): Point {
    return {
        x: obj.x + obj.width / 2,
        y: obj.y + obj.height / 2
    }
}