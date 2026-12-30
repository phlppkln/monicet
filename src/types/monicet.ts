// Shape of public/data/monicet-map-data.json.
// Produced by scripts/build-data.ts, consumed by src/. Both sides import these
// types, so a schema change shows up as a type error on both ends.
// Field semantics (how each number is computed): docs/data-dictionary.md

export interface MonicetSpeciesLookupEntry {
	scientificName: string;
	commonName: string;
}

export interface MonicetTopSpeciesEntry {
	speciesId: string;
	count: number;
	share?: number;
	scientificName: string;
	commonName: string;
}

export interface MonicetGridCell {
	id: string;
	row: number;
	col: number;
	lat0: number;
	lon0: number;
	centerLat: number;
	centerLon: number;
	polygon: [number, number][];
	encounterCount: number;
	yearlyEncounters: Record<string, number>;
	monthlyEncounters: number[];
	speciesCounts: Record<string, number>;
	earlyRate: number | null;
	lateRate: number | null;
	declinePct: number | null;
	/** Island group(s) whose cruises ever logged a position in this cell (D-1). */
	reachableIslands: IslandGroup[];
	earlyEncounters: number;
	lateEncounters: number;
	earlyReachCruises: number;
	lateReachCruises: number;
	/** Encounters per cruise from reachable island group(s) only (D-1 fix). */
	reachEarlyRate: number | null;
	reachLateRate: number | null;
	/** Symmetric log2(reachLateRate / reachEarlyRate), null below baseline guard (D-2 fix). */
	changeLog2Ratio: number | null;
	trendSlope: number;
	yearsWithEncounters: number;
	confidenceScore: number;
	isReliable: boolean;
	topSpecies: MonicetTopSpeciesEntry[];
}

export interface MonicetMonthlySummary {
	month: number;
	label: string;
	encounters: number;
	cruises: number;
	rate: number | null;
	topSpecies: MonicetTopSpeciesEntry[];
}

/** Behavioural state of a species group when the boat arrived. */
export type Behaviour = "foraging" | "socialising" | "travelling" | "resting";

export interface MonicetSpeciesSummary {
	speciesId: string;
	scientificName: string;
	commonName: string;
	totalEncounters: number;
	yearlyEncounters: Record<string, number>;
	monthlyEncounters: number[];
	cellCounts: Record<string, number>;
	/** 12 entries (Jan…Dec): `{ cellId: encounters }` in that calendar month, all years. */
	monthlyCellCounts: Record<string, number>[];
	/** Per behaviour, 12 monthly encounter counts. Encounters without a behaviour record are in none. */
	monthlyBehaviour: Record<Behaviour, number[]>;
	/** 12 entries: encounters with at least one life-stage record (the calf-share denominator). */
	monthlyWithLifeStage: number[];
	/** 12 entries: encounters with at least one calf among their life-stage records. */
	monthlyWithCalf: number[];
}

/** Built by scripts/lib/data-contract.ts. */
export interface MonicetDataContract {
	source: {
		title: string;
		datasetDoi: string;
		paperDoi: string;
		licence: string;
	};
	timeZone: string;
	units: Record<string, string>;
	missingValues: Record<string, string>;
	limitations: string[];
}

export interface MonicetMapMeta {
	source: string;
	contract: MonicetDataContract;
	generatedAt: string;
	binSizeDegrees: number;
	totalSampleEvents: number;
	totalCruiseEvents: number;
	totalOccurrenceRows: number;
	totalUniqueSpeciesEncounters: number;
	excludedNonSpeciesRows: number;
	rowsWithoutMatchingEvent: number;
	years: number[];
	earlyYears: number[];
	lateYears: number[];
	yearlyCruises: Record<string, number>;
	/** Cruises per year broken down by island group (powers "The doubt" & D-1). */
	yearlyCruisesByIsland: Record<IslandGroup, Record<string, number>>;
	dateRange: {
		start: string | null;
		end: string | null;
	};
	bestMonthOverall: {
		month: number;
		label: string;
		rate: number | null;
	} | null;
	thresholds: {
		reliableCellMinEncounters: number;
		reliableCellMinYears: number;
		changeMinPeriodCruises: number;
		changeMinPeriodEncounters: number;
	};
	caveats: string[];
	/** Cruises with no logged position away from the harbour (see cruiseCells). */
	cruisesWithoutPositionsAtSea: number;
}

export interface MonicetMapData {
	meta: MonicetMapMeta;
	bounds: {
		minLat: number;
		maxLat: number;
		minLon: number;
		maxLon: number;
		minLatGrid: number;
		minLonGrid: number;
	};
	speciesLookup: Record<string, MonicetSpeciesLookupEntry>;
	monthlySummaries: MonicetMonthlySummary[];
	speciesSummaries: MonicetSpeciesSummary[];
	gridCells: MonicetGridCell[];
	speciesCertainty: SpeciesCertainty[];
	cruiseCells: MonicetCruiseCell[];
}

/**
 * "Where do boats go?" One 0.2° cell (same grid as gridCells) that at least
 * one cruise logged a position in. Positions are only logged at sightings,
 * so this is where boats stopped for animals, not where they searched.
 * Built by scripts/lib/cruise-reach.ts.
 */
export interface MonicetCruiseCell {
	id: string;
	row: number;
	col: number;
	centerLat: number;
	centerLon: number;
	polygon: [number, number][];
	/** Distinct cruises with ≥ 1 position in this cell. */
	cruises: number;
	/** cruises / all cruises in the archive. */
	share: number;
	/** The same count split by month, Jan..Dec (index 0..11). */
	monthlyCruises: number[];
	/** Distinct cruises that logged a position in this cell per year ("2009".."2020"). */
	yearlyCruises: Record<string, number>;
	cruisesByIsland: Record<IslandGroup, number>;
}

export type MonicetInsightMode =
	"decline" | "species" | "seasonality" | "boats";

// Shape of public/data/azores.geojson — hand-made basemap: one "envelope"
// rectangle for the study region plus simplified "island" polygons.
export interface BasemapFeature {
	type: "Feature";
	properties: {
		name?: string;
		kind?: string;
	};
	geometry: {
		type: string;
		coordinates: number[][][];
	};
}

export interface BasemapFeatureCollection {
	type: "FeatureCollection";
	features: BasemapFeature[];
}

/**
 * public/data/azores-lines.geojson — coastlines for the wireframe basemap,
 * built by scripts/build-map-lines.ts.
 */
export interface MapLineFeature {
	type: "Feature";
	properties: { kind: "coast" };
	geometry: {
		type: "MultiLineString";
		coordinates: [number, number][][];
	};
}

export interface MapLineCollection {
	type: "FeatureCollection";
	features: MapLineFeature[];
}

// ─── Species certainty ("how certain are the humans?") ─────────────────────
// Built by scripts/lib/certainty.ts; see docs/data-dictionary.md.

export type IslandGroup = "São Miguel" | "Terceira" | "Faial/Pico";

export interface IslandCertainty {
	island: IslandGroup;
	/** Cruises from this island group: the effort behind every number below. */
	cruises: number;
	/** Cruises that saw the species at least once. */
	cruisesWithSpecies: number;
	/** cruisesWithSpecies / cruises, with its 95% Wilson interval. */
	share: number;
	shareLow: number;
	shareHigh: number;
	/** Years this island group had any cruise. */
	yearsActive: number;
	/** Of those, years in which the species was seen. */
	yearsDetected: number;
	/** Companies that recorded the species here, of all active here. */
	companies: number;
	companiesActive: number;
	/** Share of this species' encounters here logged by the top company. */
	topCompanyShare: number | null;
}

export interface SpeciesCertainty {
	speciesId: string;
	encounters: number;
	/** Across all islands; the denominator is every cruise in the archive. */
	cruisesWithSpecies: number;
	share: number;
	shareLow: number;
	shareHigh: number;
	idCaution: string | null;
	byIsland: IslandCertainty[];
}
