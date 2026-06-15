import React from 'react';
import './Statistics.css';

function Statistics({ stats, teams }) {
  if (!stats) {
    return <div className="loading">Statistiken werden geladen...</div>;
  }

  const avgQuality = teams.length > 0
    ? (teams.reduce((sum, team) => sum + team.overall_quality, 0) / teams.length).toFixed(1)
    : 0;

  return (
    <div className="statistics">
      <h2>Statistiken & Übersicht</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Gesamtteams</h3>
          <div className="stat-value">{stats.total_teams}</div>
          <p className="stat-desc">Teams im Browser gespeichert</p>
        </div>

        <div className="stat-card">
          <h3>Gesamt Vorhersagen</h3>
          <div className="stat-value">{stats.total_matches}</div>
          <p className="stat-desc">Spiele lokal analysiert</p>
        </div>

        <div className="stat-card">
          <h3>Aktive Prognosen</h3>
          <div className="stat-value">{stats.matches_predicted}</div>
          <p className="stat-desc">Mit Wahrscheinlichkeiten berechnet</p>
        </div>

        <div className="stat-card">
          <h3>Durchschn. Teamqualität</h3>
          <div className="stat-value">{avgQuality}</div>
          <p className="stat-desc">0-100 Skala</p>
        </div>
      </div>

      <h3 className="section-title">Team Übersicht</h3>
      <div className="teams-overview">
        {teams.length === 0 ? (
          <p className="no-teams">Keine Teams vorhanden. Erstellen Sie zuerst Teams!</p>
        ) : (
          <table className="overview-table">
            <thead>
              <tr>
                <th>Team Name</th>
                <th>Gesamtqualität</th>
                <th>Angriff</th>
                <th>Defensive</th>
                <th>Form</th>
              </tr>
            </thead>
            <tbody>
              {teams.map((team, index) => (
                <tr key={team.id} className={index % 2 === 0 ? 'alt' : ''}>
                  <td className="team-name">{team.name}</td>
                  <td>
                    <div className="quality-badge">{team.overall_quality.toFixed(0)}</div>
                  </td>
                  <td>
                    <div className="quality-badge attack">{team.attack_quality.toFixed(0)}</div>
                  </td>
                  <td>
                    <div className="quality-badge defense">{team.defense_quality.toFixed(0)}</div>
                  </td>
                  <td>
                    <div
                      className="form-badge"
                      style={{
                        background: team.current_form > 70
                          ? '#4caf50'
                          : team.current_form > 50
                            ? '#ffc107'
                            : '#f44336'
                      }}
                    >
                      {team.current_form.toFixed(0)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="model-info">
        <h3>Modell Information</h3>
        <div className="info-cards">
          <div className="info-card">
            <h4>Dixon-Coles Modell</h4>
            <p>
              Ein bayessches hierarchisches Modell für Fußball-Spielergebnisse,
              das Poisson-Verteilungen nutzt, um Torquoten zu modellieren.
            </p>
          </div>
          <div className="info-card">
            <h4>Poisson-Verteilung</h4>
            <p>
              Modelliert die Anzahl der Tore pro Mannschaft als diskrete Zufallsvariable
              mit einem durchschnittlichen erwarteten Wert (Lambda).
            </p>
          </div>
          <div className="info-card">
            <h4>Berücksichtigte Faktoren</h4>
            <p>
              Spielerqualität, aktuelle Form, Witterung, Taktik, Körperlichkeit,
              Torgefahr, Torverwertung, Ballbesitz und mehr.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Statistics;
