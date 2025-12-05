import { useState } from 'react'
import './App.css'
import leenux from './assets/leenux.png'
import gnu from './assets/gnu.png'
import windows from './assets/Windows.png'
import safari from './assets/Safari.png'
import opera from './assets/Opera.png'
import edge from './assets/Edge.png'
import chrome from './assets/Chrome.png'

import dialogSpaceInvador from './assets/dialog/dialog-SpaceInvadors.json';

interface DialogItem {
  personnage: string;
  texte: string;
}

const characterImages: { [key: string]: string } = {
  "Lee Nux": leenux,
  "Arch": gnu,
  "Windows": windows,
  "Safari": safari,
  "Opera": opera,
  "Edge": edge,
  "Chrome": chrome,
};

const Dialog = () => {
  const [currentDialogIndex, setCurrentDialogIndex] = useState(0);
  const dialogs: DialogItem[] = dialogSpaceInvador.dialog;
  const currentLine = dialogs[currentDialogIndex];

  // Determine who is on the right
  // Find the last speaker who is NOT Lee Nux, starting from current index backwards
  let rightCharacterName = "Arch"; // Default
  for (let i = currentDialogIndex; i >= 0; i--) {
      if (dialogs[i].personnage !== "Lee Nux") {
          rightCharacterName = dialogs[i].personnage;
          break;
      }
  }
  
  const rightImageSrc = characterImages[rightCharacterName] || gnu;
  const isLeeNuxSpeaking = currentLine.personnage === "Lee Nux";

  const handleNext = () => {
      if (currentDialogIndex < dialogs.length - 1) {
          setCurrentDialogIndex(currentDialogIndex + 1);
      }
  };

  return (
    <div className='content'>
        <div className='leenux'>
            <img 
                src={leenux}
                style={{ filter: isLeeNuxSpeaking ? 'brightness(1)' : 'brightness(0.4)' }}
                alt="Lee Nux"
            />
        </div>
        <div className='App'>
            <div style={{ marginBottom: '1rem' }}>
                <strong>{currentLine.personnage}: </strong>
                {currentLine.texte}
            </div>
            <button onClick={handleNext}>
                La réponse
            </button>
        </div>
        <div className='saintgnu'>
            <img 
                src={rightImageSrc}
                style={{ filter: !isLeeNuxSpeaking ? 'brightness(1)' : 'brightness(0.4)' }}
                alt={rightCharacterName}
            />
        </div>
    </div>
  );
};

export default Dialog;

    
 



