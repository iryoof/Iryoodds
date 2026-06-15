const STORAGE_KEY = 'football-predictor-teams';
const MATCH_COUNT_KEY = 'football-predictor-match-count';

export const sampleTeams = [
  {
    id: 1,
    name: 'FC Bayern München',
    overall_quality: 95,
    attack_quality: 94,
    defense_quality: 92,
    current_form: 88,
    attacking_style: 85,
    defensive_strength: 87,
    avg_player_physicality: 82,
    avg_player_speed: 88,
    shots_on_target_ratio: 0.42,
    conversion_rate: 0.14,
    tackles_per_match: 14,
    interceptions_per_match: 11,
    defensive_errors_per_match: 1.2,
    avg_possession: 65,
    pass_accuracy: 88
  },
  {
    id: 2,
    name: 'Borussia Dortmund',
    overall_quality: 85,
    attack_quality: 87,
    defense_quality: 82,
    current_form: 82,
    attacking_style: 80,
    defensive_strength: 78,
    avg_player_physicality: 85,
    avg_player_speed: 90,
    shots_on_target_ratio: 0.38,
    conversion_rate: 0.12,
    tackles_per_match: 16,
    interceptions_per_match: 13,
    defensive_errors_per_match: 1.8,
    avg_possession: 58,
    pass_accuracy: 84
  },
  {
    id: 3,
    name: 'Bayer 04 Leverkusen',
    overall_quality: 88,
    attack_quality: 89,
    defense_quality: 85,
    current_form: 90,
    attacking_style: 86,
    defensive_strength: 82,
    avg_player_physicality: 81,
    avg_player_speed: 87,
    shots_on_target_ratio: 0.39,
    conversion_rate: 0.13,
    tackles_per_match: 15,
    interceptions_per_match: 12,
    defensive_errors_per_match: 1.5,
    avg_possession: 60,
    pass_accuracy: 86
  },
  {
    id: 4,
    name: 'VfB Stuttgart',
    overall_quality: 78,
    attack_quality: 80,
    defense_quality: 75,
    current_form: 76,
    attacking_style: 78,
    defensive_strength: 72,
    avg_player_physicality: 79,
    avg_player_speed: 82,
    shots_on_target_ratio: 0.34,
    conversion_rate: 0.1,
    tackles_per_match: 16,
    interceptions_per_match: 14,
    defensive_errors_per_match: 2.3,
    avg_possession: 50,
    pass_accuracy: 80
  },
  {
    id: 5,
    name: 'Schalke 04',
    overall_quality: 60,
    attack_quality: 58,
    defense_quality: 62,
    current_form: 55,
    attacking_style: 50,
    defensive_strength: 60,
    avg_player_physicality: 75,
    avg_player_speed: 76,
    shots_on_target_ratio: 0.3,
    conversion_rate: 0.08,
    tackles_per_match: 18,
    interceptions_per_match: 15,
    defensive_errors_per_match: 3.2,
    avg_possession: 42,
    pass_accuracy: 75
  }
];

const defaultTeamValues = {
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

function readNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function normalizeTeam(team) {
  return {
    ...defaultTeamValues,
    ...team,
    id: readNumber(team.id, Date.now()),
    name: String(team.name || '').trim()
  };
}

export function loadTeams() {
  try {
    const storedTeams = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(storedTeams) && storedTeams.length > 0) {
      return storedTeams.map(normalizeTeam);
    }
  } catch (error) {
    console.warn('Teams konnten nicht aus dem Browser-Speicher geladen werden.', error);
  }

  saveTeams(sampleTeams);
  return sampleTeams;
}

export function saveTeams(teams) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(teams.map(normalizeTeam)));
}

export function createTeam(teams, teamData) {
  const nextId = teams.reduce((maxId, team) => Math.max(maxId, team.id), 0) + 1;
  const nextTeam = normalizeTeam({ ...defaultTeamValues, ...teamData, id: nextId });
  const nextTeams = [...teams, nextTeam];
  saveTeams(nextTeams);
  return nextTeams;
}

export function updateTeam(teams, teamId, teamData) {
  const nextTeams = teams.map((team) => (
    team.id === teamId ? normalizeTeam({ ...team, ...teamData, id: team.id, name: team.name }) : team
  ));
  saveTeams(nextTeams);
  return nextTeams;
}

export function recordPrediction() {
  const currentCount = Number(localStorage.getItem(MATCH_COUNT_KEY) || 0);
  const nextCount = currentCount + 1;
  localStorage.setItem(MATCH_COUNT_KEY, String(nextCount));
  return nextCount;
}

export function getStats(teams) {
  const totalMatches = Number(localStorage.getItem(MATCH_COUNT_KEY) || 0);

  return {
    total_teams: teams.length,
    total_matches: totalMatches,
    matches_predicted: totalMatches
  };
}
