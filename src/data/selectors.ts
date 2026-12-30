// Pure derivations over the prebuilt dataset. No Vue, no D3, no DOM — so
// they run under `node --test` and are the place to experiment with new
// metrics before wiring them into a component.
//
// Imports use explicit .ts extensions so Node's type stripping can resolve
// them without a bundler.

import type {
	Behaviour,
	IslandGroup,
	MonicetCruiseCell,
	MonicetGridCell,
	MonicetMapData,
	MonicetMonthlySummary,
	MonicetSpeciesSummary,
} from "../types/monicet.ts";

/** Cells reached by the most cruises, most first. */
export function topCruiseCells(cells: MonicetCruiseCell[], limit = 5) {
	return [...cells].sort((a, b) => b.cruises - a.cruises).slice(0, limit);
}

export type DominanceCategory =
	"absent" | "occasional" | "notable" | "dominant";

export function speciesOptions(data: MonicetMapData) {
	return data.speciesSummaries.map((species) => ({
		id: species.speciesId,
		label: `${species.commonName} (${species.scientificName})`,
	}));
}

export function findSpecies(
	data: MonicetMapData,
	speciesId: string
): MonicetSpeciesSummary | null {
	return data.speciesSummaries.find((s) => s.speciesId === speciesId) ?? null;
}

export function findMonth(
	data: MonicetMapData,
	month: number
): MonicetMonthlySummary | null {
	return data.monthlySummaries.find((m) => m.month === month) ?? null;
}

export function indexCells(cells: MonicetGridCell[]) {
	return new Map(cells.map((cell) => [cell.id, cell]));
}

/** Reliable cells that have a defined early→late change. */
export function reliableDeclineCells(cells: MonicetGridCell[]) {
	return cells.filter((c) => c.isReliable && c.declinePct !== null);
}

/** Arithmetic mean of declinePct over reliable cells; null if none. */
export function averageDecline(cells: MonicetGridCell[]): number | null {
	const values = reliableDeclineCells(cells).map((c) => c.declinePct ?? 0);
	if (!values.length) return null;
	return values.reduce((sum, v) => sum + v, 0) / values.length;
}

/** Cells that pass the D-1/D-2 baseline guard and have a log2 ratio. */
export function fixedChangeCells(cells: MonicetGridCell[]) {
	return cells.filter((c) => c.changeLog2Ratio !== null);
}

/** Median of changeLog2Ratio across cells with a baseline; null if none. */
export function medianLog2Change(cells: MonicetGridCell[]): number | null {
	const values = fixedChangeCells(cells)
		.map((c) => c.changeLog2Ratio as number)
		.sort((a, b) => a - b);
	if (!values.length) return null;
	const mid = Math.floor(values.length / 2);
	return values.length % 2 === 1
		? values[mid]
		: (values[mid - 1] + values[mid]) / 2;
}

/** Share of total cruises per island group for a set of years. */
export function islandCruiseShares(
	yearlyCruisesByIsland: Record<IslandGroup, Record<string, number>>,
	years: number[]
): { island: IslandGroup; cruises: number; share: number }[] {
	const islands: IslandGroup[] = ["São Miguel", "Faial/Pico", "Terceira"];
	const counts = islands.map((island) => {
		const byYear = yearlyCruisesByIsland[island] ?? {};
		const cruises = years.reduce((s, y) => s + (byYear[String(y)] ?? 0), 0);
		return { island, cruises };
	});
	const total = counts.reduce((s, entry) => s + entry.cruises, 0);
	return counts.map((entry) => ({
		...entry,
		share: total > 0 ? entry.cruises / total : 0,
	}));
}

/**
 * Reliable cells with the largest change in either direction. Size is judged
 * as a ratio, so halving and doubling count the same; ranking by percent
 * would put any rise above 100% ahead of every possible decline.
 */
export function topChangedCells(cells: MonicetGridCell[], limit = 6) {
	const size = (c: MonicetGridCell) =>
		Math.abs(Math.log2(1 + (c.declinePct as number) / 100));
	return reliableDeclineCells(cells)
		.sort((a, b) => size(b) - size(a))
		.slice(0, limit);
}

/** Cells where a species was encountered most often: [cellId, count][]. */
export function speciesHotspots(
	species: MonicetSpeciesSummary,
	limit = 6
): [string, number][] {
	return Object.entries(species.cellCounts)
		.sort((a, b) => b[1] - a[1])
		.slice(0, limit);
}

// ─── Per-cell rates ──────────────────────────────────────────────────────────
//
// A raw count per cell mostly maps where boats go: the three cells off
// Ponta Delgada see 2,000–2,900 cruises, most cells a few dozen. Dividing by
// the cruises that reached the cell (cruiseCells) asks "on a cruise that
// stopped here, how often did I meet it?".
//
// The denominator has a bias of its own: positions are logged only at
// sightings, so a cruise "reached" a cell only if it saw something there
// (ISSUES.md D-10). The rate is per cruise that stopped for animals here,
// not per cruise that searched here.

/**
 * Below this many cruises a cell gets no rate. With 10 cruises one extra
 * encounter moves the rate by 0.1; with 2 cruises, by 0.5, so a single
 * lucky trip would paint the darkest cell. The cut is a judgement call.
 * Alternatives that keep small cells: shrink each rate toward the overall
 * rate (empirical Bayes), or show a Wilson interval instead of a point
 * value. Both are gap-filling questions for Filling the Gaps.
 */
export const MIN_CRUISES_FOR_RATE = 10;

/** Cruise cells by id, to look up a grid cell's denominator. */
export function indexCruiseCells(cells: MonicetCruiseCell[]) {
	return new Map(cells.map((cell) => [cell.id, cell]));
}

/**
 * Encounters per cruise for one cell, or null when fewer than
 * MIN_CRUISES_FOR_RATE cruises reached it (no value, not zero).
 */
export function cellRate(
	encounters: number,
	cruises: number,
	minCruises = MIN_CRUISES_FOR_RATE
): number | null {
	if (cruises < minCruises || cruises <= 0) return null;
	return encounters / cruises;
}

/** Index (0–11) of the month with the most encounters; first wins ties. */
/**
 * Encounters per cruise for each calendar month. Raw monthly counts mostly
 * follow how many trips ran (July has ~15× the cruises of January); dividing
 * by cruises asks "if I go out this month, how likely is a sighting?".
 * Months without cruises get 0.
 */
export function monthlyRates(
	monthlyEncounters: number[],
	monthlyCruises: number[]
): number[] {
	return monthlyEncounters.map((count, i) =>
		monthlyCruises[i] ? count / monthlyCruises[i] : 0
	);
}

/**
 * Encounters per cruise for each year in `years`, in that order. Same idea
 * as monthlyRates: the number of trips grew and shrank over the archive, so
 * raw yearly counts mostly follow effort. Years without cruises get 0.
 * Caveat (ISSUES D-1): the cruises pool all islands, and which companies
 * and islands contributed changed over the years.
 */
export function yearlyRates(
	yearlyEncounters: Record<string, number>,
	yearlyCruises: Record<string, number>,
	years: number[]
): number[] {
	return years.map((year) => {
		const cruises = yearlyCruises[String(year)] ?? 0;
		return cruises ? (yearlyEncounters[String(year)] ?? 0) / cruises : 0;
	});
}

export function bestMonthIndex(monthly: number[]): number {
	return monthly.indexOf(Math.max(...monthly));
}

/**
 * Habitat role of a species in one cell:
 * dominant = #1 species there, notable = in the cell's top 3,
 * occasional = present but outside the top 3, absent = never recorded.
 */
export function cellDominance(
	cell: MonicetGridCell,
	speciesId: string
): DominanceCategory {
	const count = cell.speciesCounts[speciesId] ?? 0;
	if (!count) return "absent";
	// Compare counts, not positions in topSpecies: species with equal counts
	// must get the same label, whatever order the archive listed them in.
	const counts = Object.values(cell.speciesCounts).sort((a, b) => b - a);
	const thirdHighest = counts[Math.min(2, counts.length - 1)];
	if (count >= counts[0]) return "dominant";
	return count >= thirdHighest ? "notable" : "occasional";
}

/** Per-year encounter counts for a cell, only years with > 0 encounters. */
/**
 * One row per year of the archive, zero years included, so that a gap in
 * the record shows as a gap (2011, –, 2013) instead of closing up.
 */
export function yearRecord(cell: MonicetGridCell, years: number[]) {
	return years.map((year) => ({
		year,
		count: cell.yearlyEncounters[String(year)] ?? 0,
	}));
}

/** Only the years with at least one encounter. */
export function activeYearRows(cell: MonicetGridCell, years: number[]) {
	return yearRecord(cell, years).filter((row) => row.count > 0);
}

/** "first – last" active year of a cell, or a fallback sentence. */
export function activeYearRange(cell: MonicetGridCell, years: number[]) {
	const active = activeYearRows(cell, years);
	if (!active.length) return "no active years recorded";
	return `${active[0].year} – ${active[active.length - 1].year}`;
}

/** All species seen in a cell, most frequent first, with display names. */
export function cellSpeciesList(cell: MonicetGridCell, data: MonicetMapData) {
	return Object.entries(cell.speciesCounts)
		.map(([id, count]) => ({
			id,
			count,
			name:
				data.speciesLookup[id]?.commonName ??
				data.speciesLookup[id]?.scientificName ??
				id,
		}))
		.sort((a, b) => b.count - a.count);
}

// ─── The Animal: "my year in the Azores" ────────────────────────────────────

/** Display order of the behaviours, also the stacking order (bottom first). */
export const BEHAVIOUR_ORDER: readonly Behaviour[] = [
	"foraging",
	"socialising",
	"resting",
	"travelling",
];

/**
 * Below this many encounters with a behaviour record, a month's activity
 * mix is not shown as proportions (one or two groups would read as 50% /
 * 100%). A fixed cut-off is the simplest honest option; alternatives are a
 * confidence interval per share (as speciesCertainty does) or a Bayesian
 * shrinkage towards the species' all-year mix.
 */
export const MIN_BEHAVIOUR_RECORDS = 5;

/**
 * Below this many encounters with a life-stage record, a month's calf share
 * is shown as "too few". 20 keeps the binomial 95% interval of a ~25% share
 * narrower than roughly ±20 points; see docs/data-dictionary.md.
 */
export const MIN_LIFE_STAGE_RECORDS = 20;

export interface MonthActivity {
	/** Encounters with a behaviour record this month. */
	total: number;
	counts: Record<Behaviour, number>;
	/** null when total < MIN_BEHAVIOUR_RECORDS. */
	shares: Record<Behaviour, number> | null;
	/** Most frequent behaviour, null when there is none; first in BEHAVIOUR_ORDER wins ties. */
	dominant: Behaviour | null;
}

/** Activity mix for one calendar month (0–11) of one species. */
export function monthActivity(
	species: MonicetSpeciesSummary,
	monthIndex: number
): MonthActivity {
	const counts = Object.fromEntries(
		BEHAVIOUR_ORDER.map((b) => [b, species.monthlyBehaviour[b][monthIndex]])
	) as Record<Behaviour, number>;
	const total = BEHAVIOUR_ORDER.reduce((sum, b) => sum + counts[b], 0);
	const shares =
		total >= MIN_BEHAVIOUR_RECORDS
			? (Object.fromEntries(
					BEHAVIOUR_ORDER.map((b) => [b, counts[b] / total])
				) as Record<Behaviour, number>)
			: null;
	let dominant: Behaviour | null = null;
	for (const b of BEHAVIOUR_ORDER) {
		if (counts[b] > 0 && (!dominant || counts[b] > counts[dominant])) {
			dominant = b;
		}
	}
	return { total, counts, shares, dominant };
}

export interface CalfShare {
	/** Encounters with a life-stage record this month. */
	records: number;
	withCalf: number;
	/** withCalf / records, null when records < MIN_LIFE_STAGE_RECORDS. */
	share: number | null;
}

/**
 * Share of encounters in which a calf was recorded. Not calves per animal:
 * one group with three calves counts once, like a group with one.
 */
export function monthCalfShare(
	species: MonicetSpeciesSummary,
	monthIndex: number
): CalfShare {
	const records = species.monthlyWithLifeStage[monthIndex];
	const withCalf = species.monthlyWithCalf[monthIndex];
	return {
		records,
		withCalf,
		share: records >= MIN_LIFE_STAGE_RECORDS ? withCalf / records : null,
	};
}

/** `{ cellId: encounters }` for one month (0–11), or all year when month is null. */
export function speciesCellCountsFor(
	species: MonicetSpeciesSummary,
	monthIndex: number | null
): Record<string, number> {
	return monthIndex === null
		? species.cellCounts
		: species.monthlyCellCounts[monthIndex];
}

// ─── Yearly exploration ──────────────────────────────────────────────────────

export interface YearlyIslandPoint {
	year: number;
	cruises: number;
	encounters: number;
	/** Encounters per cruise for this island in this year; null when no cruises ran. */
	rate: number | null;
}

export interface YearlyIslandSeries {
	island: IslandGroup;
	points: YearlyIslandPoint[];
}

/**
 * Encounters per cruise for each island group and year, dividing each island's
 * encounters only by that island's own cruises. Zero-cruise years return null
 * so gaps stay gaps instead of dropping to zero.
 */
export function yearlyIslandRates(
	cells: MonicetGridCell[],
	yearlyCruisesByIsland: Record<IslandGroup, Record<string, number>>,
	years: number[]
): YearlyIslandSeries[] {
	const islands: IslandGroup[] = ["São Miguel", "Faial/Pico", "Terceira"];
	return islands.map((island) => {
		const islandCells = cells.filter(
			(c) => c.reachableIslands[0] === island
		);
		const byYear = yearlyCruisesByIsland[island] ?? {};
		const points = years.map((year) => {
			const y = String(year);
			const cruises = byYear[y] ?? 0;
			const encounters = islandCells.reduce(
				(sum, c) => sum + (c.yearlyEncounters[y] ?? 0),
				0
			);
			return {
				year,
				cruises,
				encounters,
				rate: cruises > 0 ? encounters / cruises : null,
			};
		});
		return { island, points };
	});
}

/**
 * Encounters per reachable-island cruise for a single grid cell in one year.
 * Returns rate = null when reachable islands ran fewer than minCruises trips
 * that year (so unmonitored island-years show as gaps, not zero).
 */
export function yearlyCellRate(
	cell: MonicetGridCell,
	yearlyCruisesByIsland: Record<IslandGroup, Record<string, number>>,
	year: number,
	minCruises = MIN_CRUISES_FOR_RATE
): { encounters: number; cruises: number; rate: number | null } {
	const y = String(year);
	const cruises = cell.reachableIslands.reduce(
		(sum, island) => sum + (yearlyCruisesByIsland[island]?.[y] ?? 0),
		0
	);
	const encounters = cell.yearlyEncounters[y] ?? 0;
	return {
		encounters,
		cruises,
		rate:
			cruises >= minCruises && cruises > 0 ? encounters / cruises : null,
	};
}

// ─── Story: from the confident figure to the honest one ─────────────────────

function mean(values: number[]) {
	return values.length
		? values.reduce((sum, v) => sum + v, 0) / values.length
		: null;
}

function median(values: number[]) {
	if (!values.length) return null;
	const sorted = [...values].sort((a, b) => a - b);
	const mid = Math.floor(sorted.length / 2);
	return sorted.length % 2
		? sorted[mid]
		: (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * The headline "average change" recomputed one correction at a time, so that
 * each correction's effect can be read on its own. All values are percent.
 */
export function changeSteps(cells: MonicetGridCell[]) {
	const naive = reliableDeclineCells(cells);
	const naivePct = naive.map((c) => c.declinePct as number);
	const effortPct = naive.flatMap((c) =>
		c.reachEarlyRate && c.reachLateRate !== null
			? [(c.reachLateRate / c.reachEarlyRate - 1) * 100]
			: []
	);
	const ratios = fixedChangeCells(cells).map(
		(c) => c.changeLog2Ratio as number
	);
	const typical = median(ratios);
	return {
		naive: { value: mean(naivePct), cells: naivePct.length },
		effort: { value: mean(effortPct), cells: effortPct.length },
		naiveMedian: { value: median(naivePct), cells: naivePct.length },
		fixed: {
			value: typical === null ? null : (2 ** typical - 1) * 100,
			cells: ratios.length,
			up: ratios.filter((r) => r > 0).length,
			down: ratios.filter((r) => r < 0).length,
		},
	};
}
