function factorial(number) {
  if (number <= 1) {
    return 1;
  }

  let result = 1;
  for (let factor = 2; factor <= number; factor += 1) {
    result *= factor;
  }
  return result;
}

function poissonProbability(goals, lambda) {
  return (Math.exp(-lambda) * (lambda ** goals)) / factorial(goals);
}

function getAttackStrength(team) {
  return (
    team.attack_quality * 0.3 +
    team.current_form * 0.2 +
    team.shots_on_target_ratio * 100 * 0.2 +
    team.conversion_rate * 100 * 0.15 +
    team.attacking_style * 0.15
  ) / 100;
}

function getDefenseStrength(team) {
  return (
    team.defense_quality * 0.3 +
    team.current_form * 0.2 +
    team.defensive_strength * 0.2 +
    (100 - team.defensive_errors_per_match * 5) * 0.15 +
    team.avg_player_physicality * 0.15
  ) / 100;
}

function getWeatherFactor(weather, temperature, windSpeed) {
  const weatherFactors = {
    sunny: 1,
    cloudy: 0.98,
    rainy: 0.9,
    heavy_rain: 0.8,
    snow: 0.85,
    fog: 0.92
  };

  let factor = weatherFactors[weather] || 1;

  if (temperature < 0) {
    factor *= 0.9;
  } else if (temperature > 30) {
    factor *= 0.92;
  }

  if (windSpeed > 30) {
    factor *= 0.88;
  } else if (windSpeed > 20) {
    factor *= 0.93;
  }

  return factor < 0.8 ? 0.85 : factor;
}

function getDixonColesAdjustment(homeGoals, awayGoals, rho = 1) {
  if ((homeGoals === 0 && awayGoals === 0) || (homeGoals === 1 && awayGoals === 1)) {
    return rho;
  }

  if ((homeGoals === 0 && awayGoals === 1) || (homeGoals === 1 && awayGoals === 0)) {
    return 1 - rho * 0.084;
  }

  return 1;
}

function calculateExpectedGoals(homeTeam, awayTeam, weatherFactor) {
  const homeAttack = getAttackStrength(homeTeam);
  const awayAttack = getAttackStrength(awayTeam);
  const homeDefense = getDefenseStrength(homeTeam);
  const awayDefense = getDefenseStrength(awayTeam);
  const homeAdvantage = 1.15;

  return {
    home: Math.max(homeAttack * awayDefense * homeAdvantage * weatherFactor * 2.5, 0.1),
    away: Math.max(awayAttack * homeDefense * weatherFactor * 2.5, 0.1)
  };
}

export function predictMatch(homeTeam, awayTeam, weatherData, maxGoals = 8) {
  const weatherFactor = getWeatherFactor(
    weatherData.condition,
    Number(weatherData.temperature),
    Number(weatherData.wind_speed)
  );
  const expectedGoals = calculateExpectedGoals(homeTeam, awayTeam, weatherFactor);
  const scoreProbabilities = {};
  const detailedScores = [];

  for (let homeGoals = 0; homeGoals < maxGoals; homeGoals += 1) {
    for (let awayGoals = 0; awayGoals < maxGoals; awayGoals += 1) {
      const probability = poissonProbability(homeGoals, expectedGoals.home)
        * poissonProbability(awayGoals, expectedGoals.away)
        * getDixonColesAdjustment(homeGoals, awayGoals);
      const score = `${homeGoals}-${awayGoals}`;

      scoreProbabilities[score] = probability;
      detailedScores.push({
        score,
        probability,
        home_goals: homeGoals,
        away_goals: awayGoals
      });
    }
  }

  const totalProbability = Object.values(scoreProbabilities).reduce((sum, probability) => sum + probability, 0);
  const normalizedScores = detailedScores
    .map((score) => ({
      ...score,
      probability: score.probability / totalProbability
    }))
    .sort((first, second) => second.probability - first.probability);
  const normalizedProbabilities = Object.fromEntries(
    Object.entries(scoreProbabilities).map(([score, probability]) => [score, probability / totalProbability])
  );

  const outcomeProbabilities = normalizedScores.reduce(
    (outcomes, score) => {
      if (score.home_goals > score.away_goals) {
        outcomes.home_win += score.probability;
      } else if (score.home_goals < score.away_goals) {
        outcomes.away_win += score.probability;
      } else {
        outcomes.draw += score.probability;
      }
      return outcomes;
    },
    { home_win: 0, draw: 0, away_win: 0 }
  );

  return {
    match_id: Date.now(),
    home_team: homeTeam.name,
    away_team: awayTeam.name,
    prediction: {
      most_likely_score: normalizedScores[0]?.score || '1-1',
      most_likely_probability: normalizedScores[0]?.probability || 0,
      score_probabilities: normalizedProbabilities,
      outcome_probabilities: outcomeProbabilities,
      expected_goals: expectedGoals,
      detailed_scores: normalizedScores.slice(0, 50)
    }
  };
}
