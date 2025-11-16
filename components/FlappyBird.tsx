
import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { GameState, BirdState, ObstacleState } from '../lib/FlappyBirdTypes';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  BIRD_SIZE,
  BIRD_LEFT_POSITION,
  GRAVITY,
  JUMP_STRENGTH,
  OBSTACLE_WIDTH,
  OBSTACLE_GAP,
  OBSTACLE_SPEED,
  OBSTACLE_INTERVAL,
  OBSTACLE_MIN_HEIGHT,
  OBSTACLE_MAX_HEIGHT_OFFSET,
  BIRD_ROTATION_UP_FACTOR,
  BIRD_ROTATION_DOWN_LIMIT,
  BIRD_ROTATION_UP_LIMIT,
} from '../lib/constants';

interface FlappyBirdGameProps {
  birdImageUrl: string;
  playingAudioUrl?: string;
  gameOverAudioUrl?: string;
}

const Bird: React.FC<{ y: number; velocity: number; imageUrl: string }> = React.memo(({ y, velocity, imageUrl }) => {
  const rotation = Math.min(Math.max(BIRD_ROTATION_UP_LIMIT, velocity * BIRD_ROTATION_UP_FACTOR), BIRD_ROTATION_DOWN_LIMIT);
  return (
    <div
      className="absolute transition-transform duration-100 ease-linear"
      style={{
        width: `${BIRD_SIZE}px`,
        height: `${BIRD_SIZE}px`,
        left: `${BIRD_LEFT_POSITION}px`,
        top: `${y}px`,
        transform: `rotate(${rotation}deg)`,
      }}
    >
      <img src={imageUrl} alt="bird" className="w-full h-full object-contain drop-shadow-md" />
    </div>
  );
});

const Obstacle: React.FC<{ x: number; topHeight: number }> = React.memo(({ x, topHeight }) => (
  <>
    <div
      className="absolute bg-gray-700 border-x-4 border-b-4 border-gray-900 rounded-b-md"
      style={{
        left: `${x}px`,
        top: 0,
        width: `${OBSTACLE_WIDTH}px`,
        height: `${topHeight}px`,
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 50%, transparent 50%)',
        backgroundSize: '1px 20px',
      }}
    >
        <div className="absolute bottom-0 w-full h-5 bg-gray-800 rounded-b-sm" />
    </div>
    <div
      className="absolute bg-gray-700 border-x-4 border-t-4 border-gray-900 rounded-t-md"
      style={{
        left: `${x}px`,
        top: `${topHeight + OBSTACLE_GAP}px`,
        width: `${OBSTACLE_WIDTH}px`,
        height: `${GAME_HEIGHT - topHeight - OBSTACLE_GAP}px`,
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 50%, transparent 50%)',
        backgroundSize: '1px 20px',
      }}
    >
        <div className="absolute top-0 w-full h-5 bg-gray-800 rounded-t-sm" />
    </div>
  </>
));

const UIOverlay: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black bg-opacity-40 text-white font-bold text-center p-4">
        {children}
    </div>
);

const FlappyBirdGame: React.FC<FlappyBirdGameProps> = ({ birdImageUrl, playingAudioUrl, gameOverAudioUrl }) => {
  const [gameState, setGameState] = useState<GameState>('start');
  const [bird, setBird] = useState<BirdState>({ y: GAME_HEIGHT / 2 - BIRD_SIZE / 2, velocity: 0 });
  const [obstacles, setObstacles] = useState<ObstacleState[]>([]);
  const [score, setScore] = useState(0);

  // FIX: Initialize useRef with null to provide an initial value and update the type accordingly.
  const gameLoopRef = useRef<number | null>(null);
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const playingAudioRef = useRef<HTMLAudioElement>(null);
  const gameOverAudioRef = useRef<HTMLAudioElement>(null);


  const resetGame = useCallback(() => {
    setGameState('start');
    setBird({ y: GAME_HEIGHT / 2 - BIRD_SIZE / 2, velocity: 0 });
    setObstacles([]);
    setScore(0);
  }, []);

  const gameLoop = useCallback(() => {
    if (gameState !== 'playing') return;

    // Update bird position
    setBird(prevBird => {
      const newVelocity = prevBird.velocity + GRAVITY;
      const newY = prevBird.y + newVelocity;

      // Ground collision
      if (newY + BIRD_SIZE >= GAME_HEIGHT) {
        setGameState('gameOver');
        return { ...prevBird, y: GAME_HEIGHT - BIRD_SIZE, velocity: 0 };
      }
      
      // Ceiling collision
      if (newY <= 0) {
        setGameState('gameOver');
        return { ...prevBird, y: 0, velocity: 0 };
      }

      return { y: newY, velocity: newVelocity };
    });

    // Update obstacles
    setObstacles(prevObstacles => {
      let newScore = score;
      let collisionDetected = false;

      const newObstacles = prevObstacles.map(o => {
        const newX = o.x - OBSTACLE_SPEED;

        // Score logic
        if (!o.passed && o.x + OBSTACLE_WIDTH < BIRD_LEFT_POSITION) {
          newScore++;
          return { ...o, x: newX, passed: true };
        }

        // Collision check
        const birdRight = BIRD_LEFT_POSITION + BIRD_SIZE;
        const obstacleRight = newX + OBSTACLE_WIDTH;

        if (birdRight > newX && BIRD_LEFT_POSITION < obstacleRight) {
            const birdBottom = bird.y + BIRD_SIZE;
            if (bird.y < o.topHeight || birdBottom > o.topHeight + OBSTACLE_GAP) {
                collisionDetected = true;
            }
        }

        return { ...o, x: newX };
      }).filter(o => o.x > -OBSTACLE_WIDTH);

      if (collisionDetected) {
          setGameState('gameOver');
      }
      
      setScore(newScore);

      // Add new obstacle
      const lastObstacle = newObstacles[newObstacles.length - 1];
      if (!lastObstacle || GAME_WIDTH - lastObstacle.x >= OBSTACLE_INTERVAL) {
        const topHeight = Math.random() * (GAME_HEIGHT - OBSTACLE_GAP - OBSTACLE_MIN_HEIGHT - OBSTACLE_MAX_HEIGHT_OFFSET) + OBSTACLE_MIN_HEIGHT;
        newObstacles.push({ x: GAME_WIDTH, topHeight, passed: false });
      }

      return newObstacles;
    });

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [gameState, bird.y, score]);

  const handleUserAction = useCallback(() => {
    switch (gameState) {
      case 'start':
        setGameState('playing');
        setBird(b => ({ ...b, velocity: JUMP_STRENGTH }));
        break;
      case 'playing':
        setBird(b => ({ ...b, velocity: JUMP_STRENGTH }));
        break;
      case 'gameOver':
        resetGame();
        break;
    }
  }, [gameState, resetGame]);
  
  // Start/stop game loop
  useEffect(() => {
    if (gameState === 'playing') {
      gameLoopRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if(gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [gameState, gameLoop]);

  // Handle audio playback based on game state
  useEffect(() => {
    const playingAudio = playingAudioRef.current;
    const gameOverAudio = gameOverAudioRef.current;

    if (gameState === 'playing') {
      gameOverAudio?.pause();
      if(gameOverAudio) gameOverAudio.currentTime = 0;
      playingAudio?.play().catch(e => console.error("Error playing background audio:", e));
    } else if (gameState === 'gameOver') {
      playingAudio?.pause();
      gameOverAudio?.play().catch(e => console.error("Error playing game over audio:", e));
    } else if (gameState === 'start') {
      if (playingAudio) {
        playingAudio.pause();
        playingAudio.currentTime = 0;
      }
    }
  }, [gameState]);


  // Handle Input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        handleUserAction();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUserAction]);

  return (
    <div
      ref={gameAreaRef}
      className="relative rounded-lg shadow-2xl overflow-hidden cursor-pointer bg-gradient-to-b from-sky-400 to-sky-600"
      style={{ width: `${GAME_WIDTH}px`, height: `${GAME_HEIGHT}px` }}
      onClick={handleUserAction}
      onTouchStart={(e) => { e.preventDefault(); handleUserAction(); }}
      tabIndex={0}
    >
      {playingAudioUrl && <audio ref={playingAudioRef} src={playingAudioUrl} loop />}
      {gameOverAudioUrl && <audio ref={gameOverAudioRef} src={gameOverAudioUrl} />}

      {gameState === 'start' && (
        <UIOverlay>
          <h2 className="text-4xl drop-shadow-lg">Ready?</h2>
          <p className="mt-2 text-lg drop-shadow">Click or Press Space to Start</p>
        </UIOverlay>
      )}

      {gameState === 'gameOver' && (
        <UIOverlay>
          <h2 className="text-5xl drop-shadow-lg">Game Over</h2>
          <p className="mt-4 text-3xl drop-shadow">Score: {score}</p>
          <p className="mt-4 text-lg drop-shadow">Click or Press Space to Restart</p>
        </UIOverlay>
      )}

      {gameState === 'playing' && (
        <div className="absolute top-4 left-0 right-0 z-10 text-center text-5xl text-white font-extrabold" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
            {score}
        </div>
      )}

      {obstacles.map((obs, i) => (
        <Obstacle key={i} x={obs.x} topHeight={obs.topHeight} />
      ))}
      <Bird y={bird.y} velocity={bird.velocity} imageUrl={birdImageUrl} />
    </div>
  );
};

export default FlappyBirdGame;
