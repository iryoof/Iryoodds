from app import db
from datetime import datetime

class Match(db.Model):
    __tablename__ = 'matches'
    
    id = db.Column(db.Integer, primary_key=True)
    home_team_id = db.Column(db.Integer, db.ForeignKey('teams.id'), nullable=False)
    away_team_id = db.Column(db.Integer, db.ForeignKey('teams.id'), nullable=False)
    
    # Spielbedingungen
    temperature = db.Column(db.Float)  # Celsius
    humidity = db.Column(db.Float)  # Prozent
    wind_speed = db.Column(db.Float)  # km/h
    weather_condition = db.Column(db.String(50))  # sunny, rainy, cloudy, etc.
    
    home_team = db.relationship('Team', foreign_keys=[home_team_id])
    away_team = db.relationship('Team', foreign_keys=[away_team_id])
    
    # Ergebnisse (wenn Spiel bereits gespielt)
    home_goals = db.Column(db.Integer)
    away_goals = db.Column(db.Integer)
    
    # Prognosen
    predicted_home_goals = db.Column(db.Float)
    predicted_away_goals = db.Column(db.Float)
    
    # Metadaten
    match_date = db.Column(db.DateTime, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f'<Match {self.home_team.name} vs {self.away_team.name}>'
