<script lang="ts">
	import type { SiteContent } from '$lib/content';
	import CaretDown from 'phosphor-svelte/lib/CaretDown';

	let { content }: { content: SiteContent } = $props();

	/*
		Stored oldest first and read that way on purpose. The arc only works
		forwards: purchasing, then school, then infrastructure. The line turns at
		the second-chance Abitur and gains one band with every step in IT. The
		bands stand for the path, not for a quantity, so nothing labels them.
	*/
	let stations = $derived(content.career.stations);

	/** One band per IT step, in the order they join. */
	const GROWTH: Record<string, string> = {
		lmu: 'yellow',
		itfactum: 'green',
		kurzgesagt: 'sky',
		provectus: 'blue'
	};
	/** Lanes of the vertical drawing on small screens, left edge and width. */
	const LANES: Record<string, [number, number]> = {
		blue: [0, 14],
		sky: [14, 8],
		green: [22, 11],
		yellow: [33, 8]
	};
	/** The one company name longer than its column gets a place to break. */
	const softBreak = (name: string) => name.replace('notebooksbilliger', 'notebooks\u00adbilliger');
	const joined = (index: number) =>
		stations
			.slice(0, index + 1)
			.map((station) => GROWTH[station.id])
			.filter(Boolean);
</script>

<section id="career" class="career">
	<div class="wrap head">
		<h2 class="section-head">{content.career.title}</h2>
		<p>{content.career.intro}</p>
	</div>

	<div class="wrap">
		<!--
			Eight columns of 166 units, the same eight the stations stand in, so a
			band always starts above the station that added it. The drawing runs
			off both edges of the page.
		-->
		<svg class="line" viewBox="0 0 1328 290" aria-hidden="true" data-layout-check="ignore">
			<path
				d="M-2000 280H500L640 140H3328"
				fill="none"
				stroke="var(--color-orange)"
				stroke-width="10"
			/>
			<path d="M664 145H3328V167H686Z" fill="var(--color-yellow)" />
			<path d="M830 167H3328V201H864Z" fill="var(--color-green)" />
			<path d="M996 201H3328V225H1020Z" fill="var(--color-sky)" />
			<path d="M1162 135L1282 15H3328V135Z" fill="var(--color-blue)" />
		</svg>

		<ol class="stations">
			{#each stations as station, i (station.id)}
				<li class="station" data-track={station.track}>
					<span class="track" aria-hidden="true">
						{#if station.id === 'bos'}
							<svg class="turn" viewBox="0 0 48 48"
								><path d="M3 0V6L44 47V48" fill="none" stroke="var(--color-orange)" stroke-width="6" /></svg
							>
							<span class="lane" style="--x: 41px; --w: 6px; --lane: var(--color-orange)" data-after
							></span>
						{:else}
							<span
								class="lane"
								style="--x: {station.track === 'it' ? 41 : 0}px; --w: 6px; --lane: var(--color-orange)"
							></span>
						{/if}
						{#each joined(i) as lane (lane)}
							<span
								class="lane"
								class:joins={GROWTH[station.id] === lane}
								style="--x: {LANES[lane][0]}px; --w: {LANES[lane][1]}px; --lane: var(--color-{lane})"
							></span>
						{/each}
					</span>
					<details name="station" open={i === stations.length - 1}>
						<summary>
							<span class="figure year">{station.year}</span>
							<h3 class="company">{softBreak(station.company)}</h3>
							<span class="caret" aria-hidden="true"><CaretDown size={18} weight="bold" /></span>
						</summary>
						<div class="detail">
							<div>
								<p class="role">{station.role}</p>
								<p class="period">{station.period}</p>
								<p class="summary">{station.summary}</p>
							</div>
							{#if station.bullets.length > 1}
								<div>
									<h4 class="tasks">{content.career.detail}</h4>
									<ul>
										{#each station.bullets as bullet (bullet)}
											<li class="rule-item">{bullet}</li>
										{/each}
									</ul>
								</div>
							{/if}
						</div>
					</details>
				</li>
			{/each}
		</ol>
	</div>
</section>

<style>
	.career {
		position: relative;
		overflow: hidden;
		padding-block: var(--section);
		background: var(--color-white);
	}
	.head {
		display: grid;
		gap: 1.25rem;
	}
	.head p {
		max-width: 52ch;
		font-size: 1.125rem;
		line-height: 1.5;
	}
	.line {
		display: none;
	}

	.stations {
		margin-top: 2.5rem;
	}
	.station {
		position: relative;
		padding-left: 4.5rem;
	}
	.track {
		position: absolute;
		inset: 0 auto 0 0;
		width: 48px;
	}
	.lane {
		position: absolute;
		top: 0;
		bottom: 0;
		left: var(--x);
		width: var(--w);
		background: var(--lane);
	}
	/* A band joins with a 45 degree cut, like every other end on the page. */
	.lane.joins {
		top: 1.6rem;
		clip-path: polygon(0 0, 100% var(--w), 100% 100%, 0 100%);
	}
	.turn {
		position: absolute;
		top: 0;
		left: 0;
		display: block;
		width: 48px;
		height: 48px;
	}
	.lane[data-after] {
		top: 47px;
	}

	summary {
		display: grid;
		min-height: 4.5rem;
		grid-template-columns: 1fr auto;
		gap: 0 1rem;
		align-items: center;
		padding-block: 0.9rem;
		cursor: pointer;
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	.year {
		font-size: 2.25rem;
		line-height: 1;
	}
	.company {
		grid-column: 1;
		margin-top: 0.25rem;
		font-size: 1.0625rem;
		font-weight: 600;
		line-height: 1.3;
	}
	.caret {
		grid-row: 1 / 3;
		grid-column: 2;
		transition: transform 220ms var(--ease-out-strong);
	}
	details[open] .caret {
		transform: rotate(180deg);
	}

	.detail {
		display: grid;
		gap: 1.25rem;
		padding-bottom: 1.75rem;
		font-size: 1.0625rem;
		line-height: 1.5;
	}
	.role {
		font-size: 1.25rem;
		font-weight: 700;
		line-height: 1.25;
	}
	.period {
		margin-top: 0.25rem;
		font-weight: 500;
		font-variant-numeric: tabular-nums;
	}
	.summary {
		max-width: 58ch;
		margin-top: 0.75rem;
	}
	.tasks {
		font-weight: 700;
	}
	.detail ul {
		display: grid;
		gap: 0.4rem;
		max-width: 66ch;
		margin-top: 0.5rem;
	}

	@supports selector(::details-content) {
		details::details-content {
			block-size: 0;
			overflow: clip;
			transition:
				block-size 320ms var(--ease-out-strong),
				content-visibility 320ms allow-discrete;
		}
		details[open]::details-content {
			block-size: auto;
		}
	}

	@media (min-width: 1024px) {
		.head {
			grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr);
			align-items: end;
		}
		.line {
			display: block;
			width: 100%;
			margin-top: 1rem;
			overflow: visible;
		}
		.stations {
			position: relative;
			display: grid;
			grid-template-columns: repeat(8, minmax(0, 1fr));
			margin-top: 0.75rem;
			/* Room for the open station, which spans the full width below. */
			padding-bottom: clamp(19.5rem, 35.5rem - 21.875vw, 21.5rem);
		}
		.station {
			position: static;
			padding-left: 0;
		}
		.track {
			display: none;
		}
		summary {
			display: block;
			height: 100%;
			padding: 0.75rem 1rem 1rem 0;
		}
		details {
			height: 100%;
		}
		.year {
			display: block;
			font-size: clamp(2rem, 3vw, 2.75rem);
		}
		.company {
			margin-top: 0.4rem;
			font-size: clamp(0.875rem, 1.12vw, 1rem);
			hyphens: auto;
		}
		.caret {
			display: flex;
			width: fit-content;
			margin-top: 0.5rem;
		}
		details[open] summary {
			color: var(--color-blue);
		}
		.detail {
			position: absolute;
			right: 0;
			bottom: 0;
			left: 0;
			height: clamp(18.5rem, 34.5rem - 21.875vw, 20.5rem);
			grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr);
			gap: 3rem;
			align-content: start;
			padding: 1.75rem 0 0;
			animation: detail-in 280ms var(--ease-out-strong);
		}
		.role {
			font-size: 1.625rem;
			letter-spacing: -0.02em;
		}
		@supports selector(::details-content) {
			details::details-content {
				overflow: visible;
				transition: none;
			}
		}

		/* The reader draws the line by scrolling. Without support it simply is there. */
		@supports (animation-timeline: view()) {
			@media (prefers-reduced-motion: no-preference) {
				.line {
					animation: line-in linear both;
					animation-timeline: view();
					animation-range: entry 40% cover 55%;
				}
			}
		}
	}

	@keyframes line-in {
		from {
			clip-path: inset(-40% 100% -40% -100vw);
		}
		to {
			clip-path: inset(-40% -100vw -40% -100vw);
		}
	}
	@keyframes detail-in {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.caret,
		details::details-content {
			transition: none;
		}
		.detail {
			animation: none;
		}
	}
</style>
