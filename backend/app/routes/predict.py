from flask import Blueprint, request, jsonify
from app import db
from app.models.team import Team
from app.models.match import Match
from app.predictors.dixon_coles import DixonColesPredictor
from datetime import datetime

predict_bp = Blueprint('predict', __name__, url_prefix='/api')

predictor = DixonColesPredictor()

@predict_bp.route('/teams', methods=['GET'])
def get_teams():
    """Alle Teams abrufen"""
    teams = Team.query.all()
    return jsonify([{
        'id': t.id,
        'name': t.name,
        'overall_quality': t.overall_quality,
        'current_form': t.current_form,
        'attack_quality': t.attack_quality,
        'defense_quality': t.defense_quality
    } for t in teams])

@predict_bp.route('/teams', methods=['POST'])
def create_team():
    """Neues Team erstellen"""
    data = request.json
    
    team = Team(
        name=data.get('name'),
        overall_quality=data.get('overall_quality', 50),
        attack_quality=data.get('attack_quality', 50),
        defense_quality=data.get('defense_quality', 50),
        current_form=data.get('current_form', 50),
        attacking_style=data.get('attacking_style', 50),
        defensive_strength=data.get('defensive_strength', 50),
        avg_player_physicality=data.get('avg_player_physicality', 50),
        avg_player_speed=data.get('avg_player_speed', 50),
        shots_on_target_ratio=data.get('shots_on_target_ratio', 0.35),
        conversion_rate=data.get('conversion_rate', 0.10),
        tackles_per_match=data.get('tackles_per_match', 15),
        interceptions_per_match=data.get('interceptions_per_match', 12),
        defensive_errors_per_match=data.get('defensive_errors_per_match', 2),
        avg_possession=data.get('avg_possession', 50),
        pass_accuracy=data.get('pass_accuracy', 85)
    )
    
    db.session.add(team)
    db.session.commit()
    
    return jsonify({'id': team.id, 'name': team.name}), 201

@predict_bp.route('/predict', methods=['POST'])
def predict_match():
    """Spielergebnis vorhersagen"""
    data = request.json
    
    home_team_id = data.get('home_team_id')
    away_team_id = data.get('away_team_id')
    
    home_team = Team.query.get(home_team_id)
    away_team = Team.query.get(away_team_id)
    
    if not home_team or not away_team:
        return jsonify({'error': 'Team nicht gefunden'}), 404
    
    # Witterungsbedingungen
    weather_condition = data.get('weather_condition', 'sunny')
    temperature = data.get('temperature', 15)
    humidity = data.get('humidity', 60)
    wind_speed = data.get('wind_speed', 0)
    
    # Vorhersage erstellen
    prediction = predictor.predict_match(
        home_team,
        away_team,
        weather_condition=weather_condition,
        temperature=temperature,
        humidity=humidity,
        wind_speed=wind_speed,
        max_goals=8
    )
    
    # Match in Datenbank speichern
    match = Match(
        home_team_id=home_team_id,
        away_team_id=away_team_id,
        temperature=temperature,
        humidity=humidity,
        wind_speed=wind_speed,
        weather_condition=weather_condition,
        predicted_home_goals=prediction['expected_goals']['home'],
        predicted_away_goals=prediction['expected_goals']['away'],
        match_date=datetime.utcnow()
    )
    
    db.session.add(match)
    db.session.commit()
    
    return jsonify({
        'match_id': match.id,
        'home_team': home_team.name,
        'away_team': away_team.name,
        'prediction': prediction
    })

@predict_bp.route('/matches/<int:match_id>', methods=['GET'])
def get_match(match_id):
    """Match-Details abrufen"""
    match = Match.query.get(match_id)
    
    if not match:
        return jsonify({'error': 'Match nicht gefunden'}), 404
    
    # Prognose neu berechnen
    prediction = predictor.predict_match(
        match.home_team,
        match.away_team,
        weather_condition=match.weather_condition or 'sunny',
        temperature=match.temperature or 15,
        wind_speed=match.wind_speed or 0
    )
    
    return jsonify({
        'match_id': match.id,
        'home_team': match.home_team.name,
        'away_team': match.away_team.name,
        'match_date': match.match_date.isoformat(),
        'weather': {
            'condition': match.weather_condition,
            'temperature': match.temperature,
            'humidity': match.humidity,
            'wind_speed': match.wind_speed
        },
        'prediction': prediction,
        'actual_result': {
            'home_goals': match.home_goals,
            'away_goals': match.away_goals
        } if match.home_goals is not None else None
    })

@predict_bp.route('/matches/<int:match_id>/result', methods=['POST'])
def set_match_result(match_id):
    """Tatsächliches Ergebnis speichern"""
    match = Match.query.get(match_id)
    
    if not match:
        return jsonify({'error': 'Match nicht gefunden'}), 404
    
    data = request.json
    match.home_goals = data.get('home_goals')
    match.away_goals = data.get('away_goals')
    
    db.session.commit()
    
    return jsonify({'success': True, 'match_id': match_id})

@predict_bp.route('/teams/<int:team_id>', methods=['PUT'])
def update_team(team_id):
    """Team-Statistiken aktualisieren"""
    team = Team.query.get(team_id)
    
    if not team:
        return jsonify({'error': 'Team nicht gefunden'}), 404
    
    data = request.json
    
    # Aktualisierbare Felder
    updatable_fields = [
        'overall_quality', 'attack_quality', 'defense_quality',
        'current_form', 'attacking_style', 'defensive_strength',
        'avg_player_physicality', 'avg_player_speed',
        'shots_on_target_ratio', 'conversion_rate',
        'tackles_per_match', 'interceptions_per_match',
        'defensive_errors_per_match', 'avg_possession', 'pass_accuracy'
    ]
    
    for field in updatable_fields:
        if field in data:
            setattr(team, field, data[field])
    
    db.session.commit()
    
    return jsonify({'success': True, 'team_id': team.id})

@predict_bp.route('/stats', methods=['GET'])
def get_stats():
    """Allgemeine Statistiken"""
    return jsonify({
        'total_teams': Team.query.count(),
        'total_matches': Match.query.count(),
        'matches_predicted': Match.query.filter(Match.predicted_home_goals != None).count()
    })
