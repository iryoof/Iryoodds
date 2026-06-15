from app import db
from datetime import datetime

class Team(db.Model):
    __tablename__ = 'teams'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), unique=True, nullable=False)
    
    # Qualitäts-Metriken
    overall_quality = db.Column(db.Float, default=50.0)  # 0-100
    attack_quality = db.Column(db.Float, default=50.0)
    defense_quality = db.Column(db.Float, default=50.0)
    
    # Aktuelle Form (0-100)
    current_form = db.Column(db.Float, default=50.0)
    
    # Taktische Faktoren
    formation = db.Column(db.String(50), default="4-3-3")
    attacking_style = db.Column(db.Float, default=50.0)  # Aggressivität 0-100
    defensive_strength = db.Column(db.Float, default=50.0)  # Defensiv-Stärke 0-100
    
    # Physische Faktoren
    avg_player_physicality = db.Column(db.Float, default=50.0)
    avg_player_speed = db.Column(db.Float, default=50.0)
    
    # Torgefahr und Torverwertung
    shots_on_target_ratio = db.Column(db.Float, default=0.35)  # Schüsse auf Tor %
    conversion_rate = db.Column(db.Float, default=0.10)  # Tor-Quote %
    
    # Defensive Metriken
    tackles_per_match = db.Column(db.Float, default=15.0)
    interceptions_per_match = db.Column(db.Float, default=12.0)
    defensive_errors_per_match = db.Column(db.Float, default=2.0)
    
    # Possession und Ballspiel
    avg_possession = db.Column(db.Float, default=50.0)
    pass_accuracy = db.Column(db.Float, default=85.0)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f'<Team {self.name}>'
    
    def get_attack_strength(self):
        """Berechnet die Angriffssträrke basierend auf mehreren Faktoren"""
        attack = (
            self.attack_quality * 0.3 +
            self.current_form * 0.2 +
            self.shots_on_target_ratio * 100 * 0.2 +
            self.conversion_rate * 100 * 0.15 +
            self.attacking_style * 0.15
        ) / 100
        return attack
    
    def get_defense_strength(self):
        """Berechnet die Defensive-Stärke basierend auf mehreren Faktoren"""
        defense = (
            self.defense_quality * 0.3 +
            self.current_form * 0.2 +
            self.defensive_strength * 0.2 +
            (100 - self.defensive_errors_per_match * 5) * 0.15 +
            self.avg_player_physicality * 0.15
        ) / 100
        return defense
