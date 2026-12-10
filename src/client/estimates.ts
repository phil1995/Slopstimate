import type { RoomSnapshot } from '../shared/protocol';

interface EstimationSummary {
  mean: number | null;
  count: number;
  disagreement: 'Low' | 'Medium' | 'High' | null;
  votes: { vote: string; count: number; label: string }[];
}

function numericEstimate(vote: string): number | null {
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(vote)) return null;
  const value = Number(vote);
  return Number.isFinite(value) ? value : null;
}

const pointFormat = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 16,
});
const averageFormat = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 2,
});
const countFormat = new Intl.NumberFormat();

export function formatEstimate(vote: string): string {
  const value = numericEstimate(vote);
  return value === null || Math.abs(value) > Number.MAX_SAFE_INTEGER
    ? vote
    : pointFormat.format(value);
}

export const formatAverage = (value: number): string =>
  averageFormat.format(value);
export const formatVoteCount = (value: number): string =>
  countFormat.format(value);

export function hasFullAgreement(room: RoomSnapshot): boolean {
  if (!room.revealed) return false;
  const participants = room.members.filter(
    (member) => member.connected || member.voted,
  );
  const vote = participants[0]?.vote;
  return (
    participants.length >= 2 &&
    typeof vote === 'string' &&
    vote !== '?' &&
    participants.every((member) => member.vote === vote)
  );
}

export function summarizeEstimates(
  room: RoomSnapshot | null,
): EstimationSummary | null {
  if (!room?.revealed) return null;
  const counts = new Map<string, number>();
  const estimates = room.members.flatMap((member) => {
    if (typeof member.vote !== 'string') return [];
    counts.set(member.vote, (counts.get(member.vote) ?? 0) + 1);
    const value = numericEstimate(member.vote);
    return value === null ? [] : [value];
  });
  const mean = estimates.length
    ? estimates.reduce((sum, value) => sum + value, 0) / estimates.length
    : null;
  let disagreement: EstimationSummary['disagreement'] = null;
  if (mean !== null) {
    const deviation = Math.sqrt(
      estimates.reduce((sum, value) => sum + (value - mean) ** 2, 0) /
        estimates.length,
    );
    // Relative spread: identical values (including all zero) have no disagreement.
    const spread = deviation === 0 ? 0 : deviation / Math.abs(mean);
    disagreement = spread <= 0.25 ? 'Low' : spread <= 0.5 ? 'Medium' : 'High';
  }
  const choices = [...new Set([...room.deck, ...counts.keys()])];
  return {
    mean,
    count: estimates.length,
    disagreement,
    votes: choices.flatMap((vote) => {
      const count = counts.get(vote);
      if (!count) return [];
      const label =
        vote === '?'
          ? `${formatVoteCount(count)} skipped ${count === 1 ? 'vote' : 'votes'}`
          : `${formatVoteCount(count)} ${count === 1 ? 'vote' : 'votes'} for ${formatEstimate(vote)}${numericEstimate(vote) === null ? '' : ' points'}`;
      return [{ vote, count, label }];
    }),
  };
}
