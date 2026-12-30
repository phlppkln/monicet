<template>
	<ul class="change-key">
		<li v-for="item in CHANGE_CLASSES" :key="item.label">
			<span class="swatch" :style="{ background: item.color }"></span>
			{{ item.label }}
		</li>
	</ul>
</template>

<script setup lang="ts">
// Legend for the change maps. Text labels carry the meaning, not colour alone.
import { CHANGE_CLASSES } from "@/lib/changeClasses";
</script>

<style scoped lang="scss">
.change-key {
	display: flex;
	flex-wrap: wrap;
	gap: 0.3rem 1rem;
	margin: 0.35rem 0 0;
	padding: 0 8px;
	list-style: none;

	li {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		font-size: 0.78rem;
		color: $text-secondary;
	}
}

.swatch {
	width: 14px;
	height: 14px;
	border-radius: 2px;
	border: 1px solid rgba(0, 0, 0, 0.25);
}
</style>
