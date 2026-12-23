<script lang="ts">
	import type { SiteContent } from '$lib/content';
	import { bandStack, BAND_TEXT } from '$lib/bands';
	import ArrowRight from 'phosphor-svelte/lib/ArrowRight';
	import Plus from 'phosphor-svelte/lib/Plus';

	let { content }: { content: SiteContent } = $props();

	let platforms = $derived(content.platforms.items);
	/* 104 units for the largest environment, every other bar follows from it. */
	let bars = $derived(
		bandStack(
			platforms.map((platform) => platform.users),
			{ perUser: 104 / 15000, top: 0, bend: 0, gaps: [] }
		)
	);
</script>

<!--
	Native disclosures that share a name, so the browser keeps one open at a
	time. Keyboard, screen readers, find in page and a load without JavaScript
	all work without anything being wired up here.
-->
<section id="platforms" class="platforms">
	<div class="wrap head">
		<h2 class="section-head">{content.platforms.title}</h2>
		<p>{content.platforms.intro}</p>
	</div>

	<div class="list">
		{#each platforms as platform, i (platform.slug)}
			<details
				name="platform"
				open={i === 0}
				style="--band: var(--color-{platform.band}); --on: {BAND_TEXT[
					platform.band
				]}; --bar: {bars[i].width}"
			>
				<summary>
					<span class="bar" aria-hidden="true"></span>
					<div class="wrap row">
						<span class="scale"
							><span class="figure">{platform.scaleValue}</span>
							<span class="unit">{platform.scaleLabel}</span></span
						>
						<h3 class="name">{platform.name}</h3>
						<span class="period">{platform.period}</span>
						<span class="sign" aria-hidden="true"><Plus size={26} weight="bold" /></span>
					</div>
				</summary>
				<div class="wrap panel">
					<div class="lead">
						<p class="summary">{platform.summary}</p>
						<p class="task">{platform.task}</p>
						<a class="action" href="/projekte/{platform.slug}"
							>{content.platforms.cta}<ArrowRight size={18} weight="bold" aria-hidden="true" /></a
						>
					</div>
					<ul class="stack">
						{#each platform.stack as tech (tech)}
							<li>{tech}</li>
						{/each}
					</ul>
				</div>
			</details>
		{/each}
	</div>
</section>

<style>
	.platforms {
		padding-block: var(--section) 0;
		background: var(--color-white);
	}
	.head {
		display: grid;
		gap: 1rem;
		margin-bottom: clamp(2rem, 4vw, 3.5rem);
	}
	.head p {
		max-width: 46ch;
		font-size: 1.125rem;
		line-height: 1.5;
	}

	details {
		overflow: hidden;
		background: var(--band);
		--focus: var(--color-night);
	}
	summary {
		display: block;
		cursor: pointer;
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary:focus-visible {
		outline-offset: -4px;
	}
	details[open] {
		--focus: var(--on);
	}

	/* The bar is the band seen from the side: its height is the user count. */
	.bar {
		display: block;
		height: calc(var(--bar) * 1px);
		background: var(--band);
		transition: height 320ms var(--ease-out-strong);
	}
	details[open] .bar {
		height: 0;
	}

	.row {
		position: relative;
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 0.15rem 1rem;
		align-items: baseline;
		padding-block: 1.25rem 1.5rem;
		color: var(--color-night);
	}
	/* White sits behind the row only while the band is closed. */
	.row::before {
		position: absolute;
		z-index: 0;
		inset: 0 -100vw;
		content: '';
		background: var(--color-white);
		transition: opacity 200ms ease;
	}
	.row > * {
		position: relative;
	}
	details[open] .row {
		color: var(--on);
	}
	details[open] .row::before {
		opacity: 0;
	}

	.scale {
		display: flex;
		gap: 0.5rem;
		align-items: baseline;
	}
	.scale .figure {
		font-size: clamp(2.25rem, 3.6vw, 3.25rem);
		line-height: 1;
		transform-origin: left bottom;
		transition: font-size 320ms var(--ease-out-strong);
	}
	details[open] .scale .figure {
		font-size: clamp(3.5rem, 6.4vw, 6rem);
	}
	.unit,
	.period {
		font-size: 1.0625rem;
		font-weight: 500;
		font-variant-numeric: tabular-nums;
	}
	.name {
		grid-column: 1 / -1;
		font-size: clamp(1.25rem, 1.9vw, 1.625rem);
		font-weight: 700;
		line-height: 1.2;
		letter-spacing: -0.015em;
	}
	.period {
		grid-column: 1 / -1;
	}
	.sign {
		grid-row: 1;
		grid-column: 2;
		align-self: center;
		transition: rotate 260ms var(--ease-out-strong);
	}
	details[open] .sign {
		rotate: 45deg;
	}
	@media (hover: hover) and (pointer: fine) {
		details:not([open]) summary:hover .bar {
			height: calc(var(--bar) * 1px + 12px);
		}
	}

	.panel {
		display: grid;
		gap: 2rem;
		padding-block: 0.5rem 2.75rem;
		color: var(--on);
	}
	.summary {
		max-width: 30ch;
		font-size: clamp(1.375rem, 2.1vw, 1.875rem);
		font-weight: 700;
		line-height: 1.18;
		letter-spacing: -0.015em;
	}
	.task {
		max-width: 58ch;
		margin-block: 1rem 1.75rem;
		font-size: 1.125rem;
		line-height: 1.5;
	}
	.panel .action {
		--action: var(--color-white);
		--on-action: var(--color-night);
	}
	.stack {
		font-size: 1.0625rem;
		font-weight: 500;
		line-height: 1.75;
	}

	@supports selector(::details-content) {
		details::details-content {
			block-size: 0;
			overflow: clip;
			transition:
				block-size 380ms var(--ease-out-strong),
				content-visibility 380ms allow-discrete;
		}
		details[open]::details-content {
			block-size: auto;
		}
	}

	@media (min-width: 1024px) {
		.head {
			grid-template-columns: minmax(0, 1fr) minmax(0, 0.8fr);
			align-items: end;
		}
		.row {
			grid-template-columns: 24rem minmax(0, 1fr) 13rem 2rem;
			gap: 2rem;
			align-items: baseline;
		}
		.name {
			grid-row: 1;
			grid-column: 2;
		}
		.period {
			grid-row: 1;
			grid-column: 3;
		}
		.sign {
			grid-row: 1;
			grid-column: 4;
		}
		details[open] .row {
			padding-top: 2rem;
		}
		details[open] .scale {
			flex-direction: column;
			gap: 0;
		}
		.panel {
			grid-template-columns: 24rem minmax(0, 1fr) 17rem;
			gap: 2rem;
		}
		.lead {
			grid-column: 2;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.bar,
		.sign,
		.scale .figure,
		.row::before,
		details::details-content {
			transition: none;
		}
	}
</style>
