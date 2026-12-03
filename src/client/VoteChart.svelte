<script lang="ts">
  import { formatEstimate, formatVoteCount } from './estimates';
  let {
    deck,
    votes,
  }: {
    deck: string[];
    votes: { vote: string; count: number; label: string }[];
  } = $props();

  const estimateVotes = $derived(votes.filter(({ vote }) => vote !== '?'));
  const counts = $derived(
    new Map(estimateVotes.map((vote) => [vote.vote, vote.count])),
  );
  const choices = $derived(
    [
      ...new Set([...deck.filter((vote) => vote !== '?'), ...counts.keys()]),
    ].map((vote) => ({
      vote,
      label: formatEstimate(vote),
      count: counts.get(vote) ?? 0,
    })),
  );
  const highestCount = $derived(Math.max(1, ...counts.values()));
  const step = $derived(Math.ceil(highestCount / 4));
  const ceiling = $derived(Math.ceil(highestCount / step) * step);
  const ticks = $derived(
    Array.from(
      { length: ceiling / step + 1 },
      (_, index) => ceiling - index * step,
    ),
  );
  const xLabel = $derived(
    deck.every((vote) => vote === '?' || Number.isFinite(Number(vote)))
      ? 'Story points'
      : 'Estimates',
  );
</script>

{#if estimateVotes.length}
  <div
    class="vote-chart"
    role="img"
    aria-label={`Votes by ${xLabel.toLowerCase()}. ${estimateVotes.map((vote) => vote.label).join('; ')}.`}
  >
    <div class="vote-chart-y-label" aria-hidden="true">Votes</div>
    <div class="vote-chart-grid" aria-hidden="true">
      <div class="vote-chart-ticks">
        {#each ticks as tick (tick)}
          <span>{formatVoteCount(tick)}</span>
        {/each}
      </div>
      <div class="vote-chart-scroll">
        <div
          class="vote-chart-columns"
          class:long-labels={choices.some(({ label }) => label.length > 4)}
        >
          {#each choices as { vote, label, count } (vote)}
            {@const height = (count / ceiling) * 100}
            <div class="vote-chart-column">
              <svg width="100%" aria-hidden="true">
                {#each ticks as tick (tick)}
                  {@const y = `${100 - (tick / ceiling) * 100}%`}
                  <line x1="0" x2="100%" y1={y} y2={y} />
                {/each}
                {#if count}
                  <rect
                    x="22%"
                    y={`${100 - height}%`}
                    width="56%"
                    height={`${height}%`}
                    rx="3"
                  />
                  <text
                    x="50%"
                    y={`${100 - height}%`}
                    dy="-5"
                    text-anchor="middle">{count}</text
                  >
                {/if}
              </svg>
              <span class="vote-chart-category">{label}</span>
            </div>
          {/each}
        </div>
      </div>
    </div>
    <div class="vote-chart-x-label" aria-hidden="true">{xLabel}</div>
  </div>
{:else}
  <p class="empty-summary">
    {votes.length ? 'No estimates to chart.' : 'No votes yet.'}
  </p>
{/if}
