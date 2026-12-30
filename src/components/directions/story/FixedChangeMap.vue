<template>
	<figure>
		<figcaption>
			Corrected: log ratio of late to early rate, per reaching island
		</figcaption>
		<div
			ref="mapRef"
			role="img"
			aria-label="Map of corrected early-to-late change per grid cell. Cells without enough data are hatched. Values are in the table below."
		></div>
		<ChangeKey />
		<MapMissingKey :items="[{ kind: 'no-value', label: 'No baseline' }]" />
		<details>
			<summary>Show the corrected map as a table</summary>
			<table>
				<thead>
					<tr>
						<th scope="col">Cell</th>
						<th scope="col">log2 ratio (times)</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="cell in valued" :key="cell.id">
						<th scope="row">{{ formatCellLabel(cell) }}</th>
						<td>{{ formatLog2Ratio(cell.changeLog2Ratio) }}</td>
					</tr>
				</tbody>
			</table>
		</details>
	</figure>
</template>

<script setup lang="ts">
// The fixed counterpart of the original change map: same colour classes and
// grid, new metric (changeLog2Ratio, scripts/lib/cell-change.ts).
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";

import ChangeKey from "@/components/shared-ui/ChangeKey.vue";
import MapMissingKey from "@/components/shared-ui/MapMissingKey.vue";
import { fixedChangeCells } from "@/data/selectors";
import { changeColor } from "@/lib/changeClasses";
import { CHART_NO_VALUE_HATCH } from "@/lib/chartTokens";
import { formatCellLabel, formatLog2Ratio } from "@/lib/format";
import { addNoValuePattern, drawBaseMap, WIREFRAME_THEME } from "@/lib/map";
import type {
	BasemapFeatureCollection,
	MapLineCollection,
	MonicetMapData,
} from "@/types/monicet";

const props = defineProps<{
	data: MonicetMapData;
	basemap: BasemapFeatureCollection;
	lines: MapLineCollection | null;
}>();

const uid = useId();
const mapRef = ref<HTMLElement | null>(null);

const valued = computed(() =>
	fixedChangeCells(props.data.gridCells).sort(
		(a, b) => (b.changeLog2Ratio as number) - (a.changeLog2Ratio as number)
	)
);

function render() {
	if (!mapRef.value) return;
	const map = drawBaseMap(mapRef.value, props.basemap, {
		theme: WIREFRAME_THEME,
		lines: props.lines,
		fallbackWidth: 640,
		minHeight: 300,
		aspect: 0.6,
	});
	map.raiseLines();
	map.drawIslandLabels();

	const hatch = addNoValuePattern(
		map.svg,
		CHART_NO_VALUE_HATCH,
		`${uid}-no-value`
	);

	map.insertDataLayer()
		.selectAll("path")
		.data(props.data.gridCells)
		.join("path")
		.attr("d", map.cellPath)
		.attr("fill", (c) =>
			c.changeLog2Ratio === null
				? hatch
				: changeColor(2 ** c.changeLog2Ratio)
		);
}

onMounted(() => {
	render();
	window.addEventListener("resize", render);
});
onBeforeUnmount(() => window.removeEventListener("resize", render));
watch(() => [props.data, props.basemap, props.lines], render);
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

summary {
	cursor: pointer;
	color: $primary;
	font-weight: 600;
	padding: 0.4rem 0;
}

th,
td {
	text-align: left;
	padding: 0.2rem 0.5rem;
	border-bottom: 1px solid $border;
}
</style>
