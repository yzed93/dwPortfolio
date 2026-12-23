<script lang="ts">
	import type { SiteContent } from '$lib/content';

	let { content }: { content: SiteContent } = $props();

	/*
		Own signs, drawn on a 160 unit square with one stroke width and only
		0, 45 and 90 degree lines: a loop that feeds itself, a roof that stands
		before anyone moves in, two lines that become one and carry on.
	*/
	const SIGNS = [
		[
			'M46 62V46l16-16h36l32 32',
			'M114 98v16l-16 16H62L30 98',
			'M104 62h26V36',
			'M56 98H30v26'
		],
		['M28 126h104', 'M44 126V80l36-36 36 36v46', 'M80 126V96'],
		['M20 48h34l32 32h40', 'M20 112h34l32-32', 'M106 52l28 28-28 28']
	];
</script>

<section id="approach" class="approach">
	<div class="wrap">
		<h2 class="section-head">{content.approach.title}</h2>
		<p class="intro">{content.approach.intro}</p>

		<ol class="steps">
			{#each content.approach.items as item, i (item.title)}
				<li style="--i: {i}">
					<svg class="sign" viewBox="0 0 160 160" aria-hidden="true">
						<rect width="160" height="160" />
						{#each SIGNS[i] as d (d)}<path {d} />{/each}
					</svg>
					<div class="text">
						<h3 class="section-head-quiet">{item.title}</h3>
						<p class="body">{item.body}</p>
						<p class="tools">{item.tools.join(', ')}</p>
					</div>
				</li>
			{/each}
		</ol>
	</div>
</section>

<style>
	.approach {
		overflow: hidden;
		padding-block: var(--section);
		background: var(--color-sky);
	}
	.intro {
		margin-top: 1rem;
		font-size: 1.25rem;
	}
	.steps {
		display: grid;
		gap: 2.75rem;
		margin-top: clamp(2.5rem, 5vw, 4.5rem);
	}
	li {
		position: relative;
		display: grid;
		gap: 1.25rem;
	}
	.sign {
		position: relative;
		z-index: 1;
		display: block;
		width: 7.5rem;
		height: 7.5rem;
	}
	.sign rect {
		fill: var(--color-night);
	}
	.sign path {
		fill: none;
		stroke: var(--color-white);
		stroke-width: 15;
		stroke-linejoin: miter;
	}
	.body {
		max-width: 60ch;
		margin-top: 0.6rem;
		font-size: 1.0625rem;
		line-height: 1.5;
	}
	.tools {
		max-width: 64ch;
		margin-top: 0.75rem;
		font-size: 0.9375rem;
		font-weight: 600;
		line-height: 1.45;
	}

	@media (min-width: 700px) {
		li {
			grid-template-columns: 9.5rem minmax(0, 1fr);
			gap: 2.25rem;
		}
		.sign {
			width: 9.5rem;
			height: 9.5rem;
		}
	}

	/*
		With room to spare the signs step down at exactly 45 degrees: every row is
		as tall as the next one is pushed to the right, and one band runs through
		all of them and out of the section.
	*/
	@media (min-width: 1280px) {
		.steps {
			--step: 14rem;
			grid-auto-rows: var(--step);
			gap: 0;
			margin-bottom: -2rem;
		}
		li {
			margin-left: calc(var(--step) * var(--i));
		}
		li::before {
			position: absolute;
			top: 4.75rem;
			left: 4.75rem;
			width: calc(var(--step) * 1.41421356);
			height: 1.5rem;
			content: '';
			background: var(--color-orange);
			transform: translateY(-50%) rotate(45deg);
			transform-origin: left center;
		}
		li:last-child::before {
			width: 80rem;
		}
	}
</style>
