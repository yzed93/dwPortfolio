<script lang="ts">
	import { langState } from '$lib/state/lang.svelte';
	import { contentFor, platformFor } from '$lib/content';
	import { BAND_TEXT } from '$lib/bands';
	import ArrowLeft from 'phosphor-svelte/lib/ArrowLeft';
	import ArrowRight from 'phosphor-svelte/lib/ArrowRight';

	let { data } = $props();

	let content = $derived(contentFor(langState.current));
	// The slug is validated in the load function, so a miss here is impossible;
	// the fallback only exists to keep the type honest.
	let platform = $derived(platformFor(langState.current, data.slug) ?? content.platforms.items[0]);
	let labels = $derived(content.caseStudy);

	let next = $derived(
		content.platforms.items[
			(content.platforms.items.findIndex((item) => item.slug === platform.slug) + 1) %
				content.platforms.items.length
		]
	);

	const SITE_URL = 'https://dennis.wiredu.cloud';
	let canonical = $derived(`${SITE_URL}/projekte/${platform.slug}`);
	let title = $derived(`${platform.name} - ${content.hero.name}`);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={platform.summary} />
	<link rel="canonical" href={canonical} />
	<meta property="og:type" content="article" />
	<meta property="og:site_name" content="Dennis Wiredu" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={platform.summary} />
	<meta property="og:locale" content={langState.current === 'de' ? 'de_DE' : 'en_US'} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content="{SITE_URL}/images/portfolio-og.jpg" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={platform.summary} />
</svelte:head>

<article style="--band: var(--color-{platform.band}); --on: {BAND_TEXT[platform.band]}">
	<header class="head">
		<!--
			The platform's own band, drawn once more: in from the left, then up and
			out. Everything a reader checks before reading on stands inside it.
		-->
		<svg class="turn" viewBox="0 0 400 400" aria-hidden="true"
			><path d="M0 0H400V0L0 400Z" /></svg
		>
		<div class="wrap">
			<a href="/#platforms" class="back"><ArrowLeft size={18} weight="bold" />{labels.back}</a>
			<p class="scale">
				<span class="figure">{platform.scaleValue}</span>
				<span class="unit">{platform.scaleLabel}</span>
			</p>
			<h1>{platform.name}</h1>
			<dl>
				<div>
					<dt>{labels.period}</dt>
					<dd>{platform.period}</dd>
				</div>
				<div>
					<dt>{labels.sector}</dt>
					<dd>{platform.sector}</dd>
				</div>
			</dl>
		</div>
	</header>

	<div class="wrap content">
		<div class="story">
			<section>
				<h2 class="section-head-quiet">{labels.context}</h2>
				<p>{platform.context}</p>
			</section>
			<section>
				<h2 class="section-head-quiet">{labels.task}</h2>
				<p>{platform.task}</p>
			</section>
			<section>
				<h2 class="section-head-quiet">{labels.work}</h2>
				<ul>
					{#each platform.work as item (item)}
						<li class="rule-item">{item}</li>
					{/each}
				</ul>
			</section>
			<section class="outcome">
				<h2 class="section-head-quiet">{labels.outcome}</h2>
				<p>{platform.outcome}</p>
			</section>
		</div>

		<aside>
			<h2 class="section-head-quiet">{labels.stack}</h2>
			<ul>
				{#each platform.stack as tech (tech)}
					<li>{tech}</li>
				{/each}
			</ul>
		</aside>
	</div>

	<!-- Somewhere to go next, so the page is not a dead end. -->
	<nav aria-label={content.platforms.title}>
		<a
			href="/projekte/{next.slug}"
			class="next"
			style="--band: var(--color-{next.band}); --on: {BAND_TEXT[next.band]}"
		>
			<span class="wrap">
				<span class="figure">{next.scaleValue}</span>
				<span class="next-name">{next.name}</span>
				<span class="next-arrow" aria-hidden="true"><ArrowRight size={32} weight="bold" /></span>
			</span>
		</a>
	</nav>
</article>

<style>
	.head {
		position: relative;
		overflow: hidden;
		padding-block: clamp(6rem, 9vw, 8rem) clamp(2.5rem, 4vw, 3.5rem);
		background: var(--color-sky);
		color: var(--on);
		--focus: var(--on);
	}
	.head::before {
		position: absolute;
		inset: 0 30vw 0 0;
		content: '';
		background: var(--band);
	}
	/* The band ends in a 45 degree cut that the square drawing keeps exact. */
	.turn {
		position: absolute;
		top: 0;
		left: calc(70vw - 1px);
		height: 100%;
		aspect-ratio: 1;
	}
	.turn path {
		fill: var(--band);
	}
	.head .wrap {
		position: relative;
	}
	.back {
		display: inline-flex;
		min-height: 2.75rem;
		gap: 0.6rem;
		align-items: center;
		font-weight: 700;
	}
	.back:hover {
		text-decoration: underline;
		text-decoration-thickness: 3px;
		text-underline-offset: 0.3em;
	}
	.scale {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1rem;
		align-items: baseline;
		margin-top: 1rem;
	}
	.scale .figure {
		margin-left: -0.03em;
		font-size: clamp(4rem, 13vw, 12rem);
		line-height: 0.95;
		letter-spacing: -0.05em;
	}
	.unit {
		font-size: clamp(1.25rem, 2vw, 1.75rem);
		font-weight: 600;
	}
	h1 {
		max-width: 20ch;
		margin-top: 1rem;
		font-size: clamp(1.75rem, 3.6vw, 3.25rem);
		font-weight: 700;
		line-height: 1.05;
		letter-spacing: -0.03em;
	}
	dl {
		display: grid;
		gap: 1rem 3rem;
		margin-top: 1.75rem;
		font-size: 1.0625rem;
	}
	dt {
		font-weight: 500;
	}
	dd {
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	.content {
		display: grid;
		gap: 3rem;
		padding-block: var(--section);
		font-size: 1.125rem;
		line-height: 1.55;
	}
	.story {
		display: grid;
		gap: 2.75rem;
	}
	.story p,
	.story ul {
		max-width: 64ch;
		margin-top: 0.75rem;
	}
	.story ul {
		display: grid;
		gap: 0.65rem;
	}
	.outcome {
		padding: clamp(1.5rem, 3vw, 2.5rem);
		background: var(--band);
		color: var(--on);
		font-weight: 600;
	}
	aside ul {
		margin-top: 0.75rem;
		font-weight: 500;
		line-height: 1.8;
	}

	.next {
		display: block;
		background: var(--band);
		color: var(--on);
		--focus: var(--on);
	}
	.next:focus-visible {
		outline-offset: -6px;
	}
	.next .wrap {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 0.25rem 1.5rem;
		align-items: center;
		padding-block: 2rem;
	}
	.next .figure {
		font-size: clamp(2.5rem, 5vw, 4.5rem);
		line-height: 1;
	}
	.next-name {
		font-size: 1.25rem;
		font-weight: 700;
	}
	.next-arrow {
		grid-row: 1 / 3;
		grid-column: 2;
		transition: transform 220ms var(--ease-out-strong);
	}
	.next:hover .next-arrow,
	.next:focus-visible .next-arrow {
		transform: translateX(8px);
	}

	@media (min-width: 700px) {
		dl {
			display: flex;
		}
	}

	@media (min-width: 1024px) {
		.content {
			grid-template-columns: minmax(0, 1fr) 20rem;
			gap: 5rem;
		}
		aside {
			position: sticky;
			top: 6rem;
			align-self: start;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.next-arrow {
			transition: none;
		}
		.next:hover .next-arrow,
		.next:focus-visible .next-arrow {
			transform: none;
		}
	}
</style>
