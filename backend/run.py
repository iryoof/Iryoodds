import os
from app import create_app, db
from app.models.team import Team
from app.models.match import Match

app = create_app()

@app.shell_context_processor
def make_shell_context():
    return {'db': db, 'Team': Team, 'Match': Match}

def init_sample_data():
    """Initialisiert Beispiel-Teams"""
    with app.app_context():
        # Prüfe ob Teams bereits existieren
        if Team.query.first():
            print("Teams existieren bereits!")
            return
        
        # Beispiel-Teams
        teams_data = [
            {
                'name': 'FC Bayern München',
                'overall_quality': 95,
                'attack_quality': 94,
                'defense_quality': 92,
                'current_form': 88,
                'attacking_style': 85,
                'defensive_strength': 87,
                'avg_player_physicality': 82,
                'avg_player_speed': 88,
                'shots_on_target_ratio': 0.42,
                'conversion_rate': 0.14,
                'tackles_per_match': 14,
                'interceptions_per_match': 11,
                'defensive_errors_per_match': 1.2,
                'avg_possession': 65,
                'pass_accuracy': 88
            },
            {
                'name': 'Borussia Dortmund',
                'overall_quality': 85,
                'attack_quality': 87,
                'defense_quality': 82,
                'current_form': 82,
                'attacking_style': 80,
                'defensive_strength': 78,
                'avg_player_physicality': 85,
                'avg_player_speed': 90,
                'shots_on_target_ratio': 0.38,
                'conversion_rate': 0.12,
                'tackles_per_match': 16,
                'interceptions_per_match': 13,
                'defensive_errors_per_match': 1.8,
                'avg_possession': 58,
                'pass_accuracy': 84
            },
            {
                'name': 'FC Bayern Leverkusen',
                'overall_quality': 82,
                'attack_quality': 84,
                'defense_quality': 80,
                'current_form': 80,
                'attacking_style': 82,
                'defensive_strength': 76,
                'avg_player_physicality': 81,
                'avg_player_speed': 85,
                'shots_on_target_ratio': 0.36,
                'conversion_rate': 0.11,
                'tackles_per_match': 15,
                'interceptions_per_match': 12,
                'defensive_errors_per_match': 2.0,
                'avg_possession': 54,
                'pass_accuracy': 82
            },
            {
                'name': 'VfB Stuttgart',
                'overall_quality': 78,
                'attack_quality': 80,
                'defense_quality': 75,
                'current_form': 76,
                'attacking_style': 78,
                'defensive_strength': 72,
                'avg_player_physicality': 79,
                'avg_player_speed': 82,
                'shots_on_target_ratio': 0.34,
                'conversion_rate': 0.10,
                'tackles_per_match': 16,
                'interceptions_per_match': 14,
                'defensive_errors_per_match': 2.3,
                'avg_possession': 50,
                'pass_accuracy': 80
            },
            {
                'name': 'Schalke 04',
                'overall_quality': 60,
                'attack_quality': 58,
                'defense_quality': 62,
                'current_form': 55,
                'attacking_style': 50,
                'defensive_strength': 60,
                'avg_player_physicality': 75,
                'avg_player_speed': 76,
                'shots_on_target_ratio': 0.30,
                'conversion_rate': 0.08,
                'tackles_per_match': 18,
                'interceptions_per_match': 15,
                'defensive_errors_per_match': 3.2,
                'avg_possession': 42,
                'pass_accuracy': 75
            }
        ]
        
        for team_data in teams_data:
            team = Team(**team_data)
            db.session.add(team)
        
        db.session.commit()
        print(f"✓ {len(teams_data)} Teams erstellt")

if __name__ == '__main__':
    init_sample_data()
    app.run(debug=True, host='0.0.0.0', port=5000)
