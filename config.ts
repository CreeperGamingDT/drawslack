const config = {
    PLAYER_SIZE: 32,
    PLAYER_MAX_RANGE: 200,
    PLAYER_INV_MASS: 1, // 1/mass
    PLAYER_ELASTICITY: 0.5, 

    WALL_INV_MASS: 0, // 1/mass
    WALL_ELASTICITY: 1, // perfectly elastic

    BOX_INV_MASS: 0.1, // 1/mass
    BOX_ELASTICITY: 0.5, // mostly elastic

    END_LVL_SIZE: 32,

    FORWARD_KEYS : ['ArrowUp', 'W', 'w'],
    BACKWARD_KEYS : ['ArrowDown', 'S', 's'],
    LEFT_KEYS : ['ArrowLeft', 'A', 'a'],
    RIGHT_KEYS : ['ArrowRight', 'D', 'd'],
    
    GROUND_FRICTION: 0.9,
    GRAVITY_ACCEL: 1500,
    
    MAX_DELTA_TIME: 0.05, // 20 fps cap

    DEBUG_SHOW_START: true,
    DEBUG_FRAME_STEPPER: true,
    DEBUG_FRAME_STEPPER_SPEED: 1/30, // 1 / fps
}

//!TEMPORARY

const textures = {
    PLAYER: {
        src: "textures/player.png",
        repeat: false,
    },
    WALL: {
        src: "textures/wall.png",
        repeat: "repeat",
    },
    BOX: {
        src: "textures/box.png",
        repeat: false,
    },
    END_LVL: {
        src: "textures/end_lvl.png",
        repeat: false,
    },
}
const alternative_colors = {
    PLAYER: "rgb(255, 255, 0)",
    WALL: "rgb(50,50,50)",
    BOX: "rgb(200, 200, 200)",
    END_LVL: "rgb(0,255,0)",
}
const level_colors = {
    WALL: "rgb(50,50,50)",
    BOX: "rgb(200, 200, 200)",
    START_LVL: "rgb(0, 0, 255)",
    END_LVL: "rgb(0,255,0)",
}
export { config, textures, alternative_colors, level_colors }