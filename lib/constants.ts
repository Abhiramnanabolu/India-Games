
export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 640;

export const BIRD_SIZE = 50;
export const BIRD_LEFT_POSITION = GAME_WIDTH / 4;

export const GRAVITY = 0.5;
export const JUMP_STRENGTH = -9;
export const BIRD_ROTATION_UP_FACTOR = 4;
export const BIRD_ROTATION_DOWN_LIMIT = 90;
export const BIRD_ROTATION_UP_LIMIT = -20;

export const OBSTACLE_WIDTH = 65;
export const OBSTACLE_GAP = 180;
export const OBSTACLE_SPEED = 3.5;
export const OBSTACLE_INTERVAL = GAME_WIDTH / 1.8; // Horizontal distance between obstacles
export const OBSTACLE_MIN_HEIGHT = 50;
export const OBSTACLE_MAX_HEIGHT_OFFSET = 120; // Max height is GAME_HEIGHT - GAP - OFFSET
