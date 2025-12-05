import { useRef, useEffect } from 'react'
import './App.css'
import leenux from './assets/leenux.png'

function App() {
  const iframeRef = useRef<HTMLIFrameElement>(null);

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
    <div className="content">front/src/App.tsx
      <img src={leenux} alt="Lee Nux"></img>

      <div className="App">
        <h1>LEE NUX</h1>

        <div className="card">

          <button onClick={fullscreen}>
            Mettre en plein écran
          </button>

          <button onClick={reloadCurrentGame}>
            Passer au niveau suivant
          </button>
        </div>


          <iframe
            ref={iframeRef}
            src="http://localhost:8000/Dessin.html"
            className="game-iframe"
            allow="fullscreen"
            title="Game iframe"
          />
      </div>
    </div>
  );
}

export default App;
