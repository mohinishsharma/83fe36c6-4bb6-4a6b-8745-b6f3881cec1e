<template>
  <div class="w-full">
    <div>
      <!-- Estimated carbon savings -->
      <div class="mb-6">
        <div class="flex items-center justify-between">
          <span class="text-base font-semibold text-gray-700">Estimated carbon savings</span>
          <span class="text-xs text-gray-400">1 Tonne = 1,000 kg</span>
        </div>
        <div class="flex items-end justify-around mt-3">
          <div class="flex flex-col items-center">
            <div class="text-xl text-gray-400">Total</div>
            <div class="text-3xl font-bold text-green-600 leading-tight">{{ overallCarbonSaving?.total.toFixed(1) }}</div>
            <div class="text-green-500 text-sm font-medium">Tonnes</div>
          </div>
          <div class="flex flex-col items-center">
            <div class="text-xl text-gray-400">Monthly</div>
            <div class="text-3xl font-bold text-green-600 leading-tight">{{ overallCarbonSaving?.monthlyAvg.toFixed(1) }}</div>
            <div class="text-green-500 text-sm font-medium">Tonnes</div>
          </div>
        </div>
      </div>
      <hr class="my-4 border-gray-200" />
      <!-- Estimated diesel savings -->
      <div class="mb-6">
        <div class="flex items-center justify-between">
          <span class="text-base font-semibold text-gray-700">Estimated diesel savings</span>
        </div>
        <div class="flex items-end justify-around mt-3">
          <div class="flex flex-col items-center">
            <div class="text-xl text-gray-400">Total</div>
            <div class="text-3xl font-bold text-blue-700 leading-tight">{{ overallFuelSaving?.total.toFixed(1) }}</div>
            <div class="text-blue-500 text-sm font-medium">Litres</div>
          </div>
          <div class="flex flex-col items-center">
            <div class="text-xl text-gray-400">Monthly</div>
            <div class="text-3xl font-bold text-blue-700 leading-tight">{{ overallFuelSaving?.monthlyAvg.toFixed(1) }}</div>
            <div class="text-blue-500 text-sm font-medium">Litres</div>
          </div>
        </div>
      </div>
      <hr class="my-4 border-gray-200" />
      <!-- Date pickers and range buttons -->
      <div class="flex flex-col md:flex-row md:items-center md:space-x-4 mb-4">
        <DatePicker v-model="dateRange" placeholder="2023-03-13 00:00:00 - 2024-03-13 23:59:59" format="yyyy-MM-dd HH:mm:ss" enable-seconds :range="{ minRange: 1, partialRange: false }" />
      </div>
      <div class="flex space-x-2 mb-6">
        <button @click="setDateRange('last-30-days')" class="px-4 py-2 rounded border border-gray-300 bg-white text-gray-700 text-sm hover:bg-gray-100">Last 30 days</button>
        <button @click="setDateRange('last-60-days')" class="px-4 py-2 rounded border border-gray-300 bg-white text-gray-700 text-sm hover:bg-gray-100">Last 60 days</button>
        <button @click="setDateRange('last-year')" class="px-4 py-2 rounded border border-gray-300 bg-white text-gray-700 text-sm hover:bg-gray-100">Last year</button>
      </div>
      <!-- Estimated savings summary -->
      <div class="grid grid-cols-2 gap-4 mb-6">
        <div class="bg-gray-50 rounded p-4 flex flex-col items-center">
          <div class="text-xs text-gray-400 mb-1">Estimated carbon savings</div>
          <div class="text-2xl font-bold text-green-600">{{ totalCarbonSaving }}</div>
          <div class="text-green-500 text-sm font-medium">Tonnes</div>
        </div>
        <div class="bg-gray-50 rounded p-4 flex flex-col items-center">
          <div class="text-xs text-gray-400 mb-1">Estimated diesel savings</div>
          <div class="text-2xl font-bold text-blue-700">{{ totalFuelSaving }}</div>
          <div class="text-blue-500 text-sm font-medium">Litres</div>
        </div>
      </div>
      <!-- Placeholder for graph -->
      <div class="bg-gray-100 rounded flex items-center justify-center text-gray-400 text-lg h-96">
        <div class="h-full w-full" ref="chartContainer"></div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { Device } from '@/schemas/device';
import type { ECharts, EChartsOption } from 'echarts';
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue';
import { init } from 'echarts';
import { estimateSavings, fetchSavingsData, type AggregatedDeviceSaving, type FetchSavingsOptions } from '@/services/device-saving';
import DatePicker from '@vuepic/vue-datepicker';
import '@vuepic/vue-datepicker/dist/main.css';

const { device } = defineProps<{
  device: Device,
}>();

const dateRange = ref<[Date, Date]>();

const savings = ref<AggregatedDeviceSaving[]>([]);

const filterOptions = ref<FetchSavingsOptions>({
  aggregated: "monthly"
});

watch(() => dateRange.value, (newRange) => {
  if (newRange && newRange.length === 2) {
    filterOptions.value.startDate = newRange[0].toISOString();
    filterOptions.value.endDate = newRange[1].toISOString();
    // check if date range is less than 30 days
    if (newRange[1].getTime() - newRange[0].getTime() < 30 * 24 * 60 * 60 * 1000) {
      filterOptions.value.aggregated = "daily";
    } else {
      filterOptions.value.aggregated = "monthly";
    }
  } else {
    delete filterOptions.value.startDate;
    delete filterOptions.value.endDate;
  }
  fetchData();
});

const chartContainer = useTemplateRef('chartContainer');

const totalCarbonSaving = computed(() => {
  return savings.value.reduce((total, item) => total + Number(item.totalCarbonSaving), 0).toFixed(2);
});
const totalFuelSaving = computed(() => {
  return savings.value.reduce((total, item) => total + Number(item.totalFuelSaving), 0).toFixed(2);
});

const savingsChart = ref<ECharts>();

watch(() => savings.value, (newSavings) => {
  const savingsOption: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    legend: {
      data: ['Carbon Saved', 'Diesel Saved'],
    },
    xAxis: {
      type: 'category',
      axisTick: { show: false },
      data: newSavings.map(item => filterOptions.value.aggregated === 'monthly' ? new Date(item.period).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : new Date(item.period).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })),
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        name: 'Carbon Saved',
        type: 'bar',
        data: newSavings.map(item => Number(item.totalCarbonSaving)),
      },
      {
        name: 'Diesel Saved',
        type: 'bar',
        data: newSavings.map(item => Number(item.totalFuelSaving)),
      },
    ],
  };
  savingsChart.value?.setOption(savingsOption);
});

const fetchData = async () => {
  const data = await fetchSavingsData(device.id.toString(), filterOptions.value);
  savings.value = data;
};

const overallCarbonSaving = ref<{ total: number; monthlyAvg: number }>();
const overallFuelSaving = ref<{ total: number; monthlyAvg: number }>();

onMounted(async () => {
  const chartElem = chartContainer.value;
  savingsChart.value = init(chartElem);
  fetchData();
  const { carbonSaving, fuelSaving } = await estimateSavings(device.id.toString());
  overallCarbonSaving.value = carbonSaving;
  overallFuelSaving.value = fuelSaving;
});

const setDateRange = (range: 'last-30-days' | 'last-60-days' | 'last-year') => {
  const endDate = new Date();
  let startDate;

  switch (range) {
    case 'last-30-days':
      startDate = new Date();
      startDate.setDate(endDate.getDate() - 30);
      break;
    case 'last-60-days':
      startDate = new Date();
      startDate.setDate(endDate.getDate() - 60);
      break;
    case 'last-year':
      startDate = new Date();
      startDate.setFullYear(endDate.getFullYear() - 1);
      break;
  }

  dateRange.value = [startDate, endDate];
};

</script>
