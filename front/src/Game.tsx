import { useRef, useEffect } from 'react'
import './App.css'
import leenux from './assets/leenux.png'

function App() {

  const games = [
    "SpaceInvador", "Dessin", "Trou", "Snake"
  ];

  const iframeRef = useRef<HTMLIFrameElement>(null);

  const fullscreen = () => {
    if (iframeRef.current) {
      iframeRef.current.requestFullscreen();
    }
  };

  const redirectToDialog = () => {
    window.location.href = './dialog';
  };

  useEffect(() => {
    const onFullscreenChange = () => {
      // Logique optionnelle lors du changement de fullscreen
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);
  
  var gameChoice = localStorage.getItem("gameChoice");
  if (gameChoice == null){
    gameChoice = "1"
  }
  var iFrameUrl = "http://localhost:8000/"+games[parseInt(gameChoice)]+".html";

  return (
    <div className="content">
      <img src={leenux} alt="Lee Nux"></img>

      <div className="App">
        <h1>LEE NUX</h1>

        <div className="card">

          <button onClick={fullscreen}>
            Mettre en plein écran
          </button>

          <button onClick={redirectToDialog}>
            Passer au niveau suivant
          </button>
        </div>


          <iframe
            ref={iframeRef}
            src={iFrameUrl}
            className="game-iframe"
            allow="fullscreen"
            title="Game iframe"
          />
      </div>
    </div>
  );
}

export default App;
