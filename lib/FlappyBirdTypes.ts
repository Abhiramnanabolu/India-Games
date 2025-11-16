
export type GameState = 'start' | 'playing' | 'gameOver';

export interface BirdState {
  y: number;
  velocity: number;
}

export interface ObstacleState {
  x: number;
  topHeight: number;
  passed: boolean;
}
