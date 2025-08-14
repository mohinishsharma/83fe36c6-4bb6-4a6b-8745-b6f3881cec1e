import { ref } from 'vue'
import { defineStore } from 'pinia'
import { getAllDevices } from '@/services/device'
import type { Device } from '@/schemas/device'

export const useDeviceStore = defineStore('device', () => {
  const devices = ref<Device[]>([])
  const loading = ref(false)
  /**
   * Fetch devices from the API.
   */
  const fetchDevices = async () => {
    loading.value = true
    devices.value = await getAllDevices()
    loading.value = false
  }

  return { devices, fetchDevices, loading }
})
