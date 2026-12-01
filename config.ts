const config = {
    MAX_LEVELS: 5,

    PARRALAX_MULTIPLIER: 0.2,
    PARRALAX_OFFSET_Y: -2200,

    PLAYER_SIZE: 32,
    PLAYER_MAX_RANGE: 200,
    PLAYER_MASS: 10,
    PLAYER_ELASTICITY: 0, 
    PLAYER_FRICTION: 1,

    WALL_MASS: Infinity,
    WALL_ELASTICITY: 0, // perfectly inelastic
    WALL_FRICTION: 1,
    WALL_STATIC_FRICTION: 0,

    BOX_MASS: 12,
    BOX_ELASTICITY: 0.5, // mostly elastic
    BOX_FRICTION: 0.001,
    BOX_STATIC_FRICTION: 0,

    SELECT_BOX_COLOR: "rgb(255, 255, 0)",
    SELECT_BOX_LINE_WIDTH: 2,

    ATTACHED_BOX_LINE_COLOR: "rgb(255, 255, 0)",
    ATTACHED_BOX_LINE_WIDTH: 3,

    LATCH_MAX_DISTANCE: 500,
    LATCH_BOX_SPEED: 0.06,

    DISSOLVE_DURATION: 0.35,

    END_LVL_SIZE: 100,

    FORWARD_KEYS : ['ArrowUp', 'W', 'w'],
    BACKWARD_KEYS : ['ArrowDown', 'S', 's'],
    LEFT_KEYS : ['ArrowLeft', 'A', 'a'],
    RIGHT_KEYS : ['ArrowRight', 'D', 'd'],
    
    GRAVITY_ACCEL: 1.5,
    
    MAX_DELTA_TIME: 1 / 30, // 30 fps cap

    DEBUG_SHOW_START: false,
    DEBUG_SHOW_MOUSE: false,
    DEBUG_FRAME_STEPPER: false,
    DEBUG_FRAME_STEPPER_SPEED: 1/30, // 1 / fps
}


const textures = {
    PLAYER: {
        src: "textures/player.png",
        repeat: false,
        scale: 1,
    },
    WALL: {
        src: "textures/wall.png",
        repeat: "repeat",
        scale: 0.2,
    },
    BOX: {
        src: "textures/box.png",
        repeat: false,
        scale: 1,
    },
    HAZARD: {
        src: "textures/hazard.png",
        repeat: "repeat",
        scale: 0.05,
    },
    END_LVL: {
        src: "textures/end_lvl.png",
        repeat: false,
        scale: 1,
    },
    BACKGROUND: {
        src: "textures/background.png",
        repeat: "repeat",
        scale: 1,
    }
}
const alternative_colors = {
    PLAYER: "rgb(255, 255, 0)",
    WALL: "rgb(50,50,50)",
    BOX: "rgb(200, 200, 200)",
    END_LVL: "rgb(0,255,0)",
    HAZARD: "rgb(255, 0, 0)",
    BACKGROUND: "rgb(179, 255, 245)",
}
const level_colors = {
    WALL: "rgb(50,50,50)",
    BOX: "rgb(200, 200, 200)",
    START_LVL: "rgb(0, 0, 255)",
    END_LVL: "rgb(0,255,0)",
    HAZARD: "rgb(255, 0, 0)",
}
export { config, textures, alternative_colors, level_colors }