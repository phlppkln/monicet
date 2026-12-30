<template>
	<details class="data-table">
		<summary>Show the yearly chart as a table</summary>
		<div
			class="scroll"
			tabindex="0"
			role="region"
			aria-label="Yearly table"
		>
			<table>
				<caption>
					Cruises and encounters per cruise by year and island group.
					"Not monitored" means the archive has no cruise, so
					sightings are unknown, not zero.
				</caption>
				<thead>
					<tr>
						<th scope="col">Year</th>
						<th scope="col">Island group</th>
						<th scope="col">Cruises</th>
						<th scope="col">Encounters</th>
						<th scope="col">Per cruise</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="row in rows" :key="`${row.year}-${row.island}`">
						<th scope="row">{{ row.year }}</th>
						<td>{{ row.island }}</td>
						<td>{{ row.cruises.toLocaleString("en-US") }}</td>
						<template v-if="row.rate !== null">
							<td>
								{{ row.encounters.toLocaleString("en-US") }}
							</td>
							<td>{{ row.rate.toFixed(2) }}</td>
						</template>
						<td v-else colspan="2">Not monitored</td>
					</tr>
				</tbody>
			</table>
		</div>
	</details>
</template>

<script setup lang="ts">
// Text alternative for YearlyIslandRatesChart (WCAG 1.1.1). Same selector as
// the chart, so the two cannot disagree.
import { computed } from "vue";

import { yearlyIslandRates } from "@/data/selectors";
import type { MonicetMapData } from "@/types/monicet";

const props = defineProps<{ data: MonicetMapData }>();

const rows = computed(() =>
	yearlyIslandRates(
		props.data.gridCells,
		props.data.meta.yearlyCruisesByIsland,
		props.data.meta.years
	)
		.flatMap((s) => s.points.map((p) => ({ ...p, island: s.island })))
		.sort((a, b) => a.year - b.year)
);
</script>

<style scoped lang="scss">
.data-table {
	margin-top: 1rem;
	font-size: 0.85rem;
}

summary {
	cursor: pointer;
	padding: 0.4rem 0;
	color: $primary;
	font-weight: 600;
}

.scroll {
	max-height: 22rem;
	overflow: auto;
}

table {
	width: 100%;
	border-collapse: collapse;
}

caption {
	caption-side: top;
	text-align: left;
	color: $text-secondary;
	padding-bottom: 0.5rem;
}

th,
td {
	text-align: left;
	padding: 0.3rem 0.25rem;
	border-bottom: 1px solid $border;
}
</style>
