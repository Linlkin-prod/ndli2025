import { useState } from 'react'
import './App.css'
import ReactIframe from 'react-iframe'

function App() {
  const [iframeUrl, setIframeUrl] = useState('https://blog.openreplay.com/');
  const [isIframeLoaded, setIsIframeLoaded] = useState(false);

  const handleUrlChange = (newUrl: string) => {
    setIframeUrl(newUrl);
    // si tu veux relancer le jeu direct quand tu cliques sur changer :
    setIsIframeLoaded(true);
  };

  const loadIFrame = () => {
    setIsIframeLoaded(true);
  };

  const fullscreen = () => {
  };

  return (
    <>
    <div className="App">
      <h1>LEE NUX</h1>
      <p className="read-the-docs">
        Lee Nux est un ordinateur portable, vieux de 15 ans. Il doit affronter toutes les épreuves posées par les géants du monde propriétaire,
qui ne veulent que sa mort.
      </p>

      <div className="card">
        {/* Si le jeu n'est pas lancé => bouton vert */}
        {!isIframeLoaded && (
          <button onClick={loadIFrame}>
            Commencer à jouer
          </button>
        )}

        {/* Si le jeu est lancé => bouton rouge Changer de jeu */}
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
          <ReactIframe
            url={iframeUrl}
            className="game-iframe"
            allow="fullscreen"
          />
        )}
      </div>
    
    </div>
    </>
  );
}


export default App
