import { useState } from 'react'
import './App.css'
import leenux from './assets/leenux.png'
import gnu from './assets/gnu.png'
import windows from './assets/Windows.png'
import safari from './assets/Safari.png'
import opera from './assets/Opera.png'
import edge from './assets/Edge.png'
import chrome from './assets/Chrome.png'
import Arch from './assets/Arch.png'
import krita from './assets/krita.png'
import gimp from './assets/gimp.png'
import photoshop from './assets/photoshop.png'
import libreoffice from './assets/libreoffice.png'
import word from './assets/word.png'
import apple from './assets/apple.png'


import dialogSpaceInvador from './assets/dialog/dialog-SpaceInvadors.json';
import dialogPlateformer from './assets/dialog/dialog-plateformer.json';
import dialogTrou from './assets/dialog/dialog-trou.json';
import dialogSnake from './assets/dialog/dialog-snake.json';

interface DialogItem {
  personnage: string;
  texte: string;
}

const characterImages: { [key: string]: string } = {
    "Lee Nux": leenux,
    "Arch": Arch,
    "Windows": windows,
    "Safari": safari,
    "Opera": opera,
    "Edge": edge,
    "Chrome": chrome,
    "Krita": krita,
    "GIMP": gimp,
    "Photoshop": photoshop,
    "LibreOffice": libreoffice,
    "Word": word,
    "Apple": apple
};

const dialog: { [key: string]: any } = {
        1: dialogSpaceInvador,
    2: dialogTrou,
    3: dialogPlateformer,
    4: dialogSnake 
}

const Dialog = () => {
  const [currentDialogIndex, setCurrentDialogIndex] = useState(0);
  const dialogs: DialogItem[] = dialog[localStorage.getItem("gameChoice") || "1"].dialog;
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
      }else{
        const gameChoice = localStorage.getItem("gameChoice");
        if (gameChoice == null) {
            localStorage.setItem("gameChoice", "2");
        } else {
            console.log("Hier 1");
            if (parseInt(gameChoice) >= 4 && false) {

            } else {
                console.log("Hier 2");
                window.location.href = "./end";
            }
            localStorage.setItem("gameChoice", (parseInt(gameChoice) + 1).toString());
        }
        window.location.href = "/game";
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

    
 



