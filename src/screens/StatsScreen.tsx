import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Dimensions, ScrollView, ActivityIndicator, Platform } from 'react-native';
import * as HealthKitService from '../services/HealthKitService';
import * as HealthConnectService from '../services/HealthConnectService';

const { width } = Dimensions.get('window');

const COLORS = {
    background: '#FAFAF7',
    primary: '#FF7A00',
    primaryLight: 'rgba(255, 122, 0, 0.1)', // Light orange for inactive/background
    secondary: '#FFB703',
    textDark: '#1C1C1E',
    textLight: '#8E8E93',
    white: '#FFFFFF',
    shadow: 'rgba(0, 0, 0, 0.05)',
    cardBackground: '#FFF8F0',  // Warm light orange
    success: '#FF7A00', // Using primary for success to match theme
    failure: '#E5E7EB',
};

const DAILY_GOAL = 10000;

interface WeeklyDataPoint {
    day: string;
    value: number;
    isToday: boolean;
    date: Date;
    metGoal: boolean;
}

const StatsScreen = () => {
    const [weeklyData, setWeeklyData] = useState<WeeklyDataPoint[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalSteps: 0,
        averageSteps: 0,
        totalDistance: 0,
        goalAchievement: 0,
        frequency: 0, // Successful days
        currentStreak: 0,
    });

    useEffect(() => {
        fetchWeeklyStats();
    }, []);

    const fetchWeeklyStats = async () => {
        setLoading(true);
        const data: WeeklyDataPoint[] = [];
        const today = new Date();
        const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

        try {
            // Ensure permissions are granted
            if (Platform.OS === 'android') {
                const hasPermission = await HealthConnectService.requestStepsPermission();
                if (!hasPermission) {
                    console.log('Permission denied for Health Connect');
                    setLoading(false);
                    return;
                }
            }

            // Fetch last 7 days including today
            for (let i = 6; i >= 0; i--) {
                const date = new Date(today);
                date.setDate(today.getDate() - i);

                const dayLabel = days[date.getDay()];

                // Set start and end of the day
                const startOfDay = new Date(date);
                startOfDay.setHours(0, 0, 0, 0);

                const endOfDay = new Date(date);
                endOfDay.setHours(23, 59, 59, 999);

                let steps = 0;

                if (Platform.OS === 'ios') {
                    steps = await HealthKitService.getStepsForDateRange(startOfDay, endOfDay);
                } else if (Platform.OS === 'android') {
                    steps = await HealthConnectService.getStepsForDateRange(startOfDay, endOfDay);
                }

                data.push({
                    day: dayLabel,
                    value: steps,
                    isToday: i === 0,
                    date: date,
                    metGoal: steps >= DAILY_GOAL,
                });
            }

            setWeeklyData(data);
            calculateStats(data);
        } catch (error) {
            console.error('Error fetching weekly stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (data: WeeklyDataPoint[]) => {
        const totalSteps = data.reduce((sum, item) => sum + item.value, 0);
        const averageSteps = Math.round(totalSteps / data.length);
        const totalDistance = parseFloat((totalSteps * 0.0008).toFixed(1)); // Approx km

        const successfulDays = data.filter(d => d.metGoal).length;
        const goalAchievement = Math.round((averageSteps / DAILY_GOAL) * 100);

        // Calculate Streak (consecutive days ending with today/yesterday)
        let streak = 0;
        // Check from latest day backwards
        for (let i = data.length - 1; i >= 0; i--) {
            if (data[i].metGoal) {
                streak++;
            } else {
                // Allow today to be incomplete if it's the very last day checked
                if (i === data.length - 1 && data[i].value > 0) {
                    continue; // Step count > 0 but not goal met yet, don't break streak from yesterday
                }
                break;
            }
        }

        setStats({
            totalSteps,
            averageSteps,
            totalDistance,
            goalAchievement,
            frequency: successfulDays,
            currentStreak: streak
        });
    };

    const getDateRangeLabel = () => {
        if (weeklyData.length === 0) return '';
        const start = weeklyData[0].date;
        const end = weeklyData[weeklyData.length - 1].date;
        const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
        return `${start.toLocaleDateString('en-US', options)} - ${end.toLocaleDateString('en-US', options)}`;
    };

    const renderChart = () => {
        if (loading) {
            return (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            );
        }

        const maxVal = Math.max(...weeklyData.map(d => d.value), DAILY_GOAL * 1.2);

        return (
            <View style={styles.chartContainer}>
                {weeklyData.map((item, index) => {
                    const heightPercentage = (item.value / maxVal) * 100;
                    const barHeight = Math.max(heightPercentage, 8); // Minimum pill height

                    return (
                        <View key={index} style={styles.barWrapper}>
                            {/* Track */}
                            <View style={styles.barTrack}>
                                {/* Fill */}
                                <View style={[
                                    styles.barFill,
                                    { height: `${barHeight}%` },
                                    { backgroundColor: item.isToday ? COLORS.primary : COLORS.secondary }
                                ]} />
                            </View>
                            <Text style={styles.dayLabel}>{item.day}</Text>
                        </View>
                    );
                })}
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.screenTitle}>Statistics</Text>
                <Text style={styles.subtitle}>Your activity this week</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

                {/* CARD 1: WEEKLY STATS */}
                <View style={styles.card}>
                    <Text style={styles.cardHeader}>Weekly Stats</Text>

                    <View style={styles.mainStatBlock}>
                        <Text style={styles.mainStatValue}>{stats.totalSteps.toLocaleString()} <Text style={styles.unit}>steps</Text></Text>
                        <Text style={styles.dateRange}>{getDateRangeLabel()}</Text>
                    </View>

                    {renderChart()}
                </View>

                {/* CARD 2: YOUR INDICATORS */}
                <View style={styles.card}>
                    <Text style={styles.cardHeader}>Your Indicators</Text>

                    <View style={styles.indicatorRow}>
                        <Text style={styles.indicatorLabel}>Average steps</Text>
                        <Text style={styles.indicatorValue}>{stats.averageSteps.toLocaleString()} / day</Text>
                    </View>

                    <View style={styles.indicatorRow}>
                        <Text style={styles.indicatorLabel}>Average achievement</Text>
                        <Text style={styles.indicatorValue}>{stats.goalAchievement}%</Text>
                    </View>

                    <View style={styles.indicatorRow}>
                        <Text style={styles.indicatorLabel}>Total Distance</Text>
                        <Text style={styles.indicatorValue}>{stats.totalDistance} km</Text>
                    </View>
                </View>

                {/* CARD 3: STREAKS */}
                <View style={styles.card}>
                    <Text style={styles.cardHeader}>Successful Days In A Row: {stats.currentStreak}</Text>

                    <View style={styles.streakContainer}>
                        {weeklyData.map((item, index) => (
                            <View key={index} style={styles.streakDayContainer}>
                                <View style={[
                                    styles.streakIndicator,
                                    item.metGoal ? styles.streakSuccess : styles.streakFail,
                                    item.isToday && styles.streakToday
                                ]} />
                                <Text style={styles.dayLabel}>{item.day}</Text>
                            </View>
                        ))}
                    </View>
                </View>

            </ScrollView>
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
        paddingVertical: width * 0.06, // Matches height * 0.03 approx
    },
    screenTitle: {
        fontSize: width * 0.08, // Matches appTitle
        fontWeight: '800',
        color: COLORS.textDark,
        letterSpacing: -1,
    },
    subtitle: {
        fontSize: width * 0.042, // Matches quoteSubtitle
        color: COLORS.textLight,
        fontWeight: '500',
        marginTop: 4,
        letterSpacing: 0.5,
    },
    content: {
        paddingHorizontal: '4%',
        paddingBottom: 110,
    },
    card: {
        backgroundColor: '#FFF8F0', // Warm light orange
        borderRadius: 24,
        padding: 24,
        marginBottom: 16,
    },
    cardHeader: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.textDark,
        textAlign: 'center',
        marginBottom: 20,
    },
    mainStatBlock: {
        marginBottom: 24,
    },
    mainStatValue: {
        fontSize: 32,
        fontWeight: '800',
        color: COLORS.textDark,
    },
    unit: {
        fontSize: 16,
        fontWeight: '500',
        color: COLORS.textLight,
    },
    dateRange: {
        fontSize: 14,
        color: COLORS.primary,
        fontWeight: '600',
        marginTop: 4,
    },
    chartContainer: {
        height: 180,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    loadingContainer: {
        height: 180,
        justifyContent: 'center',
        alignItems: 'center',
    },
    barWrapper: {
        height: '100%',
        alignItems: 'center',
        flex: 1,
    },
    barTrack: {
        height: '85%',
        width: 12, // Pill width
        backgroundColor: 'rgba(255,255,255,0.5)', // Semi-transparent white track
        borderRadius: 10,
        justifyContent: 'flex-end',
        overflow: 'hidden',
    },
    barFill: {
        width: '100%',
        borderRadius: 10,
    },
    dayLabel: {
        marginTop: 12,
        fontSize: 12,
        color: COLORS.textDark,
        fontWeight: '500',
        textTransform: 'uppercase',
    },

    // Indicator Styles
    indicatorRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    indicatorLabel: {
        fontSize: 15,
        color: '#6B7A8F', // Blue-grey text
        fontWeight: '500',
    },
    indicatorValue: {
        fontSize: 15,
        color: COLORS.textDark,
        fontWeight: '600',
    },

    // Streak Styles
    streakContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
    },
    streakDayContainer: {
        alignItems: 'center',
    },
    streakIndicator: {
        width: 24,
        height: 24,
        borderRadius: 6,
        marginBottom: 8,
    },
    streakSuccess: {
        backgroundColor: COLORS.textDark, // Black for success per reference
    },
    streakFail: {
        backgroundColor: 'rgba(0,0,0,0.1)', // Light grey for fail
    },
    streakToday: {
        borderWidth: 2,
        borderColor: COLORS.primary,
    }
});

export default StatsScreen;
