const config = {
    PLAYER_SIZE: 32,
    PLAYER_MAX_RANGE: 200,
    PLAYER_MASS: 10,
    PLAYER_ELASTICITY: 0.2, 


    WALL_MASS: Infinity,
    WALL_ELASTICITY: 0, // perfectly inelastic
    WALL_FRICTION: 1,
    WALL_STATIC_FRICTION: 0,

    BOX_MASS: 10,
    BOX_ELASTICITY: 0.5, // mostly elastic
    BOX_FRICTION: 0.008,
    BOX_STATIC_FRICTION: 0,

    END_LVL_SIZE: 32,

    FORWARD_KEYS : ['ArrowUp', 'W', 'w'],
    BACKWARD_KEYS : ['ArrowDown', 'S', 's'],
    LEFT_KEYS : ['ArrowLeft', 'A', 'a'],
    RIGHT_KEYS : ['ArrowRight', 'D', 'd'],
    
    GRAVITY_ACCEL: 2,
    
    MAX_DELTA_TIME: 0.05, // 20 fps cap

    DEBUG_SHOW_START: true,
    DEBUG_FRAME_STEPPER: false,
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