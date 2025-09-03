import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useSpinStore } from '../store/spinStore';
import { styles } from '../styles/SplashScreen.styles';

const { width, height } = Dimensions.get('window');

interface SplashScreenProps {
  onFinish: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const spinValue = useRef(new Animated.Value(0)).current;
  const scaleValue = useRef(new Animated.Value(0.3)).current;
  const fadeValue = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0)).current;
  
  const { loadWheelConfig, wheelConfig, loading, error } = useSpinStore();

  useEffect(() => {
    // Load wheel config when splash screen starts
    loadWheelConfig();
  }, [loadWheelConfig]);

  useEffect(() => {
    // Start all animations
    const startAnimations = () => {
      // Logo scale animation
      Animated.timing(logoScale, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();

      // Fade in animation
      Animated.timing(fadeValue, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }).start();

      // Scale animation for the wheel
      Animated.timing(scaleValue, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }).start();

      // Continuous spinning animation
      const spin = () => {
        spinValue.setValue(0);
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }).start(() => spin());
      };
      spin();
    };

    startAnimations();
  }, [spinValue, scaleValue, fadeValue, logoScale]);

  // Finish splash screen when wheel config is loaded or after timeout
  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    if (wheelConfig && !loading) {
      // Wheel config loaded successfully, finish after a short delay

      timer = setTimeout(() => {
        onFinish();
      }, 1000);
    } else if (error) {
      // Error loading config, finish after showing error briefly
      console.error('❌ SplashScreen: Error loading wheel config:', error);
      timer = setTimeout(() => {
        onFinish();
      }, 2000);
    } else {
      // Fallback: finish after 5 seconds max

      timer = setTimeout(() => {
        onFinish();
      }, 5000);
    }

    return () => clearTimeout(timer);
  }, [wheelConfig, loading, error, onFinish]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      
      {/* Background gradient effect */}
      <View style={styles.backgroundGradient} />
      
      {/* Animated content */}
      <Animated.View 
        style={[
          styles.content,
          {
            opacity: fadeValue,
          }
        ]}
      >
        {/* Main spinning wheel */}
        <Animated.View
          style={[
            styles.spinningWheel,
            {
              transform: [
                { rotate: spin },
                { scale: scaleValue }
              ],
            },
          ]}
        >
          {/* Outer ring */}
          <View style={styles.outerRing}>
            <View style={[styles.wheelSegment, styles.segment1]} />
            <View style={[styles.wheelSegment, styles.segment2]} />
            <View style={[styles.wheelSegment, styles.segment3]} />
            <View style={[styles.wheelSegment, styles.segment4]} />
            <View style={[styles.wheelSegment, styles.segment5]} />
            <View style={[styles.wheelSegment, styles.segment6]} />
            <View style={[styles.wheelSegment, styles.segment7]} />
            <View style={[styles.wheelSegment, styles.segment8]} />
          </View>
          
          {/* Inner circle */}
          <View style={styles.innerCircle}>
            <Animated.Text 
              style={[
                styles.logoText,
                {
                  transform: [{ scale: logoScale }]
                }
              ]}
            >
              SPINNY
            </Animated.Text>
          </View>
        </Animated.View>

        {/* App title */}
        <Animated.Text 
          style={[
            styles.appTitle,
            {
              opacity: fadeValue,
              transform: [{ scale: logoScale }]
            }
          ]}
        >
          Spin Wheel Challenge
        </Animated.Text>

        {/* Subtitle */}
        <Animated.Text 
          style={[
            styles.subtitle,
            {
              opacity: fadeValue,
            }
          ]}
        >
          Get ready to spin and win!
        </Animated.Text>

        {/* Loading indicator */}
        <View style={styles.loadingContainer}>
          <Animated.Text 
            style={[
              styles.loadingText,
              {
                opacity: fadeValue,
              }
            ]}
          >
            {loading ? 'Loading wheel configuration...' : 
             error ? 'Error loading config' : 
             wheelConfig ? 'Ready to spin!' : 'Initializing...'}
          </Animated.Text>
          <View style={styles.loadingDots}>
            <Animated.View style={[styles.dot, { opacity: fadeValue }]} />
            <Animated.View style={[styles.dot, { opacity: fadeValue }]} />
            <Animated.View style={[styles.dot, { opacity: fadeValue }]} />
          </View>
        </View>
      </Animated.View>
    </View>
  );
};

export default SplashScreen;
