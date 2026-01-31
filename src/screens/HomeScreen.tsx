import React, { useState, useEffect, useRef } from 'react';
import {
    SafeAreaView,
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    Animated,
    Dimensions,
    StatusBar,
    Easing,
    ScrollView,
    Modal,
    TextInput,
    Platform,
    AppState,
    ActivityIndicator,
    Image,
} from 'react-native';
import * as HealthKitService from '../services/HealthKitService';
// import * as HealthConnectService from '../services/HealthConnectService';

const { width, height } = Dimensions.get('window');

// STRICT COLOR PALETTE
const COLORS = {
    background: '#FAFAF7',
    cardBackground: '#FFF8F0',
    primaryAccent: '#FF7A00',   // Burnt Orange
    secondaryAccent: '#FFB703', // Warm Amber
    inactive: '#E5E7EB',        // Light Grey
    textPrimary: '#1C1C1C',     // Dark / Black
    textSecondary: '#6B6B6B',   // Muted Grey
    buttonBackground: '#FF7A00',
    white: '#FFFFFF',
};

// SCIENCE & HEALTH FOCUSED QUOTES
const MOTIVATIONAL_QUOTES = [
    "Every step improves your heart and mind.",
    "Walking daily boosts energy and focus.",
    "Movement creates momentum for your life.",
    "Consistency is the key to lasting health.",
    "Your future self will thank you for walking today.",
    "Walking reduces stress and clears the mind.",
    "Motion is the best medicine for the body.",
    "Small steps lead to big transformations.",
    "Invest in your health with every step.",
    "Walking connects your body and your mind.",
    "Activity fuels your creativity and mood.",
    "Stay consistent, stay healthy, stay moving."
];

const SEGMENT_COUNT = 20; // 10,000 steps / 500 per block

const HomeScreen = () => {
    const [steps, setSteps] = useState(0);
    const [dailyGoal, setDailyGoal] = useState(10000);
    const [quote, setQuote] = useState('');

    // Modal State
    const [isGoalModalVisible, setGoalModalVisible] = useState(false);
    const [tempGoal, setTempGoal] = useState('');

    // HealthKit State
    const [healthKitAvailable, setHealthKitAvailable] = useState(false);
    const [permissionGranted, setPermissionGranted] = useState(false);
    const [isLoadingSteps, setIsLoadingSteps] = useState(true);
    const [healthKitError, setHealthKitError] = useState('');

    // Animation Refs
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const pathFillAnim = useRef(new Animated.Value(0)).current;


    // Quote Logic (Daily Persistent)
    useEffect(() => {
        const now = new Date();
        const start = new Date(now.getFullYear(), 0, 0);
        const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000);
        const quoteIndex = dayOfYear % MOTIVATIONAL_QUOTES.length;

        setQuote(MOTIVATIONAL_QUOTES[quoteIndex]);

        // Text Fade In
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 1200,
            useNativeDriver: true,
            easing: Easing.out(Easing.quad),
        }).start();
    }, []);

    // Initialize Health Services (iOS HealthKit / Android Health Connect)
    useEffect(() => {
        const initHealthServices = async () => {
            if (Platform.OS === 'ios') {
                // iOS HealthKit initialization
                try {
                    const available = await HealthKitService.isHealthKitAvailable();
                    setHealthKitAvailable(available);

                    if (!available) {
                        setHealthKitError('Step tracking is not available on this device.');
                        setIsLoadingSteps(false);
                        return;
                    }

                    const granted = await HealthKitService.initializeHealthKit();
                    setPermissionGranted(granted);

                    if (!granted) {
                        setHealthKitError('Health access is required to track steps.');
                        setIsLoadingSteps(false);
                        return;
                    }

                    await fetchSteps();
                } catch (error) {
                    console.error('HealthKit initialization error:', error);
                    setHealthKitError('Failed to initialize step tracking.');
                    setIsLoadingSteps(false);
                }
            } else if (Platform.OS === 'android') {
                // Android Health Connect initialization - TEMPORARILY DISABLED
                setHealthKitError('Step tracking not yet available on Android.');
                setIsLoadingSteps(false);
                /* try {
                    const available = await HealthConnectService.isHealthConnectAvailable();
                    setHealthKitAvailable(available);

                    if (!available) {
                        setHealthKitError('Health Connect is not installed.');
                        setIsLoadingSteps(false);
                        // Don't automatically redirect - just show error
                        return;
                    }

                    const initialized = await HealthConnectService.initializeHealthConnect();
                    if (!initialized) {
                        setHealthKitError('Failed to initialize Health Connect.');
                        setIsLoadingSteps(false);
                        return;
                    }

                    const granted = await HealthConnectService.requestStepsPermission();
                    setPermissionGranted(granted);

                    if (!granted) {
                        setHealthKitError('Health access is required to track steps.');
                        setIsLoadingSteps(false);
                        return;
                    }

                    await fetchSteps();
                } catch (error) {
                    console.error('Health Connect initialization error:', error);
                    setHealthKitError('Failed to initialize step tracking.');
                    setIsLoadingSteps(false);
                } */
            } else {
                setIsLoadingSteps(false);
            }
        };

        initHealthServices();
    }, []);

    // Fetch steps from Health Services (platform-agnostic)
    const fetchSteps = async () => {
        if (!permissionGranted) {
            setIsLoadingSteps(false);
            return;
        }

        try {
            let todaySteps = 0;

            if (Platform.OS === 'ios') {
                todaySteps = await HealthKitService.getTodaySteps();
            } // else if (Platform.OS === 'android') {
            // todaySteps = await HealthConnectService.getTodaySteps();
            // }

            setSteps(todaySteps);
            setIsLoadingSteps(false);
        } catch (error) {
            console.error('Error fetching steps:', error);
            setIsLoadingSteps(false);
        }
    };

    // Listen for app state changes (foreground/background)
    useEffect(() => {
        const subscription = AppState.addEventListener('change', (nextAppState) => {
            if (nextAppState === 'active' && permissionGranted) {
                fetchSteps();
            }
        });

        return () => {
            subscription.remove();
        };
    }, [permissionGranted]);

    // Path Progress Animation
    useEffect(() => {
        const progress = Math.min(steps / dailyGoal, 1);
        Animated.timing(pathFillAnim, {
            toValue: progress,
            duration: 800,
            useNativeDriver: false, // Width/Color interpolation might need false if we were animating layout, but here we trigger re-renders or use it for style logic
            easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        }).start();
    }, [steps, dailyGoal]);



    // Helper to interpolate color for gradient segments
    const getSegmentStyle = (index: number) => {
        const stepPerSegment = dailyGoal / SEGMENT_COUNT;
        const segmentThreshold = (index + 1) * stepPerSegment;
        const isFilled = steps >= segmentThreshold;
        const isCurrent = steps >= (index * stepPerSegment) && steps < segmentThreshold;

        // Gradient Logic (Linear Interpolation between Primary and Secondary Accent)
        // Primary: 255, 122, 0 (#FF7A00) -> Secondary: 255, 183, 3 (#FFB703)
        // Only Green channel changes significantly (122 -> 183)
        const ratio = index / SEGMENT_COUNT;
        const g = Math.round(122 + (61 * ratio));
        const b = Math.round(0 + (3 * ratio));
        const color = `rgb(255, ${g}, ${b})`;

        return {
            backgroundColor: isFilled ? color : COLORS.inactive,
            opacity: isFilled || isCurrent ? 1 : 0.4,
            scale: isCurrent ? 1.1 : 1, // Slight pop for active block
        };
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

            {/* Header Title */}
            <View style={styles.header}>
                <Text style={styles.appTitle}>Step Path</Text>
                <Animated.Text style={[styles.quoteSubtitle, { opacity: fadeAnim }]}>
                    "{quote}"
                </Animated.Text>
            </View>

            <ScrollView
                contentContainerStyle={styles.contentContainer}
                showsVerticalScrollIndicator={false}
            >

                {/* CARD 1: MASCOT */}
                <View style={styles.mascotPlaceholder}>
                    <Image
                        source={require('../assets/mascot.png')}
                        style={styles.mascotImage}
                        resizeMode="contain"
                    />
                </View>

                {/* CARD 2: STEP PROGRESS (MAIN) */}
                <View style={[styles.card, styles.mainCard]}>
                    <Text style={styles.cardLabel}>TODAY'S ENERGY</Text>

                    <View style={styles.stepInfoContainer}>
                        {isLoadingSteps ? (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="large" color={COLORS.primaryAccent} />
                                <Text style={styles.loadingText}>Loading steps...</Text>
                            </View>
                        ) : healthKitError ? (
                            <View style={styles.errorContainer}>
                                <Text style={styles.errorText}>{healthKitError}</Text>
                                <Text style={styles.errorHint}>
                                    {Platform.OS === 'ios'
                                        ? healthKitError.includes('required')
                                            ? 'Go to Settings → Privacy → Health to enable access'
                                            : 'Step tracking requires iOS device with Health app'
                                        : healthKitError.includes('not installed')
                                            ? 'Install Health Connect from Play Store to track steps'
                                            : 'Go to Settings → Apps → Health Connect to grant permission'
                                    }
                                </Text>
                            </View>
                        ) : (
                            <>
                                <Text style={styles.stepCountMain}>{steps.toLocaleString()}</Text>
                                <Text style={styles.goalLabel}>Goal: {dailyGoal.toLocaleString()} steps</Text>
                            </>
                        )}
                    </View>

                    {/* HORIZONTAL SEGMENTED TRACK */}
                    <View style={styles.trackContainer}>
                        {Array.from({ length: SEGMENT_COUNT }).map((_, index) => {
                            const style = getSegmentStyle(index);
                            return (
                                <View
                                    key={index}
                                    style={[
                                        styles.trackSegment,
                                        {
                                            backgroundColor: style.backgroundColor,
                                            // transform: [{ scaleY: style.scale }] // Subtle pop height
                                        }
                                    ]}
                                />
                            );
                        })}
                    </View>

                    {/* Additional Stats Minimal Row */}
                    <View style={styles.miniStatsRow}>
                        <View style={styles.miniStat}>
                            <Text style={styles.miniStatValue}>{Math.round(steps * 0.04)}</Text>
                            <Text style={styles.miniStatLabel}>Kcal</Text>
                        </View>
                        <View style={styles.miniStatSeparator} />
                        <View style={styles.miniStat}>
                            <Text style={styles.miniStatValue}>{(steps * 0.0008).toFixed(1)}</Text>
                            <Text style={styles.miniStatLabel}>Km</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.spacer} />

                {/* CONTROLS */}
                <View style={styles.controlsContainer}>


                    <TouchableOpacity
                        style={styles.secondaryButton}
                        onPress={() => {
                            setTempGoal(dailyGoal.toString());
                            setGoalModalVisible(true);
                        }}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.secondaryButtonText}>Set Goal: {dailyGoal.toLocaleString()}</Text>
                    </TouchableOpacity>

                    <Text style={styles.disclaimerText}>Steps are tracked automatically</Text>
                </View>

            </ScrollView>

            {/* GOAL INPUT MODAL */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={isGoalModalVisible}
                onRequestClose={() => setGoalModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Set Daily Goal</Text>
                        <Text style={styles.modalSubtitle}>Enter your target steps</Text>

                        <TextInput
                            style={styles.inputField}
                            value={tempGoal}
                            onChangeText={setTempGoal}
                            keyboardType="numeric"
                            placeholder="e.g. 10000"
                            placeholderTextColor={COLORS.textSecondary}
                            autoFocus={true}
                        />

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={() => setGoalModalVisible(false)}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.modalButton, styles.saveButton]}
                                onPress={() => {
                                    const value = parseInt(tempGoal, 10);
                                    if (!isNaN(value) && value > 0) {
                                        setDailyGoal(value);
                                        setGoalModalVisible(false);
                                    }
                                }}
                            >
                                <Text style={styles.saveButtonText}>Save</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingHorizontal: '6%',
        paddingVertical: height * 0.03,
    },
    appTitle: {
        fontSize: width * 0.08,
        fontWeight: '800', // Heavy bold
        color: COLORS.textPrimary,
        letterSpacing: -1,
    },
    dateText: {
        fontSize: width * 0.035,
        color: COLORS.textSecondary,
        fontWeight: '600',
        marginTop: 4,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    quoteSubtitle: {
        fontSize: width * 0.042,
        color: COLORS.textSecondary,
        fontWeight: '500',
        marginTop: height * 0.008,
        fontStyle: 'italic',
        lineHeight: width * 0.06,
    },
    contentContainer: {
        flexGrow: 1,
        paddingHorizontal: '5%',
        paddingBottom: height * 0.05, // Add extra padding at bottom for scrolling
    },
    mascotPlaceholder: {
        backgroundColor: COLORS.cardBackground,
        borderRadius: width * 0.06,
        padding: '7%',
        marginBottom: height * 0.025,
        height: height * 0.32,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: "rgba(0,0,0,0.1)",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 1,
        shadowRadius: 12,
        elevation: 3,
    },
    placeholderText: {
        color: COLORS.textSecondary,
        fontSize: width * 0.04,
        fontWeight: '600',
        opacity: 0.5,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    mascotImage: {
        width: '100%',
        height: '100%',
    },
    card: {
        backgroundColor: COLORS.cardBackground,
        borderRadius: width * 0.06, // Responsive border radius
        padding: '7%',
        marginBottom: height * 0.025,
        shadowColor: "rgba(0,0,0,0.05)",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 1,
        shadowRadius: 12,
        elevation: 3,
    },
    mainCard: {
        paddingVertical: height * 0.05,
    },
    cardLabel: {
        fontSize: width * 0.03,
        fontWeight: '700',
        color: COLORS.textSecondary,
        marginBottom: height * 0.02,
        textTransform: 'uppercase',
        letterSpacing: 1.5,
    },
    quoteText: {
        fontSize: width * 0.055,
        fontWeight: '500',
        color: COLORS.textPrimary,
        lineHeight: width * 0.08,
        fontStyle: 'italic',
    },
    stepInfoContainer: {
        alignItems: 'center',
        marginBottom: height * 0.04,
    },
    stepCountMain: {
        fontSize: width * 0.18,
        fontWeight: '900',
        color: COLORS.textPrimary,
        letterSpacing: -2,
        lineHeight: width * 0.18,
    },
    goalLabel: {
        fontSize: width * 0.04,
        color: COLORS.textSecondary,
        marginTop: height * 0.01,
        fontWeight: '500',
    },
    trackContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        height: height * 0.06,
        alignItems: 'center',
    },
    trackSegment: {
        width: '3.5%', // Flexible with gaps
        flex: 1,
        height: '60%', // Height of the bar
        borderRadius: 4,
        marginHorizontal: 1, // Small gap
    },
    miniStatsRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: height * 0.05,
    },
    miniStat: {
        alignItems: 'center',
        paddingHorizontal: width * 0.05,
    },
    miniStatValue: {
        fontSize: width * 0.045,
        fontWeight: '700',
        color: COLORS.textPrimary,
    },
    miniStatLabel: {
        fontSize: width * 0.03,
        color: COLORS.textSecondary,
        marginTop: 2,
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    miniStatSeparator: {
        width: 1,
        height: '70%',
        backgroundColor: COLORS.inactive,
    },
    spacer: {
        flex: 1,
    },
    controlsContainer: {
        width: '100%',
        alignItems: 'center',
        paddingBottom: height * 0.05,
    },

    secondaryButton: {
        marginTop: height * 0.02,
        paddingVertical: height * 0.022,
        width: '100%',
        borderRadius: 100,
        backgroundColor: COLORS.buttonBackground,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: COLORS.buttonBackground,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    secondaryButtonText: {
        color: COLORS.white,
        fontSize: width * 0.045,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    disclaimerText: {
        marginTop: height * 0.02,
        fontSize: width * 0.032,
        color: COLORS.textSecondary,
        textAlign: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: '6%',
    },
    modalContent: {
        backgroundColor: COLORS.cardBackground,
        width: '100%',
        borderRadius: width * 0.06,
        padding: '7%',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 10,
    },
    modalTitle: {
        fontSize: width * 0.055,
        fontWeight: '800',
        color: COLORS.textPrimary,
        marginBottom: height * 0.005,
        textAlign: 'center',
    },
    modalSubtitle: {
        fontSize: width * 0.038,
        color: COLORS.textSecondary,
        marginBottom: height * 0.03,
        textAlign: 'center',
    },
    inputField: {
        backgroundColor: COLORS.background,
        borderRadius: 12,
        paddingVertical: height * 0.02,
        paddingHorizontal: width * 0.04,
        fontSize: width * 0.06,
        fontWeight: '700',
        color: COLORS.primaryAccent,
        textAlign: 'center',
        marginBottom: height * 0.03,
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    modalButton: {
        flex: 1,
        paddingVertical: height * 0.018,
        borderRadius: 100,
        alignItems: 'center',
        marginHorizontal: 5,
    },
    cancelButton: {
        backgroundColor: COLORS.inactive,
    },
    saveButton: {
        backgroundColor: COLORS.buttonBackground,
    },
    cancelButtonText: {
        color: COLORS.textSecondary,
        fontWeight: '700',
        fontSize: width * 0.04,
    },
    saveButtonText: {
        color: COLORS.white,
        fontWeight: '700',
        fontSize: width * 0.04,
    },
    loadingContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: height * 0.03,
    },
    loadingText: {
        marginTop: height * 0.015,
        fontSize: width * 0.038,
        color: COLORS.textSecondary,
        fontWeight: '500',
    },
    errorContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: height * 0.02,
    },
    errorText: {
        fontSize: width * 0.042,
        color: COLORS.textPrimary,
        fontWeight: '600',
        textAlign: 'center',
        marginBottom: height * 0.01,
    },
    errorHint: {
        fontSize: width * 0.032,
        color: COLORS.textSecondary,
        textAlign: 'center',
        lineHeight: width * 0.048,
    },
});

export default HomeScreen;
