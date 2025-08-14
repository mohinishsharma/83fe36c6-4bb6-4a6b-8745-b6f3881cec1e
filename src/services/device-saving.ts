import z from "zod/v4";
import api from "./api";

/**
 * Aggregated device saving data.
 */
export interface AggregatedDeviceSaving {
    /**
     * The ID of the device.
     */
    deviceId: string;
    /**
     * The total carbon saving for the device.
     */
    totalCarbonSaving: string;
    /**
     * The total fuel saving for the device.
     */
    totalFuelSaving: string;
    /**
     * The period for the aggregated data.
     */
    period: string;
}

const fetchSavingsOptionSchema = z.object({
  startDate: z.iso.datetime().optional(),
  endDate: z.iso.datetime().optional(),
  limit: z.coerce.number().min(1).max(100).optional(),
  aggregated: z.enum(["daily", "monthly"]).optional()
});

export type FetchSavingsOptions = z.infer<typeof fetchSavingsOptionSchema>;

/**
 * Fetch savings data for a device.
 * @param deviceId The ID of the device.
 * @param options The options for fetching savings data.
 * @returns The savings data for the device.
 */
export async function fetchSavingsData(deviceId: string, options: FetchSavingsOptions = {}): Promise<AggregatedDeviceSaving[]> {
  try {
    const queryParams = fetchSavingsOptionSchema.parse(options);
    const params = new URLSearchParams();
    if (queryParams.startDate) {
      params.append('startDate', queryParams.startDate);
    }
    if (queryParams.endDate) {
      params.append('endDate', queryParams.endDate);
    }
    if (queryParams.limit) {
      params.append('limit', queryParams.limit.toString());
    }
    if (queryParams.aggregated) {
      params.append('aggregated', queryParams.aggregated);
    }
    const response = await api.get<{ deviceId: number, savings: AggregatedDeviceSaving[] }>(`/savings/${deviceId}?${params.toString()}`);
    if (response.status === 200) {
      return response.data.savings;
    }
    return [];
  } catch (error) {
    console.error('Error fetching savings data:', error);
    throw error;
  }
}

/**
 * Estimated savings for a device.
 */
export interface EstimatedSaving {
    carbonSaving: {
        total: number;
        monthlyAvg: number;
    };
    fuelSaving: {
        total: number;
        monthlyAvg: number;
    };
}

/**
 * Estimate savings for a device.
 * @param deviceId The ID of the device.
 * @returns The estimated savings for the device.
 */
export async function estimateSavings(deviceId: string): Promise<EstimatedSaving> {
  try {
    const response = await api.get<{ deviceId: string, overallSavings: EstimatedSaving }>(`/savings/${deviceId}/overall`);
    if (response.status === 200) {
      return response.data.overallSavings;
    }
    throw new Error('Failed to estimate savings');
  } catch (error) {
    console.error('Error estimating savings:', error);
    throw error;
  }
}
