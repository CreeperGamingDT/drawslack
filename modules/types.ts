export type Rect = {
    x: number;
    y: number;
    w: number;
    h: number;
};
export type Box = Extract<GameObject, { type: "box" }>;
export type Circle = Extract<GameObject, { type: "circle" }>;

export type Point = {
    x: number;
    y: number;
};
type BaseGameObject = {
    x: number;
    y: number;
    vx: number;
    vy: number;
    vr: number;
    r: number;
    invMass: number;
    invInertia: number;
    elasticity: number;
};

export type GameObject =
    | (BaseGameObject & {
        type: "box";
        w: number;
        h: number;
    })
    | (BaseGameObject & {
        type: "circle";
        radius: number;
    });