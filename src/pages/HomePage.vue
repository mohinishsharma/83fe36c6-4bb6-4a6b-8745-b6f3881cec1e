<template>
  <div class="flex flex-col items-center justify-center min-h-screen">
    <h1 class="text-3xl font-bold underline text-red-500 mb-6">Device List</h1>
    <div v-if="loading" class="flex items-center justify-center w-full max-w-md mb-8">
      <span class="text-gray-500 text-lg">Loading devices...</span>
    </div>
    <ul v-else class="space-y-2 mb-8 w-full max-w-md">
      <li
        @click="handleDeviceClick(device)"
        v-for="device in devices"
        :key="device.id"
        class="cursor-pointer px-4 py-2 rounded-lg bg-gray-100 hover:bg-red-100 transition-colors"
      >
        {{ device.name }}
      </li>
    </ul>
    <!-- Modal for DeviceSaving -->
    <div v-if="selectedDevice" class="fixed inset-0 z-50 flex items-start justify-center bg-black/40 overflow-y-auto">
      <div class="bg-white rounded-lg shadow-lg p-6 w-full max-w-2xl relative my-8">
        <button
          @click="selectedDevice = null"
          class="absolute top-2 right-2 text-gray-400 hover:text-red-500 text-2xl font-bold focus:outline-none"
          aria-label="Close"
        >&times;</button>
        <DeviceSaving :device="selectedDevice" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import DeviceSaving from '@/components/DeviceSaving.vue';
import { onMounted, ref, watchEffect } from 'vue';
import { storeToRefs } from 'pinia';
import { useDeviceStore } from '@/stores/device';
import type { Device } from '@/schemas/device';

const deviceStore = useDeviceStore();

const selectedDevice = ref<Device | null>(null);

const handleDeviceClick = (device: Device) => {
  selectedDevice.value = device;
};

const deviceRefStore = storeToRefs(deviceStore);

const devices = deviceRefStore.devices;
const loading = deviceRefStore.loading;

// Fetch devices when the component is mounted
onMounted(() => {
  deviceStore.fetchDevices();
});

watchEffect(() => {
  if (selectedDevice.value) {
    document.body.classList.add('overflow-hidden');
  } else {
    document.body.classList.remove('overflow-hidden');
  }
});
</script>
