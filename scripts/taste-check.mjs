/*
	Regression checks for the design decisions behind this site.

	The suite is split in two on purpose. "Durable" rules survived the redesign
	because they encode judgements that are independent of any one composition
	(palette, dash characters, radius discipline, accessibility, assets). The
	"redesign" rules encode the current direction, Leitband: flat bands whose
	width is the number of users, one colour per platform, 45 degree turns.

	Rewrite the second group when the composition changes on purpose. Never
	delete a check to make a build pass.
*/
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { extname } from 'node:path';
import { bandStack } from '../src/lib/bands.ts';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const exists = (path) => existsSync(new URL(`../${path}`, import.meta.url));
const sourceRoot = new URL('../src/', import.meta.url);
const sourceText = readdirSync(sourceRoot, { recursive: true })
	.filter((path) => ['.svelte', '.ts', '.css'].includes(extname(path)))
	.map((path) => readFileSync(new URL(path, sourceRoot), 'utf8'))
	.join('\n');

const files = {
	hero: read('src/lib/components/Hero.svelte'),
	platforms: read('src/lib/components/Platforms.svelte'),
	approach: read('src/lib/components/Approach.svelte'),
	careerAxis: read('src/lib/components/CareerAxis.svelte'),
	projects: read('src/lib/components/Projects.svelte'),
	privateSite: read('src/lib/components/PrivateSite.svelte'),
	privateGate: read('src/lib/components/PrivateGate.svelte'),
	contact: read('src/lib/components/Contact.svelte'),
	cvButton: read('src/lib/components/CvButton.svelte'),
	nav: read('src/lib/components/Nav.svelte'),
	site: read('src/lib/components/Site.svelte'),
	layout: read('src/routes/+layout.svelte'),
	caseStudy: read('src/routes/projekte/[slug]/+page.svelte'),
	caseStudyLoad: read('src/routes/projekte/[slug]/+page.ts'),
	content: read('src/lib/content.ts'),
	styles: read('src/app.css'),
	pkg: read('package.json')
};

/* Everything a business visitor sees. The private page has its own rules. */
const business = [
	files.hero, files.platforms, files.projects, files.approach, files.careerAxis,
	files.contact, files.cvButton, files.nav, files.caseStudy, files.styles
].join('\n');

/* WCAG contrast, so the colour pairs are measured instead of trusted. */
const token = (name) => files.styles.match(new RegExp(`--color-${name}: (#[0-9a-f]{6})`))?.[1];
const luminance = (hex) => {
	const [r, g, b] = [1, 3, 5]
		.map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
		.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
	const [hi, lo] = [luminance(token(a)), luminance(token(b))].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
};

/* One entry per platform and language, read from the content file. */
const platformUsers = [
	...files.content.matchAll(/^\t(?:'([^']+)'|(\w+)): \{ users: (\d+), band: '(\w+)' \}/gm)
].map((m) => ({ slug: m[1] ?? m[2], users: Number(m[3]), band: m[4] }));

const checks = [
	// ---------------------------------------------------------------- durable
	[
		'Band width is the number of users, in every drawing',
		(() => {
			const users = platformUsers.map((p) => p.users);
			const bands = bandStack(users, { perUser: 0.02, top: 100, bend: 500, gaps: [0, 0, 30, 30] });
			return (
				users.length === 4 &&
				bands.every((band, i) => Math.abs(band.width / users[i] - 0.02) < 1e-6) &&
				[files.hero, files.platforms, files.contact].every((file) => file.includes('bandStack('))
			);
		})()
	],
	[
		'The band width agrees with the figure printed on it',
		platformUsers.every(({ slug, users }) => {
			const printed = [
				...files.content.matchAll(
					new RegExp(`slug: '${slug}',[\\s\\S]*?scaleValue: '([^']+)'`, 'g')
				)
			].map((m) => Number(m[1].replace(/\D/g, '')));
			return printed.length === 2 && printed.every((value) => value === users);
		})
	],
	[
		'Each platform keeps one colour of its own on the overview and its page',
		new Set(platformUsers.map((p) => p.band)).size === 4 &&
			[files.hero, files.platforms, files.caseStudy].every((file) => /--color-\{\w+(\[i\])?\.band\}/.test(file))
	],
	[
		'The first screen carries name, role, proof, contact and CV',
		['content.hero.role', 'content.hero.positioning', 'platform.scaleValue', 'content.hero.ctaContact', 'content.cv.href'].every(
			(part) => files.hero.includes(part)
		) && files.hero.includes('100svh')
	],
	[
		'No generative hero object and no 3D dependency',
		!exists('src/lib/components/Hero3D.svelte') &&
			!exists('src/lib/components/MobileHeroParticles.svelte') &&
			!files.pkg.includes('"three"')
	],
	[
		'The seven Leitband colours stay locked',
		Object.entries({
			sky: '#a9d8f0', blue: '#0f4c9c', green: '#2f9e58', orange: '#f28a1e',
			yellow: '#ffd02e', night: '#0b2f63', white: '#ffffff'
		}).every(([name, value]) => token(name) === value)
	],
	[
		'Text on every band and ground clears 4.5:1',
		[
			['white', 'blue'], ['deep', 'green'], ['deep', 'orange'], ['deep', 'yellow'],
			['night', 'sky'], ['night', 'white'], ['white', 'night'], ['sky', 'night'],
			['white', 'stage'], ['blue', 'white']
		].every(([text, ground]) => contrast(text, ground) >= 4.5)
	],
	[
		'The business side stays flat: no gradient, shadow or rounded corner',
		!/gradient\(|box-shadow|border-radius|rounded-|backdrop-filter/.test(business)
	],
	[
		'Lines turn at 45 degrees only',
		// `rotate(45deg)`, the quarter and half turns of type, and nothing between.
		[...business.matchAll(/rotate(?:\(|: )(-?\d+(?:\.\d+)?)deg/g)].every((m) => Number(m[1]) % 45 === 0) &&
			!/skew/.test(business)
	],
	[
		'No orphaned components and no dependency without an import',
		/*
			A redesign that replaces a component usually leaves the old one behind,
			still compiling and still costing a reader nothing but still there to
			confuse the next person. Same for the package it pulled in. This is the
			check that would have caught three.js sitting in the manifest with the
			only file that imported it no longer rendered anywhere.
		*/
		(() => {
			const componentDir = new URL('../src/lib/components/', import.meta.url);
			const orphans = readdirSync(componentDir)
				.filter((name) => name.endsWith('.svelte') && name !== 'Site.svelte')
				.filter((name) => {
					const base = name.replace('.svelte', '');
					// Site.svelte is the composition root, so it is referenced by a
					// route rather than by another component.
					return !new RegExp(`\\b${base}\\b`).test(
						sourceText.replaceAll(readFileSync(new URL(name, componentDir), 'utf8'), '')
					);
				});
			const deps = Object.keys(JSON.parse(files.pkg).dependencies ?? {});
			const unused = deps.filter(
				(dep) => !sourceText.includes(dep) && !files.styles.includes(dep)
			);
			if (orphans.length) console.log(`      orphaned: ${orphans.join(', ')}`);
			if (unused.length) console.log(`      unused deps: ${unused.join(', ')}`);
			return orphans.length === 0 && unused.length === 0;
		})()
	],
	['Structural surfaces share the restrained radius', !/rounded-(?:3xl|2xl)/.test(sourceText)],
	['Section rhythm avoids oversized padding', !/(?:md:)?py-32/.test(sourceText)],
	['No pure black component shadow remains', !sourceText.includes('shadow-black')],
	['Visible source contains no long dash characters', !/[—–]/.test(sourceText)],
	['Visible content uses no middle-dot separators', !/·/.test(files.content)],
	['Skip link is present', files.layout.includes('Zum Inhalt springen')],
	[
		'Social metadata includes canonical URL and image',
		files.site.includes('og:url') && files.site.includes('og:image')
	],
	[
		'Site does not invent a standalone favicon',
		!files.layout.includes('rel="icon"') && !exists('src/lib/assets/favicon.svg')
	],
	['Footer stays removed', !files.site.includes('<Footer')],
	['Client copy is employer-neutral', !/Provectus-Kunden|Provectus clients/.test(files.content)],
	[
		'Availability copy is absent from all visible content',
		!/open to new projects|offen für neue projekte|verfügbar für neue projekte/i.test(sourceText)
	],
	[
		'Required image assets exist',
		['tabiyume-planner', 'tabiyume-today', 'upkeep-table', 'upkeep-deck', 'forkcast-day', 'forkcast-shopping'].every((name) =>
			exists(`static/images/projects/${name}.webp`) && files.content.includes(`/${name}.webp`)
		) &&
			exists('static/images/portfolio-og.jpg') &&
			exists('static/images/portfolio-mobile-hero.jpg')
	],

	// --------------------------------------------------------------- redesign
	[
		'One self-hosted grotesk for business, the private page keeps its own faces',
		files.styles.includes("--font-sans: 'Archivo Variable'") &&
			files.pkg.includes('@fontsource-variable/archivo') &&
			!/font-mono|font-display|serif;/.test(business.replace(/sans-serif;/g, '')) &&
			files.privateSite.includes("--font-sans: 'Geist Variable'") &&
			files.privateSite.includes("--font-display: 'Newsreader Variable'") &&
			files.privateGate.includes("--font-sans: 'Geist Variable'")
	],
	[
		'The CV ships as an asset and is reachable from hero and contact',
		exists('static/docs/Lebenslauf_Dennis_Wiredu.pdf') &&
			files.content.includes("CV_HREF = '/docs/Lebenslauf_Dennis_Wiredu.pdf'") &&
			files.hero.includes('content.cv.href') &&
			files.contact.includes('content.cv.href') &&
			// The download attribute lives in the shared button component now.
			files.cvButton.includes('download')
	],
	[
		'The scale figure lives in one place and is never animated upwards',
		!files.content.includes('stats:') &&
			!sourceText.includes('countUp') &&
			!files.hero.includes('15.000') &&
			!/positioning:[^\n]*15[.,]000/.test(files.content) &&
			/scaleValue: '15\.000\+'/.test(files.content)
	],
	[
		'Platforms lead the page, ordered by scale, linking to their own pages',
		files.site.indexOf('<Platforms') < files.site.indexOf('<Projects') &&
			files.site.indexOf('<Projects') < files.site.indexOf('<Approach') &&
			files.platforms.includes('href="/projekte/{platform.slug}"') &&
			files.platforms.includes('figure') &&
			// Largest environment first: the automotive platform heads the list.
			files.content.indexOf("slug: 'automotive-muenchen'") <
				files.content.indexOf("slug: 'bundesbehoerde'")
	],
	[
		'Case studies prerender from a slug list',
		files.caseStudyLoad.includes('export const entries') &&
			files.caseStudyLoad.includes('platformSlugs') &&
			['context', 'task', 'work', 'outcome'].every((field) =>
				files.caseStudy.includes(`platform.${field}`)
			)
	],
	[
		'Skill dump is replaced by principles that still carry the product names',
		!exists('src/lib/components/Skills.svelte') &&
			files.approach.includes('item.tools') &&
			/Citrix Virtual Apps & Desktops/.test(files.content) &&
			/PowerShell/.test(files.content) &&
			/Azure Virtual Desktop/.test(files.content)
	],
	[
		'The career is one line that turns once and grows with every IT step',
		!exists('src/lib/components/CareerMap.svelte') &&
			!sourceText.includes("from 'maplibre") &&
			!files.pkg.includes('maplibre-gl') &&
			// The turn sits on the second-chance Abitur, one band per later station.
			files.careerAxis.includes("station.id === 'bos'") &&
			['lmu', 'itfactum', 'kurzgesagt', 'provectus'].every((id) =>
				files.careerAxis.includes(`${id}: '`)
			) &&
			files.careerAxis.includes('class="line"') &&
			files.careerAxis.includes('class="track"')
	],
	[
		'The reader draws the career line, and it stands without support for that',
		files.careerAxis.includes('animation-timeline: view()') &&
			/@supports \(animation-timeline: view\(\)\)[\s\S]{0,80}prefers-reduced-motion: no-preference/.test(files.careerAxis) &&
			!sourceText.includes("careerAxis.addEventListener('scroll'")
	],
	[
		'Own projects are shown as running apps, linked only where Dennis cleared it',
		['tabiyume', 'upkeep', 'forkcast'].every((id) =>
			(files.content.match(new RegExp(`id: '${id}',`, 'g')) ?? []).length === 2
		) &&
			// Tabiyume and Upkeep in both languages. Forkcast is a private household app.
			[...files.content.matchAll(/link: \{ href: '([^']+)'/g)].map((m) => m[1]).sort().join() ===
				['https://commander.wiredude.de', 'https://commander.wiredude.de', 'https://www.tabiyume.de', 'https://www.tabiyume.de'].join() &&
			!/github\.com|web\.app/.test(files.content) &&
			// Upkeep shows card art that is not Dennis's own, so it carries the credit.
			(files.content.match(/© Wizards of the Coast/g) ?? []).length === 2 &&
			files.projects.includes('alt={image.alt}') &&
			files.projects.includes('project.note')
	],
	[
		'Platforms, projects and stations open natively, one at a time',
		// Native details with a shared name: keyboard, find in page and a load
		// without JavaScript all work, and closed content is out of the tab order.
		[['platforms', 'platform'], ['projects', 'project'], ['careerAxis', 'station']].every(
			([file, name]) => files[file].includes(`name="${name}"`) && files[file].includes('<summary>')
		) && [files.platforms, files.projects].every((file) => file.includes('open={i === 0}'))
	],
	[
		'No closing reflection on the career axis',
		!files.content.includes('closing:') && !files.careerAxis.includes('career.closing')
	],
	[
		'Section headings carry two tiers instead of one',
		files.styles.includes('.section-head {') &&
			files.styles.includes('.section-head-quiet {') &&
			[files.platforms, files.projects, files.approach, files.careerAxis, files.contact].every((file) =>
				file.includes('class="section-head"')
			) &&
			[files.approach, files.contact].every((file) => file.includes('section-head-quiet')) &&
			!/text-5xl font-extrabold/.test(sourceText)
	],
	[
		'List markers are short bands, not dots',
		files.styles.includes('.rule-item {') &&
			[files.projects, files.careerAxis, files.caseStudy].every((file) =>
				file.includes('rule-item')
			) &&
			!/h-1 w-1 shrink-0 rounded-full/.test(sourceText)
	],
	[
		'Figures stay in columns',
		// Counts and years stack, and proportional digits would let them drift.
		/\.figure \{[^}]*tabular-nums/.test(files.styles) &&
			/\.meta \{[^}]*tabular-nums/.test(files.styles) &&
			[files.hero, files.platforms, files.careerAxis, files.caseStudy].every((file) =>
				/class="figure/.test(file)
			)
	],
	[
		'No section or step numbering anywhere',
		/*
			"If the user can count, they do not need the label." Numbered eyebrows
			above headings, numbered steps inside the diagram and a numbered phase
			marker on the axis are all the same tell.

			This looks for the rendered pair of digits rather than for one markup
			shape. The first version of this check only knew about literals inside
			a `figure` span and passed while `{track === 'commercial' ? '01' : '02'}`
			was still on the page.
		*/
		!/['">]0[1-9]['"<]/.test(
			[files.hero, files.platforms, files.approach, files.careerAxis, files.projects,
			 files.contact, files.caseStudy].join('\n')
		)
	],
	[
		'No uppercase micro-labels anywhere',
		!/uppercase/.test(sourceText)
	],
	[
		'Credentials sit beside the contact details, not in a section of their own',
		!exists('src/lib/components/Certifications.svelte') &&
			files.contact.includes('content.credentials.items') &&
			!files.site.includes('<Certifications')
	],
	[
		'Nav travels home from a case study instead of dangling on a sub-path',
		files.nav.includes('isOverview') && files.nav.includes('prefix')
	],
	// ---------------------------------------------------------------- anti-AI
	// Mechanical checks for the signatures that mark a page as machine-made.
	// These are cheap to run and cheap to violate by accident, which is exactly
	// the combination that makes them worth pinning.
	['No transition: all, properties are named', !/transition:\s*all|transition-all/.test(sourceText)],
	['No gradient text', !/bg-clip-text|text-transparent/.test(sourceText)],
	[
		'No neon or outer glow',
		/*
			What makes a glow is blur with no offset. A zero-blur box-shadow at an
			offset of zero is a ring, which is a legitimate way to mark state, so
			the blur radius is what this looks at rather than the leading zeros.
		*/
		!/box-shadow:\s*0 0 (?!0)/.test(sourceText) &&
			!/shadow-\[0_0_(?!0)/.test(sourceText) &&
			!/drop-shadow-\[0_0_(?!0)/.test(sourceText)
	],
	['No custom cursor', !/cursor:\s*url|cursor-\[/.test(sourceText)],
	['Viewport height is dynamic, never h-screen', !/h-screen/.test(sourceText)],
	['Nothing enters from scale(0)', !/scale\(0\)|scale-0\b/.test(sourceText)],
	[
		'No pure black as a visible colour',
		// `black` is legitimate inside a mask, where it is an alpha value rather
		// than a colour anyone sees. Everywhere else it flattens the palette.
		!/#000000|#000\b|rgb\(0,\s*0,\s*0\)/.test(sourceText) &&
			sourceText
				.split('\n')
				.filter((line) => /\bblack\b/.test(line))
				.every((line) => /mask-image/.test(line))
	],
	[
		'No three-equal-column feature row',
		// The most worn layout on the web. Three
		// principles are exactly the content that invites it.
		!/grid-cols-3|repeat\(3,|1fr 1fr 1fr/.test(files.approach) &&
			// The principles step down at 45 degrees instead of standing in a row.
			files.approach.includes('margin-left: calc(var(--step) * var(--i))') &&
			files.approach.includes('grid-auto-rows: var(--step)')
	],
	[
		'Copy carries no marketing filler',
		!/elevate|seamless|unleash|next-gen|revolutioni|cutting-edge|state-of-the-art|passionate|nahtlos|leidenschaft/i.test(
			files.content
		)
	],
	[
		'Every section uses a different layout family',
		// Six sections, six grid signatures. Two sections sharing one is the
		// point at which a page starts reading as a template.
		new Set(
			[files.hero, files.platforms, files.projects, files.approach, files.careerAxis, files.contact]
				.map((file) => (file.match(/grid-template-columns: [^;]+/g) ?? []).sort().join('|'))
		).size === 6
	],

	// ---------------------------------------------------------------- delight
	// Three moments earn a response: the download, the address, the row the
	// reader is aiming at. Each states only what is true and none of them may
	// move the layout while being used.
	[
		'The CV download confirms without claiming completion',
		// Both labels stay in the layout, so the control cannot resize mid-press.
		files.cvButton.includes("grid-template-areas: 'stack'") &&
			files.cvButton.includes('aria-label={label}') &&
			files.cvButton.includes('role="status"') &&
			// The click proves the download started. Nothing on this page can
			// observe that it finished, so no label may say so. Checked against the
			// shipped strings rather than the source, which discusses the rule.
			/started: 'Download gestartet'/.test(files.content) &&
			/started: 'Download started'/.test(files.content) &&
			!/(abgeschlossen|fertig|downloaded|saved)'/i.test(files.content)
	],
	[
		'Copying the address recovers honestly when the clipboard is refused',
		files.contact.includes('navigator.clipboard.writeText') &&
			// A refused clipboard must not report success; the address gets
			// selected instead so the reader's own shortcut works.
			files.contact.includes('selectNodeContents') &&
			files.contact.includes("announce('selected')") &&
			// The button's accessible name never becomes a claim about the past.
			files.contact.includes('aria-label={content.contact.copy}')
	],
	[
		'Station detail is available on request, the current role from the start',
		files.careerAxis.includes('station.bullets.length > 1') &&
			files.careerAxis.includes('open={i === stations.length - 1}') &&
			files.careerAxis.includes('content.career.detail') &&
			files.content.includes("detail: 'Aufgaben'")
	],
	[
		'Hover feedback is gated to real pointers, focus gets its own',
		[files.hero, files.platforms, files.nav].every((file) =>
			file.includes('@media (hover: hover) and (pointer: fine)')
		) &&
			[files.hero, files.platforms, files.projects].every((file) => file.includes(':focus-visible'))
	],
	[
		'Interface motion stays short and folds under reduced motion',
		files.styles.includes('--ease-out-strong') &&
			// A stage crossing the page may take longer than a button, never a second.
			[...business.matchAll(/(\d+)ms/g)].every((m) => Number(m[1]) <= 1100) &&
			[files.hero, files.platforms, files.projects, files.careerAxis, files.contact, files.cvButton, files.nav, files.caseStudy, files.styles].every(
				(file) => file.includes('prefers-reduced-motion')
			)
	],
	[
		'The bands draw in once and are complete without the animation',
		files.hero.includes('backwards') &&
			!/\.bands path \{[^}]*stroke-dash/.test(files.hero) &&
			!/infinite/.test(business)
	],

	[
		'Contact renders the requested email and the CV, nothing else',
		files.contact.includes('mailto:{content.contact.email}') &&
			files.content.includes("email: 'dennis@wiredu.cloud'") &&
			!files.contact.includes('<form')
	]
];

/*
	The CV is a download rather than a page asset, so its weight never blocks a
	render, but it does travel in full to every reader who clicks it. This was a
	soft note while the shipped export was 8.6 MB; now that a 0.4 MB version
	exists the budget is a real one, because a silent regression back to the
	unoptimised export is the likely failure and nothing else would catch it.
*/
const cvPath = new URL('../static/docs/Lebenslauf_Dennis_Wiredu.pdf', import.meta.url);
const cvMb = existsSync(cvPath) ? statSync(cvPath).size / 1e6 : Infinity;
checks.push(['CV download stays within its weight budget', cvMb <= 2]);

let failed = 0;
for (const [label, passed] of checks) {
	console.log(`${passed ? 'PASS' : 'FAIL'}  ${label}`);
	if (!passed) failed += 1;
}

if (Number.isFinite(cvMb)) {
	console.log(`\nCV: ${cvMb.toFixed(2)} MB of a 2 MB budget.`);
}

if (failed > 0) {
	console.error(`\n${failed} taste check${failed === 1 ? '' : 's'} failed.`);
	process.exit(1);
}

console.log(`\nAll ${checks.length} taste checks passed.`);
