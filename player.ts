import { config } from "./config";
import { getInvInertia } from "./modules/collisions";
import { key } from "./modules/keys";

function controls(deltaTime: number) {
    //TODO: implement latching onto objects and swinging

    //!TEMP simple wasd controls
    const speed = 1000
    const jumpForce = 80000
    if (config.FORWARD_KEYS.some(k => key.pressed[k])) {
        player.vy -= jumpForce * deltaTime;
    }
    if (config.LEFT_KEYS.some(k => key[k])) {
        player.vx -= speed * deltaTime;
    }
    if (config.RIGHT_KEYS.some(k => key[k])) {
        player.vx += speed * deltaTime;
    }




    return;
}
function move(deltaTime: number) {
    player.x += player.vx * deltaTime;
    player.y += player.vy * deltaTime;
    player.r += player.vr * deltaTime;
}

function playerUpdate(deltaTime: number) {
    // gravity (down is positive y)
    player.vy += config.GRAVITY_ACCEL * deltaTime;
    
    controls(deltaTime);
    move(deltaTime);

}

type Player = {
    type: "circle"; // for collision detection
    x: number;
    y: number;
    radius: number;
    r: number;
    vr: number;
    vx: number;
    vy: number;
    invMass: number;
    invInertia: number;
    update: (deltaTime: number) => void;
    elasticity: number; // 1 = perfectly elastic, 0 = perfectly inelastic
};

const player: Player = {
    type: "circle",
    x: 0,
    y: 0,
    radius: config.PLAYER_SIZE / 2,
    r: 45,
    vr: 0,
    vx: 0,
    vy: 0,
    invMass: config.PLAYER_INV_MASS,
    invInertia: 0, // calculated later
    elasticity: 0.5,
    update: playerUpdate
};
player.invInertia = getInvInertia(player);

export { player, Player };