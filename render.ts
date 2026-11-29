import { alternative_colors, config, level_colors, textures } from "./config";
import { Box, EndLvl, StartLvl, Wall } from "./level";
import { player, Player } from "./player";

const camera = {
    x: 1000,
    y: 500,
    r: 0,
    zoom: 1
}

const patterns: { [key: string]: CanvasPattern | null } = {};
const sprites: { [key: string]: HTMLImageElement } = {};

export function addPattern(ctx: CanvasRenderingContext2D, name: string, img: HTMLImageElement) {
    patterns[name] = ctx.createPattern(img, "repeat");
}

export function addSprite(ctx: CanvasRenderingContext2D, name: string, img: HTMLImageElement) {
    sprites[name] = img;
}

// This does not just help draw boxes, but rotated rects
function drawBox(ctx: CanvasRenderingContext2D, box: Box, textureName: string, alternativeColor: string) {
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    ctx.translate(cx, cy);
    ctx.rotate(box.r);
    ctx.translate(-cx, -cy);
    
    renderTexture(ctx, textureName, alternativeColor, box.x, box.y, box.w, box.h);
    ctx.translate(cx, cy);
    ctx.rotate(-box.r);
    ctx.translate(-cx, -cy);
}
// circles DO NOT CHANGE when they rotate
function drawCircle(ctx: CanvasRenderingContext2D, circle: Player, textureName: string, alternativeColor: string) {
    ctx.save()
    ctx.translate(circle.x, circle.y);
    ctx.rotate(circle.r);
    // should probably make a seperate function for drawing textures, but its fine
    const sprite = sprites[textureName];

    ctx.fillStyle = alternativeColor || "magenta";
    ctx.beginPath();
    ctx.arc(0, 0, circle.radius, 0, Math.PI * 2);

    if (sprite) {
        ctx.clip(); // clip texture to a circle
        const diameter = circle.radius * 2;
        ctx.drawImage(sprite, -circle.radius, -circle.radius, diameter, diameter);
    } else {
        ctx.fill();
    }

    ctx.restore()
}

function renderPlayer(ctx: CanvasRenderingContext2D, player: Player, walls: Wall[]) {
    drawCircle(ctx, player, textures.PLAYER.src, alternative_colors.PLAYER);
}
function renderEnd(ctx: CanvasRenderingContext2D, endLvl: EndLvl) {
    ctx.fillStyle = patterns[textures.END_LVL.src] || alternative_colors.END_LVL;
    ctx.fillRect(
        endLvl.x - config.END_LVL_SIZE / 2,
        endLvl.y - config.END_LVL_SIZE / 2,
        config.END_LVL_SIZE,
        config.END_LVL_SIZE
    );
}

function renderTexture(ctx: CanvasRenderingContext2D, textureName: string, alternativeColor: string, x: number, y: number, w: number, h: number) {
    const img = sprites[textureName];

    if (!img) {
        // draw with alternative color
        if (patterns[textureName]) {
            ctx.fillStyle = patterns[textureName];
        } else {
            ctx.fillStyle = alternativeColor || "magenta";
        }
        ctx.fillRect(x, y, w, h);
        return;
    }
    ctx.drawImage(img, x, y, w, h);
}

function renderBoxes(ctx: CanvasRenderingContext2D, boxes: Box[]) {
    for (const box of boxes) {
        drawBox(ctx, box, textures.BOX.src, alternative_colors.BOX);
    }
}

function renderWalls(ctx: CanvasRenderingContext2D, walls: Wall[]) {
    for (const wall of walls) {
        drawBox(ctx, wall, textures.WALL.src, alternative_colors.WALL);
    }
}

export function render(ctx: CanvasRenderingContext2D, player: Player, boxes: Box[], walls: Wall[], startLvl: StartLvl, endLvl: EndLvl) {
    ctx.save()
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    ctx.translate(ctx.canvas.width/2, ctx.canvas.height/2);
    ctx.rotate(-camera.r);
    ctx.scale(camera.zoom, camera.zoom); // scale screen based on zoom (also coordinates of camera)
    
    ctx.translate(-camera.x, -camera.y); // center to camera

    if (config.DEBUG_SHOW_START) {
        // render start
        ctx.fillStyle = level_colors.START_LVL;
        ctx.fillRect(
            startLvl.x - config.END_LVL_SIZE / 2,
            startLvl.y - config.END_LVL_SIZE / 2,
            config.END_LVL_SIZE,
            config.END_LVL_SIZE
        );
    }
    renderEnd(ctx, endLvl);
    
    renderBoxes(ctx, boxes);
    renderWalls(ctx, walls);


    
    renderPlayer(ctx, player, walls);
    
    
    
    ////console.log("Rendering player: ", player, "Platforms: ", platforms, "Walls: ", walls, "Start Level: ", startLvl, "End Level: ", endLvl);


    

    //move everything to the center of the screen (camera)
    ctx.restore();
}