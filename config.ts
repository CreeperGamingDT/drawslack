//Note: pixels mean 1/canvas of the canvas (1/1000)
const config = {
    MAX_LEVELS: 13,

    PARRALAX_MULTIPLIER: 0.05,
    PARRALAX_OFFSET_Y: -2200,

    PLAYER_SIZE: 32, // pixels
    PLAYER_MASS: 10,
    PLAYER_ELASTICITY: 0.3, 
    PLAYER_FRICTION: 1,
    PLAYER_ROLL_DAMPING: 0.3,

    WALL_ELASTICITY: 0, // perfectly inelastic
    WALL_FRICTION: 1,

    BOX_MASS: 12,
    BOX_ELASTICITY: 0.2,
    BOX_FRICTION: 0.1,

    SELECT_BOX_COLOR: "rgb(255, 255, 0)",
    SELECT_BOX_LINE_WIDTH: 2, // pixels

    ATTACHED_BOX_LINE_COLOR: "rgb(255, 255, 0)",
    ATTACHED_BOX_LINE_WIDTH: 3, // pixels

    LATCH_BOX_ACCELERATION: 30,
    LATCH_BOX_PLAYER_SPEED_FACTOR: 2, // how much the player speed affects the box acceleration

    DISSOLVE_DURATION: 0.35,

    END_LVL_SIZE: 100,

    FORWARD_KEYS : ['ArrowUp', 'W', 'w'],
    BACKWARD_KEYS : ['ArrowDown', 'S', 's'],
    LEFT_KEYS : ['ArrowLeft', 'A', 'a'],
    RIGHT_KEYS : ['ArrowRight', 'D', 'd'],
    
    PIXELS_PER_METER: 50,
    GRAVITY_ACCEL: 12,
    PHYSICS_DELTA_TIME: 1 / 60,
    
    MAX_DELTA_TIME: 1 / 60, // 60 fps min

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
        scale: 0.10,
    },
    ONE_WAY_PLATFORM: {
        src: "textures/platform.png",
        repeat: false,
        scale: 1,
    },
    END_LVL: {
        src: "textures/end.png",
        repeat: false,
        scale: 0.05,
    },
    BACKGROUND: {
        src: "textures/background.png",
        repeat: "repeat",
        scale: 1,
    }
}
const categories = {
    PLAYER: 0x0001, // 1
    
    WALL:   0x0002, // 2
    BOX:    0x0004, // 4
    HAZARD: 0x0008, // 8
    END_LVL: 0x0010, // 16
    
};

const alternative_colors = {
    PLAYER: "rgb(255, 255, 0)",
    WALL: "rgb(50,50,50)",
    BOX: "rgb(200, 200, 200)",
    END_LVL: "rgb(0,255,0)",
    HAZARD: "rgb(255, 0, 0)",
    ONE_WAY_PLATFORM: "rgb(255, 128, 0)",
    BACKGROUND: "rgb(179, 255, 245)",
}
const level_colors = {
    WALL: "rgb(50,50,50)",
    BOX: "rgb(200, 200, 200)",
    ONE_WAY_PLATFORM: "rgb(255, 128, 0)",
    START_LVL: "rgb(0, 0, 255)",
    END_LVL: "rgb(0,255,0)",
    HAZARD: "rgb(255, 0, 0)",
    TEXT_OBJECT: "rgb(0, 128, 255)",
}
export { config, textures, alternative_colors, level_colors }