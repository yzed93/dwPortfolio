<script lang="ts">
	import type { SiteContent } from '$lib/content';
	import ArrowUpRight from 'phosphor-svelte/lib/ArrowUpRight';
	import Plus from 'phosphor-svelte/lib/Plus';

	let { content }: { content: SiteContent } = $props();

	const STAGE = {
		tabiyume: { ground: 'var(--color-orange)', text: 'var(--color-deep)' },
		upkeep: { ground: 'var(--color-stage)', text: 'var(--color-white)' },
		forkcast: { ground: 'var(--color-green)', text: 'var(--color-deep)' }
	} as const;
</script>

<!--
	Three stages in one row. The open one takes the room, the others stand
	beside it as strips with their name on the side. On a phone the same
	disclosures simply stack.
-->
<section id="projects" class="projects">
	<div class="wrap head">
		<h2 class="section-head">{content.projects.title}</h2>
		<p>{content.projects.intro}</p>
	</div>

	<div class="stages">
		{#each content.projects.items as project, i (project.id)}
			<details
				name="project"
				open={i === 0}
				data-project={project.id}
				style="--ground: {STAGE[project.id].ground}; --on: {STAGE[project.id].text}"
			>
				<summary>
					<h3 class="name">{project.name}</h3>
					<span class="sign" aria-hidden="true"><Plus size={28} weight="bold" /></span>
				</summary>

				<div class="stage">
					<div class="copy">
						<p class="tagline">{project.tagline}</p>
						<p class="description">{project.description}</p>
						<ul class="features">
							{#each project.features as feature (feature)}
								<li class="rule-item">{feature}</li>
							{/each}
						</ul>
						<p class="tech">{project.stack.join(', ')}</p>
						{#if project.link}
							<a class="action" href={project.link.href} target="_blank" rel="noreferrer"
								>{project.link.label}<ArrowUpRight size={18} weight="bold" aria-hidden="true" /></a
							>
						{/if}
						{#if project.note}<p class="note">{project.note}</p>{/if}
					</div>
					<figure class="screens">
						<div class="shots">
							{#each project.images as image (image.src)}
								<img
									src={image.src}
									alt={image.alt}
									width={image.width}
									height={image.height}
									loading="lazy"
									decoding="async"
									class:is-phone={image.height > image.width}
								/>
							{/each}
						</div>
					</figure>
				</div>
			</details>
		{/each}
	</div>
</section>

<style>
	.projects {
		padding-top: var(--section);
		background: var(--color-night);
		color: var(--color-white);
	}
	.head {
		display: grid;
		gap: 0.75rem;
		margin-bottom: clamp(2rem, 4vw, 3.5rem);
	}
	.head p {
		font-size: 1.25rem;
	}

	details {
		position: relative;
		overflow: hidden;
		background: var(--ground);
		color: var(--on);
		--focus: var(--on);
	}
	summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 5.5rem;
		padding: 0.75rem var(--gutter);
		cursor: pointer;
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary:focus-visible {
		outline-offset: -6px;
	}
	.name {
		font-size: clamp(3rem, 13vw, 5rem);
		font-weight: 700;
		line-height: 1;
		letter-spacing: -0.045em;
	}
	.sign {
		transition: rotate 260ms var(--ease-out-strong);
	}
	details[open] .sign {
		rotate: 45deg;
	}

	.stage {
		display: grid;
		gap: 2rem;
		padding: 0.25rem var(--gutter) 0;
	}
	.tagline {
		font-size: clamp(1.375rem, 2vw, 1.75rem);
		font-weight: 700;
		line-height: 1.15;
		letter-spacing: -0.015em;
	}
	.description {
		max-width: 44ch;
		margin-top: 0.75rem;
		font-size: 1.0625rem;
		line-height: 1.45;
	}
	.features {
		display: grid;
		gap: 0.6rem;
		max-width: 46ch;
		margin-top: 1.25rem;
		font-size: 1.0625rem;
		font-weight: 500;
		line-height: 1.35;
	}
	.tech {
		max-width: 46ch;
		margin-top: 1.25rem;
		font-size: 0.9375rem;
		line-height: 1.5;
	}
	.copy .action {
		margin-top: 1.5rem;
		--action: var(--color-night);
		--on-action: var(--color-white);
	}
	/* Night blue would sink into the dark stage, so its button is white. */
	[data-project='upkeep'] .action {
		--action: var(--color-white);
		--on-action: var(--color-stage);
	}

	/* The screens stand on the lower edge of the stage and are cut by it. */
	.shots {
		display: flex;
		gap: 1rem;
		align-items: flex-start;
		height: clamp(15rem, 62vw, 26rem);
	}
	.shots img {
		flex-shrink: 0;
		width: auto;
		min-width: 0;
		max-width: none;
		height: auto;
	}
	.shots img:not(.is-phone) {
		width: 100%;
	}
	.shots .is-phone {
		width: calc(50% - 0.5rem);
	}
	[data-project='tabiyume'] .shots {
		position: relative;
	}
	[data-project='tabiyume'] .is-phone {
		position: absolute;
		top: 24%;
		right: 0;
		width: 31%;
	}
	[data-project='tabiyume'] .shots img:not(.is-phone) {
		width: 92%;
	}
	[data-project='upkeep'] .shots {
		flex-direction: column;
		height: auto;
		padding-bottom: 1.5rem;
	}
	.note {
		margin-top: 1.25rem;
		font-size: 0.875rem;
	}

	@supports selector(::details-content) {
		details::details-content {
			block-size: 0;
			overflow: clip;
			transition:
				block-size 420ms var(--ease-out-strong),
				content-visibility 420ms allow-discrete;
		}
		details[open]::details-content {
			block-size: auto;
		}
	}

	@media (min-width: 1024px) {
		.stages {
			--gutter: clamp(2.5rem, 3.9vw, 6rem);
			display: grid;
			/* Every track stays in fr, otherwise the change could not be animated. */
			grid-template-columns: 1fr 1fr 1fr;
			container-type: inline-size;
			height: clamp(42.5rem, 50vw, 47rem);
			transition: grid-template-columns 560ms var(--ease-out-strong);
		}
		.stages:has(details:nth-child(1)[open]) {
			grid-template-columns: 6fr 1fr 1fr;
		}
		.stages:has(details:nth-child(2)[open]) {
			grid-template-columns: 1fr 6fr 1fr;
		}
		.stages:has(details:nth-child(3)[open]) {
			grid-template-columns: 1fr 1fr 6fr;
		}

		summary {
			position: absolute;
			z-index: 1;
			inset: 0;
			display: block;
			padding: 0;
		}
		/* Open, the control is only the heading row, so the stage stays free. */
		details[open] summary {
			bottom: auto;
			height: 9.5rem;
		}
		.name {
			position: absolute;
			top: 2.25rem;
			left: 50%;
			font-size: clamp(4rem, 6.6vw, 6.25rem);
			line-height: 1;
			white-space: nowrap;
			writing-mode: vertical-rl;
			translate: -50% 0;
			rotate: 180deg;
		}
		details[open] .name {
			top: 2rem;
			left: var(--gutter);
			writing-mode: horizontal-tb;
			translate: none;
			rotate: none;
			animation: name-in 420ms var(--ease-out-strong);
		}
		.sign {
			position: absolute;
			bottom: 1.75rem;
			left: 50%;
			translate: -50% 0;
		}
		details[open] .sign {
			top: 3.25rem;
			right: var(--gutter);
			bottom: auto;
			left: auto;
			translate: none;
		}

		/*
			The content is laid out at its final width from the first frame and
			uncovered by the widening stage, so no line ever re-wraps on the way.
		*/
		.stage {
			width: 75cqw;
			height: clamp(42.5rem, 50vw, 47rem);
			grid-template-columns: minmax(18rem, 0.62fr) minmax(0, 1fr);
			gap: clamp(2rem, 3.5vw, 4rem);
			padding: clamp(8.25rem, 11.4vw, 10rem) 0 0 var(--gutter);
		}
		.screens {
			position: relative;
			min-height: 0;
		}
		.shots {
			height: 100%;
			overflow: hidden;
		}
		.shots .is-phone {
			width: clamp(12rem, 17vw, 18rem);
		}
		[data-project='tabiyume'] .shots img:not(.is-phone) {
			position: absolute;
			left: 0;
			bottom: 0;
			width: 100%;
			height: auto;
		}
		[data-project='tabiyume'] .is-phone {
			/* Stands to the right of the route, so the trip itself stays visible. */
			top: auto;
			right: 1.5rem;
			bottom: 0;
			width: clamp(9.5rem, 15.5vw, 17rem);
		}
		[data-project='forkcast'] .shots {
			justify-content: center;
			gap: 1.5rem;
		}
		/* The table in full, the deck editor below it runs off the stage. */
		[data-project='upkeep'] .shots {
			height: 100%;
			padding-bottom: 0;
		}

		@supports selector(::details-content) {
			details::details-content {
				block-size: 100%;
				overflow: visible;
				transition: content-visibility 420ms allow-discrete;
			}
			details[open]::details-content {
				block-size: 100%;
			}
		}
	}

	@keyframes name-in {
		from {
			clip-path: inset(0 100% 0 0);
		}
		to {
			clip-path: inset(0 -5% 0 0);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.stages,
		.sign,
		details::details-content {
			transition: none !important;
		}
		details[open] .name {
			animation: none;
		}
	}
</style>
