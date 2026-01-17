import React, { useState, useEffect, useRef } from 'react';
import {
    SafeAreaView,
    StyleSheet,
    Text,
    View,
    Image,
    TouchableOpacity,
    Alert,
    Animated,
    StatusBar,
    Dimensions,
    Easing,
} from 'react-native';

const { width } = Dimensions.get('window');

// Premium Color Palette
const COLORS = {
    background: '#F0F4F8',
    primary: '#007AFF',
    secondary: '#5AC8FA',
    accent: '#FF2D55',
    textDark: '#1C1C1E',
    textLight: '#8E8E93',
    white: '#FFFFFF',
    glass: 'rgba(255, 255, 255, 0.9)',
    shadow: 'rgba(0, 0, 0, 0.1)',
};

const HomeScreen = () => {
    const [hydration, setHydration] = useState(0);
    const [timerActive, setTimerActive] = useState(false);
    const [timeLeft, setTimeLeft] = useState(0);

    // Animation Values
    const scaleAnim = useRef(new Animated.Value(1)).current;

    // Avatar Breathing Animation
    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(scaleAnim, {
                    toValue: 1.05,
                    duration: 2000,
                    useNativeDriver: true,
                    easing: Easing.inOut(Easing.ease),
                }),
                Animated.timing(scaleAnim, {
                    toValue: 1,
                    duration: 2000,
                    useNativeDriver: true,
                    easing: Easing.inOut(Easing.ease),
                }),
            ])
        ).start();
    }, []);

    // Timer Logic
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (timerActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0 && timerActive) {
            setTimerActive(false);
            Alert.alert(
                "💧 Time to Hydrate!",
                "Hey! It's been a while. Grab a glass of water to stay fresh!",
                [{ text: "I Drank It!", onPress: addWater }]
            );
        }
        return () => clearInterval(interval);
    }, [timerActive, timeLeft]);

    const addWater = () => {
        setHydration(prev => prev + 1);
        Alert.alert("Great Job!", "Keep that hydration up! 🌊");
    };

    const startTimer = (minutes: number) => {
        setTimeLeft(minutes * 60);
        setTimerActive(true);
        Alert.alert("Timer Set", `I'll remind you in ${minutes} minutes!`);
    };

    const cancelTimer = () => {
        setTimerActive(false);
        setTimeLeft(0);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Water Tracker</Text>
                <Text style={styles.subtitle}>Stay fresh, stay hydrated.</Text>
            </View>

            {/* Main Content */}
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
        paddingBottom: 10,
    },
    title: {
        fontSize: 34,
        fontWeight: '800',
        color: COLORS.textDark,
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.textLight,
        marginTop: 4,
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 20,
        alignItems: 'center',
        paddingBottom: 110,
    },
    card: {
        width: '100%',
        backgroundColor: COLORS.white,
        borderRadius: 24,
        padding: 24,
        marginBottom: 20,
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
        marginBottom: 16,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'baseline',
        marginBottom: 16,
    },
    bigNumber: {
        fontSize: 48,
        fontWeight: '800',
        color: COLORS.primary,
    },
    unit: {
        fontSize: 18,
        fontWeight: '500',
        color: COLORS.textLight,
        marginLeft: 8,
    },
    addButton: {
        backgroundColor: COLORS.primary,
        paddingVertical: 14,
        borderRadius: 16,
        alignItems: 'center',
    },
    addButtonText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: '600',
    },
    presetContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    presetButton: {
        flex: 1,
        backgroundColor: '#E1F5FE',
        paddingVertical: 14,
        marginHorizontal: 5,
        borderRadius: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(92, 201, 250, 0.2)',
    },
    presetText: {
        color: COLORS.primary,
        fontWeight: '700',
        fontSize: 16,
    },
    timerContainer: {
        alignItems: 'center',
        paddingVertical: 10,
    },
    timerText: {
        fontSize: 36,
        fontWeight: '700',
        color: COLORS.textDark,
        fontVariant: ['tabular-nums'],
    },
    timerLabel: {
        fontSize: 14,
        color: COLORS.textLight,
        marginBottom: 16,
    },
    cancelButton: {
        paddingVertical: 8,
        paddingHorizontal: 20,
    },
    cancelButtonText: {
        color: COLORS.accent,
        fontWeight: '600',
        fontSize: 14,
    },
});

export default HomeScreen;
