import React, { useState } from 'react';
import './PredictionForm.css';

function PredictionForm({ teams, onPredict, loading }) {
  const [formData, setFormData] = useState({
    home_team_id: '',
    away_team_id: '',
    weather_condition: 'sunny',
    temperature: 15,
    humidity: 60,
    wind_speed: 0
  });

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((previousData) => ({
      ...previousData,
      [name]: name === 'weather_condition' || value === '' ? value : Number(value)
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (formData.home_team_id && formData.away_team_id) {
      onPredict(
        Number(formData.home_team_id),
        Number(formData.away_team_id),
        {
          condition: formData.weather_condition,
          temperature: formData.temperature,
          humidity: formData.humidity,
          wind_speed: formData.wind_speed
        }
      );
    }
  };

  return (
    <div className="prediction-form-container">
      <h2>Match Vorhersage</h2>
      <form className="prediction-form" onSubmit={handleSubmit}>
        <div className="teams-selection">
          <div className="form-group">
            <label>Heimmannschaft *</label>
            <select
              name="home_team_id"
              value={formData.home_team_id}
              onChange={handleInputChange}
              required
            >
              <option value="">-- Wählen Sie ein Team --</option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </div>

          <div className="vs-indicator">VS</div>

          <div className="form-group">
            <label>Auswärtsmannschaft *</label>
            <select
              name="away_team_id"
              value={formData.away_team_id}
              onChange={handleInputChange}
              required
            >
              <option value="">-- Wählen Sie ein Team --</option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <h3>Witterungsbedingungen</h3>
        <div className="weather-section">
          <div className="form-group">
            <label>Wetterbedingung</label>
            <select
              name="weather_condition"
              value={formData.weather_condition}
              onChange={handleInputChange}
            >
              <option value="sunny">Sonnig</option>
              <option value="cloudy">Bewölkt</option>
              <option value="rainy">Regnerisch</option>
              <option value="heavy_rain">Starkregen</option>
              <option value="snow">Schneefall</option>
              <option value="fog">Nebel</option>
            </select>
          </div>

          <div className="form-group">
            <label>Temperatur (°C)</label>
            <input
              type="number"
              name="temperature"
              value={formData.temperature}
              onChange={handleInputChange}
              min="-20"
              max="50"
              step="0.5"
            />
          </div>

          <div className="form-group">
            <label>Luftfeuchtigkeit (%)</label>
            <input
              type="number"
              name="humidity"
              value={formData.humidity}
              onChange={handleInputChange}
              min="0"
              max="100"
              step="1"
            />
          </div>

          <div className="form-group">
            <label>Windgeschwindigkeit (km/h)</label>
            <input
              type="number"
              name="wind_speed"
              value={formData.wind_speed}
              onChange={handleInputChange}
              min="0"
              max="100"
              step="0.5"
            />
          </div>
        </div>

        <button
          type="submit"
          className="btn-predict"
          disabled={loading || teams.length < 2}
        >
          {loading ? 'Wird berechnet...' : 'Vorhersage erstellen'}
        </button>
      </form>
    </div>
  );
}

export default PredictionForm;
