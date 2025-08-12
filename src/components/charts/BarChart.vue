<template>
    <canvas ref="el"></canvas>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from "vue";
import {
    Chart,
    BarController,
    BarElement,
    LinearScale,
    CategoryScale,
    Tooltip,
    Legend,
} from "chart.js";
Chart.register(
    BarController,
    BarElement,
    LinearScale,
    CategoryScale,
    Tooltip,
    Legend,
);

const props = defineProps<{
    labels: string[];
    data: number[];
    label?: string;
}>();
const el = ref<HTMLCanvasElement | null>(null);
let chart: Chart | null = null;

function render() {
    if (!el.value) return;
    chart?.destroy();
    chart = new Chart(el.value, {
        type: "bar",
        data: {
            labels: props.labels,
            datasets: [
                { label: props.label ?? "Quantity Sold", data: props.data },
            ],
        },
        options: { responsive: true, maintainAspectRatio: false },
    });
}
onMounted(render);
onBeforeUnmount(() => chart?.destroy());
watch(() => [props.labels, props.data], render, { deep: true });
</script>

<style scoped>
:host,
canvas {
    display: block;
    width: 100%;
    height: 260px;
}
</style>
