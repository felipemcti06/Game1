export const TREASURES = [
  { emoji: '🌟', kind: 'treasure', points: 10 },
  { emoji: '💎', kind: 'treasure', points: 10 },
];

export const OBSTACLE = { emoji: '🕷️', kind: 'obstacle', points: 0 };

export const START_LIVES = 3;
export const TREASURE_POINTS = 10;
export const MAX_ITEMS = 12;
export const INVULN_MS = 1200;

export function aabb(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

export function pickFallingItem(score) {
  const obstacleChance = clamp(0.22 + score / 1400, 0.22, 0.38);
  if (Math.random() < obstacleChance) return { ...OBSTACLE };
  return { ...TREASURES[Math.random() < 0.5 ? 0 : 1] };
}

export function spawnIntervalForScore(score) {
  return clamp(1.15 - score / 900, 0.62, 1.15);
}

export function fallSpeedForScore(score, unit) {
  return clamp(unit * 0.32 + score * 0.12, unit * 0.32, unit * 0.62);
}

export function createItem(worldWidth, worldHeight, score) {
  const unit = Math.min(worldWidth, worldHeight);
  const size = unit * 0.09;
  const def = pickFallingItem(score);
  const margin = worldWidth * 0.08;
  return {
    id: Math.random().toString(36).slice(2),
    emoji: def.emoji,
    kind: def.kind,
    points: def.points,
    width: size,
    height: size,
    x: randomBetween(margin, worldWidth - margin - size),
    y: -size,
    vy: fallSpeedForScore(score, unit) * randomBetween(0.85, 1.15),
  };
}

export function playerBox(player) {
  const insetX = player.width * 0.18;
  const insetY = player.height * 0.22;
  return {
    x: player.x + insetX,
    y: player.y + insetY,
    width: player.width - insetX * 2,
    height: player.height - insetY * 1.1,
  };
}

export function itemBox(item) {
  const pad = item.width * 0.12;
  return {
    x: item.x + pad,
    y: item.y + pad,
    width: item.width - pad * 2,
    height: item.height - pad * 2,
  };
}
