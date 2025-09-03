import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { styles } from '../styles/SettingsScreen.styles';

const SettingsScreen: React.FC = () => {



  const handleAbout = () => {
    Alert.alert(
      'About Spinny',
      'Spinny v1.0.0\n\nA production-quality React Native app with Firebase backend.\n\nBuilt with:\n• React Native + TypeScript\n• Firebase Firestore\n• Zustand State Management\n• Beautiful Animations',
      [{ text: 'OK' }]
    );
  };

  const handlePrivacy = () => {
    Alert.alert('Privacy Policy', 'Privacy policy will be available soon!');
  };

  const handleTerms = () => {
    Alert.alert('Terms of Service', 'Terms of service will be available soon!');
  };

  const handleSupport = () => {
    Alert.alert('Support', 'Contact us at support@spinny.app');
  };

  return (
    <LinearGradient colors={['#1a1a2e', '#16213e', '#0f3460']} style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="settings" size={32} color="#ff6b6b" />
          </View>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>App information and support</Text>
        </View>

        {/* Settings Sections */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Information</Text>
          
          <TouchableOpacity style={styles.settingItem} onPress={handleAbout}>
            <View style={styles.settingLeft}>
              <View style={styles.settingIcon}>
                <Ionicons name="information-circle" size={20} color="#ff6b6b" />
              </View>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>About</Text>
                <Text style={styles.settingDescription}>App version and information</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} onPress={handleSupport}>
            <View style={styles.settingLeft}>
              <View style={styles.settingIcon}>
                <Ionicons name="chatbubble" size={20} color="#ff6b6b" />
              </View>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Contact Support</Text>
                <Text style={styles.settingDescription}>Get help and support</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <View style={styles.appInfoIcon}>
            <Ionicons name="radio-button-on" size={24} color="#ff6b6b" />
          </View>
          <Text style={styles.appInfoTitle}>Spin the Wheel</Text>
          <Text style={styles.appInfoVersion}>Version 1.0.0</Text>
          <Text style={styles.appInfoDescription}>
            A production-quality React Native app with Firebase backend, featuring server-authoritative spinning, 
            beautiful animations, and comprehensive state management.
          </Text>
        </View>

        {/* Features List */}
        <View style={styles.featuresSection}>
          <Text style={styles.featuresTitle}>Features</Text>
          <View style={styles.featuresList}>
            <View style={styles.featureItem}>
              <Ionicons name="radio-button-on" size={16} color="#ff6b6b" />
              <Text style={styles.featureText}>8-segment spinning wheel</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="server" size={16} color="#ff6b6b" />
              <Text style={styles.featureText}>Server-authoritative results</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="time" size={16} color="#ff6b6b" />
              <Text style={styles.featureText}>Cooldown enforcement</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="bar-chart" size={16} color="#ff6b6b" />
              <Text style={styles.featureText}>Spin history tracking</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="gift" size={16} color="#ff6b6b" />
              <Text style={styles.featureText}>Animated reward popups</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="phone-portrait" size={16} color="#ff6b6b" />
              <Text style={styles.featureText}>Cross-platform support</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="color-palette" size={16} color="#ff6b6b" />
              <Text style={styles.featureText}>Beautiful gradient designs</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="flash" size={16} color="#ff6b6b" />
              <Text style={styles.featureText}>Real-time animations</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

export default SettingsScreen;
