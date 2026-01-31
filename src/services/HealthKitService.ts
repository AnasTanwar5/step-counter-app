import AppleHealthKit, {
    HealthValue,
    HealthKitPermissions,
} from 'react-native-health';
import { Platform } from 'react-native';

// HealthKit permissions configuration
const permissions: HealthKitPermissions = {
    permissions: {
        read: [AppleHealthKit.Constants.Permissions.StepCount],
        write: [], // We don't write any data
    },
};

/**
 * Initialize HealthKit and request permissions
 * @returns Promise<boolean> - true if permissions granted, false otherwise
 */
export const initializeHealthKit = (): Promise<boolean> => {
    return new Promise((resolve) => {
        if (Platform.OS !== 'ios') {
            resolve(false);
            return;
        }

        AppleHealthKit.initHealthKit(permissions, (error: string) => {
            if (error) {
                console.log('[HealthKit] Initialization error:', error);
                resolve(false);
                return;
            }

            console.log('[HealthKit] Initialized successfully');
            resolve(true);
        });
    });
};

/**
 * Check if HealthKit is available on this device
 * @returns Promise<boolean>
 */
export const isHealthKitAvailable = (): Promise<boolean> => {
    return new Promise((resolve) => {
        if (Platform.OS !== 'ios') {
            resolve(false);
            return;
        }

        AppleHealthKit.isAvailable((error: Object, available: boolean) => {
            if (error) {
                console.log('[HealthKit] Availability check error:', error);
                resolve(false);
                return;
            }
            resolve(available);
        });
    });
};

/**
 * Get today's step count from midnight to now (local timezone)
 * @returns Promise<number> - step count for today
 */
export const getTodaySteps = (): Promise<number> => {
    return new Promise((resolve) => {
        if (Platform.OS !== 'ios') {
            resolve(0);
            return;
        }

        // Get today's date at midnight (local timezone)
        const now = new Date();
        const startOfDay = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate(),
            0,
            0,
            0
        );

        const options = {
            date: now.toISOString(), // End time (now)
            startDate: startOfDay.toISOString(), // Start time (midnight)
            includeManuallyAdded: true, // Include manually added steps
        };

        AppleHealthKit.getStepCount(
            options,
            (error: Object, results: HealthValue) => {
                if (error) {
                    console.log('[HealthKit] Error fetching steps:', error);
                    resolve(0);
                    return;
                }

                const stepCount = results?.value || 0;
                console.log('[HealthKit] Today steps:', stepCount);
                resolve(Math.round(stepCount));
            }
        );
    });
};

/**
 * Get step count for a specific date range
 * @param startDate - Start date
 * @param endDate - End date
 * @returns Promise<number>
 */
export const getStepsForDateRange = (
    startDate: Date,
    endDate: Date
): Promise<number> => {
    return new Promise((resolve) => {
        if (Platform.OS !== 'ios') {
            resolve(0);
            return;
        }

        const options = {
            date: endDate.toISOString(),
            startDate: startDate.toISOString(),
            includeManuallyAdded: true,
        };

        AppleHealthKit.getStepCount(
            options,
            (error: Object, results: HealthValue) => {
                if (error) {
                    console.log('[HealthKit] Error fetching steps for range:', error);
                    resolve(0);
                    return;
                }

                const stepCount = results?.value || 0;
                resolve(Math.round(stepCount));
            }
        );
    });
};

export default {
    initializeHealthKit,
    isHealthKitAvailable,
    getTodaySteps,
    getStepsForDateRange,
};
