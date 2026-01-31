import { Platform, Linking } from 'react-native';

// Try to import Health Connect, but don't crash if it's not available
let initialize: any;
let requestPermission: any;
let readRecords: any;
let getSdkStatus: any;
let SdkAvailabilityStatus: any;

try {
    const healthConnect = require('react-native-health-connect');
    initialize = healthConnect.initialize;
    requestPermission = healthConnect.requestPermission;
    readRecords = healthConnect.readRecords;
    getSdkStatus = healthConnect.getSdkStatus;
    SdkAvailabilityStatus = healthConnect.SdkAvailabilityStatus;
} catch (error) {
    console.warn('[HealthConnect] Library not available:', error);
}

/**
 * Initialize Health Connect
 * @returns Promise<boolean> - true if available and initialized
 */
export const initializeHealthConnect = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') {
        return false;
    }

    if (!getSdkStatus || !initialize) {
        console.log('[HealthConnect] Library not loaded');
        return false;
    }

    try {
        const status = await getSdkStatus();

        if (status === SdkAvailabilityStatus.SDK_UNAVAILABLE) {
            console.log('[HealthConnect] SDK unavailable');
            return false;
        }

        if (status === SdkAvailabilityStatus.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED) {
            console.log('[HealthConnect] Provider update required');
            // Redirect to Play Store to install/update Health Connect
            await openHealthConnectInPlayStore();
            return false;
        }

        // Initialize Health Connect
        const initialized = await initialize();
        console.log('[HealthConnect] Initialized:', initialized);
        return initialized;
    } catch (error) {
        console.error('[HealthConnect] Initialization error:', error);
        return false;
    }
};

/**
 * Check if Health Connect is available
 * @returns Promise<boolean>
 */
export const isHealthConnectAvailable = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') {
        return false;
    }

    if (!getSdkStatus || !SdkAvailabilityStatus) {
        console.log('[HealthConnect] Library not loaded');
        return false;
    }

    try {
        const status = await getSdkStatus();
        return status === SdkAvailabilityStatus.SDK_AVAILABLE;
    } catch (error) {
        console.error('[HealthConnect] Availability check error:', error);
        return false;
    }
};

/**
 * Request permission to read step count data
 * @returns Promise<boolean> - true if permission granted
 */
export const requestStepsPermission = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') {
        return false;
    }

    if (!requestPermission) {
        console.log('[HealthConnect] Library not loaded');
        return false;
    }

    try {
        const result = await requestPermission([
            {
                accessType: 'read',
                recordType: 'Steps',
            },
        ]);

        // Check if permission was granted
        const granted = Array.isArray(result) && result.length > 0;
        console.log('[HealthConnect] Permission granted:', granted);
        return granted;
    } catch (error) {
        console.error('[HealthConnect] Permission request error:', error);
        return false;
    }
};

/**
 * Get today's step count from midnight to now (local timezone)
 * @returns Promise<number> - step count for today
 */
export const getTodaySteps = async (): Promise<number> => {
    if (Platform.OS !== 'android') {
        return 0;
    }

    if (!readRecords) {
        console.log('[HealthConnect] Library not loaded');
        return 0;
    }

    try {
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

        const result = await readRecords('Steps', {
            timeRangeFilter: {
                operator: 'between',
                startTime: startOfDay.toISOString(),
                endTime: now.toISOString(),
            },
        });

        // Aggregate steps from all records
        const totalSteps = result.records.reduce((sum: number, record: any) => {
            return sum + (record.count || 0);
        }, 0);

        console.log('[HealthConnect] Today steps:', totalSteps);
        return Math.round(totalSteps);
    } catch (error) {
        console.error('[HealthConnect] Error fetching steps:', error);
        return 0;
    }
};

/**
 * Get step count for a specific date range
 * @param startDate - Start date
 * @param endDate - End date
 * @returns Promise<number>
 */
export const getStepsForDateRange = async (
    startDate: Date,
    endDate: Date
): Promise<number> => {
    if (Platform.OS !== 'android') {
        return 0;
    }

    if (!readRecords) {
        console.log('[HealthConnect] Library not loaded');
        return 0;
    }

    try {
        const result = await readRecords('Steps', {
            timeRangeFilter: {
                operator: 'between',
                startTime: startDate.toISOString(),
                endTime: endDate.toISOString(),
            },
        });

        const totalSteps = result.records.reduce((sum: number, record: any) => {
            return sum + (record.count || 0);
        }, 0);

        return Math.round(totalSteps);
    } catch (error: any) {
        console.error('[HealthConnect] Error fetching steps for range:', JSON.stringify(error, Object.getOwnPropertyNames(error)));

        // Log if it's a permission issue specifically
        if (error.message && error.message.includes('SecurityException')) {
            console.error('[HealthConnect] SecurityException: Missing permissions');
        }

        return 0;
    }
};

/**
 * Open Health Connect app in Play Store
 */
export const openHealthConnectInPlayStore = async (): Promise<void> => {
    const playStoreUrl = 'market://details?id=com.google.android.apps.healthdata';
    const webUrl = 'https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata';

    try {
        const canOpen = await Linking.canOpenURL(playStoreUrl);
        if (canOpen) {
            await Linking.openURL(playStoreUrl);
        } else {
            await Linking.openURL(webUrl);
        }
    } catch (error) {
        console.error('[HealthConnect] Error opening Play Store:', error);
    }
};

export default {
    initializeHealthConnect,
    isHealthConnectAvailable,
    requestStepsPermission,
    getTodaySteps,
    getStepsForDateRange,
    openHealthConnectInPlayStore,
};
