import { Point } from "./modules/types";

export function mouseToWorldPos(canvas: HTMLCanvasElement, mouse: Point, camera: { x: number, y: number }): { x: number, y: number } {
    const worldX = mouse.x * canvas.width + camera.x - canvas.width / 2;
    const worldY = mouse.y * canvas.height + camera.y - canvas.height / 2;
    return { x: worldX, y: worldY };
}