import { useState, useRef, useEffect } from 'react'
import './App.css'
import leenux from './assets/leenux.png'

function App() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [, setIsFullScreen] = useState(false);
  const [isIframeLoaded, setIsIframeLoaded] = useState(false);
  const [currentGameIndex, setCurrentGameIndex] = useState(0);

  // Liste des jeux disponibles
  const games = [
    { url: 'https://blog.openreplay.com/', name: 'Jeu 1' },
    { url: 'https://react.dev', name: 'Jeu 2' },
  ];

  const loadIFrame = () => {
    setIsIframeLoaded(true);
  };

  const fullscreen = () => {
    if (iframeRef.current) {
      iframeRef.current.requestFullscreen();
    }
  };

  // Détecte le scroll vertical pour changer de jeu
  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const scrollTop = scrollContainerRef.current.scrollTop;
      const containerHeight = scrollContainerRef.current.offsetHeight;
      const newIndex = Math.round(scrollTop / containerHeight);
      
      if (newIndex !== currentGameIndex && newIndex < games.length) {
        setCurrentGameIndex(newIndex);
      }
    }
  };

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullScreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  return (
    <>
      <div className="content">
        <img src={leenux} alt="Lee Nux"></img>

        <div className="App">
          <h1>LEE NUX</h1>
          <p className="about">
            Lee Nux est un ordinateur portable, vieux de 15 ans. Il doit affronter toutes les épreuves posées par les géants du monde propriétaire,
            qui ne veulent que sa mort.
          </p>

          <div className="card">
            {!isIframeLoaded && (
              <button onClick={loadIFrame}>
                Commencer à jouer
              </button>
            )}

            <button onClick={fullscreen}>
              Mettre en plein écran
            </button>
          </div>

          {isIframeLoaded && (
            <>
              <div className="game-indicator">
                Jeu {currentGameIndex + 1} / {games.length} - Scrollez verticalement ↓
              </div>
              
              <div 
                className="games-container" 
                ref={scrollContainerRef}
                onScroll={handleScroll}
              >
                {games.map((game, index) => (
                  <div key={index} className="game-slide">
                    <iframe
                      ref={index === currentGameIndex ? iframeRef : null}
                      src={game.url}
                      className="game-iframe"
                      allow="fullscreen"
                      title={`Game iframe ${index + 1}`}
                    />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default App
