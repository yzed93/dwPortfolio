<script lang="ts">
	import type { SiteContent } from '$lib/content';
	import { bandStack } from '$lib/bands';
	import CvButton from './CvButton.svelte';
	import Copy from 'phosphor-svelte/lib/Copy';
	import Check from 'phosphor-svelte/lib/Check';

	let { content }: { content: SiteContent } = $props();

	let platforms = $derived(content.platforms.items);
	let bands = $derived(
		bandStack(
			platforms.map((platform) => platform.users),
			{ perUser: 104 / 15000, top: 0, bend: 900, gaps: [0, 8, 8, 8] }
		)
	);

	/*
		A mailto link only helps someone whose mail client is wired to the
		browser. A recruiter working in a webmail tab or pasting into an
		applicant system wants the string itself, and today has to select it by
		hand across a display-sized font.
	*/
	let copyState = $state<'idle' | 'copied' | 'selected'>('idle');
	let mailLink = $state<HTMLAnchorElement | null>(null);
	let timer: ReturnType<typeof setTimeout> | undefined;

	function announce(state: 'copied' | 'selected') {
		clearTimeout(timer);
		copyState = state;
		timer = setTimeout(() => (copyState = 'idle'), 2400);
	}

	async function copyAddress() {
		try {
			await navigator.clipboard.writeText(content.contact.email);
			announce('copied');
		} catch {
			/*
				The clipboard API is unavailable over plain http and can be denied
				outright. Rather than reporting a success that did not happen, put
				the address under the reader's selection so the keyboard shortcut
				they are about to reach for actually works.
			*/
			if (mailLink) {
				const range = document.createRange();
				range.selectNodeContents(mailLink);
				const selection = window.getSelection();
				selection?.removeAllRanges();
				selection?.addRange(range);
			}
			announce('selected');
		}
	}

	$effect(() => () => clearTimeout(timer));

	let copyLabel = $derived(
		copyState === 'copied'
			? content.contact.copied
			: copyState === 'selected'
				? content.contact.copyFallback
				: content.contact.copy
	);
</script>

<!--
	Credentials sit here rather than in a section of their own. They are the
	last thing that has to be true before someone writes the email, so they
	belong next to the address, not three screens above it.
-->
<section id="contact" class="contact">
	<div class="wrap">
		<h2 class="section-head">{content.contact.title}</h2>
		<p class="intro">{content.contact.intro}</p>

		<a bind:this={mailLink} href="mailto:{content.contact.email}" class="contact-mail"
			>{content.contact.email}</a
		>

		<div class="actions">
			<!--
				The accessible name stays "copy" through every state. A button whose
				name changes to "copied" is a button that now claims to do something
				it does not do, and paired with the status region below it would
				announce the same outcome twice.
			-->
			<button
				type="button"
				onclick={copyAddress}
				aria-label={content.contact.copy}
				data-state={copyState}
				class="action copy-button"
			>
				<span class="copy-icon" aria-hidden="true">
					<span class="copy-face" data-visible={copyState === 'idle'}>
						<Copy size={18} weight="bold" />
					</span>
					<span class="copy-face" data-visible={copyState !== 'idle'}>
						<Check size={18} weight="bold" />
					</span>
				</span>
				<!--
					All three labels occupy one grid cell, so the button is sized by the
					longest and cannot resize under the cursor that is pressing it.
				-->
				<span class="copy-label" aria-hidden="true">
					<span class="copy-face" data-visible={copyState === 'idle'}>{content.contact.copy}</span>
					<span class="copy-face" data-visible={copyState === 'copied'}
						>{content.contact.copied}</span
					>
					<span class="copy-face" data-visible={copyState === 'selected'}
						>{content.contact.copyFallback}</span
					>
				</span>
			</button>
			<CvButton
				href={content.cv.href}
				label={content.cv.note}
				confirmLabel={content.cv.started}
				class="action"
			/>
		</div>
		<span role="status" class="sr-only" data-testid="copy-status">
			{copyState === 'idle' ? '' : copyLabel}
		</span>

		<div class="credentials">
			<h3 class="section-head-quiet">{content.credentials.title}</h3>
			<ul>
				{#each content.credentials.items as cert (cert.name)}
					<li>
						<span class="figure">{cert.year}</span>
						<span>{cert.name}<span class="issuer">{cert.issuer}</span></span>
					</li>
				{/each}
			</ul>
		</div>
	</div>

	<!-- The four bands from the first screen, side by side and leaving the page. -->
	<svg
		class="bands"
		viewBox="0 0 1440 188"
		aria-hidden="true"
		data-layout-check="ignore"
	>
		{#each bands as band, i (platforms[i].slug)}
			<path
				d={band.path}
				stroke="var(--color-{platforms[i].band})"
				stroke-width={band.width}
			/>
		{/each}
	</svg>
</section>

<style>
	.contact {
		position: relative;
		overflow: hidden;
		padding-top: var(--section);
		background: var(--color-night);
		color: var(--color-white);
		--focus: var(--color-yellow);
	}
	.contact > .wrap {
		position: relative;
		z-index: 1;
	}
	.intro {
		margin-top: 1rem;
		font-size: 1.25rem;
	}
	.contact-mail {
		display: inline-block;
		margin-top: clamp(1.5rem, 3vw, 2.5rem);
		font-size: clamp(1.75rem, 7.3vw, 6.5rem);
		font-weight: 700;
		line-height: 1.15;
		letter-spacing: -0.045em;
		white-space: nowrap;
		text-decoration: underline;
		text-decoration-color: transparent;
		text-decoration-thickness: 0.06em;
		text-underline-offset: 0.14em;
		transition: text-decoration-color 180ms ease;
	}
	.contact-mail:hover,
	.contact-mail:focus-visible {
		text-decoration-color: var(--color-yellow);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 1.5rem;
		--action: var(--color-white);
		--on-action: var(--color-night);
	}
	.credentials {
		max-width: 34rem;
		margin-top: clamp(3rem, 5vw, 4.5rem);
	}
	.credentials ul {
		display: grid;
		gap: 0.9rem;
		margin-top: 1.25rem;
	}
	.credentials li {
		display: grid;
		grid-template-columns: 3.5rem 1fr;
		gap: 0.75rem;
		font-weight: 600;
		line-height: 1.35;
	}
	.credentials .figure {
		letter-spacing: -0.01em;
	}
	.issuer {
		display: block;
		color: var(--color-sky);
		font-size: 0.9375rem;
		font-weight: 500;
	}

	.bands {
		position: relative;
		display: block;
		width: max(100%, 48rem);
		margin-top: 2.5rem;
		overflow: visible;
	}
	.bands path {
		fill: none;
		stroke-linejoin: miter;
	}
	/* Below that the drawing is wider than the page; keep its right end in view. */
	@media (max-width: 767px) {
		.bands {
			margin-left: calc(100vw - 48rem);
		}
	}

	.copy-button {
		cursor: pointer;
	}
	.copy-button[data-state='copied'],
	.copy-button[data-state='selected'] {
		background: var(--color-yellow);
		color: var(--color-deep);
	}
	.copy-button[data-state='copied'] .copy-icon,
	.copy-button[data-state='selected'] .copy-icon {
		transform: translateY(-1px) scale(1.08);
	}

	.copy-icon,
	.copy-label {
		display: grid;
		grid-template-areas: 'stack';
		align-items: center;
		justify-items: start;
	}

	.copy-icon {
		transition: transform 180ms var(--ease-out-strong);
	}

	.copy-label .copy-face {
		white-space: nowrap;
	}

	.copy-face {
		grid-area: stack;
		transition:
			opacity 180ms var(--ease-out-strong),
			filter 180ms var(--ease-out-strong);
	}

	.copy-face[data-visible='false'] {
		opacity: 0;
		filter: blur(3px);
	}

	.copy-face[data-visible='true'] {
		opacity: 1;
		filter: blur(0);
	}

	@media (prefers-reduced-motion: reduce) {
		.copy-button[data-state='copied'] .copy-icon,
		.copy-button[data-state='selected'] .copy-icon {
			transform: none;
		}
		.copy-face[data-visible='false'] {
			filter: none;
		}
	}
</style>
