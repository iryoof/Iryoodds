import React, { useState } from 'react';
import './TeamsManager.css';

const emptyFormData = {
  name: '',
  overall_quality: 50,
  attack_quality: 50,
  defense_quality: 50,
  current_form: 50,
  attacking_style: 50,
  defensive_strength: 50,
  avg_player_physicality: 50,
  avg_player_speed: 50,
  shots_on_target_ratio: 0.35,
  conversion_rate: 0.1,
  tackles_per_match: 15,
  interceptions_per_match: 12,
  defensive_errors_per_match: 2,
  avg_possession: 50,
  pass_accuracy: 85
};

function TeamsManager({ teams, onTeamCreated, onTeamUpdated }) {
  const [showForm, setShowForm] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [formData, setFormData] = useState(emptyFormData);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((previousData) => ({
      ...previousData,
      [name]: name === 'name' ? value : Number(value)
    }));
  };

  const resetForm = () => {
    setFormData(emptyFormData);
    setShowForm(false);
    setEditingTeam(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (editingTeam) {
      onTeamUpdated(editingTeam.id, formData);
    } else {
      onTeamCreated(formData);
    }

    resetForm();
  };

  const handleEdit = (team) => {
    setEditingTeam(team);
    setFormData({ ...emptyFormData, ...team });
    setShowForm(true);
  };

  return (
    <div className="teams-manager">
      <h2>Teams Verwaltung</h2>

      <button
        className="btn-add-team"
        onClick={() => (showForm ? resetForm() : setShowForm(true))}
      >
        {showForm ? 'Abbrechen' : '+ Neues Team'}
      </button>

      {showForm && (
        <form className="team-form" onSubmit={handleSubmit}>
          <h3>{editingTeam ? 'Team bearbeiten' : 'Neues Team erstellen'}</h3>

          <div className="form-group">
            <label>Team Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="z.B. FC Bayern München"
              required
              disabled={editingTeam !== null}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Gesamtqualität (0-100)</label>
              <input type="number" name="overall_quality" min="0" max="100" value={formData.overall_quality} onChange={handleInputChange} />
              <span className="slider-value">{formData.overall_quality}</span>
            </div>
            <div className="form-group">
              <label>Angriffsqualität (0-100)</label>
              <input type="number" name="attack_quality" min="0" max="100" value={formData.attack_quality} onChange={handleInputChange} />
              <span className="slider-value">{formData.attack_quality}</span>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Defensivqualität (0-100)</label>
              <input type="number" name="defense_quality" min="0" max="100" value={formData.defense_quality} onChange={handleInputChange} />
              <span className="slider-value">{formData.defense_quality}</span>
            </div>
            <div className="form-group">
              <label>Aktuelle Form (0-100)</label>
              <input type="number" name="current_form" min="0" max="100" value={formData.current_form} onChange={handleInputChange} />
              <span className="slider-value">{formData.current_form}</span>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Angriffsweise (0-100)</label>
              <input type="number" name="attacking_style" min="0" max="100" value={formData.attacking_style} onChange={handleInputChange} />
            </div>
            <div className="form-group">
              <label>Defensive Stärke (0-100)</label>
              <input type="number" name="defensive_strength" min="0" max="100" value={formData.defensive_strength} onChange={handleInputChange} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Spieler Körperlichkeit (0-100)</label>
              <input type="number" name="avg_player_physicality" min="0" max="100" value={formData.avg_player_physicality} onChange={handleInputChange} />
            </div>
            <div className="form-group">
              <label>Spieler Schnelligkeit (0-100)</label>
              <input type="number" name="avg_player_speed" min="0" max="100" value={formData.avg_player_speed} onChange={handleInputChange} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Schussgenaue Quote (0-1)</label>
              <input type="number" name="shots_on_target_ratio" min="0" max="1" step="0.01" value={formData.shots_on_target_ratio} onChange={handleInputChange} />
            </div>
            <div className="form-group">
              <label>Torquote (0-1)</label>
              <input type="number" name="conversion_rate" min="0" max="1" step="0.01" value={formData.conversion_rate} onChange={handleInputChange} />
            </div>
          </div>

          <button type="submit" className="btn-submit">
            {editingTeam ? 'Team aktualisieren' : 'Team erstellen'}
          </button>
        </form>
      )}

      <div className="teams-grid">
        {teams.map((team) => (
          <div key={team.id} className="team-card">
            <h3>{team.name}</h3>
            <div className="team-stats">
              <div className="stat">
                <span className="stat-label">Gesamtqualität</span>
                <div className="stat-bar">
                  <div className="stat-fill" style={{ width: `${team.overall_quality}%` }} />
                </div>
                <span className="stat-value">{team.overall_quality.toFixed(0)}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Angriff</span>
                <div className="stat-bar">
                  <div className="stat-fill" style={{ width: `${team.attack_quality}%` }} />
                </div>
                <span className="stat-value">{team.attack_quality.toFixed(0)}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Defensive</span>
                <div className="stat-bar">
                  <div className="stat-fill" style={{ width: `${team.defense_quality}%` }} />
                </div>
                <span className="stat-value">{team.defense_quality.toFixed(0)}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Form</span>
                <div className="stat-bar">
                  <div className="stat-fill" style={{ width: `${team.current_form}%` }} />
                </div>
                <span className="stat-value">{team.current_form.toFixed(0)}</span>
              </div>
            </div>
            <button className="btn-edit" onClick={() => handleEdit(team)}>
              Bearbeiten
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TeamsManager;
