'use client';


import React from 'react';
import FlappyBirdGame from '../components/FlappyBird';

const App: React.FC = () => {
  // const bird1 = "https://img.icons8.com/plasticine/100/000000/kawaii-taco.png";
  // const bird2 = "https://img.icons8.com/plasticine/100/000000/kawaii-pizza.png";
  // const bird3 = "https://img.icons8.com/plasticine/100/000000/kawaii-soda.png";
  const modi1 = "./modi-1.png";
  const playingAudioUrl = "./modi-udtha-hi-phiru.mp3";
  const gameOverAudioUrl = "./modi-law-bojaym.mp3";
  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4 font-sans text-white antialiased">
      <main className="flex flex-wrap items-start justify-center gap-8">
        <div className="flex flex-col items-center">
          <FlappyBirdGame birdImageUrl={modi1}
              playingAudioUrl={playingAudioUrl}
              gameOverAudioUrl={gameOverAudioUrl}
          />
        </div>
      </main>
      <footer className="mt-8 text-gray-500">
        <p>Click on a game or press Spacebar to play.</p>
      </footer>
    </div>
  );
};

export default App;
