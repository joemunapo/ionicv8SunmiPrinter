<template>
    <canvas ref="el"></canvas>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from "vue";
import {
    Chart,
    LineController,
    LineElement,
    PointElement,
    LinearScale,
    CategoryScale,
    Tooltip,
    Legend,
} from "chart.js";
Chart.register(
    LineController,
    LineElement,
    PointElement,
    LinearScale,
    CategoryScale,
    Tooltip,
    Legend,
);

const props = defineProps<{
    labels: string[];
    datasets: { label: string; data: number[] }[];
}>();
const el = ref<HTMLCanvasElement | null>(null);
let chart: Chart | null = null;

function render() {
    if (!el.value) return;
    chart?.destroy();
    chart = new Chart(el.value, {
        type: "line",
        data: {
            labels: props.labels,
            datasets: props.datasets.map((d) => ({
                ...d,
                tension: 0.3,
                fill: false,
            })),
        },
        options: { responsive: true, maintainAspectRatio: false },
    });
}
onMounted(render);
onBeforeUnmount(() => chart?.destroy());
watch(() => [props.labels, props.datasets], render, { deep: true });
</script>

<style scoped>
:host,
canvas {
    display: block;
    width: 100%;
    height: 260px;
}
</style>
