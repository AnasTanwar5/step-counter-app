import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, Image, TouchableOpacity } from 'react-native';

const COLORS = {
    background: '#FAFAF7',
    primary: '#FF7A00',
    secondary: '#FFB703',
    textDark: '#1C1C1E',
    textLight: '#8E8E93',
    white: '#FFFFFF',
    shadow: 'rgba(0, 0, 0, 0.1)',
};

const ProfileScreen = () => {
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Profile</Text>
            </View>

            <View style={styles.content}>
                <View style={styles.profileCard}>
                    <Image
                        source={require('../assets/avatar.png')}
                        style={styles.avatar}
                    />
                    <Text style={styles.name}>Step Buddy</Text>
                    <Text style={styles.goal}>Daily Goal: 10,000 Steps</Text>

                    <TouchableOpacity style={styles.editButton}>
                        <Text style={styles.editButtonText}>Edit Profile</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.settingsContainer}>
                    {/* Mock Settings */}
                    {['Notifications', 'History', 'Appearance', 'About'].map((item, index) => (
                        <TouchableOpacity key={index} style={styles.settingItem}>
                            <Text style={styles.settingText}>{item}</Text>
                            <Text style={styles.chevron}>›</Text>
                        </TouchableOpacity>
                    ))}
                </View>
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
    content: {
        flex: 1,
        paddingHorizontal: 24,
        paddingBottom: 110,
    },
    profileCard: {
        backgroundColor: COLORS.white,
        borderRadius: 24,
        padding: 30,
        alignItems: 'center',
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
        elevation: 2,
        marginBottom: 24,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        marginBottom: 16,
        backgroundColor: '#E1F5FE',
    },
    name: {
        fontSize: 22,
        fontWeight: '700',
        color: COLORS.textDark,
        marginBottom: 4,
    },
    goal: {
        fontSize: 14,
        color: COLORS.textLight,
        marginBottom: 20,
    },
    editButton: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: '#F0F4F8',
        borderRadius: 20,
    },
    editButtonText: {
        color: COLORS.primary,
        fontWeight: '600',
        fontSize: 14,
    },
    settingsContainer: {
        backgroundColor: COLORS.white,
        borderRadius: 24,
        padding: 8,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
        elevation: 2,
    },
    settingItem: {
        paddingVertical: 16,
        paddingHorizontal: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: '#F0F4F8',
    },
    settingText: {
        fontSize: 16,
        color: COLORS.textDark,
        fontWeight: '500',
    },
    chevron: {
        fontSize: 18,
        color: COLORS.textLight,
        fontWeight: '600',
    }
});

export default ProfileScreen;
