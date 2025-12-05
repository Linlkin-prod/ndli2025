import './App.css'
import leenux from './assets/leenux.png'

function App() {

  const startGame = () => {
      window.location.href = "./game";
  };

  const goToLogin = () => {
    window.location.href = "./login";
  }

  localStorage.setItem("gameChoice", "0");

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
          <button onClick={startGame}>
            Commencer à jouer
          </button>
        </div>

        <div className="login">
          <button onClick={goToLogin}>
            Se connecter
          </button>
        </div>

      </div>
    </div>
  );
}

export default App;
