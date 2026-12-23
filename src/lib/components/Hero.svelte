<script lang="ts">
	import type { SiteContent } from '$lib/content';
	import { bandStack, BAND_TEXT } from '$lib/bands';
	import CvButton from './CvButton.svelte';
	import ArrowRight from 'phosphor-svelte/lib/ArrowRight';

	let { content }: { content: SiteContent } = $props();

	let platforms = $derived(content.platforms.items);
	let users = $derived(platforms.map((platform) => platform.users));
	let nameWords = $derived(content.hero.name.split(' '));

	/*
		Two drawings of the same bands, one per orientation. Both keep the widths
		in proportion; only the scale, the bend and the free space differ. CSS
		shows one of them, so the choice needs no script.
	*/
	let wide = $derived(
		bandStack(users, { perUser: 260 / 15000, top: 404, bend: 800, gaps: [0, 0, 36, 36] })
	);
	let tall = $derived(
		bandStack(users, { perUser: 130 / 15000, top: 398, bend: 262, gaps: [0, 0, 30, 30] })
	);

	/** "ca. 7.000" and "~7,000" carry their caveat in the list, not on the band. */
	const bare = (value: string) => value.replace(/^(ca\.\s*|~)/, '');
</script>

<section id="top" class="hero" data-layout-check="ignore">
	<svg class="bands is-wide" viewBox="0 0 1440 900" aria-hidden="true">
		{#each wide as band, i (platforms[i].slug)}
			<path
				d={band.path}
				stroke="var(--color-{platforms[i].band})"
				stroke-width={band.width}
				pathLength="1"
				style="--i: {i}"
			/>
		{/each}
	</svg>
	<svg class="bands is-tall" viewBox="0 0 390 740" aria-hidden="true">
		{#each tall as band, i (platforms[i].slug)}
			<path
				d={band.path}
				stroke="var(--color-{platforms[i].band})"
				stroke-width={band.width}
				pathLength="1"
				style="--i: {i}"
			/>
		{/each}
	</svg>

	<div class="intro">
		<h1>
			{#each nameWords as word (word)}<span>{word}</span>{' '}{/each}
		</h1>
		<p class="role">{content.hero.role}</p>
		<p class="positioning">{content.hero.positioning}</p>
	</div>

	<ul class="labels">
		{#each platforms as platform, i (platform.slug)}
			<li>
				<a
					href="/projekte/{platform.slug}"
					class="label"
					class:is-thin={platform.users < 2000}
					data-band={platform.band}
					style="--wide-y: {wide[i].top}; --wide-h: {wide[i].width}; --tall-y: {tall[i]
						.top}; --tall-h: {tall[i].width}; --i: {i}; --on: {BAND_TEXT[platform.band]}"
				>
					<span class="figure value">{bare(platform.scaleValue)}</span>
					<span class="what"
						><span class:sr-only={i > 0}>{platform.scaleLabel},&nbsp;</span>{platform.shortName}<span
							class="go"
							aria-hidden="true"><ArrowRight weight="bold" /></span
						></span
					>
				</a>
			</li>
		{/each}
	</ul>

	<div class="actions">
		<a href="#contact" class="action">{content.hero.ctaContact}</a>
		<CvButton
			href={content.cv.href}
			label={content.hero.ctaCv}
			confirmLabel={content.cv.started}
			class="action hero-cv"
		/>
	</div>
</section>

<style>
	/*
		Everything in the hero is measured in one unit, `--u`, the size of one
		drawing unit on screen. Type, bands and gaps scale together, so a label
		can never drift off its band. The unit follows whichever is tighter, the
		width or the height of the window.
	*/
	.hero {
		--u: max(0.92px, min(100vw / 390, (100svh - 52px) / 740));
		position: relative;
		height: calc(740 * var(--u));
		overflow: hidden;
		background: var(--color-sky);
	}

	.bands {
		position: absolute;
		top: 0;
		right: 0;
		overflow: visible;
	}
	.bands.is-tall {
		width: calc(390 * var(--u));
		height: calc(740 * var(--u));
	}
	.bands.is-wide {
		display: none;
		width: calc(1440 * var(--u));
		height: calc(900 * var(--u));
	}
	.bands path {
		fill: none;
		stroke-linejoin: miter;
		animation: draw 1100ms calc(var(--i) * 90ms) cubic-bezier(0.5, 0, 0.1, 1) backwards;
	}

	.intro,
	.labels,
	.actions {
		position: absolute;
		left: 0;
		padding-left: max(var(--gutter), env(safe-area-inset-left));
	}

	.intro {
		top: calc(76 * var(--u));
		width: 100%;
		padding-right: var(--gutter);
	}
	h1 {
		margin-left: -0.05em;
		font-size: calc(70 * var(--u));
		font-weight: 700;
		line-height: 0.9;
		letter-spacing: -0.045em;
	}
	h1 span {
		display: block;
	}
	.role {
		margin-top: calc(16 * var(--u));
		font-size: calc(17 * var(--u));
		font-weight: 700;
		line-height: 1.25;
	}
	.positioning {
		max-width: calc(255 * var(--u));
		margin-top: calc(5 * var(--u));
		font-size: calc(16 * var(--u));
		font-weight: 500;
		line-height: 1.3;
	}

	.label {
		position: absolute;
		top: calc(var(--tall-y) * var(--u));
		left: 0;
		display: flex;
		width: calc(100vw - 100 * var(--u));
		height: calc(var(--tall-h) * var(--u));
		flex-direction: column;
		justify-content: center;
		padding-left: var(--gutter);
		color: var(--on);
		white-space: nowrap;
	}
	.label .value {
		font-size: calc(72 * var(--u));
		line-height: 0.92;
		letter-spacing: -0.05em;
	}
	.label .what {
		display: inline-flex;
		align-items: center;
		font-size: calc(15 * var(--u));
		font-weight: 600;
		line-height: 1.3;
	}
	.label[data-band='green'] {
		flex-direction: row;
		gap: calc(12 * var(--u));
		align-items: baseline;
		justify-content: flex-start;
		align-content: center;
		padding-top: calc(8 * var(--u));
	}
	.label[data-band='green'] .value {
		font-size: calc(46 * var(--u));
		line-height: 1;
	}
	/* Too thin to write on, so the label stands on top of its band. */
	.label.is-thin {
		top: calc((var(--tall-y) - 30) * var(--u));
		flex-direction: row;
		gap: 0.5em;
		align-items: center;
		justify-content: flex-start;
		height: calc((var(--tall-h) + 30) * var(--u));
		padding-bottom: calc(var(--tall-h) * var(--u));
		color: var(--color-night);
	}
	.label.is-thin .value {
		font-size: calc(17 * var(--u));
		letter-spacing: -0.02em;
	}
	.label:focus-visible {
		outline-color: var(--on);
		outline-offset: -5px;
	}
	.label.is-thin:focus-visible {
		outline-color: var(--color-night);
	}

	.go {
		display: inline-flex;
		margin-left: 0.45em;
		transition: transform 200ms var(--ease-out-strong);
	}
	.label:focus-visible .go {
		transform: translateX(0.35em);
	}
	@media (hover: hover) and (pointer: fine) {
		.label:hover .go {
			transform: translateX(0.35em);
		}
	}

	.actions {
		bottom: calc(22 * var(--u));
		display: flex;
		gap: 0.5rem;
		width: 100%;
		padding-right: var(--gutter);
		--action: var(--color-white);
		--on-action: var(--color-night);
	}
	.actions > :global(a) {
		flex: 1 1 auto;
		padding-inline: 0.25rem;
		font-size: 0.9375rem;
		white-space: nowrap;
	}
	.actions > :global(.hero-cv) {
		--action: var(--color-night);
		--on-action: var(--color-white);
	}

	@media (min-width: 600px) {
		.actions > :global(a) {
			flex: 0 0 auto;
			padding-inline: 1.25rem;
			font-size: 1rem;
		}
	}

	@media (min-width: 1024px) {
		.hero {
			--u: max(0.68px, min(100vw / 1440, (100svh - 52px) / 924));
			height: calc(924 * var(--u));
		}
		.bands.is-tall {
			display: none;
		}
		.bands.is-wide {
			display: block;
		}
		.intro {
			top: calc(92 * var(--u));
			width: auto;
		}
		h1 {
			font-size: calc(122 * var(--u));
		}
		.role {
			margin-top: calc(18 * var(--u));
			font-size: calc(23 * var(--u));
		}
		.positioning {
			max-width: none;
			margin-top: calc(3 * var(--u));
			font-size: calc(22 * var(--u));
		}
		.label {
			top: calc(var(--wide-y) * var(--u));
			width: calc(100vw - 640 * var(--u));
			height: calc(var(--wide-h) * var(--u));
		}
		.label .value {
			margin-left: -0.04em;
			font-size: calc(186 * var(--u));
			line-height: 0.95;
		}
		.label .what {
			font-size: calc(24 * var(--u));
		}
		.label[data-band='green'] {
			gap: calc(24 * var(--u));
			padding-top: 0;
		}
		.label[data-band='green'] .value {
			font-size: calc(100 * var(--u));
			line-height: calc(121 * var(--u));
		}
		.label.is-thin {
			top: calc((var(--wide-y) - 36) * var(--u));
			height: calc((var(--wide-h) + 36) * var(--u));
			padding-bottom: calc(var(--wide-h) * var(--u));
		}
		.label.is-thin .value {
			margin-left: 0;
			font-size: calc(24 * var(--u));
		}
		.actions {
			right: 0;
			bottom: calc(18 * var(--u));
			left: auto;
			width: auto;
			flex-direction: column;
			gap: 0.375rem;
			padding-left: 0;
		}
		/* Sized with the drawing, so the pair always fits under the last band. */
		.actions > :global(a) {
			min-height: clamp(2.75rem, 50 * var(--u), 3.25rem);
			padding: 0 calc(18 * var(--u));
			font-size: clamp(0.875rem, 17 * var(--u), 1.0625rem);
		}
	}

	@keyframes draw {
		from {
			stroke-dasharray: 1;
			stroke-dashoffset: 1;
		}
		to {
			stroke-dasharray: 1;
			stroke-dashoffset: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.bands path {
			animation: none;
		}
		.go {
			transition: none;
		}
	}
</style>
