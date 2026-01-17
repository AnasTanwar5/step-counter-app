import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, Dimensions } from 'react-native';

const COLORS = {
    background: '#F0F4F8',
    primary: '#007AFF',
    secondary: '#5AC8FA',
    textDark: '#1C1C1E',
    textLight: '#8E8E93',
    white: '#FFFFFF',
    shadow: 'rgba(0, 0, 0, 0.1)',
};

const StatsScreen = () => {
    const weeklyData = [
        { day: 'M', value: 4 },
        { day: 'T', value: 6 },
        { day: 'W', value: 8 },
        { day: 'T', value: 5 },
        { day: 'F', value: 7 },
        { day: 'S', value: 8 },
        { day: 'S', value: 3 },
    ];

    const maxVal = Math.max(...weeklyData.map(d => d.value));

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Statistics</Text>
                <Text style={styles.subtitle}>Your progress this week</Text>
            </View>

            <View style={styles.content}>

            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: 20,
    },
    title: {
        fontSize: 34,
        fontWeight: '800',
        color: COLORS.textDark,
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.textLight,
        marginTop: 4,
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        paddingBottom: 110,
    },
    chartCard: {
        backgroundColor: COLORS.white,
        borderRadius: 24,
        padding: 24,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
        elevation: 2,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.textDark,
        marginBottom: 24,
    },
    chartContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        height: 150,
    },
    barWrapper: {
        alignItems: 'center',
        flex: 1,
    },
    barContainer: {
        height: '100%',
        justifyContent: 'flex-end',
        width: 10,
        backgroundColor: '#F0F4F8',
        borderRadius: 5,
        overflow: 'hidden',
    },
    bar: {
        width: '100%',
        borderRadius: 5,
    },
    dayLabel: {
        marginTop: 12,
        fontSize: 12,
        color: COLORS.textLight,
        fontWeight: '600',
    },
});

export default StatsScreen;
