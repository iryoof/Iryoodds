import React from 'react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import './PredictionResults.css';

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function PredictionResults({ prediction }) {
  const {
    home_team,
    away_team,
    prediction: pred
  } = prediction;

  const {
    most_likely_score,
    most_likely_probability,
    outcome_probabilities,
    expected_goals,
    detailed_scores
  } = pred;

  const topScores = detailed_scores.slice(0, 15);
  const scoreChartData = {
    labels: topScores.map((score) => score.score),
    datasets: [
      {
        label: 'Wahrscheinlichkeit (%)',
        data: topScores.map((score) => (score.probability * 100).toFixed(2)),
        backgroundColor: topScores.map((_, index) => {
          const hue = (index / topScores.length) * 360;
          return `hsla(${hue}, 70%, 60%, 0.8)`;
        }),
        borderColor: topScores.map((_, index) => {
          const hue = (index / topScores.length) * 360;
          return `hsl(${hue}, 70%, 40%)`;
        }),
        borderWidth: 2
      }
    ]
  };

  const outcomeChartData = {
    labels: ['Heimsieg', 'Unentschieden', 'Auswärtssieg'],
    datasets: [
      {
        data: [
          (outcome_probabilities.home_win * 100).toFixed(1),
          (outcome_probabilities.draw * 100).toFixed(1),
          (outcome_probabilities.away_win * 100).toFixed(1)
        ],
        backgroundColor: [
          'rgba(102, 126, 234, 0.8)',
          'rgba(118, 75, 162, 0.8)',
          'rgba(240, 107, 107, 0.8)'
        ],
        borderColor: [
          'rgba(102, 126, 234, 1)',
          'rgba(118, 75, 162, 1)',
          'rgba(240, 107, 107, 1)'
        ],
        borderWidth: 2
      }
    ]
  };

  const goalsChartData = {
    labels: [home_team, away_team],
    datasets: [
      {
        label: 'Erwartete Tore (xG)',
        data: [expected_goals.home.toFixed(2), expected_goals.away.toFixed(2)],
        backgroundColor: [
          'rgba(102, 126, 234, 0.7)',
          'rgba(240, 107, 107, 0.7)'
        ],
        borderColor: [
          'rgba(102, 126, 234, 1)',
          'rgba(240, 107, 107, 1)'
        ],
        borderWidth: 2
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'top'
      },
      title: {
        display: true,
        font: {
          size: 14
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  return (
    <div className="prediction-results">
      <h2>Vorhersage Ergebnisse</h2>

      <div className="match-summary">
        <div className="team-info home">
          <h3>{home_team}</h3>
          <div className="expected-goals">{expected_goals.home.toFixed(2)}</div>
          <div className="goals-label">xG</div>
        </div>

        <div className="result-highlight">
          <div className="most-likely">
            <h4>Wahrscheinlichstes Ergebnis</h4>
            <div className="score">{most_likely_score}</div>
            <div className="probability">
              {(most_likely_probability * 100).toFixed(2)}% Wahrscheinlichkeit
            </div>
          </div>
        </div>

        <div className="team-info away">
          <h3>{away_team}</h3>
          <div className="expected-goals">{expected_goals.away.toFixed(2)}</div>
          <div className="goals-label">xG</div>
        </div>
      </div>

      <div className="outcome-probabilities">
        <h3>Ergebnistyp-Wahrscheinlichkeiten</h3>
        <div className="probability-row">
          <div className="prob-item home">
            <span className="prob-label">Heimsieg</span>
            <span className="prob-value">{(outcome_probabilities.home_win * 100).toFixed(1)}%</span>
          </div>
          <div className="prob-item draw">
            <span className="prob-label">Unentschieden</span>
            <span className="prob-value">{(outcome_probabilities.draw * 100).toFixed(1)}%</span>
          </div>
          <div className="prob-item away">
            <span className="prob-label">Auswärtssieg</span>
            <span className="prob-value">{(outcome_probabilities.away_win * 100).toFixed(1)}%</span>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-container">
          <h3>Top 15 Ergebnisse</h3>
          <Bar
            data={scoreChartData}
            options={{
              ...chartOptions,
              indexAxis: 'y',
              scales: {
                x: {
                  beginAtZero: true,
                  max: 30
                }
              }
            }}
          />
        </div>

        <div className="chart-container">
          <h3>Ergebnis-Verteilung</h3>
          <Doughnut
            data={outcomeChartData}
            options={chartOptions}
          />
        </div>

        <div className="chart-container">
          <h3>Erwartete Tore (xG)</h3>
          <Bar
            data={goalsChartData}
            options={chartOptions}
          />
        </div>
      </div>

      <div className="detailed-scores-table">
        <h3>Alle möglichen Ergebnisse (Top 30)</h3>
        <table>
          <thead>
            <tr>
              <th>Rang</th>
              <th>Ergebnis</th>
              <th>Wahrscheinlichkeit</th>
              <th>Prozent</th>
            </tr>
          </thead>
          <tbody>
            {detailed_scores.slice(0, 30).map((score, index) => (
              <tr key={score.score} className={index < 5 ? 'highlight' : ''}>
                <td>#{index + 1}</td>
                <td className="score-cell">
                  <strong>{score.score}</strong>
                </td>
                <td>
                  <div className="probability-bar">
                    <div
                      className="bar-fill"
                      style={{ width: `${Math.min(score.probability * 100 * 10, 100)}%` }}
                    />
                  </div>
                </td>
                <td className="percentage">
                  {(score.probability * 100).toFixed(3)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PredictionResults;
