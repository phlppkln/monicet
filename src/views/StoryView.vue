<template>
	<article class="story-page">
		<header class="masthead">
			<span class="brand">MONICET · Azores 2009–2020</span>
			<nav class="top-nav" aria-label="Explorations">
				<a :href="href(ROUTES.threeWays)">Three Ways of Looking</a>
				<a :href="href(ROUTES.fillingTheGaps)">Filling the Gaps</a>
			</nav>
		</header>

		<section class="hero">
			<h1>The +1037% that wasn't</h1>
			<p class="lead">
				I mapped 12 years of whale sightings in the Azores, the map told
				me a story, and the story was wrong. This page shows how I found
				out and what a more honest version looks like.
			</p>
		</section>

		<section class="chapter" id="confident-chart">
			<div class="chapter-head">
				<span class="chapter-num">01 · The confident chart</span>
				<h2>Sightings up 1,037% on average?</h2>
				<p>
					This is the original calculation, with colour classes so
					that declines stay visible. It compares each cell's
					encounters per cruise in 2009–2014 and 2015–2020, and the
					panel reports the average change. It looks complete and
					precise.
				</p>
			</div>
			<CellMapExplorer :modes="['decline']" />
		</section>

		<div v-if="error" class="status error">{{ error }}</div>

		<div v-if="mapData" class="viz-grid">
			<!-- Card 1: Effort & yearly rates combined -->
			<section class="chapter viz-card" id="yearly-rates">
				<div class="chapter-head">
					<span class="chapter-num">02 · The doubt</span>
					<h2>Who was actually out there changed</h2>
					<p>
						The archive did not monitor the same islands across all
						twelve years. Placing yearly cruises behind each
						island's encounter rate shows both the shifting effort
						and how sightings moved once normalized by each island's
						own trips.
					</p>
				</div>
				<div
					ref="originRef"
					class="chart-origin"
					:class="{ 'is-morphing': morphActive && morphT > 0 }"
				>
					<YearlyIslandRatesChart
						:data="mapData"
						:active-year="isSideBySide ? activeMapYear : null"
						@select:year="onSelectYear"
					/>
				</div>
				<YearlyDataTable :data="mapData" />
			</section>

			<!-- Card 2: Year-by-year map -->
			<section v-if="basemap" class="chapter viz-card" id="yearly-map">
				<div class="chapter-head">
					<span class="chapter-num">02 · The doubt, on the map</span>
					<h2>Watch coverage and rates shift year by year</h2>
					<p>
						Step through 2009–2020 on a fixed colour scale. Hover or
						focus any cell for its cruise and encounter details;
						cells without recorded cruises stay hatched.
					</p>
				</div>
				<YearlyMapExplorer
					ref="mapExplorerRef"
					:data="mapData"
					:basemap="basemap"
					:lines="mapLines"
					:show-preview="!isSideBySide"
					:preview-visible="!morphActive || morphT >= 1"
					@update:year="activeMapYear = $event"
				/>
			</section>
		</div>

		<!-- Scroll-driven shrinking overlay bridging Chapter 1 → Chapter 2 (stacked layout) -->
		<div
			v-if="mapData && morphActive && morphT > 0 && morphT < 1"
			class="morph-overlay"
			:style="morphStyle"
			aria-hidden="true"
		>
			<YearlyIslandRatesChart :data="mapData" :morph-progress="morphT" />
		</div>

		<template v-if="mapData && steps">
			<section class="chapter" id="diagnosis">
				<div class="chapter-head">
					<span class="chapter-num">03 · The diagnosis</span>
					<h2>Two faults, and the second is the larger one</h2>
				</div>
				<div class="pair">
					<div>
						<h3>Who was recording</h3>
						<p>
							The map divided each cell's sightings by every
							cruise in the archive, including cruises from
							islands too far away to reach it. Correcting only
							this takes the average from
							{{ formatSignedPercent(steps.naive.value) }} to
							{{ formatSignedPercent(steps.effort.value) }}.
						</p>
						<EffortShift :data="mapData" />
					</div>
					<div>
						<h3>Tiny starting numbers</h3>
						<p>
							Going from 1 sighting to 261 is a change of more
							than 12,000%. A few such cells pull the average far
							from the middle: the median of the same cells is
							{{ formatSignedPercent(steps.naiveMedian.value) }}.
						</p>
						<BaselineDots :data="mapData" />
					</div>
				</div>
			</section>

			<section class="chapter" id="fix">
				<div class="chapter-head">
					<span class="chapter-num">04 · The fix</span>
					<h2>
						The typical cell changes by
						{{ formatSignedPercent(steps.fixed.value) }}
					</h2>
					<p>
						Of {{ steps.fixed.cells }} cells with enough data,
						{{ steps.fixed.up }} went up and
						{{ steps.fixed.down }} went down. The price: cells
						without a baseline drop out, and some large swings
						remain. This does not show that whale numbers held
						steady, only that the archive does not support a 1,037%
						rise. The split into two halves is still arbitrary and
						includes the 2020 COVID collapse.
					</p>
				</div>
				<table class="steps">
					<caption>
						The same question, one correction at a time
					</caption>
					<thead>
						<tr>
							<th scope="col">Method</th>
							<th scope="col">Cells</th>
							<th scope="col">Change</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<th scope="row">
								Original: average percent change
							</th>
							<td>{{ steps.naive.cells }}</td>
							<td>
								{{ formatSignedPercent(steps.naive.value) }}
							</td>
						</tr>
						<tr>
							<th scope="row">
								Average, cruises from reaching islands only
							</th>
							<td>{{ steps.effort.cells }}</td>
							<td>
								{{ formatSignedPercent(steps.effort.value) }}
							</td>
						</tr>
						<tr>
							<th scope="row">Original rates, median</th>
							<td>{{ steps.naiveMedian.cells }}</td>
							<td>
								{{
									formatSignedPercent(steps.naiveMedian.value)
								}}
							</td>
						</tr>
						<tr>
							<th scope="row">
								Reaching islands, minimum baseline, median log
								ratio
							</th>
							<td>{{ steps.fixed.cells }}</td>
							<td>
								{{ formatSignedPercent(steps.fixed.value) }}
							</td>
						</tr>
					</tbody>
				</table>
				<p class="hint">
					Compare this map with the original in step 01.
				</p>
				<FixedChangeMap
					v-if="basemap"
					:data="mapData"
					:basemap="basemap"
					:lines="mapLines"
				/>
			</section>

			<section class="chapter" id="uncertainty">
				<div class="chapter-head">
					<span class="chapter-num">05 · Showing uncertainty</span>
					<h2>Design decisions</h2>
				</div>
				<ul class="decisions">
					<li>
						A cell without a usable baseline is hatched, not grey.
						Grey would read as "no change".
					</li>
					<li>
						A year without cruises stays blank or says "not
						monitored". It is not zero.
					</li>
					<li>
						Percentages are whole numbers, to avoid false precision.
					</li>
					<li>
						Not used: pulling sparse cells toward an average
						(shrinkage). It keeps more cells but adds an assumption
						the reader cannot see.
					</li>
				</ul>
			</section>
		</template>

		<section class="chapter next-chapter" id="continue">
			<div class="chapter-head">
				<span class="chapter-num">06 · What's next</span>
				<h2>Filling the gaps</h2>
				<p>
					Leaving gaps empty is one choice. The next chapter will
					compare ways of filling them; it is not built yet. The three
					earlier views of the archive are still available.
				</p>
			</div>
			<div class="next-actions">
				<a class="cta-primary" :href="href(ROUTES.threeWays)">
					Three Ways of Looking →
				</a>
				<a class="cta-secondary" :href="href(ROUTES.fillingTheGaps)">
					Filling the Gaps →
				</a>
			</div>
		</section>

		<footer class="story-footer">
			<strong>Data:</strong> MONICET Darwin Core Archive (2009–2020),
			González García et al. 2023 (<a
				href="https://doi.org/10.3897/BDJ.11.e106991"
				target="_blank"
				rel="noopener noreferrer"
				>DOI 10.3897/BDJ.11.e106991</a
			>
			·
			<a
				href="https://doi.org/10.14284/599"
				target="_blank"
				rel="noopener noreferrer"
				>Dataset DOI 10.14284/599</a
			>). Counts are opportunistic encounters per cruise, not population
			estimates.
		</footer>
	</article>
</template>

<script setup lang="ts">
// Main entry page: the story "The +1037% that wasn't" in six steps. Step 02:
// On wide displays (≥ 1100px) both visualizations sit side-by-side as linked
// cards; on stacked displays scrolling shrinks Visualization 1 into the map's
// inset preview card.
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

import BaselineDots from "@/components/directions/story/BaselineDots.vue";
import EffortShift from "@/components/directions/story/EffortShift.vue";
import FixedChangeMap from "@/components/directions/story/FixedChangeMap.vue";
import YearlyDataTable from "@/components/directions/story/YearlyDataTable.vue";
import CellMapExplorer from "@/components/shared-ui/CellMapExplorer.vue";
import YearlyIslandRatesChart from "@/components/directions/story/YearlyIslandRatesChart.vue";
import YearlyMapExplorer from "@/components/directions/story/YearlyMapExplorer.vue";
import { changeSteps } from "@/data/selectors";
import { useMonicetData } from "@/data/useMonicetData";
import { formatSignedPercent } from "@/lib/format";
import { href, ROUTES } from "@/routes";

const SIDE_BY_SIDE_MIN_WIDTH = 1100;

const { mapData, basemap, mapLines, error, load, loadMapLines } =
	useMonicetData();

const steps = computed(() =>
	mapData.value ? changeSteps(mapData.value.gridCells) : null
);

const originRef = ref<HTMLElement | null>(null);
const mapExplorerRef = ref<InstanceType<typeof YearlyMapExplorer> | null>(null);

const isSideBySide = ref(
	typeof window !== "undefined" && window.innerWidth >= SIDE_BY_SIDE_MIN_WIDTH
);
const activeMapYear = ref<number>(2020);

function onSelectYear(year: number) {
	activeMapYear.value = year;
	mapExplorerRef.value?.jumpToYear(year);
}

const morphActive = ref(false);
const morphT = ref(0);
const morphRect = ref({ left: 0, top: 0, width: 0, height: 0 });

const morphStyle = computed(() => ({
	transform: `translate3d(${morphRect.value.left}px, ${morphRect.value.top}px, 0)`,
	width: `${morphRect.value.width}px`,
	height: `${morphRect.value.height}px`,
}));

function easeInOutCubic(t: number): number {
	return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a: number, b: number, t: number): number {
	return a + (b - a) * t;
}

let rafId: number | null = null;

function updateScrollMorph() {
	rafId = null;

	isSideBySide.value = window.innerWidth >= SIDE_BY_SIDE_MIN_WIDTH;

	const reducedMotion = window.matchMedia(
		"(prefers-reduced-motion: reduce)"
	).matches;
	const narrow = window.innerWidth <= 680;
	const originEl = originRef.value;
	const targetEl = mapExplorerRef.value?.previewCardRef ?? null;

	if (
		isSideBySide.value ||
		reducedMotion ||
		narrow ||
		!originEl ||
		!targetEl
	) {
		morphActive.value = false;
		morphT.value = 0;
		return;
	}

	const startRect = originEl.getBoundingClientRect();
	const targetRect = targetEl.getBoundingClientRect();
	const startTrigger = Math.min(280, window.innerHeight * 0.34);
	const endTrigger = 170;
	const fullTravel =
		targetRect.top - startRect.top - (endTrigger - startTrigger);

	if (fullTravel <= 80) {
		morphActive.value = false;
		morphT.value = 0;
		return;
	}

	const travel = Math.max(120, fullTravel * 0.5);
	morphActive.value = true;
	const raw = (startTrigger - startRect.top) / travel;
	const clamped = Math.max(0, Math.min(1, raw));
	morphT.value = clamped;

	if (clamped > 0 && clamped < 1) {
		const e = easeInOutCubic(clamped);
		morphRect.value = {
			left: lerp(startRect.left, targetRect.left, e),
			top: lerp(startRect.top, targetRect.top, e),
			width: lerp(startRect.width, targetRect.width, e),
			height: lerp(startRect.height, targetRect.height, e),
		};
	}
}

function scheduleMorphUpdate() {
	if (rafId !== null) return;
	rafId = window.requestAnimationFrame(updateScrollMorph);
}

onMounted(() => {
	void load();
	void loadMapLines();
	window.addEventListener("scroll", scheduleMorphUpdate, { passive: true });
	window.addEventListener("resize", scheduleMorphUpdate, { passive: true });
	scheduleMorphUpdate();
});

onBeforeUnmount(() => {
	window.removeEventListener("scroll", scheduleMorphUpdate);
	window.removeEventListener("resize", scheduleMorphUpdate);
	if (rafId !== null) window.cancelAnimationFrame(rafId);
});
</script>

<style scoped lang="scss">
.story-page {
	width: 100%;
	max-width: 1380px;
	margin: 0 auto;
	padding: 1.5rem 1.5rem 4.5rem;
	font-family: "Space Grotesk", sans-serif;
}

.masthead {
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
	align-items: center;
	gap: 0.75rem 1.5rem;
	padding-bottom: 1rem;
	margin-bottom: 2.75rem;
	border-bottom: 1px solid $border;
}

.brand {
	font-size: 0.8rem;
	font-weight: 700;
	letter-spacing: 0.06em;
	text-transform: uppercase;
	color: $primary;
}

.top-nav {
	display: flex;
	flex-wrap: wrap;
	gap: 1.25rem;
	font-size: 0.86rem;

	a {
		color: $text-secondary;
		text-decoration: none;
		font-weight: 500;
		transition: color $transition-fast;

		&:hover,
		&:focus-visible {
			color: $primary;
		}
	}
}

.hero {
	margin-bottom: 3rem;

	h1 {
		font-size: clamp(2.1rem, 4vw, 3.1rem);
		font-weight: 700;
		letter-spacing: -0.02em;
		color: $text-primary;
		margin: 0 0 0.85rem;
		padding-top: 0;
		line-height: 1.12;
	}

	.lead {
		font-size: 1.08rem;
		line-height: 1.65;
		color: $text-secondary;
		max-width: 680px;
		margin: 0;
	}
}

.viz-grid {
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	gap: 3.5rem;
	margin-bottom: 4rem;
}

.viz-card {
	margin-bottom: 0;
	display: flex;
	flex-direction: column;
}

@media (min-width: 1100px) {
	.viz-grid {
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: 1.5rem;
		align-items: stretch;
	}

	.viz-card {
		background: $surface;
		border: 1px solid $border;
		border-radius: $radius-md;
		padding: 1.4rem 1.5rem;
	}

	.viz-card :deep(.story-chart),
	.viz-card :deep(.map-frame) {
		border: none;
		padding-left: 0;
		padding-right: 0;
	}

	.viz-card :deep(.story-chart) {
		padding-bottom: 0;
	}
}

.chapter {
	margin-bottom: 4rem;
}

.viz-grid .chapter {
	margin-bottom: 0;
}

.chapter-head {
	max-width: 680px;
	margin-bottom: 1.25rem;

	h2 {
		font-size: clamp(1.25rem, 2vw, 1.55rem);
		font-weight: 700;
		color: $text-primary;
		margin: 0.25rem 0 0.5rem;
		padding-top: 0;
		line-height: 1.25;
	}

	p {
		margin: 0;
		font-size: 0.9rem;
		line-height: 1.6;
		color: $text-secondary;
	}
}

.chapter-num {
	display: inline-block;
	font-size: 0.76rem;
	font-weight: 700;
	text-transform: uppercase;
	letter-spacing: 0.06em;
	color: $primary;
}

.chart-origin.is-morphing {
	visibility: hidden;
}

.morph-overlay {
	position: fixed;
	top: 0;
	left: 0;
	z-index: 20;
	pointer-events: none;
	will-change: transform, width, height;
}

.pair {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
	gap: 2rem;

	> * {
		min-width: 0;
	}

	h3 {
		font-size: 1.05rem;
		color: $text-primary;
	}

	p {
		font-size: 0.9rem;
		line-height: 1.6;
		color: $text-secondary;
	}
}

.steps {
	width: 100%;
	max-width: 680px;
	border-collapse: collapse;
	font-size: 0.9rem;
	margin-bottom: 1.5rem;

	caption {
		caption-side: top;
		text-align: left;
		font-weight: 600;
	}

	th,
	td {
		text-align: left;
		padding: 0.4rem 0.5rem;
		border-bottom: 1px solid $border;
	}
}

.decisions,
.hint {
	max-width: 680px;
	line-height: 1.6;
	font-size: 0.9rem;
	color: $text-secondary;
}

.next-chapter {
	padding-top: 2rem;
	border-top: 1px solid $border;
}

.next-actions {
	display: flex;
	flex-wrap: wrap;
	gap: 0.85rem;
	margin-top: 1.25rem;
}

.cta-primary,
.cta-secondary {
	display: inline-flex;
	align-items: center;
	padding: 0.6rem 1.1rem;
	border-radius: $radius-sm;
	font-size: 0.88rem;
	font-weight: 600;
	text-decoration: none;
	transition:
		background-color $transition-fast,
		border-color $transition-fast,
		color $transition-fast;
}

.cta-primary {
	background: $primary;
	color: $text-on-primary;
	border: 1px solid $primary;

	&:hover,
	&:focus-visible {
		background: #08554f;
		color: $text-on-primary;
	}
}

.cta-secondary {
	background: $surface;
	color: $text-primary;
	border: 1px solid $border;

	&:hover,
	&:focus-visible {
		border-color: $primary;
		color: $primary;
	}
}

.status.error {
	padding: 0.85rem 1rem;
	border: 1px solid $secondary;
	border-radius: $radius-sm;
	color: $secondary;
	margin-bottom: 1.5rem;
}

.story-footer {
	font-size: 0.8rem;
	color: $text-secondary;
	line-height: 1.55;
	border-top: 1px solid $border;
	padding-top: 1.25rem;
	max-width: 780px;

	a {
		color: $primary;
	}
}
</style>
