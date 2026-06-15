import React, { useEffect, useState } from 'react';
import './App.css';
import TeamsManager from './components/TeamsManager';
import PredictionForm from './components/PredictionForm';
import PredictionResults from './components/PredictionResults';
import Statistics from './components/Statistics';
import { createTeam, getStats, loadTeams, recordPrediction, updateTeam } from './services/teamStore';
import { predictMatch } from './services/footballPredictor';

function App() {
  const [teams, setTeams] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('predict');

  useEffect(() => {
    const initialTeams = loadTeams();
    setTeams(initialTeams);
    setStats(getStats(initialTeams));
  }, []);

  const handlePrediction = (homeTeamId, awayTeamId, weatherData) => {
    setLoading(true);
    try {
      const homeTeam = teams.find((team) => team.id === homeTeamId);
      const awayTeam = teams.find((team) => team.id === awayTeamId);

      if (!homeTeam || !awayTeam) {
        return;
      }

      setPrediction(predictMatch(homeTeam, awayTeam, weatherData));
      recordPrediction();
      setStats(getStats(teams));
    } catch (error) {
      console.error('Fehler bei der Vorhersage:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTeamCreated = (teamData) => {
    const nextTeams = createTeam(teams, teamData);
    setTeams(nextTeams);
    setStats(getStats(nextTeams));
  };

  const handleTeamUpdated = (teamId, teamData) => {
    const nextTeams = updateTeam(teams, teamId, teamData);
    setTeams(nextTeams);
    setStats(getStats(nextTeams));
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>Fußball Match Prognose System</h1>
        <p>Dixon-Coles Modell basierte Spielergebnis-Vorhersage</p>
      </header>

      <nav className="tab-navigation">
        <button
          className={`tab-btn ${activeTab === 'predict' ? 'active' : ''}`}
          onClick={() => setActiveTab('predict')}
        >
          Vorhersage
        </button>
        <button
          className={`tab-btn ${activeTab === 'teams' ? 'active' : ''}`}
          onClick={() => setActiveTab('teams')}
        >
          Teams Verwaltung
        </button>
        <button
          className={`tab-btn ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          Statistiken
        </button>
      </nav>

      <main className="app-content">
        {activeTab === 'predict' && (
          <div className="prediction-section">
            <PredictionForm
              teams={teams}
              onPredict={handlePrediction}
              loading={loading}
            />
            {prediction && <PredictionResults prediction={prediction} />}
          </div>
        )}

        {activeTab === 'teams' && (
          <TeamsManager
            teams={teams}
            onTeamCreated={handleTeamCreated}
            onTeamUpdated={handleTeamUpdated}
          />
        )}

        {activeTab === 'stats' && (
          <Statistics stats={stats} teams={teams} />
        )}
      </main>

      <footer className="app-footer">
        <p>Powered by Dixon-Coles & Poisson Model | statische React-App</p>
      </footer>
    </div>
  );
}

export default App;
