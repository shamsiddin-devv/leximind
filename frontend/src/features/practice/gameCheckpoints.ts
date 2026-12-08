import { readCheckpoint, writeCheckpoint } from '../../shared/services/checkpoints';
import type { GameKind, Level, Round } from '../../shared/types/api';

type SavedGame = { id: string; until: string };
const recentGamesKey = (userId: string) => `leximind.games.v1.${userId}`;
export const gameDraftKey = (userId: string, id: string) => `leximind.game.v1.${userId}.${id}`;
export const memoryDraftKey = (userId: string, id: string) => gameDraftKey(userId, id) + '.memory';
export const gameScope = (kind: GameKind, level?: Level, topic?: string) => [kind, level ?? '', topic ?? ''].join(':');

function readGames(userId: string) {
  return readCheckpoint<Record<string, SavedGame>>(recentGamesKey(userId)) ?? {};
}

export function savedGame(userId: string, scope: string) {
  const value = readGames(userId)[scope];
  return value && Date.parse(value.until) > Date.now() ? value.id : undefined;
}

export function rememberGame(userId: string, scope: string, round: Round) {
  const until = round.resumeUntil ?? round.expiresAt;
  if (!until) return;
  const existing = readGames(userId);
  for (const { id, until } of Object.values(existing)) {
    if (Date.parse(until) <= Date.now()) removeGame(userId, id);
  }
  writeCheckpoint(recentGamesKey(userId), { ...readGames(userId), [scope]: { id: round.id, until } });
}

export function removeGame(userId: string, id: string) {
  const games = readGames(userId);
  const remaining = Object.fromEntries(Object.entries(games).filter(([, saved]) => saved.id !== id));
  writeCheckpoint(recentGamesKey(userId), remaining);
  writeCheckpoint(gameDraftKey(userId, id));
  writeCheckpoint(memoryDraftKey(userId, id));
}
