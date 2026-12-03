import type { Body } from "planck";
import { alternative_colors, config, level_colors, textures } from "./config";
import type { EndLvl, StartLvl, TextObject } from "./level";
import type { RenderRect } from "./modules/types";
import { camera, Camera } from "./camera";
import { mouse } from "./modules/keys";
import { mouseToWorldPos } from "./mouse_to_world";
import { latchIndex, selectedBoxIndex } from "./player";
import { bodyPosInPixels } from "./modules/physics";


const patterns: { [key: string]: CanvasPattern | null } = {};
const sprites: { [key: string]: HTMLImageElement } = {};

export function addPattern(ctx: CanvasRenderingContext2D, name: string, img: HTMLImageElement, scale: number) {
    const pattern = ctx.createPattern(img, "repeat");
    pattern?.setTransform(new DOMMatrix().scale(scale));
    patterns[name] = pattern;
}

export function addSprite(ctx: CanvasRenderingContext2D, name: string, img: HTMLImageElement) {
    sprites[name] = img;
}

// This does not just help draw boxes, but rotated rects
function drawBox(ctx: CanvasRenderingContext2D, rect: RenderRect, textureName: string, alternativeColor: string, options?: { strokeStyle?: string; lineWidth?: number }) {
    ctx.save();
    const pos = bodyPosInPixels(rect.body);
    ctx.translate(pos.x, pos.y);
    ctx.rotate(rect.body.getAngle());
    if (rect.dissolveProgress !== undefined) {
        ctx.globalAlpha = 1 - rect.dissolveProgress;
    }
    renderTexture(ctx, textureName, alternativeColor, -rect.width / 2, -rect.height / 2, rect.width, rect.height);
    if (options) {
        if (options.strokeStyle) {
            ctx.strokeStyle = options.strokeStyle;
        }
        if (options.lineWidth) {
            ctx.lineWidth = options.lineWidth;
        }
        if (options.strokeStyle && options.lineWidth) {
            ctx.strokeRect(-rect.width / 2, -rect.height / 2, rect.width, rect.height);
        }
    }
    ctx.restore();
}

function drawCircle(ctx: CanvasRenderingContext2D, body: Body, radius: number, textureName: string, alternativeColor: string) {
    ctx.save()
    const pos = bodyPosInPixels(body);
    ctx.translate(pos.x, pos.y);
    ctx.rotate(body.getAngle());
    // should probably make a seperate function for drawing textures, but its fine
    const sprite = sprites[textureName];

    ctx.fillStyle = alternativeColor || "magenta";
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);

    if (sprite) {
        ctx.clip(); // clip texture to a circle
        const diameter = radius * 2;
        ctx.drawImage(sprite, -radius, -radius, diameter, diameter);
    } else {
        ctx.fill();
    }

    ctx.restore()
}

function renderPlayer(ctx: CanvasRenderingContext2D, player: Body) {
    drawCircle(ctx, player, config.PLAYER_SIZE/2,textures.PLAYER.src, alternative_colors.PLAYER);
}
function renderEnd(ctx: CanvasRenderingContext2D, endLvl: EndLvl) {
    renderTexture(
        ctx, 
        textures.END_LVL.src,
        alternative_colors.END_LVL,
        endLvl.x - config.END_LVL_SIZE / 2,
        endLvl.y - config.END_LVL_SIZE / 2,
        config.END_LVL_SIZE,
        config.END_LVL_SIZE
    )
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

function renderHazards(ctx: CanvasRenderingContext2D, hazards: RenderRect[]) {
    for (const hazard of hazards) {
        drawBox(ctx, hazard, textures.HAZARD.src, alternative_colors.HAZARD);
    }
}

function renderBoxes(ctx: CanvasRenderingContext2D, boxes: RenderRect[]) {
    for (const [i, box] of boxes.entries()) {
        drawBox(ctx, box, textures.BOX.src, alternative_colors.BOX, {
            strokeStyle: i === selectedBoxIndex ? config.SELECT_BOX_COLOR : undefined,
            lineWidth: i === selectedBoxIndex ? config.SELECT_BOX_LINE_WIDTH : undefined
        });
    }
}
function renderAttachedBox(ctx: CanvasRenderingContext2D, box: RenderRect, player: Body) {
    const playerPos = bodyPosInPixels(player);
    const boxPos = bodyPosInPixels(box.body);

    ctx.save();

    ctx.strokeStyle = config.ATTACHED_BOX_LINE_COLOR;
    ctx.lineWidth = config.ATTACHED_BOX_LINE_WIDTH;

    ctx.beginPath();
    ctx.moveTo(playerPos.x, playerPos.y);
    ctx.lineTo(boxPos.x, boxPos.y);
    ctx.stroke();

    ctx.restore();
}

function renderWalls(ctx: CanvasRenderingContext2D, walls: RenderRect[]) {
    for (const wall of walls) {
        drawBox(ctx, {...wall, width: wall.width + 1, height: wall.height + 1}, textures.WALL.src, alternative_colors.WALL); // add 1 to avoid gaps between walls
    }
}

function renderOneWayPlatforms(ctx: CanvasRenderingContext2D, platforms: RenderRect[]) {
    for (const platform of platforms) {
        drawBox(ctx, platform, textures.ONE_WAY_PLATFORM.src, alternative_colors.ONE_WAY_PLATFORM);
    }
}

function renderTextObjects(ctx: CanvasRenderingContext2D, textObjects: TextObject[]) {
    for (const textObj of textObjects) {
        ctx.save();
        // should probably put this in config
        ctx.fillStyle = "white";
        ctx.font = "30px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(textObj.text, textObj.startX, textObj.startY);
        ctx.restore();
    }
}

export function render(ctx: CanvasRenderingContext2D, camera: Camera, player: Body, boxes: RenderRect[], hazards: RenderRect[], walls: RenderRect[], oneWayPlatforms: RenderRect[], startLvl: StartLvl, endLvl: EndLvl, textObjects: TextObject[]) {
    ctx.save()
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    //draw bg
    ctx.fillStyle = patterns[textures.BACKGROUND.src] || alternative_colors.BACKGROUND;
    ctx.save()
    ctx.translate(-camera.x*config.PARRALAX_MULTIPLIER, config.PARRALAX_OFFSET_Y);
    ctx.fillRect(camera.x*config.PARRALAX_MULTIPLIER, -config.PARRALAX_OFFSET_Y, ctx.canvas.width, ctx.canvas.height);
    ctx.restore()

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
    
    if (latchIndex !== -1) renderAttachedBox(ctx, boxes[latchIndex], player);
    renderBoxes(ctx, boxes);
    renderHazards(ctx, hazards);
    renderOneWayPlatforms(ctx, oneWayPlatforms);
    renderWalls(ctx, walls);


    renderPlayer(ctx, player);
    renderTextObjects(ctx, textObjects);

    if (config.DEBUG_SHOW_MOUSE) {
        ctx.fillStyle = "white";
        const mouseToWorld = mouseToWorldPos(ctx.canvas, mouse, camera);
        ctx.fillRect(mouseToWorld.x, mouseToWorld.y, 10, 10); // draw a pixel at the origin (0,0) for debugging
    }

    //move everything to the center of the screen (camera)
    ctx.restore();
}