import { useState, useRef, useEffect, createContext, useContext } from 'react'
import './App.css'
import leenux from './assets/leenux.png'


// Création du Context pour les niveaux
const GameProgressContext = createContext({
  unlockedLevels: [0],
  unlockLevel: (_level: number) => {}
});


// Hook personnalisé pour utiliser le contexte
const useGameProgress = () => useContext(GameProgressContext);



function GameProgressProvider({ children }: { children: React.ReactNode }) {
  const [unlockedLevels, setUnlockedLevels] = useState<number[]>([0]);


  const unlockLevel = (level: number) => {
    setUnlockedLevels(prev => {
      if (!prev.includes(level)) {
        return [...prev, level].sort((a, b) => a - b);
      }
      return prev;
    });
  };


  return (
    <GameProgressContext.Provider value={{ unlockedLevels, unlockLevel }}>
      {children}
    </GameProgressContext.Provider>
  );
}



function GameContent() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isIframeLoaded, setIsIframeLoaded] = useState(false);
  const [currentGameIndex, setCurrentGameIndex] = useState(0);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  
  // Utilisation du Context
  const { unlockedLevels, unlockLevel } = useGameProgress();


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


  // Fonction pour valider un niveau
  const validateCurrentLevel = () => {
    const nextLevel = currentGameIndex + 1;
    if (nextLevel < games.length) {
      unlockLevel(nextLevel);
      setValidationMessage(`Niveau ${currentGameIndex + 1} validé ! Descendez pour passer au niveau ${nextLevel + 1}.`);
      
      // Après 3 secondes, on cache le message et on passe au niveau suivant
      setTimeout(() => {
        setValidationMessage(null);
        if (scrollContainerRef.current) {
          const containerHeight = scrollContainerRef.current.offsetHeight;
          scrollContainerRef.current.scrollTo({
            top: nextLevel * containerHeight,
            behavior: 'smooth'
          });
        }
      }, 3000);
    } else {
      setValidationMessage('Félicitations ! Tous les niveaux sont terminés !');
    }
  };


  // Gestion du scroll avec vérification des niveaux débloqués
  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const scrollTop = scrollContainerRef.current.scrollTop;
      const containerHeight = scrollContainerRef.current.offsetHeight;
      const targetIndex = Math.round(scrollTop / containerHeight);
      
      // Bloque le scroll si le niveau n'est pas débloqué
      if (!unlockedLevels.includes(targetIndex)) {
        scrollContainerRef.current.scrollTo({
          top: currentGameIndex * containerHeight,
          behavior: 'smooth'
        });
        return;
      }
      
      if (targetIndex !== currentGameIndex && targetIndex < games.length) {
        setCurrentGameIndex(targetIndex);
        setValidationMessage(null); // Cache le message lors du changement de niveau
      }
    }
  };


  useEffect(() => {
    const onFullscreenChange = () => {
      // setIsFullScreen logic si nécessaire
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
          
          {isIframeLoaded && (
            <button onClick={validateCurrentLevel}>
              ✓ Valider le niveau {currentGameIndex + 1}
            </button>
          )}
        </div>


        {isIframeLoaded && (
          <>
            <div className="game-indicator">
              Jeu {currentGameIndex + 1} / {games.length} - 
              Niveaux débloqués: {unlockedLevels.length} / {games.length}
            </div>
            
            <div 
              className="games-container" 
              ref={scrollContainerRef}
              onScroll={handleScroll}
            >
              {games.map((game, index) => (
                <div key={index} className="game-slide">
                  {unlockedLevels.includes(index) ? (
                    <>
                      {validationMessage && index === currentGameIndex ? (
                        <div className="validation-message">
                          <h2>🎉 {validationMessage}</h2>
                        </div>
                      ) : (
                        <iframe
                          ref={index === currentGameIndex ? iframeRef : null}
                          src={game.url}
                          className="game-iframe"
                          allow="fullscreen"
                          title={`Game iframe ${index + 1}`}
                        />
                      )}
                    </>
                  ) : (
                    <div className="locked-level">
                      🔒 Niveau {index + 1} verrouillé
                      <p>Terminez le niveau précédent pour débloquer</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}


// Composant App principal avec le Provider
function App() {
  return (
    <GameProgressProvider>
      <GameContent />
    </GameProgressProvider>
  );
}


export default App;
