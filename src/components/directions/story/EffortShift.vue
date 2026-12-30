<template>
	<figure>
		<figcaption>
			Share of all cruises by island group, per period
		</figcaption>
		<div v-for="period in periods" :key="period.label" class="period">
			<h4>{{ period.label }}</h4>
			<ul>
				<li v-for="entry in period.shares" :key="entry.island">
					<span class="name">{{ entry.island }}</span>
					<span class="track" aria-hidden="true">
						<span
							class="bar"
							:style="{
								width: `${entry.share * 100}%`,
								background: CHART_ISLAND_GROUP[entry.island],
							}"
						></span>
					</span>
					<span class="value">{{ toPercent(entry.share) }}</span>
				</li>
			</ul>
		</div>
	</figure>
</template>

<script setup lang="ts">
// D-1 in one picture: the mix of who was recording changed between periods.
import { computed } from "vue";

import { islandCruiseShares } from "@/data/selectors";
import { CHART_ISLAND_GROUP } from "@/lib/chartTokens";
import { toPercent } from "@/lib/format";
import type { MonicetMapData } from "@/types/monicet";

const props = defineProps<{ data: MonicetMapData }>();

const periods = computed(() =>
	[props.data.meta.earlyYears, props.data.meta.lateYears].map((years) => ({
		label: `${years[0]}–${years[years.length - 1]}`,
		shares: islandCruiseShares(
			props.data.meta.yearlyCruisesByIsland,
			years
		),
	}))
);
</script>

<style scoped lang="scss">
figure {
	margin: 0;
	font-size: 0.85rem;
}

figcaption {
	font-weight: 600;
	margin-bottom: 0.5rem;
}

h4 {
	font-size: 0.85rem;
	margin: 0.75rem 0 0.25rem;
	color: $text-primary;
}

ul {
	list-style: none;
	margin: 0;
	padding: 0;
}

li {
	display: grid;
	grid-template-columns: 6.5rem 1fr 3rem;
	gap: 0.5rem;
	align-items: center;
}

.bar {
	display: block;
	height: 0.75rem;
}

.value {
	text-align: right;
}
</style>
