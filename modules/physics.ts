import { Vec2, World, type Body } from "planck";
import { config } from "../config";
import type { Point } from "./types";

export const world = new World({
    gravity: new Vec2(0, config.GRAVITY_ACCEL),
});

export function toMeters(pixels: number): number {
    return pixels / config.PIXELS_PER_METER;
}

export function toPixels(meters: number): number {
    return meters * config.PIXELS_PER_METER;
}

export function pointToMeters(point: Point): Point {
    return {x: toMeters(point.x), y: toMeters(point.y)};
}

export function bodyPosInPixels(body: Body): Point {
    const pos = body.getPosition();
    return { x: toPixels(pos.x), y: toPixels(pos.y) };
}

export function bodyVelocityInPixels(body: Body): Point {
    const velocity = body.getLinearVelocity();
    return { x: toPixels(velocity.x), y: toPixels(velocity.y) };
}
