import type Matter from "matter-js";

export type Rect = {
    x: number;
    y: number;
    width: number;
    height: number;
};

export type RenderRect = {
    body: Matter.Body;
    width: number;
    height: number;
    dissolveProgress?: number;
};

export type Point = {
    x: number;
    y: number;
};
