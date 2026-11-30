import Matter from "matter-js";
import { config } from "./config";
import { getInvInertia } from "./modules/collisions";
import { key } from "./modules/keys";

function controls(deltaTime: number) {
    //TODO: implement latching onto objects and swinging

    //!TEMP simple wasd controls
    const speed = 1000
    const jumpForce = 80000
    if (config.FORWARD_KEYS.some(k => key.pressed[k])) {
        //player.vy -= jumpForce * deltaTime;
    }
    if (config.LEFT_KEYS.some(k => key[k])) {
        //player.vx -= speed * deltaTime;
    }
    if (config.RIGHT_KEYS.some(k => key[k])) {
        //player.vx += speed * deltaTime;
    }




    return;
}

const player = Matter.Bodies.circle(0, 0, config.PLAYER_SIZE / 2, { angle: 45 /*!TEMP*/, restitution: config.PLAYER_ELASTICITY, mass: config.PLAYER_MASS });

export { player };