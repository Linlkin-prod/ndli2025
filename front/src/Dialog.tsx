import { useState } from 'react'
import './App.css'
import leenux from './assets/leenux.png'
import gnu from './assets/gnu.png'

function App() {
    const [currentChrIndex, setCurrentChrIndex] = useState(0);
    
    return (
        <div className='content'>
            <div className='leenux'>
                <img 
                    src={leenux}
                    style={{ filter: currentChrIndex === 1 ? 'brightness(0.4)' : 'brightness(1)' }}
                ></img>
            </div>
            <div className='App'>
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam odio ipsum, pharetra et elementum et, convallis vel massa. Praesent et mauris vestibulum, faucibus orci ac, dictum neque. Cras eget suscipit sapien. Maecenas eleifend euismod ex et molestie. Ut tortor odio, iaculis feugiat eleifend eu, tristique non diam. Suspendisse id dignissim risus. Nunc cursus vestibulum placerat. Ut suscipit felis eget laoreet iaculis. Praesent varius, ante eget gravida auctor, augue libero vulputate odio, sit amet euismod purus nisl eget turpis.
            </div>
            <div className='saintgnu'>
                <img 
                    src={gnu}
                    style={{ filter: currentChrIndex === 0 ? 'brightness(0.4)' : 'brightness(1)' }}
                ></img>
            </div>
            <button onClick={() => setCurrentChrIndex(currentChrIndex === 0 ? 1 : 0)}>
                La réponse
            </button>
        </div>
    );
}

export default App;
