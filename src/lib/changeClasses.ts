// Classes for early-to-late change maps (ISSUES.md V-1). A continuous scale
// let a few rises above +10,000% set both ends, so every decline was drawn
// almost grey. Fixed classes cannot be stretched by outliers, and both change
// maps share them, so one colour means one thing.
//
// The limits mirror each other as ratios (half / double, 0.8x / 1.25x). The top
// class has no mirror: a fall cannot exceed -100%, but rises here pass
// +10,000%, and those are the cells that drive the average.
// Alternatives: clamp a gradient at a percentile (limits move with the data),
// or scale each side separately (-47% would look as strong as +12,809%).
//
// Pure module: no D3, no DOM, so node --test can run it.

export interface ChangeClass {
	/** Upper limit as a late/early ratio; the class includes it. */
	max: number;
	color: string;
	label: string;
}

export const CHANGE_CLASSES: ChangeClass[] = [
	{ max: 0.5, color: "#c4443e", label: "-50% or less (halved)" },
	{ max: 0.8, color: "#e59792", label: "-50% to -20%" },
	{ max: 1.25, color: "#e4e6e8", label: "-20% to +25% (about the same)" },
	{ max: 2, color: "#85c6be", label: "+25% to +100%" },
	{ max: 11, color: "#0f9c8e", label: "+100% to +1,000%" },
	{ max: Infinity, color: "#06403a", label: "over +1,000%" },
];

export function changeColor(ratio: number) {
	return CHANGE_CLASSES.find((c) => ratio <= c.max)!.color;
}
