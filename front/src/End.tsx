import { useState, useEffect } from 'react';
import './App.css'
import leenux from './assets/leenux.png'
import axios from 'axios';

type LeaderboardEntry = {
  id: number,
  username: string,
  score: number;
}

function App() {
  const [scoreboard, setScoreboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchScoreboard = async () => {
      try {
        const url = process.env.REACT_APP_API_URL || "http://localhost:8080";
        const response = await axios.get(`${url}/api/scoreboard`);
        setScoreboard(response.data);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Une erreur est survenue';
        setError(message);
        console.error('Error fetching scoreboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchScoreboard();
    localStorage.setItem("gameChoice", "1");
  }, []);

  const backToStart = () => {
    window.location.href = "./";
  };

  return (
    <div className="content">
      <img src={leenux} alt="Lee Nux"></img>

      <div className="App">
        <h1>LEE NUX</h1>
        <p className="about">
          Vous avez réussi à sauver Lee Nux de l'obsolescence programmée.
        </p>
        <div className="card">
          <button onClick={backToStart}>
            Retourner au menu
          </button>
        </div>
      </div>

      <div className="tabScores">
        <h2>Leaderboard</h2>
        {loading && <p>Chargement...</p>}
        {error && <p>Erreur: {error}</p>}
        {!loading && !error && (
          <div className="scoreboard-list">
            {scoreboard.map((entry, index) => (
              <div key={entry.id} className="scoreboard-item">
                <span className="rank">#{index + 1}</span>
                <span className="name">{entry.username}</span>
                <span className="score">{entry.score}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
