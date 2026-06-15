import numpy as np
from scipy.special import gamma
from scipy.optimize import minimize
from scipy.stats import poisson
import pandas as pd
from datetime import datetime

class DixonColesPredictor:
    """
    Dixon-Coles Modell für Fußball-Spielergebnis-Vorhersagen.
    Basiert auf Poisson-Verteilungen mit Korrektur für niedrige Torquoten.
    """
    
    def __init__(self):
        self.home_strength = {}
        self.away_strength = {}
        self.rho = 1.0  # Abhängigkeitsparameter für Korrelation
        
    def calculate_lambda(self, home_team, away_team, weather_factor=1.0):
        """
        Berechnet Lambda (durchschnittliche Torrate) für beide Teams
        basierend auf Qualität, Form und Witterung.
        """
        
        # Basis-Angriffspower
        home_attack = home_team.get_attack_strength()
        away_attack = away_team.get_attack_strength()
        
        # Basis-Defensiv-Stärke
        home_defense = home_team.get_defense_strength()
        away_defense = away_team.get_defense_strength()
        
        # Home-Advantage (ca. 30% mehr Tore im Schnitt)
        home_advantage = 1.15
        
        # Witterungseffekt auf Torergebnis
        # Schlechtes Wetter reduziert Torquote leicht
        if weather_factor < 0.8:
            weather_factor = 0.85  # Regnerisches Wetter: weniger Tore
        
        # Lambda für Home-Team (Tore)
        lambda_home = home_attack * away_defense * home_advantage * weather_factor * 2.5
        
        # Lambda für Away-Team (Tore)
        lambda_away = away_attack * home_defense * weather_factor * 2.5
        
        return max(lambda_home, 0.1), max(lambda_away, 0.1)
    
    def poisson_pmf(self, k, lam):
        """Poisson-Wahrscheinlichkeitsmassenfunktion"""
        return poisson.pmf(k, lam)
    
    def dixon_coles_adjustment(self, home_goals, away_goals, rho=1.0):
        """
        Dixon-Coles Abhängigkeitsanpassung.
        Erhöht Wahrscheinlichkeit für 0-0, 1-1, etc. (typische Muster)
        """
        if home_goals == 0 and away_goals == 0:
            return rho
        elif home_goals == 1 and away_goals == 1:
            return rho
        elif home_goals == 0 and away_goals == 1:
            return 1 - (rho * 0.084)
        elif home_goals == 1 and away_goals == 0:
            return 1 - (rho * 0.084)
        return 1.0
    
    def predict_match(self, home_team, away_team, weather_condition="sunny", 
                     temperature=15, humidity=60, wind_speed=0, max_goals=10):
        """
        Vorhersage des Spielergebnisses mit Wahrscheinlichkeitsverteilung.
        
        Returns:
            dict: Wahrscheinlichkeitsverteilung für alle möglichen Ergebnisse
        """
        
        # Witterungsfaktor berechnen
        weather_factor = self._calculate_weather_factor(
            weather_condition, temperature, wind_speed
        )
        
        # Lambda-Werte berechnen
        lambda_home, lambda_away = self.calculate_lambda(
            home_team, away_team, weather_factor
        )
        
        # Wahrscheinlichkeitsmatrix erstellen
        result_probabilities = {}
        score_matrix = []
        
        for home_goals in range(max_goals):
            for away_goals in range(max_goals):
                # Basis Poisson-Wahrscheinlichkeit
                prob_home = self.poisson_pmf(home_goals, lambda_home)
                prob_away = self.poisson_pmf(away_goals, lambda_away)
                
                # Dixon-Coles Anpassung
                adjustment = self.dixon_coles_adjustment(home_goals, away_goals, self.rho)
                
                # Gesamtwahrscheinlichkeit
                prob = prob_home * prob_away * adjustment
                
                score_key = f"{home_goals}-{away_goals}"
                result_probabilities[score_key] = float(prob)
                
                score_matrix.append({
                    'home_goals': home_goals,
                    'away_goals': away_goals,
                    'probability': float(prob),
                    'home_lambda': float(lambda_home),
                    'away_lambda': float(lambda_away)
                })
        
        # Normalisieren (Summe aller Wahrscheinlichkeiten = 1)
        total_prob = sum(result_probabilities.values())
        result_probabilities = {k: v/total_prob for k, v in result_probabilities.items()}
        
        # Sortieren nach Wahrscheinlichkeit
        sorted_results = sorted(result_probabilities.items(), 
                               key=lambda x: x[1], reverse=True)
        
        # Ergebnistypen berechnen
        home_wins = sum(prob for score, prob in sorted_results 
                       if int(score.split('-')[0]) > int(score.split('-')[1]))
        away_wins = sum(prob for score, prob in sorted_results 
                       if int(score.split('-')[0]) < int(score.split('-')[1]))
        draws = sum(prob for score, prob in sorted_results 
                   if int(score.split('-')[0]) == int(score.split('-')[1]))
        
        return {
            'most_likely_score': sorted_results[0][0] if sorted_results else "1-1",
            'most_likely_probability': float(sorted_results[0][1]) if sorted_results else 0.0,
            'score_probabilities': result_probabilities,
            'outcome_probabilities': {
                'home_win': home_wins,
                'draw': draws,
                'away_win': away_wins
            },
            'expected_goals': {
                'home': float(lambda_home),
                'away': float(lambda_away)
            },
            'detailed_scores': sorted(
                [{
                    'score': f"{row['home_goals']}-{row['away_goals']}",
                    'probability': row['probability'],
                    'home_goals': row['home_goals'],
                    'away_goals': row['away_goals']
                } for row in score_matrix],
                key=lambda x: x['probability'],
                reverse=True
            )[:50]  # Top 50 Ergebnisse
        }
    
    def _calculate_weather_factor(self, weather, temperature, wind_speed):
        """Berechnet Witterungseffekt auf Torquote"""
        factor = 1.0
        
        # Temperatureffekt
        if temperature < 0:  # Frost
            factor *= 0.90
        elif temperature > 30:  # Extreme Hitze
            factor *= 0.92
        
        # Wind
        if wind_speed > 30:  # Starker Wind
            factor *= 0.88
        elif wind_speed > 20:
            factor *= 0.93
        
        # Wetter
        weather_map = {
            'sunny': 1.0,
            'cloudy': 0.98,
            'rainy': 0.90,
            'heavy_rain': 0.80,
            'snow': 0.85,
            'fog': 0.92
        }
        factor *= weather_map.get(weather, 1.0)
        
        return factor
