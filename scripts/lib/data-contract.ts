// What a reader needs before quoting a number from the published JSON: the
// source, the units and what a gap means. It ships inside the file (meta),
// because the file gets downloaded and read without this repository.

import type { MonicetDataContract } from "../../src/types/monicet.ts";

export const DATA_CONTRACT: MonicetDataContract = {
	source: {
		title: "MONICET: long-term cetacean monitoring in the Azores based on whale watching observations (2009-2020)",
		datasetDoi: "https://doi.org/10.14284/599",
		paperDoi: "https://doi.org/10.3897/BDJ.11.e106991",
		licence:
			"CC BY-SA according to the archive's eml.xml; the data paper says CC BY 4.0. Treat as CC BY-SA.",
	},
	timeZone:
		"Azores local time. The raw values carry no offset; the trailing Z in dateRange is not a UTC conversion.",
	units: {
		cruise: "One whale-watching trip. The only measure of observer effort.",
		encounter:
			"One (sighting event, species) pair. Not a count of animals. Every count in this file is a count of encounters unless its name says cruises.",
		rate: "Encounters per cruise. It can exceed 1. It is not abundance or population size.",
		share: "A fraction from 0 to 1.",
		cell: "A 0.2 by 0.2 degree grid cell, about 22 km north-south by 17.5 km east-west.",
		coordinates:
			"Decimal degrees; polygon points are [longitude, latitude].",
		declinePct: "Percent change of rate, late years against early years.",
		changeLog2Ratio:
			"log2(late rate / early rate): 1 means doubled, -1 halved.",
	},
	missingValues: {
		nullValue:
			"Not computable (too little data or no denominator). Never read it as zero.",
		absentYearInYearlyEncounters:
			"No encounter recorded that year. Check yearlyCruisesByIsland to tell whether anyone was out.",
		zeroCruises:
			"No cruise in the archive from that island group in that year: not monitored, so sightings are unknown, not zero.",
		absentCell:
			"No species-level sighting was recorded there. This is not evidence that no animals were there: there is no search track and there are no recorded absences.",
		behaviourAndLifeStage:
			"Encounters without a record are in no category, so category counts can sum to less than the encounters.",
	},
	limitations: [
		"Sightings are opportunistic, from commercial whale-watching trips, not a designed survey.",
		"The islands and companies contributing changed over the years, so pooled year-on-year totals mix effort with change.",
		"Several boats can log the same group of animals.",
		"Records identified only to family are excluded.",
	],
};
