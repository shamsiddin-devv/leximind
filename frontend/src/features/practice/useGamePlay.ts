import { useCallback, useEffect, useRef, useState } from 'react';
import { navigate, routes, useRoute } from '../../app/router';
import { api, ApiError, explain } from '../../shared/services/api';
import type { GameKind, Level, Round } from '../../shared/types/api';
import { gameScope, rememberGame, removeGame, savedGame } from './gameCheckpoints';

const gamePaths = new Set<string>([routes.games, routes.dashboard, routes.studyPlan, routes.topics]);
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
const timedPauses = new Map<string, Promise<unknown>>();

function setRoundUrl(id?: string) {
  const url = new URL(location.href);
  if (id) url.searchParams.set('round', id);
  else url.searchParams.delete('round');
  navigate(url.pathname + url.search + url.hash, !id);
}

function isExpired(round: Round) {
  if (round.result) return false;
  const until = round.resumeUntil ?? round.expiresAt;
  const clock = round.rushClock;
  return Boolean(until && Date.parse(until) <= Date.now() ||
    clock && (clock.deadline ? Date.parse(clock.deadline) <= Date.now() : clock.remainingMs <= 0));
}

async function loadGame(id: string, token: string, signal: AbortSignal) {
  await timedPauses.get(id);
  let round = await api<Round>(`/games/${id}`, { token, signal });
  if (round.rushClock && !round.rushClock.deadline && !isExpired(round) && !round.result) {
    round = await api<Round>(`/games/${id}/timer`, { token, signal, method: 'PATCH', body: { paused: false } });
  }
  if (isExpired(round)) throw new ApiError(409);
  return round;
}

export function useGamePlay(path: string, userId: string, token: string, onSessionLost: () => void) {
  const { searchParams } = useRoute();
  const queryId = gamePaths.has(path) ? searchParams.get('round') : null;
  const roundId = queryId && uuid.test(queryId) ? queryId : undefined;
  const [active, setActive] = useState<{ path: string; round: Round }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ongoing = useRef<AbortController | null>(null);
  const tokenRef = useRef(token);
  const round = active?.path === path && active.round.id === roundId ? active.round : undefined;

  useEffect(() => { tokenRef.current = token; }, [token]);
  useEffect(() => { if (!roundId) setActive(undefined); }, [roundId]);
  const report = useCallback((failure: unknown) => {
    if (failure instanceof ApiError && failure.status === 401) onSessionLost();
    else setError(explain(failure, { 409: 'Raund muddati tugagan. Yangisini boshlang.' }));
  }, [onSessionLost]);

  useEffect(() => {
    setError('');
    setBusy(false);
    return () => {
      ongoing.current?.abort();
      ongoing.current = null;
    };
  }, [path]);

  useEffect(() => {
    if (!roundId || round) return;
    const controller = new AbortController();
    setBusy(true);
    void loadGame(roundId, tokenRef.current, controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setActive({ path, round: value });
      })
      .catch((failure: unknown) => {
        if (controller.signal.aborted) return;
        if (failure instanceof ApiError && (failure.status === 404 || failure.status === 409)) removeGame(userId, roundId);
        setRoundUrl();
        report(failure);
      })
      .finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, [path, report, round, roundId, userId]);

  useEffect(() => {
    if (!round?.rushClock?.deadline || round.result) return;
    const id = round.id;
    const expectedDeadline = round.rushClock.deadline;
    let paused = false;
    function pause() {
      if (paused || Date.parse(expectedDeadline) <= Date.now()) return;
      paused = true;
      const request = api(`/games/${id}/timer`, {
        token: tokenRef.current, method: 'PATCH', body: { paused: true, expectedDeadline }, keepalive: true,
      }).catch(() => undefined).finally(() => {
        if (timedPauses.get(id) === request) timedPauses.delete(id);
      });
      timedPauses.set(id, request);
    }
    function restore(event: PageTransitionEvent) {
      if (event.persisted && paused) setActive(undefined);
    }
    function handleVisibility() {
      if (document.visibilityState === 'hidden') pause();
      else if (paused) setActive(undefined);
    }
    window.addEventListener('pagehide', pause);
    window.addEventListener('pageshow', restore);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('pagehide', pause);
      window.removeEventListener('pageshow', restore);
      document.removeEventListener('visibilitychange', handleVisibility);
      pause();
    };
  }, [round]);

  async function start(kind: GameKind, level?: Level, topic?: string) {
    if (ongoing.current) return;
    const controller = new AbortController();
    ongoing.current = controller;
    setBusy(true);
    setError('');
    const scope = gameScope(kind, level, topic);
    const saved = savedGame(userId, scope);
    try {
      let value: Round | undefined;
      if (saved) {
        try { value = await loadGame(saved, token, controller.signal); }
        catch (failure) {
          if (!(failure instanceof ApiError) || ![404, 409].includes(failure.status)) throw failure;
          removeGame(userId, saved);
        }
      }
      value ??= await api<Round>('/games', {
        token, method: 'POST', signal: controller.signal, body: { gameType: kind, cefrLevel: level, topic },
      });
      if (controller.signal.aborted) return;
      rememberGame(userId, scope, value);
      setActive({ path, round: value });
      setRoundUrl(value.id);
      window.scrollTo(0, 0);
    } catch (failure) {
      if (!controller.signal.aborted) {
        if (failure instanceof ApiError && failure.status === 409) {
          setError(kind === 'mistake_words' ? 'Hozir qayta ishlash uchun xatolar yo‘q.' : 'Bu mashq uchun lug‘atda mos material yetarli emas.');
        } else report(failure);
      }
    } finally {
      if (ongoing.current === controller) { ongoing.current = null; setBusy(false); }
    }
  }

  function close() {
    ongoing.current?.abort();
    ongoing.current = null;
    setActive(undefined);
    setBusy(false);
    setError('');
    if (queryId) setRoundUrl();
  }

  const restoring = Boolean(roundId && !round);
  return { round, busy: busy || restoring, restoring, error, start, close };
}
