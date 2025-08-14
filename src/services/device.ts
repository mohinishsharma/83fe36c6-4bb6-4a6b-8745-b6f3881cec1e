import type { Device } from "@/schemas/device";
import api from "./api";

/**
 * Fetch all devices from the API.
 * @returns A promise that resolves to an array of devices.
 */
export async function getAllDevices() {
  try {
    const response = await api.get<{ devices: Device[] }>('/devices');
    return response.data.devices;
  } catch (error) {
    console.error('Error fetching devices:', error);
    throw error;
  }
}
