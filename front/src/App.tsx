import { useState, useRef, useEffect } from 'react'
import './App.css'
import leenux from './assets/leenux.png'

function App() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isIframeLoaded, setIsIframeLoaded] = useState(false);

  const loadIFrame = () => {
    setIsIframeLoaded(true);
  };

  const fullscreen = () => {
    if (iframeRef.current) {
      iframeRef.current.requestFullscreen();
    }
  };

  const reloadCurrentGame = () => {
    window.location.reload();
  };

  useEffect(() => {
    const onFullscreenChange = () => {
      // Logique optionnelle lors du changement de fullscreen
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  return (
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

          <button onClick={reloadCurrentGame}>
            Passer au niveau suivant
          </button>
        </div>

        {isIframeLoaded && (
          <iframe
            ref={iframeRef}
            src="http://localhost:8000/Dessin.html"
            className="game-iframe"
            allow="fullscreen"
            title="Game iframe"
          />
        )}
      </div>
    </div>
  );
}

export default App;
