/**
 * The site is written for one reader: someone deciding whether to invite
 * Dennis to an interview. That shapes the model.
 *
 * `platforms` leads and is ordered by scale, not by date, because "how big
 * were the environments you ran" is the first question a hiring manager has.
 * Each platform carries both a card summary for the overview and the long
 * form for its own page under /projekte/<slug>.
 *
 * `projects` holds the apps Dennis built for himself and friends. It follows the
 * platforms because it is the second proof: he also ships whole products.
 *
 * `stations` stays oldest-first by start date.
 * `track` splits the list at the career change: everything up to the last
 * purchasing role is `commercial`, everything from the second-chance Abitur
 * onwards is `it`. The axis shows that split visually rather than labelling it.
 */
export type Station = {
	id: string;
	track: 'commercial' | 'it';
	company: string;
	role: string;
	period: string;
	/** Short form for the axis marker, e.g. "2011". */
	year: string;
	summary: string;
	bullets: string[];
};

export type BandColor = 'blue' | 'green' | 'orange' | 'yellow';

export type Platform = {
	/** URL segment under /projekte/. Stable, do not rename casually. */
	slug: string;
	name: string;
	/** For the hero, where the label has to fit on its band. */
	shortName: string;
	sector: string;
	period: string;
	/** Drives the width of the band. The visible figure is `scaleValue`. */
	users: number;
	/** The colour this platform keeps on every page. */
	band: BandColor;
	scaleValue: string;
	scaleLabel: string;
	summary: string;
	context: string;
	task: string;
	work: string[];
	outcome: string;
	stack: string[];
};

export type Project = {
	id: 'tabiyume' | 'upkeep' | 'forkcast';
	name: string;
	tagline: string;
	description: string;
	/** What the app does, one capability per line. */
	features: string[];
	stack: string[];
	/** Only for apps Dennis has cleared for visitors. Forkcast stays private. */
	link?: { href: string; label: string };
	/** One wide screen or phone screens, always the running app with demo data. */
	images: { src: string; alt: string; width: number; height: number }[];
	/** Credit for pictures inside a screenshot that are not Dennis's own. */
	note?: string;
};

export type ApproachItem = {
	title: string;
	body: string;
	/**
	 * Concrete tooling per principle. Recruiters and applicant tracking still
	 * scan for product names, so the keywords stay on the page; hanging them
	 * off a principle beats a decontextualised skill dump.
	 */
	tools: string[];
};

export type SiteContent = {
	meta: { title: string; description: string };
	nav: {
		platforms: string;
		projects: string;
		approach: string;
		career: string;
		contact: string;
	};
	hero: {
		name: string;
		role: string;
		positioning: string;
		ctaContact: string;
		ctaCv: string;
	};
	cv: { href: string; note: string; started: string };
	platforms: { title: string; intro: string; cta: string; items: Platform[] };
	projects: { title: string; intro: string; items: Project[] };
	approach: { title: string; intro: string; items: ApproachItem[] };
	/*
		No closing reflection here on purpose. The register for the whole site is
		factual: what was built, how large, with what. Summarising one's own
		trajectory ("what stayed with me was...") is the voice of a LinkedIn post
		and is unwanted anywhere on the page.
	*/
	career: {
		title: string;
		intro: string;
		/** Label on the per-station disclosure. */
		detail: string;
		stations: Station[];
	};
	credentials: { title: string; items: { name: string; issuer: string; year: string }[] };
	contact: {
		title: string;
		intro: string;
		email: string;
		copy: string;
		copied: string;
		copyFallback: string;
	};
	caseStudy: {
		back: string;
		context: string;
		task: string;
		work: string;
		outcome: string;
		stack: string;
		scale: string;
		period: string;
		sector: string;
	};
};

const CV_HREF = '/docs/Lebenslauf_Dennis_Wiredu.pdf';
const TABIYUME_STACK = [
	'SvelteKit 5',
	'TypeScript (strict)',
	'Tailwind CSS 4',
	'Firebase Realtime Database',
	'MapLibre GL',
	'Azure Static Web Apps',
	'GitHub Actions CI/CD'
];
const UPKEEP_STACK = ['SvelteKit', 'TypeScript', 'Firestore', 'Cloud Functions', 'Claude', 'MCP'];
const FORKCAST_STACK = ['SvelteKit', 'TypeScript', 'Firestore', 'Cloud Functions', 'Claude'];

/** Shared by both languages: size, colour and files do not translate. */
const BANDS = {
	'automotive-muenchen': { users: 15000, band: 'blue' },
	bundesbehoerde: { users: 7000, band: 'green' },
	'greenfield-cvad': { users: 700, band: 'orange' },
	'cvad-betrieb': { users: 700, band: 'yellow' }
} as const;
const WIDE = { width: 1800, height: 1125 };
const PHONE = { width: 900, height: 1948 };

export const de: SiteContent = {
	meta: {
		title: 'Dennis Wiredu - Citrix Plattform & Cloud Engineer',
		description:
			'Infrastruktur-Engineer aus München. Aufbau und Betrieb von Virtualisierungs- und Cloud-Plattformen für 700 bis über 15.000 Nutzer.'
	},
	nav: {
		platforms: 'Plattformen',
		projects: 'Projekte',
		approach: 'Arbeitsweise',
		career: 'Werdegang',
		contact: 'Kontakt'
	},
	hero: {
		name: 'Dennis Wiredu',
		role: 'Citrix Plattform & Cloud Engineer',
		positioning: 'Ich baue Virtualisierungs- und Cloud-Plattformen und halte sie im Betrieb.',
		ctaContact: 'Kontakt aufnehmen',
		ctaCv: 'Lebenslauf (PDF)'
	},
	cv: { href: CV_HREF, note: 'Vollständiger Lebenslauf als PDF', started: 'Download gestartet' },
	platforms: {
		title: 'Plattformen',
		intro:
			'Vier Umgebungen, von der Architektur bis zum Regelbetrieb. Sortiert nach Größe, nicht nach Datum.',
		cta: 'Plattform ansehen',
		items: [
			{
				slug: 'automotive-muenchen',
				...BANDS['automotive-muenchen'],
				name: 'Automobilhersteller München',
				shortName: 'Automobilhersteller München',
				sector: 'Automotive',
				period: '08/2023 - 09/2024',
				scaleValue: '15.000+',
				scaleLabel: 'Nutzer',
				summary:
					'Automatisierung und Skalierung einer der größten Citrix-Umgebungen im Konzernumfeld.',
				context:
					'Ein Automobilhersteller in München stellt die Arbeitsplätze eines Großteils seiner Belegschaft über Citrix bereit. Die Umgebung ist über Jahre gewachsen und gehört mit über 15.000 Nutzern zu den größten im Konzernumfeld.',
				task: 'Den laufenden Betrieb automatisieren, das Golden-Image-Management für diese Größenordnung beherrschbar halten und die Infrastruktur auf einen aktuellen Stand heben.',
				work: [
					'Wiederkehrende Citrix-Betriebsprozesse in PowerShell automatisiert, statt sie weiter manuell auszuführen',
					'PVS Image Management verantwortet: den kompletten Golden-Image-Lifecycle für über 15.000 Nutzer',
					'Ein Major-Upgrade der Citrix-Infrastruktur geplant und durchgeführt',
					'Das Monitoring mit Nagios aufgebaut und die Ivanti-Personalisierungsrichtlinien gepflegt',
					'2nd und 3rd Level Support geleistet und den Betrieb in technischer Dokumentation und SOPs festgehalten'
				],
				outcome:
					'Wiederkehrende Betriebsaufgaben laufen skriptgesteuert statt per Hand, das Major-Upgrade ist umgesetzt, und der Betrieb ist über SOPs und Dokumentation übergabefähig.',
				stack: [
					'Citrix Virtual Apps & Desktops',
					'Citrix Provisioning Services',
					'PowerShell',
					'Nagios',
					'Ivanti',
					'Active Directory'
				]
			},
			{
				slug: 'bundesbehoerde',
				...BANDS['bundesbehoerde'],
				name: 'Bundesbehörde',
				shortName: 'Bundesbehörde',
				sector: 'Öffentlicher Sektor',
				period: '08/2025 - 01/2026',
				scaleValue: 'ca. 7.000',
				scaleLabel: 'Nutzer',
				summary: 'Upgrades und Störungsbehebung in einer großen Behördenumgebung.',
				context:
					'Eine Bundesbehörde betreibt ihre Arbeitsplätze über eine Citrix-Umgebung für rund 7.000 Nutzer. Behördenumgebungen sind änderungsarm und stark reglementiert, jede Anpassung will belegt sein.',
				task: 'Die Infrastruktur auf einen gepflegten Stand bringen und komplexe Störungen bis zur Ursache verfolgen, statt sie nur zu umgehen.',
				work: [
					'Upgrades und Updates der Citrix-Infrastruktur geplant und durchgeführt',
					'Root-Cause-Analyse komplexer Störungen im 2nd und 3rd Level',
					'Technische Dokumentation und SOPs erstellt, um den Betrieb zu standardisieren'
				],
				outcome:
					'Die Umgebung ist auf einem gepflegten Versionsstand, wiederkehrende Störungsbilder sind auf ihre Ursache zurückgeführt und der Betrieb ist dokumentiert.',
				stack: [
					'Citrix Virtual Apps & Desktops',
					'Citrix NetScaler',
					'Active Directory',
					'ITSM & Change Management'
				]
			},
			{
				slug: 'greenfield-cvad',
				...BANDS['greenfield-cvad'],
				name: 'Kirchliche Einrichtung, Greenfield-Aufbau',
				shortName: 'Greenfield-Aufbau',
				sector: 'Non-Profit',
				period: '03/2025 - heute',
				scaleValue: 'ca. 700',
				scaleLabel: 'Nutzer',
				summary: 'Kompletter Neuaufbau einer CVAD-Plattform, von der Architektur bis zum Go-live.',
				context:
					'Eine kirchliche Einrichtung mit rund 700 Nutzern braucht eine neue Plattform für die Bereitstellung ihrer Arbeitsplätze. Kein Bestand, auf dem sich aufbauen ließe: ein Greenfield.',
				task: 'Die Plattform von der Architektur bis zum Go-live verantworten, und dabei den späteren Betrieb von Anfang an mitentwerfen statt ihn nachzureichen.',
				work: [
					'Architektur, Dimensionierung und Konfiguration der CVAD-Plattform vollständig neu aufgesetzt',
					'Die Betriebs-, Deployment- und Freigabeprozesse entworfen, bevor die Plattform in Betrieb ging',
					'Ein Personalisierungs-Framework über Ivanti aufgebaut',
					'Systematisch getestet, bevor der erste Nutzer auf die Plattform kam'
				],
				outcome:
					'Die Plattform ging zusammen mit ihren Betriebs-, Deployment- und Freigabeprozessen live.',
				stack: [
					'Citrix Virtual Apps & Desktops',
					'Citrix NetScaler',
					'Ivanti',
					'Active Directory',
					'PowerShell'
				]
			},
			{
				slug: 'cvad-betrieb',
				...BANDS['cvad-betrieb'],
				name: 'Kirchliche Einrichtung, Betrieb',
				shortName: 'Betrieb',
				sector: 'Non-Profit',
				period: '10/2024 - heute',
				scaleValue: 'ca. 700',
				scaleLabel: 'Nutzer',
				summary: 'Laufender Betrieb und Standardisierung einer bestehenden CVAD-Plattform.',
				context:
					'Dieselbe Einrichtung betreibt parallel eine bestehende CVAD-Plattform. Vieles lief hier über eingespielte, aber nirgends festgehaltene Handgriffe.',
				task: 'Den laufenden Betrieb sicherstellen und die manuellen Abläufe durch nachvollziehbare Standardprozesse ersetzen.',
				work: [
					'Infrastruktur-Upgrades durchgeführt und Störungen behoben',
					'Die Ivanti-Personalisierungsrichtlinien verwaltet',
					'Manuelle Abläufe durch dokumentierte Standardprozesse abgelöst'
				],
				outcome:
					'Die Abläufe sind dokumentiert und damit nicht mehr an einzelne Personen gebunden.',
				stack: ['Citrix Virtual Apps & Desktops', 'Ivanti', 'Active Directory', 'PowerShell']
			}
		]
	},
	projects: {
		title: 'Eigene Projekte',
		intro: 'Apps, die ich selbst entworfen und gebaut habe.',
		items: [
			{
				id: 'tabiyume',
				name: 'Tabiyume',
				tagline: 'App zur Reiseplanung',
				description:
					'Allein umgesetzt, von der Idee bis zum Deployment.',
				features: [
					'Funktioniert offline und gleicht sich mit der Cloud ab',
					'Gemeinsames Planen in Echtzeit auf einer interaktiven Karte',
					'Tagesplan mit Zeiten, Kosten und offenen Reservierungen'
				],
				stack: TABIYUME_STACK,
				link: { href: 'https://www.tabiyume.de', label: 'tabiyume.de öffnen' },
				images: [
					{
						src: '/images/projects/tabiyume-planner.webp',
						alt: 'Tabiyume am Desktop: Karte von Japan mit Reiseroute und Tagesplan',
						...WIDE
					},
					{
						src: '/images/projects/tabiyume-today.webp',
						alt: 'Tabiyume am Handy: der heutige Reisetag mit nächstem Ziel',
						...PHONE
					}
				]
			},
			{
				id: 'upkeep',
				name: 'Upkeep',
				tagline: 'Deckmanager und Online-Tisch für Magic Commander',
				description:
					'Freunde öffnen einen Link und spielen zusammen, jeder im eigenen Browser.',
				features: [
					'Bis zu sechs Personen an einem Tisch, ohne Konto',
					'Lebenspunkte, Karten und Züge erscheinen bei allen gleichzeitig',
					'Über einen eigenen MCP-Server analysiert Claude Decks und schlägt Änderungen vor'
				],
				stack: UPKEEP_STACK,
				link: { href: 'https://commander.wiredude.de', label: 'Upkeep öffnen' },
				images: [
					{
						src: '/images/projects/upkeep-table.webp',
						alt: 'Spieltisch in Upkeep mit drei Personen, ihren Karten und dem Spielverlauf',
						...WIDE
					},
					{
						src: '/images/projects/upkeep-deck.webp',
						alt: 'Deckeditor in Upkeep mit einem Commander-Deck aus 99 Karten',
						...WIDE
					}
				],
				note: 'Inoffizielles Fanprojekt. Kartenbilder von Scryfall, © Wizards of the Coast.'
			},
			{
				id: 'forkcast',
				name: 'Forkcast',
				tagline: 'Mahlzeiten, Einkauf und Haushaltsbuch für zwei',
				description:
					'Eine private App für einen gemeinsamen Haushalt, hier mit Demodaten.',
				features: [
					'Aus dem Wochenplan entsteht die Einkaufsliste, sortiert nach Supermarktbereich',
					'Claude liest Rezepte aus Text oder Screenshot ein',
					'Nährwerte pro Person, Kassenbons und Budgets an einem Ort'
				],
				stack: FORKCAST_STACK,
				images: [
					{
						src: '/images/projects/forkcast-day.webp',
						alt: 'Forkcast: Tagesplan mit Nährwerten für zwei Personen',
						...PHONE
					},
					{
						src: '/images/projects/forkcast-shopping.webp',
						alt: 'Forkcast: Einkaufsliste nach Supermarktbereich',
						...PHONE
					}
				]
			}
		]
	},
	approach: {
		title: 'Arbeitsweise',
		intro: 'Drei Dinge, die ich in jeder Umgebung gleich handhabe.',
		items: [
			{
				title: 'Automatisieren, was sich wiederholt',
				body: 'Wiederkehrende Betriebsaufgaben gehören in ein Skript, nicht in eine Klickanleitung. Das kostet einmal Zeit und nimmt danach dauerhaft Fehlerquellen aus dem Betrieb.',
				tools: ['PowerShell', 'Terraform', 'Ansible', 'GitHub Actions (CI/CD)']
			},
			{
				title: 'Den Betrieb vor dem Go-live entwerfen',
				body: 'Eine Plattform ist nicht fertig, wenn sie läuft, sondern wenn feststeht, wie sie betrieben, aktualisiert und freigegeben wird. Diese Prozesse entstehen zusammen mit der Architektur.',
				tools: [
					'Citrix Virtual Apps & Desktops',
					'Citrix NetScaler',
					'Provisioning Services',
					'Azure Virtual Desktop',
					'Microsoft Azure & 365',
					'Ivanti'
				]
			},
			{
				title: 'So übergeben, dass es ohne mich weitergeht',
				body: 'Dokumentation und SOPs entstehen mit der Arbeit, nicht danach. Sonst hängt der Betrieb an der Person, die ihn aufgebaut hat.',
				tools: [
					'Technische Dokumentation',
					'SOP-Erstellung',
					'ITSM & Change Management',
					'Nagios Monitoring',
					'Active Directory'
				]
			}
		]
	},
	career: {
		title: 'Werdegang',
		detail: 'Aufgaben',
		intro:
			'Ich habe im Einkauf gearbeitet, das Abitur auf dem zweiten Bildungsweg nachgeholt, bin über Werkstudentenstellen in die IT eingestiegen und arbeite seit 2023 in der Virtualisierung.',
		stations: [
			{
				id: 'hausladen',
				track: 'commercial',
				company: 'Hausladen Fruchthandels GmbH',
				role: 'Ausbildung zum Kaufmann im Groß- und Außenhandel (IHK)',
				period: '09/2011 - 06/2014',
				year: '2011',
				summary: 'Dreijährige duale Ausbildung im Großhandel mit IHK-Abschluss.',
				bullets: ['Kaufmännische Ausbildung im Groß- und Außenhandel, abgeschlossen mit IHK-Prüfung']
			},
			{
				id: 'notebooksbilliger',
				track: 'commercial',
				company: 'notebooksbilliger.de',
				role: 'Einkäufer',
				period: '12/2014 - 09/2015',
				year: '2014',
				summary: 'Einkauf bei einem Online-Händler für Unterhaltungselektronik.',
				bullets: ['Einkauf und Lieferantenkommunikation im Elektronikhandel']
			},
			{
				id: 'businesscoffee',
				track: 'commercial',
				company: 'Business-Coffee GmbH',
				role: 'Einkäufer / Purchase Manager',
				period: '10/2015 - 12/2016',
				year: '2015',
				summary:
					'Verantwortung für den gesamten Einkauf, die letzte Station vor dem Wechsel in die IT.',
				bullets: ['Einkauf und Betreuung der Lieferanten']
			},
			{
				id: 'bos',
				track: 'it',
				company: 'Berufliche Oberschule (BOS) München',
				role: 'Allgemeine Hochschulreife (Zweiter Bildungsweg)',
				period: '2017 - 2019',
				year: '2017',
				summary: 'Abitur auf dem zweiten Bildungsweg, der Anfang des Wechsels in die IT.',
				bullets: ['Allgemeine Hochschulreife über den zweiten Bildungsweg']
			},
			{
				id: 'lmu',
				track: 'it',
				company: 'Ludwig-Maximilians-Universität München',
				role: 'Studium Medieninformatik (5 Semester, ohne Abschluss)',
				period: '10/2020 - 02/2023',
				year: '2020',
				summary:
					'Schwerpunkt Mensch-Maschine-Interaktion. Abgebrochen, um in die IT-Beratung einzusteigen.',
				bullets: [
					'Fünf Semester Medieninformatik mit Schwerpunkt Mensch-Maschine-Interaktion',
					'Ohne Abschluss beendet, um in die IT-Beratung einzusteigen'
				]
			},
			{
				id: 'itfactum',
				track: 'it',
				company: 'it factum GmbH',
				role: 'Werkstudent Administration',
				period: '08/2021 - 07/2022',
				year: '2021',
				summary:
					'Betreuung der Netzwerkinfrastruktur und der internen Dienste eines IT-Dienstleisters.',
				bullets: [
					'Pflege interner Services: Microsoft 365, SharePoint, Teams, VoIP, openLDAP, Linux-Webserver',
					'Monitoring der Server- und Serviceinfrastruktur mit Zabbix',
					'Einrichtung neuer Server und Services, teils automatisiert mit Ansible',
					'On- und Offboarding inkl. Hardware-Beschaffung und Account-Verwaltung',
					'IT-Support über internen ServiceDesk (JIRA), Inventarisierung, Verschlüsselungslösung'
				]
			},
			{
				id: 'kurzgesagt',
				track: 'it',
				company: 'Kurzgesagt - In a Nutshell GmbH',
				role: 'Working Student IT',
				period: '08/2022 - 01/2023',
				year: '2022',
				summary: 'IT-Support beim größten Wissenschaftskanal Europas auf YouTube.',
				bullets: [
					'Technisches On- und Offboarding neuer Mitarbeitender',
					'Interner IT-Support und administrative Unterstützung bei VR-Themen',
					'Koordination von Hardware-Bestellungen',
					'Schnittstelle zum externen IT-Dienstleister',
					'Administration der Office-365-Lösungen'
				]
			},
			{
				id: 'provectus',
				track: 'it',
				company: 'Provectus GmbH',
				role: 'Vom Citrix Engineer zum Citrix Consultant',
				period: '02/2023 - heute',
				year: '2023',
				summary:
					'Vom Trainee zum Consultant im Bereich Virtualisierung: Aufbau, Betrieb und Automatisierung von Citrix-Plattformen mit 700 bis 15.000+ Nutzern.',
				bullets: [
					'02/2023 - 07/2023: Traineeprogramm mit Virtualisierung, Active Directory, Netzwerken, Citrix NetScaler, CVAD sowie Azure- und M365-Grundlagen',
					'Seit 08/2023: Citrix Consultant mit Fokus auf Aufbau, Betrieb und Automatisierung großer Virtualisierungsplattformen'
				]
			}
		]
	},
	credentials: {
		title: 'Zertifizierungen',
		items: [
			{ name: 'Azure Virtual Desktop Specialty', issuer: 'Microsoft AZ-140', year: '2024' },
			{
				name: 'Security, Compliance and Identity Fundamentals',
				issuer: 'Microsoft SC-900',
				year: '2025'
			},
			{ name: 'Cybersecurity Certificate', issuer: 'Google', year: '2024' }
		]
	},
	contact: {
		title: 'Kontakt',
		intro: 'Am schnellsten per E-Mail.',
		email: 'dennis@wiredu.cloud',
		copy: 'Kopieren',
		copied: 'Kopiert',
		copyFallback: 'Markiert'
	},
	caseStudy: {
		back: 'Alle Plattformen',
		context: 'Ausgangslage',
		task: 'Aufgabe',
		work: 'Umsetzung',
		outcome: 'Ergebnis',
		stack: 'Eingesetzt',
		scale: 'Größe',
		period: 'Zeitraum',
		sector: 'Branche'
	}
};

export const en: SiteContent = {
	meta: {
		title: 'Dennis Wiredu - Citrix Platform & Cloud Engineer',
		description:
			'Infrastructure engineer based in Munich. Building and running virtualization and cloud platforms for 700 to over 15,000 users.'
	},
	nav: {
		platforms: 'Platforms',
		projects: 'Projects',
		approach: 'Approach',
		career: 'Career',
		contact: 'Contact'
	},
	hero: {
		name: 'Dennis Wiredu',
		role: 'Citrix Platform & Cloud Engineer',
		positioning: 'I build virtualization and cloud platforms, and keep them running.',
		ctaContact: 'Get in touch',
		ctaCv: 'CV (PDF)'
	},
	cv: { href: CV_HREF, note: 'Full CV as a PDF', started: 'Download started' },
	platforms: {
		title: 'Platforms',
		intro:
			'Four environments, from architecture through to day-to-day operations. Ordered by size, not by date.',
		cta: 'View platform',
		items: [
			{
				slug: 'automotive-muenchen',
				...BANDS['automotive-muenchen'],
				name: 'Munich automotive manufacturer',
				shortName: 'Munich automotive manufacturer',
				sector: 'Automotive',
				period: '08/2023 - 09/2024',
				scaleValue: '15,000+',
				scaleLabel: 'users',
				summary: 'Automated and scaled one of the largest Citrix environments in the group.',
				context:
					'A Munich automotive manufacturer delivers workplaces to most of its workforce through Citrix. The environment had grown over years and, at more than 15,000 users, ranks among the largest in the group.',
				task: 'Automate day-to-day operations, keep golden-image management workable at that size, and bring the infrastructure up to a current release.',
				work: [
					'Automated recurring Citrix operations processes in PowerShell instead of continuing to run them by hand',
					'Owned PVS image management: the full golden-image lifecycle for more than 15,000 users',
					'Planned and executed a major upgrade of the Citrix infrastructure',
					'Built monitoring with Nagios and maintained the Ivanti personalization policies',
					'Provided 2nd and 3rd level support and captured operations in technical documentation and SOPs'
				],
				outcome:
					'Recurring operational work runs from scripts rather than by hand, the major upgrade is done, and operations are documented well enough to hand over.',
				stack: [
					'Citrix Virtual Apps & Desktops',
					'Citrix Provisioning Services',
					'PowerShell',
					'Nagios',
					'Ivanti',
					'Active Directory'
				]
			},
			{
				slug: 'bundesbehoerde',
				...BANDS['bundesbehoerde'],
				name: 'Federal agency',
				shortName: 'Federal agency',
				sector: 'Public sector',
				period: '08/2025 - 01/2026',
				scaleValue: '~7,000',
				scaleLabel: 'users',
				summary: 'Upgrades and incident resolution in a large government environment.',
				context:
					'A federal agency runs its workplaces on a Citrix environment serving around 7,000 users. Government environments change slowly and are tightly regulated: every adjustment has to be justified.',
				task: 'Bring the infrastructure to a maintained release level and trace complex incidents to their root cause rather than working around them.',
				work: [
					'Planned and executed upgrades and updates of the Citrix infrastructure',
					'Root-cause analysis of complex incidents at 2nd and 3rd level',
					'Wrote technical documentation and SOPs to standardize operations'
				],
				outcome:
					'The environment sits on a maintained release level, recurring incident patterns are traced to their cause, and operations are documented.',
				stack: [
					'Citrix Virtual Apps & Desktops',
					'Citrix NetScaler',
					'Active Directory',
					'ITSM & change management'
				]
			},
			{
				slug: 'greenfield-cvad',
				...BANDS['greenfield-cvad'],
				name: 'Religious institution, greenfield build',
				shortName: 'Greenfield build',
				sector: 'Non-profit',
				period: '03/2025 - present',
				scaleValue: '~700',
				scaleLabel: 'users',
				summary: 'Full build of a CVAD platform, from architecture to go-live.',
				context:
					'A religious institution with around 700 users needed a new platform to deliver its workplaces. There was nothing to build on: a greenfield.',
				task: 'Own the platform from architecture to go-live, and design how it would be operated up front rather than adding that afterwards.',
				work: [
					'Set up architecture, sizing and configuration of the CVAD platform from scratch',
					'Designed the operations, deployment and release processes before the platform went live',
					'Built a personalization framework on Ivanti',
					'Tested systematically before the first user reached the platform'
				],
				outcome:
					'The platform went live together with its operations, deployment and release processes.',
				stack: [
					'Citrix Virtual Apps & Desktops',
					'Citrix NetScaler',
					'Ivanti',
					'Active Directory',
					'PowerShell'
				]
			},
			{
				slug: 'cvad-betrieb',
				...BANDS['cvad-betrieb'],
				name: 'Religious institution, operations',
				shortName: 'Operations',
				sector: 'Non-profit',
				period: '10/2024 - present',
				scaleValue: '~700',
				scaleLabel: 'users',
				summary: 'Ongoing operations and standardization of an existing CVAD platform.',
				context:
					'The same institution runs an existing CVAD platform alongside it. Much of it ran on well-practised steps that were written down nowhere.',
				task: 'Keep operations running and replace the manual routines with standard processes anyone can follow.',
				work: [
					'Carried out infrastructure upgrades and resolved incidents',
					'Managed the Ivanti personalization policies',
					'Replaced manual routines with documented standard processes'
				],
				outcome: 'The routines are documented and no longer tied to individual people.',
				stack: ['Citrix Virtual Apps & Desktops', 'Ivanti', 'Active Directory', 'PowerShell']
			}
		]
	},
	projects: {
		title: 'My own projects',
		intro: 'Apps I designed and built myself.',
		items: [
			{
				id: 'tabiyume',
				name: 'Tabiyume',
				tagline: 'Trip-planning app',
				description:
					'Built entirely on my own, from the first idea to deployment.',
				features: [
					'Works offline and syncs to the cloud',
					'People plan together in real time on an interactive map',
					'Daily schedule with times, costs and open reservations'
				],
				stack: TABIYUME_STACK,
				link: { href: 'https://www.tabiyume.de', label: 'Open tabiyume.de' },
				images: [
					{
						src: '/images/projects/tabiyume-planner.webp',
						alt: 'Tabiyume on the desktop: map of Japan with route and daily schedule',
						...WIDE
					},
					{
						src: '/images/projects/tabiyume-today.webp',
						alt: 'Tabiyume on a phone: today with the next stop',
						...PHONE
					}
				]
			},
			{
				id: 'upkeep',
				name: 'Upkeep',
				tagline: 'Deck manager and online table for Magic Commander',
				description:
					'Friends open a link and play together, each in their own browser.',
				features: [
					'Up to six people at one table, no account needed',
					'Life totals, cards and turns update for everyone at once',
					'Through its own MCP server, Claude analyses decks and proposes changes'
				],
				stack: UPKEEP_STACK,
				link: { href: 'https://commander.wiredude.de', label: 'Open Upkeep' },
				images: [
					{
						src: '/images/projects/upkeep-table.webp',
						alt: 'Game table in Upkeep with three players, their cards and the game log',
						...WIDE
					},
					{
						src: '/images/projects/upkeep-deck.webp',
						alt: 'Deck editor in Upkeep with a Commander deck of 99 cards',
						...WIDE
					}
				],
				note: 'Unofficial fan project. Card images from Scryfall, © Wizards of the Coast.'
			},
			{
				id: 'forkcast',
				name: 'Forkcast',
				tagline: 'Meals, shopping and household budget for two',
				description:
					'A private app for one shared household, shown here with demo data.',
				features: [
					'The weekly plan turns into a shopping list, sorted by supermarket section',
					'Claude reads recipes from text or a screenshot',
					'Nutrition per person, receipts and budgets in one place'
				],
				stack: FORKCAST_STACK,
				images: [
					{
						src: '/images/projects/forkcast-day.webp',
						alt: 'Forkcast: daily plan with nutrition for two people',
						...PHONE
					},
					{
						src: '/images/projects/forkcast-shopping.webp',
						alt: 'Forkcast: shopping list by supermarket section',
						...PHONE
					}
				]
			}
		]
	},
	approach: {
		title: 'How I work',
		intro: 'Three things I handle the same way in every environment.',
		items: [
			{
				title: 'Automate whatever repeats',
				body: 'Recurring operational work belongs in a script, not in a click-by-click guide. It costs time once and removes a source of errors permanently.',
				tools: ['PowerShell', 'Terraform', 'Ansible', 'GitHub Actions (CI/CD)']
			},
			{
				title: 'Design operations before go-live',
				body: 'A platform is not finished when it runs, but when it is settled how it gets operated, updated and released. Those processes are designed together with the architecture.',
				tools: [
					'Citrix Virtual Apps & Desktops',
					'Citrix NetScaler',
					'Provisioning Services',
					'Azure Virtual Desktop',
					'Microsoft Azure & 365',
					'Ivanti'
				]
			},
			{
				title: 'Hand over so it runs without me',
				body: 'Documentation and SOPs are written alongside the work, not afterwards. Otherwise operations depend on whoever built them.',
				tools: [
					'Technical documentation',
					'SOP authoring',
					'ITSM & change management',
					'Nagios monitoring',
					'Active Directory'
				]
			}
		]
	},
	career: {
		title: 'Career',
		detail: 'Responsibilities',
		intro:
			'I worked in purchasing, took the second-chance route to a university entrance qualification, moved into IT through working-student roles, and have worked in virtualization since 2023.',
		stations: [
			{
				id: 'hausladen',
				track: 'commercial',
				company: 'Hausladen Fruchthandels GmbH',
				role: 'Apprenticeship in wholesale and foreign trade (IHK)',
				period: '09/2011 - 06/2014',
				year: '2011',
				summary: 'Three-year dual apprenticeship in wholesale, completed with the IHK exam.',
				bullets: ['Commercial apprenticeship in wholesale and foreign trade, IHK certified']
			},
			{
				id: 'notebooksbilliger',
				track: 'commercial',
				company: 'notebooksbilliger.de',
				role: 'Purchaser',
				period: '12/2014 - 09/2015',
				year: '2014',
				summary: 'Purchasing for an online consumer electronics retailer.',
				bullets: ['Purchasing and supplier communication in electronics retail']
			},
			{
				id: 'businesscoffee',
				track: 'commercial',
				company: 'Business-Coffee GmbH',
				role: 'Purchaser / Purchase Manager',
				period: '10/2015 - 12/2016',
				year: '2015',
				summary: 'Ran purchasing end to end, the last role before moving into IT.',
				bullets: ['Purchasing and supplier relationships']
			},
			{
				id: 'bos',
				track: 'it',
				company: 'Berufliche Oberschule (BOS) Munich',
				role: 'General higher education entrance qualification (second-chance route)',
				period: '2017 - 2019',
				year: '2017',
				summary: 'The second-chance route to a university entrance qualification, where the move into IT began.',
				bullets: ['General higher education entrance qualification via the second-chance route']
			},
			{
				id: 'lmu',
				track: 'it',
				company: 'Ludwig Maximilian University of Munich',
				role: 'Media informatics studies (5 semesters, unfinished)',
				period: '10/2020 - 02/2023',
				year: '2020',
				summary:
					'Focused on human-computer interaction. Left before finishing to start in IT consulting.',
				bullets: [
					'Five semesters of media informatics with a focus on human-computer interaction',
					'Left before finishing to start in IT consulting'
				]
			},
			{
				id: 'itfactum',
				track: 'it',
				company: 'it factum GmbH',
				role: 'Working Student, Administration',
				period: '08/2021 - 07/2022',
				year: '2021',
				summary:
					'Maintained network infrastructure and internal services for an IT solutions provider.',
				bullets: [
					'Maintained internal services: Microsoft 365, SharePoint, Teams, VoIP, openLDAP, Linux web servers',
					'Monitored server and service infrastructure with Zabbix',
					'Set up new servers and services, partly automated with Ansible',
					'On- and offboarding including hardware provisioning and account management',
					'IT support via internal service desk (JIRA), inventory management, encryption solution'
				]
			},
			{
				id: 'kurzgesagt',
				track: 'it',
				company: 'Kurzgesagt - In a Nutshell GmbH',
				role: 'Working Student IT',
				period: '08/2022 - 01/2023',
				year: '2022',
				summary: "IT support at Europe's biggest science channel on YouTube.",
				bullets: [
					'Technical on- and offboarding of new employees',
					'Internal IT support and administrative support for VR projects',
					'Coordination of hardware orders',
					'Interface to the external IT service provider',
					'Administration of Office 365 solutions'
				]
			},
			{
				id: 'provectus',
				track: 'it',
				company: 'Provectus GmbH',
				role: 'Citrix Engineer to Citrix Consultant',
				period: '02/2023 - present',
				year: '2023',
				summary:
					'From trainee to consultant in virtualization: building, running, and automating Citrix platforms serving 700 to 15,000+ users.',
				bullets: [
					'02/2023 - 07/2023: trainee program covering virtualization, Active Directory, networking, Citrix NetScaler, CVAD, and Azure and M365 fundamentals',
					'Since 08/2023: Citrix Consultant focused on building, operating, and automating large virtualization platforms'
				]
			}
		]
	},
	credentials: {
		title: 'Certifications',
		items: [
			{ name: 'Azure Virtual Desktop Specialty', issuer: 'Microsoft AZ-140', year: '2024' },
			{
				name: 'Security, Compliance and Identity Fundamentals',
				issuer: 'Microsoft SC-900',
				year: '2025'
			},
			{ name: 'Cybersecurity Certificate', issuer: 'Google', year: '2024' }
		]
	},
	contact: {
		title: 'Contact',
		intro: 'Email is the quickest way to reach me.',
		email: 'dennis@wiredu.cloud',
		copy: 'Copy',
		copied: 'Copied',
		copyFallback: 'Selected'
	},
	caseStudy: {
		back: 'All platforms',
		context: 'Starting point',
		task: 'Brief',
		work: 'What I did',
		outcome: 'Outcome',
		stack: 'Used',
		scale: 'Size',
		period: 'Period',
		sector: 'Sector'
	}
};

export function contentFor(lang: 'de' | 'en'): SiteContent {
	return lang === 'de' ? de : en;
}

export function platformFor(lang: 'de' | 'en', slug: string): Platform | undefined {
	return contentFor(lang).platforms.items.find((item) => item.slug === slug);
}

/** Slugs are shared across languages, so either list works for prerendering. */
export const platformSlugs = de.platforms.items.map((item) => item.slug);
