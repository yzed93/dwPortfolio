/*
	The geometry behind every band on the site.

	One rule carries the design: the width of a band is its number of users
	times one constant. Hero, platform list and contact all come through here,
	so no section can quietly draw a platform bigger than it was.
*/

/** A bend at 45 degrees shifts the corner of a stroke by this much per unit. */
const MITRE = Math.tan(Math.PI / 8);

export type Band = {
	width: number;
	/** Vertical centre of the horizontal run. */
	centre: number;
	top: number;
	/** SVG path: in from the left, then up to the right at 45 degrees. */
	path: string;
};

export type StackOptions = {
	/** Drawing units per user. */
	perUser: number;
	/** Upper edge of the first band. */
	top: number;
	/** Where the upper edge of the first band turns upwards. */
	bend: number;
	/** Free space above each band. */
	gaps: number[];
};

export function bandStack(users: number[], { perUser, top, bend, gaps }: StackOptions): Band[] {
	let y = top;
	return users.map((count, i) => {
		const width = count * perUser;
		y += gaps[i] ?? 0;
		const centre = y + width / 2;
		const corner = bend + (centre - top) * MITRE;
		const band = {
			width: round(width),
			centre: round(centre),
			top: round(y),
			/* Far past the edges, so a wide window never shows where a band begins. */
			path: `M-4000 ${round(centre)}H${round(corner)}l3000 -3000`
		};
		y += width;
		return band;
	});
}

const round = (value: number) => Math.round(value * 100) / 100;

/** Text colour per band. White only holds up on the blue. */
export const BAND_TEXT = {
	blue: 'var(--color-white)',
	green: 'var(--color-deep)',
	orange: 'var(--color-deep)',
	yellow: 'var(--color-deep)'
} as const;
