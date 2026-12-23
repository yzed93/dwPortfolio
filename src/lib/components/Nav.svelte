<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { langState } from '$lib/state/lang.svelte';
	import { contentFor, platformFor } from '$lib/content';
	import { BAND_TEXT } from '$lib/bands';
	import List from 'phosphor-svelte/lib/List';
	import X from 'phosphor-svelte/lib/X';

	let content = $derived(contentFor(langState.current));

	let menuOpen = $state(false);
	let observedId = $state('');
	let atEnd = $state(false);
	let beforeFirst = $state(true);
	let hasScrolled = $state(false);
	let menuButton = $state<HTMLButtonElement | null>(null);
	let scrollSentinel = $state<HTMLSpanElement | null>(null);

	/*
		One indicator for the whole navigation, measured from the active link
		rather than one underline per link. Five underlines meant every section
		change played two animations at once, one shrinking and one growing, which
		reads as two things happening. A single rule that travels reads as the
		mechanism it actually is: the page moved, and the marker followed it.
	*/
	let navEl = $state<HTMLElement | null>(null);
	let markX = $state(0);
	let markW = $state(0);
	let markVisible = $state(false);
	/* The first measurement must place the rule, not animate it in from zero. */
	let markArmed = $state(false);

	function measureMark() {
		// A case study has none of these sections, so nothing is marked there.
		if (!navEl || !isOverview) {
			markVisible = false;
			return;
		}
		const active = navEl.querySelector<HTMLElement>(`[data-nav-id="${activeId}"]`);
		if (!active) {
			markVisible = false;
			return;
		}
		const navBox = navEl.getBoundingClientRect();
		const box = active.getBoundingClientRect();
		const cs = getComputedStyle(active);
		const padL = parseFloat(cs.paddingLeft) || 0;
		const padR = parseFloat(cs.paddingRight) || 0;
		// The rule spans the label, not the link's hit area.
		markX = box.left - navBox.left + padL;
		markW = Math.max(0, box.width - padL - padR);
		markVisible = true;
	}

	const SECTION_IDS = ['platforms', 'projects', 'approach', 'career', 'contact'];

	// The overview owns the anchors. From a case study page the same labels have
	// to travel back to `/` first, otherwise they resolve against the sub-path
	// and go nowhere.
	let isOverview = $derived(page.url.pathname === '/' || page.url.pathname === '/light');
	let prefix = $derived(isOverview ? '' : '/');

	/* A case study opens on its band, so the name takes that band's text colour. */
	let band = $derived(platformFor('de', page.params.slug ?? '')?.band);

	/*
		The band the observer watches sits between 80px and 30% of the viewport,
		and the last section never reaches it: at maximum scroll contact starts at
		385px while the band ends at 270, so the section before it held the marker and the
		final nav item was unreachable by scrolling at all. When the document has
		no more to give, the reader is looking at its last section, whatever the
		band says.
	*/
	let activeId = $derived(
		isOverview && atEnd
			? SECTION_IDS[SECTION_IDS.length - 1]
			: beforeFirst
				? ''
				: observedId
	);

	let links = $derived([
		{ id: 'platforms', label: content.nav.platforms },
		{ id: 'projects', label: content.nav.projects },
		{ id: 'approach', label: content.nav.approach },
		{ id: 'career', label: content.nav.career },
		{ id: 'contact', label: content.nav.contact }
	]);

	function closeMenu(returnFocus = false) {
		if (!menuOpen) return;
		menuOpen = false;
		// Escape must not strand the keyboard on a control that just disappeared.
		if (returnFocus) menuButton?.focus();
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') closeMenu(true);
	}

	function onPointerDown(event: PointerEvent) {
		if (!menuOpen) return;
		const target = event.target as Node | null;
		if (target && !(target as Element).closest?.('.site-header')) closeMenu();
	}

	onMount(() => {
		const scrollObserver = new IntersectionObserver(([entry]) => {
			hasScrolled = !entry.isIntersecting;
		});
		if (scrollSentinel) scrollObserver.observe(scrollSentinel);

		const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
			(el): el is HTMLElement => el !== null
		);

		// The band sits just under the nav bar. During a fast scroll two sections
		// can cross it in the same callback, so visibility is tracked in a set and
		// the topmost one in document order wins instead of whichever entry the
		// observer happened to report last.
		const visible = new Set<string>();
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) visible.add(entry.target.id);
					else visible.delete(entry.target.id);
				}
				const first = SECTION_IDS.find((id) => visible.has(id));
				if (first) observedId = first;
			},
			{ rootMargin: '-80px 0px -70% 0px' }
		);
		sections.forEach((section) => observer.observe(section));

		/*
			The rule is measured, so anything that changes what it measures has to
			re-measure: the bar resizing, and the real display face arriving, which
			changes every label width under it.
		*/
		const resize = new ResizeObserver(() => measureMark());
		if (navEl) resize.observe(navEl);
		document.fonts?.ready.then(() => {
			measureMark();
			requestAnimationFrame(() => (markArmed = true));
		});

		/*
			Two questions no observer on a section can answer, both about the ends
			of the document rather than about any section in it. Passive and coalesced
			into a frame, because the second one reads layout.

			`beforeFirst` exists because the section observer only ever sets the
			active id and never clears it: hold the marker while scrolling through
			the gaps between sections, which is right, but it also meant that
			returning to the top left the navigation claiming the reader was still
			in whichever section they had left.
		*/
		let frame = 0;
		const onScroll = () => {
			if (frame) return;
			frame = requestAnimationFrame(() => {
				frame = 0;
				const doc = document.documentElement;
				atEnd = doc.scrollHeight - (window.scrollY + window.innerHeight) < 4;
				const first = document.getElementById(SECTION_IDS[0]);
				beforeFirst = first !== null && first.getBoundingClientRect().top > 80;
			});
		};
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });

		return () => {
			observer.disconnect();
			scrollObserver.disconnect();
			resize.disconnect();
			window.removeEventListener('scroll', onScroll);
			if (frame) cancelAnimationFrame(frame);
		};
	});

	/*
		Re-measures on section change and on language change: the labels are
		different words in each language and therefore different widths.
	*/
	$effect(() => {
		activeId;
		links;
		measureMark();
	});
</script>

<svelte:window on:keydown={onKeydown} on:pointerdown={onPointerDown} />

<span bind:this={scrollSentinel} class="scroll-sentinel" aria-hidden="true"></span>

<header
	class="site-header"
	class:is-scrolled={hasScrolled || menuOpen}
	style:--on-band={band && BAND_TEXT[band]}
>
	<!--
		Full bleed and not inside the max-width panel: this measures the document,
		so it belongs to the edge of the window rather than to the content column.
	-->
	<span class="scroll-progress" aria-hidden="true"></span>

	<div class="wrap bar">
		<a
			href={isOverview ? '#top' : '/'}
			aria-label={langState.current === 'de'
				? 'Dennis Wiredu - zurück zum Anfang'
				: 'Dennis Wiredu - back to top'}
			class="wordmark"
		>
			Dennis Wiredu
		</a>

		<div class="box">
		<nav
			bind:this={navEl}
			aria-label={langState.current === 'de' ? 'Hauptnavigation' : 'Main navigation'}
			class="nav-links"
		>
			{#each links as link (link.id)}
				{@const isActive = isOverview && link.id === activeId}
				<a
					href="{prefix}#{link.id}"
					data-nav-id={link.id}
					aria-current={isActive ? 'true' : undefined}
					class="nav-link"
				>
					{link.label}
				</a>
			{/each}

			<span
				class="nav-mark"
				class:is-visible={markVisible}
				class:is-armed={markArmed}
				style="--mark-x: {markX}px; --mark-w: {markW}"
				aria-hidden="true"
			></span>
		</nav>

		<div class="tools">
			<button
				type="button"
				onclick={() => langState.toggle()}
				class="tool"
				aria-label={langState.current === 'de' ? 'Switch to English' : 'Auf Deutsch wechseln'}
			>
				{langState.current === 'de' ? 'EN' : 'DE'}
			</button>

			<button
				bind:this={menuButton}
				type="button"
				onclick={() => (menuOpen = !menuOpen)}
				aria-expanded={menuOpen}
				aria-controls="mobile-menu"
				aria-label={langState.current === 'de'
					? menuOpen
						? 'Menü schließen'
						: 'Menü öffnen'
					: menuOpen
						? 'Close menu'
						: 'Open menu'}
				class="tool menu-tool"
			>
				{#if menuOpen}
					<X size={20} weight="bold" />
				{:else}
					<List size={20} weight="bold" />
				{/if}
			</button>
		</div>
		</div>
	</div>

	<!--
		Always rendered and hidden with a class rather than mounted on demand:
		`aria-controls` above has to point at an element that actually exists,
		otherwise the reference dangles whenever the menu is closed.
	-->
	<nav
		id="mobile-menu"
		aria-label={langState.current === 'de' ? 'Mobile Navigation' : 'Mobile navigation'}
		aria-hidden={!menuOpen}
		inert={!menuOpen}
		class="mobile-menu-panel"
		class:is-open={menuOpen}
	>
		{#each links as link (link.id)}
			<a
				href="{prefix}#{link.id}"
				onclick={() => closeMenu()}
				aria-current={isOverview && link.id === activeId ? 'true' : undefined}
				class="menu-link"
			>
				{link.label}
			</a>
		{/each}
	</nav>
</header>

<style>
	.scroll-sentinel {
		position: absolute;
		top: 0;
		left: 0;
		width: 1px;
		height: 13px;
		pointer-events: none;
	}
	/*
		At the top the bands run behind the header, so only the links get a white
		box. Once the page moves the whole bar turns white and carries on flat.
	*/
	.site-header {
		position: fixed;
		z-index: 50;
		inset: 0 0 auto;
		color: var(--color-night);
		transition: background-color 180ms ease;
	}
	.site-header.is-scrolled {
		background: var(--color-white);
	}
	.is-scrolled .wordmark {
		color: var(--color-night);
	}
	.bar {
		display: flex;
		height: 4rem;
		align-items: center;
		justify-content: space-between;
	}
	.wordmark {
		display: flex;
		min-height: 2.75rem;
		align-items: center;
		color: var(--on-band, var(--color-night));
		font-size: 1.3125rem;
		font-weight: 700;
		letter-spacing: -0.025em;
	}
	.box {
		display: flex;
		align-items: center;
		background: var(--color-white);
	}
	.nav-links {
		position: relative;
		display: none;
		align-items: center;
		padding-left: 0.5rem;
	}
	.nav-link {
		display: flex;
		min-height: 2.75rem;
		align-items: center;
		padding-inline: 0.75rem;
		font-size: 1rem;
		font-weight: 600;
	}
	.tools {
		display: flex;
	}
	.tool {
		display: flex;
		min-width: 2.75rem;
		height: 2.75rem;
		align-items: center;
		justify-content: center;
		font-size: 1rem;
		font-weight: 700;
		cursor: pointer;
		transition:
			background-color 160ms ease,
			color 160ms ease;
	}
	@media (hover: hover) and (pointer: fine) {
		.nav-link:hover {
			color: var(--color-blue);
		}
		.tool:hover {
			background: var(--color-night);
			color: var(--color-white);
		}
	}
	@media (min-width: 1024px) {
		.nav-links {
			display: flex;
		}
		.menu-tool,
		.mobile-menu-panel {
			display: none;
		}
	}

	/*
		The travelling rule. Width comes from scaleX on a 1px bar rather than an
		animated `width`, so the whole move is one compositor transform: the
		marker slides and stretches to the next label in a single gesture.
	*/
	.nav-mark {
		position: absolute;
		bottom: 3px;
		left: 0;
		width: 1px;
		height: 4px;
		background: var(--color-orange);
		opacity: 0;
		transform: translate3d(var(--mark-x), 0, 0) scaleX(var(--mark-w));
		transform-origin: left center;
		pointer-events: none;
	}
	.nav-mark.is-visible {
		opacity: 1;
	}
	/* Armed only after the first measurement, so it is placed rather than flown in. */
	.nav-mark.is-armed {
		transition:
			transform 420ms var(--ease-out-strong),
			opacity 200ms ease;
	}

	/*
		Reading position, drawn by the scroll itself. No script and no scroll
		listener: the timeline is the document. Browsers without scroll-driven
		animations simply never see it, which is why the resting state is a rule
		of zero width rather than a full one.
	*/
	.scroll-progress {
		position: absolute;
		bottom: 0;
		left: 0;
		width: 100%;
		height: 4px;
		background: var(--color-blue);
		transform: scaleX(0);
		transform-origin: left center;
	}

	@supports (animation-timeline: scroll()) {
		.scroll-progress {
			animation: progress-draw linear both;
			animation-timeline: scroll(root block);
		}
	}

	@keyframes progress-draw {
		from {
			transform: scaleX(0);
		}
		to {
			transform: scaleX(1);
		}
	}
	.mobile-menu-panel {
		position: absolute;
		top: 100%;
		right: 0;
		left: 0;
		padding: 0.25rem var(--gutter) 1rem;
		background: var(--color-white);
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
		transform: translateY(-10px);
		transition:
			opacity 180ms ease,
			transform 220ms var(--ease-out-strong),
			visibility 0s linear 220ms;
	}
	.mobile-menu-panel.is-open {
		opacity: 1;
		visibility: visible;
		pointer-events: auto;
		transform: translateY(0);
		transition-delay: 0s;
	}
	.menu-link {
		display: flex;
		min-height: 3.5rem;
		align-items: center;
		font-size: 1.75rem;
		font-weight: 700;
		letter-spacing: -0.025em;
	}
	.menu-link[aria-current='true'] {
		color: var(--color-blue);
	}
	@media (prefers-reduced-motion: reduce) {
		.site-header {
			transition: none;
		}
		/* The marker still marks, it just stops travelling to get there. */
		.nav-mark.is-armed {
			transition: none;
		}
		/*
			The progress rule is kept, and the global reduced-motion rule that sets
			every animation-duration to 0.001ms is overridden for it alone. It does
			not animate on its own: it moves only as far as the reader scrolls,
			exactly like the scrollbar beside it, and a time-based duration would
			collapse it to permanently full instead of stopping it.
		*/
		.scroll-progress {
			animation-duration: auto !important;
		}
		.mobile-menu-panel,
		.mobile-menu-panel.is-open {
			transform: none;
			transition-property: opacity, visibility;
		}
	}

	/* Without a script nothing reports the scroll, so the bar is solid throughout. */
	@media (scripting: none) {
		.site-header {
			background: var(--color-white);
		}
		.wordmark {
			color: var(--color-night);
		}
	}
</style>
