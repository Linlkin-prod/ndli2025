import { useState, useRef, useEffect } from 'react'
import './App.css'
import leenux from './assets/leenux.png'

function App() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [, setIsFullScreen] = useState(false);

  const [iframeUrl, setIframeUrl] = useState('https://blog.openreplay.com/');
  const [isIframeLoaded, setIsIframeLoaded] = useState(false);

  const handleUrlChange = (newUrl: string) => {
    setIframeUrl(newUrl);
  };

  const loadIFrame = () => {
    setIsIframeLoaded(true);
  };

  const fullscreen = () => {
    if (iframeRef.current) {
      iframeRef.current.requestFullscreen();
    }
  }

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

          {isIframeLoaded && (
            <button
              className="btn btn-danger"
              onClick={() => handleUrlChange("https://react.dev")}
            >
              Changer de jeu
            </button>
          )}

          <button onClick={fullscreen}>
            Mettre en plein écran
          </button>
        </div>

        <div className="firsIFrame">
          {isIframeLoaded && (
            <iframe
              ref={iframeRef}
              src={iframeUrl}
              className="game-iframe"
              allow="fullscreen"
              title="Game iframe"
            />
          )}
        </div>
      </div>
    </div>
    </>
  );
}

export default App
