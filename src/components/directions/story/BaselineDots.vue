<template>
	<figure>
		<figcaption>
			Percent change of each reliable cell against how many encounters it
			had in the early years. Both axes are compressed (logarithmic).
		</figcaption>
		<svg
			:viewBox="`0 0 ${W} ${H}`"
			role="img"
			:aria-label="`Scatter plot of ${points.length} cells. The largest percent changes are in cells with very few early encounters. Values are in the table below.`"
		>
			<g v-for="tick in yTicks" :key="`y${tick}`">
				<line :x1="LEFT" :x2="W - 8" :y1="y(tick)" :y2="y(tick)" />
				<text :x="LEFT - 6" :y="y(tick) + 4" text-anchor="end">
					{{ formatSignedPercent(tick) }}
				</text>
			</g>
			<text
				v-for="tick in xTicks"
				:key="`x${tick}`"
				:x="x(tick)"
				:y="H - 22"
				text-anchor="middle"
			>
				{{ tick.toLocaleString("en-US") }}
			</text>
			<text :x="(LEFT + W) / 2" :y="H - 4" text-anchor="middle">
				Early-period encounters
			</text>
			<circle
				v-for="p in points"
				:key="p.id"
				:cx="x(p.early)"
				:cy="y(p.change)"
				r="4.5"
			/>
		</svg>
		<details>
			<summary>Show the cells as a table</summary>
			<div
				class="scroll"
				tabindex="0"
				role="region"
				aria-label="Cell table"
			>
				<table>
					<thead>
						<tr>
							<th scope="col">Cell</th>
							<th scope="col">Early encounters</th>
							<th scope="col">Late encounters</th>
							<th scope="col">Change</th>
						</tr>
					</thead>
					<tbody>
						<tr v-for="p in points" :key="p.id">
							<th scope="row">{{ p.label }}</th>
							<td>{{ p.early }}</td>
							<td>{{ p.late }}</td>
							<td>{{ formatSignedPercent(p.change) }}</td>
						</tr>
					</tbody>
				</table>
			</div>
		</details>
	</figure>
</template>

<script setup lang="ts">
// D-2 in one picture: percent change explodes where the early count is tiny.
// symlog handles negative changes, which a plain log scale cannot.
import * as d3 from "d3";
import { computed } from "vue";

import { reliableDeclineCells } from "@/data/selectors";
import { formatCellLabel, formatSignedPercent } from "@/lib/format";
import type { MonicetMapData } from "@/types/monicet";

const props = defineProps<{ data: MonicetMapData }>();

const W = 420;
const H = 280;
const LEFT = 68;
const yTicks = [-50, 0, 100, 1000, 10000];
const xTicks = [1, 10, 100, 1000];

const points = computed(() =>
	reliableDeclineCells(props.data.gridCells)
		.map((c) => ({
			id: c.id,
			label: formatCellLabel(c),
			early: c.earlyEncounters,
			late: c.lateEncounters,
			change: c.declinePct as number,
		}))
		.sort((a, b) => b.change - a.change)
);

const x = computed(() =>
	d3
		.scaleLog()
		.domain([0.8, d3.max(points.value, (p) => p.early) ?? 1000])
		.range([LEFT + 8, W - 12])
);
const y = computed(() =>
	d3
		.scaleSymlog()
		.constant(50)
		.domain([-100, d3.max(points.value, (p) => p.change) ?? 1000])
		.range([H - 42, 10])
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

svg {
	width: 100%;
	height: auto;
}

line {
	stroke: $border;
}

text {
	font-size: 12px;
	fill: $text-secondary;
}

circle {
	fill: $primary;
	fill-opacity: 0.75;
}

.scroll {
	overflow-x: auto;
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
