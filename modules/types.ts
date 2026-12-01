import type { Body } from "planck";

export type Rect = {
    x: number;
    y: number;
    width: number;
    height: number;
};

export type RenderRect = {
    body: Body;
    width: number;
    height: number;
    dissolveProgress?: number;
};

export type Point = {
    x: number;
    y: number;
};
