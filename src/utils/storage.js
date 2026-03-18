const PREFIX = 'boteco_quiz_';

export function getPlayerData(id) {
  const raw = localStorage.getItem(`${PREFIX}player_${id}`);
  if (!raw) return { totalScore: 0, totalShots: 0, totalCorrect: 0, sessionScore: 0 };
  return JSON.parse(raw);
}

export function savePlayerData(id, data) {
  localStorage.setItem(`${PREFIX}player_${id}`, JSON.stringify(data));
}

export function resetSession(players) {
  for (const player of players) {
    const data = getPlayerData(player.id);
    data.sessionScore = 0;
    savePlayerData(player.id, data);
  }
}

export function incrementShots(id) {
  const data = getPlayerData(id);
  data.totalShots = (data.totalShots || 0) + 1;
  savePlayerData(id, data);
}

export function addScore(id, points) {
  const data = getPlayerData(id);
  data.totalScore = (data.totalScore || 0) + points;
  data.sessionScore = (data.sessionScore || 0) + points;
  savePlayerData(id, data);
}

export function addCorrect(id) {
  const data = getPlayerData(id);
  data.totalCorrect = (data.totalCorrect || 0) + 1;
  savePlayerData(id, data);
}

export function getRanking(players) {
  return players
    .map(p => ({ ...p, ...getPlayerData(p.id) }))
    .sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0));
}

export function resetAllData(players) {
  for (const player of players) {
    savePlayerData(player.id, { totalScore: 0, totalShots: 0, totalCorrect: 0, sessionScore: 0 });
  }
}
