import { useState } from 'react'
import './App.css'
import ReactIframe from 'react-iframe'

function App() {

  const [iframeUrl, setIframeUrl] = useState('https://blog.openreplay.com/');
  const [isIframeLoaded, setIsIframeLoaded] = useState(false); // Track loading state

  const handleUrlChange = (newUrl: string) => {
    setIframeUrl(newUrl);
    setIsIframeLoaded(false); // Reset loading state on URL change
  };

  const loadIFrame = () => {
    setIsIframeLoaded(true); // Mark as loading
  };

  return (
    <>
      <h1>LEE NUX</h1>
      <p className="read-the-docs">
        Lee Nux est un ordinateur portable, vieux de 15 ans. Il doit affronter toutes les épreuves posées par les géants du monde propriétaire,
        qui ne veulent que sa mort.
      </p>
      <div className="card">
        {!isIframeLoaded && <button onClick={loadIFrame}>
          Commencer à jouer
        </button>}
      </div>
      <div className="firsIFrame">
        {isIframeLoaded && 
        <ReactIframe
          url={iframeUrl}
          width="1000px"
          height="700px"
          allow="fullscreen"
        />}
      </div>
      <div className="changeGame">
        <button onClick={() => handleUrlChange("https://react.dev")}>
          Changer de jeu
        </button>
      </div>
    </>
  )
}

export default App
