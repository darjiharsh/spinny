import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Animated,
  Alert,
  Easing,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, G, Text as SvgText } from 'react-native-svg';

import * as Haptics from 'expo-haptics';
import { useSpinStore } from '../store/spinStore';
import RewardPopup from '../components/RewardPopup';
import { styles } from '../styles/HomeScreen.styles';

const HomeScreen: React.FC = () => {
  const {
    wheelConfig,
    isSpinning,
    lastSpinResult,
    nextAllowedAt,
    showRewardPopup,
    loading,
    error,
    setSpinResult,
    updateNextAllowedAt,
    hideRewardPopup,
    clearError,
  } = useSpinStore();

  const [wheelRotation] = useState(new Animated.Value(0));
  const [pulseAnimation] = useState(new Animated.Value(1));
  const [glowAnimation] = useState(new Animated.Value(0));
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentRotation, setCurrentRotation] = useState(0);
  const [countdownTime, setCountdownTime] = useState<number | null>(null);
  const [localNextAllowedAt, setLocalNextAllowedAt] = useState<number | null>(null);
  const spinAnimationRef = useRef<Animated.CompositeAnimation | null>(null);



  useEffect(() => {
    // Continuous glow animation
    const glow = () => {
      Animated.sequence([
        Animated.timing(glowAnimation, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnimation, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ]).start(() => glow());
    };
    glow();
  }, [glowAnimation]);

  useEffect(() => {
    // Pulse animation for spin button
    const pulse = () => {
      Animated.sequence([
        Animated.timing(pulseAnimation, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnimation, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]).start(() => pulse());
    };
    pulse();
  }, [pulseAnimation]);

  // Real-time countdown timer
  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null;

    const updateCountdown = () => {
      // Use local value first, then fall back to store value
      const activeNextAllowedAt = localNextAllowedAt || nextAllowedAt;
      
      if (activeNextAllowedAt) {
        const remaining = Math.max(0, activeNextAllowedAt - Date.now());
        const seconds = Math.ceil(remaining / 1000);
        setCountdownTime(seconds > 0 ? seconds : null);
      } else {
        setCountdownTime(null);
      }
    };

    // Update immediately
    updateCountdown();

    // Set up interval to update every second
    const activeNextAllowedAt = localNextAllowedAt || nextAllowedAt;
    if (activeNextAllowedAt && activeNextAllowedAt > Date.now()) {
      intervalId = setInterval(updateCountdown, 1000);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [localNextAllowedAt, nextAllowedAt]);

  // Sync local countdown with store when store value changes
  useEffect(() => {
    if (nextAllowedAt && !localNextAllowedAt) {
      setLocalNextAllowedAt(nextAllowedAt);
    }
  }, [nextAllowedAt, localNextAllowedAt]);



  const handleSpin = async () => {
    if (isSpinning || isAnimating) return;

    // Check cooldown
    if (countdownTime && countdownTime > 0) {
      const timeDisplay = countdownTime > 60 
        ? `${Math.floor(countdownTime / 60)}m ${countdownTime % 60}s`
        : `${countdownTime}s`;
      Alert.alert('Cooldown Active', `Please wait ${timeDisplay} before spinning again.`);
      return;
    }

    // Haptic feedback
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Set local animation state
    setIsAnimating(true);

    // First, determine which segment should win (using weighted random)
    if (!wheelConfig?.segment) {
      console.error('❌ No wheel config available for spinning');
      setIsAnimating(false);
      return;
    }

    const segments = wheelConfig.segment;
    const totalWeight = segments.reduce((sum, segment) => {
      const weight = parseInt(segment.weight);
      return sum + (isNaN(weight) ? 0 : weight);
    }, 0);

    let random = Math.random() * totalWeight;
    let selectedSegment = segments[0]; // fallback

    for (const segment of segments) {
      const weight = parseInt(segment.weight);
      if (!isNaN(weight)) {
        random -= weight;
        if (random <= 0) {
          selectedSegment = segment;
          break;
        }
      }
    }

    // Calculate the exact rotation needed to land on this segment
    const totalSegments = segments.length;
    const segmentAngle = 360 / totalSegments;
    const segmentIndex = segments.findIndex(s => s.id === selectedSegment.id);
    
    // Calculate the exact angle where this segment should be at the top (pointer position)
    // The pointer is at 0° (top), so we need to rotate the wheel so that our target segment is at 0°
    const targetAngle = segmentIndex * segmentAngle;
    
    // Add multiple full rotations for spinning effect, then return to 0° with winning segment at top
    const randomSpins = 8 + Math.random() * 4; // 8-12 full rotations
    const finalRotation = (randomSpins * 360) + targetAngle; // Add target angle to bring winning segment to 0°
    


    // Stop any existing animation
    if (spinAnimationRef.current) {
      spinAnimationRef.current.stop();
    }

    // Reset rotation
    wheelRotation.setValue(0);

    // Create ultra-smooth spin animation with advanced easing
    spinAnimationRef.current = Animated.timing(wheelRotation, {
      toValue: finalRotation,
      duration: 5000, // Longer duration for smoother effect
      easing: Easing.bezier(0.25, 0.1, 0.25, 1), // Custom bezier curve for ultra-smooth deceleration
      useNativeDriver: true,
    });

    // Track rotation changes for debug
    const listener = wheelRotation.addListener(({ value }) => {
      setCurrentRotation(value);
    });
    
    // Initialize currentRotation to 0 for first spin
    setCurrentRotation(0);

    // Start the spin animation and wait for it to complete
    spinAnimationRef.current.start(async (finished) => {
      if (finished) {
        // Remove the listener
        wheelRotation.removeListener(listener);
        
        // Since we're positioning the wheel to show the selected segment at 0°, use that directly
        const actualWinningSegment = selectedSegment;
        
        // Get the actual final rotation value from the animation
        const actualFinalRotation = finalRotation;
        
        // Calculate where the winning segment currently is using the actual final rotation
        const totalSegments = segments.length;
        const segmentAngle = 360 / totalSegments;
        const segmentIndex = segments.findIndex(s => s.id === selectedSegment.id);
        const winningSegmentCurrentPosition = (segmentIndex * segmentAngle + actualFinalRotation) % 360;
        
        // Fine-tune to ensure winning segment is exactly at 0° (seamless transition)
        if (Math.abs(winningSegmentCurrentPosition - 0) > 1) { // Allow 1 degree tolerance
          // Calculate the adjustment needed to bring winning segment to 0° (clockwise)
          const adjustment = 360 - winningSegmentCurrentPosition; // Positive to move clockwise towards 0°
          const newFinalRotation = actualFinalRotation + adjustment;
          
          // Create ultra-smooth fine-tuning animation with seamless transition
          const fineTuneAnimation = Animated.timing(wheelRotation, {
            toValue: newFinalRotation,
            duration: 1200, // Longer duration for ultra-smooth transition
            easing: Easing.bezier(0.25, 0.1, 0.25, 1), // Same ultra-smooth easing as main spin
            useNativeDriver: true,
          });
          
          // Start the fine-tuning animation immediately (no delay)
          await new Promise(resolve => {
            fineTuneAnimation.start(resolve);
          });
          

        }
        
        // Add a small delay for dramatic effect after all animations complete
        await new Promise(resolve => setTimeout(resolve, 300));
        
        // Create the spin result with the actual winning segment
        const nextAllowedAtTime = Date.now() + (parseInt(wheelConfig?.cooldownSeconds || '300') * 1000);
        
        const spinResult = {
          segmentId: actualWinningSegment.id,
          segment: actualWinningSegment,
          nextAllowedAt: nextAllowedAtTime,
          clientRequestId: `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        };
        
        // Update the store with the correct result
        await setSpinResult(spinResult);
        

        
        // Reset animation state
        setIsAnimating(false);
      } else {
        console.error('❌ Spin animation was interrupted or failed');
        setIsAnimating(false);
      }
    });
  };

  const canSpin = !isSpinning && !isAnimating && (!countdownTime || countdownTime === 0);

  // Custom handler for when reward popup is closed
  const handleRewardPopupClose = () => {
    // Start countdown from full duration when popup is closed
    if (wheelConfig?.cooldownSeconds) {
      const cooldownMs = parseInt(wheelConfig.cooldownSeconds) * 1000;
      const newNextAllowedAt = Date.now() + cooldownMs;
      
      // Update local countdown
      setLocalNextAllowedAt(newNextAllowedAt);
      
      // Update the store's nextAllowedAt
      updateNextAllowedAt(newNextAllowedAt);
      

    } else {
      console.error('❌ No cooldown configuration available');
    }
    // Hide the popup
    hideRewardPopup();
  };

  const wheelRotationInterpolate = wheelRotation.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg'],
  });

  const glowOpacity = glowAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  });



  if (loading && !wheelConfig) {
    return (
      <LinearGradient colors={['#1a1a2e', '#16213e', '#0f3460']} style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#1a1a2e', '#16213e', '#0f3460']} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
      <ScrollView 
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.welcomeText}>Spin the Wheel</Text>
          <Text style={styles.subtitle}>Test your luck and win amazing prizes!</Text>
        </View>

        {/* Wheel Container */}
        <View style={styles.wheelContainer}>
          <Animated.View
            style={[
              styles.wheelWrapper,
              {
                transform: [{ rotate: wheelRotationInterpolate }],
              },
            ]}
          >
            {/* Glow Effect */}
            <Animated.View
              style={[
                styles.wheelGlow,
                {
                  opacity: glowOpacity,
                },
              ]}
            />
            
            {/* Wheel */}
            <View style={styles.wheel}>
              {wheelConfig?.segment ? (
                <Svg width={260} height={260} viewBox="0 0 260 260">
                  {wheelConfig.segment.map((segment, index) => {
                    const totalSegments = wheelConfig.segment.length;
                    const segmentAngle = (2 * Math.PI) / totalSegments;
                    const startAngle = segmentAngle * index - Math.PI / 2 - segmentAngle / 2; // Center segments properly
                    const endAngle = startAngle + segmentAngle;
                    
                    // Calculate path for each segment
                    const centerX = 130;
                    const centerY = 130;
                    const radius = 130;
                    
                    const startX = centerX + radius * Math.cos(startAngle);
                    const startY = centerY + radius * Math.sin(startAngle);
                    const endX = centerX + radius * Math.cos(endAngle);
                    const endY = centerY + radius * Math.sin(endAngle);
                    
                    const largeArcFlag = segmentAngle > Math.PI ? 1 : 0;
                    
                    const pathData = [
                      `M ${centerX} ${centerY}`,
                      `L ${startX} ${startY}`,
                      `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY}`,
                      'Z'
                    ].join(' ');
                    
                    // Calculate text position (middle of the segment arc)
                    const textAngle = startAngle + segmentAngle / 2;
                    const textRadius = radius * 0.65; // Move text closer to center
                    const textX = centerX + textRadius * Math.cos(textAngle);
                    const textY = centerY + textRadius * Math.sin(textAngle);
                    
                    // Calculate text rotation for consistent orientation
                    let textRotation = (textAngle * 180 / Math.PI);
                    // Keep text orientation consistent - no flipping
                    
                    return (
                      <G key={`${segment.id}-${index}`}>
                        <Path
                          d={pathData}
                          fill={segment.color}
                          stroke="#fff"
                          strokeWidth={2}
                        />
                        <SvgText
                          x={textX}
                          y={textY - 6}
                          textAnchor="middle"
                          fill="white"
                          fontSize="11"
                          fontWeight="bold"
                          transform={`rotate(${textRotation}, ${textX}, ${textY})`}
                        >
                          {segment.label}
                        </SvgText>
                        <SvgText
                          x={textX}
                          y={textY + 6}
                          textAnchor="middle"
                          fill="white"
                          fontSize="9"
                          fontWeight="600"
                          transform={`rotate(${textRotation}, ${textX}, ${textY})`}
                        >
                          {segment.prize}
                        </SvgText>
                      </G>
                    );
                  })}
                </Svg>
              ) : (
                <View style={styles.wheelPlaceholder}>
                  <Text style={styles.placeholderText}>Loading wheel...</Text>
                </View>
              )}
              
              {/* Center Circle */}
              <View style={styles.centerCircle}>
                <LinearGradient
                  colors={['#ff6b6b', '#ee5a24']}
                  style={styles.centerGradient}
                >
                  <Text style={styles.centerText}>SPIN</Text>
                </LinearGradient>
              </View>
            </View>
          </Animated.View>

          {/* Pointer */}
          <View style={styles.pointer} />
        </View>

        {/* Spin Button */}
        <Animated.View style={{ transform: [{ scale: pulseAnimation }] }}>
          <TouchableOpacity
            onPress={handleSpin}
            disabled={!canSpin}
            style={[
              styles.spinButton,
              !canSpin && styles.spinButtonDisabled,
            ]}
          >
            <LinearGradient
              colors={canSpin ? ['#ff6b6b', '#ee5a24'] : ['#666', '#444']}
              style={styles.spinButtonGradient}
            >
              <Text style={styles.spinButtonText}>
                {isSpinning || isAnimating ? 'Spinning...' : 'SPIN NOW'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* Cooldown Timer */}
        {countdownTime && countdownTime > 0 && (
          <View style={styles.cooldownContainer}>
            <Text style={styles.cooldownText}>
              Next spin in: {countdownTime > 60 
                ? `${Math.floor(countdownTime / 60)}m ${countdownTime % 60}s`
                : `${countdownTime}s`
              }
            </Text>
          </View>
        )}

        {/* Error Message */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={clearError} style={styles.errorButton}>
              <Text style={styles.errorButtonText}>Dismiss</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Last Spin Result */}
        {lastSpinResult && (
          <View style={styles.lastSpinContainer}>
            <Text style={styles.lastSpinTitle}>Last Spin Result:</Text>
            <View style={[styles.lastSpinCard, { backgroundColor: lastSpinResult.segment.color }]}>
              <Text style={styles.lastSpinLabel}>{lastSpinResult.segment.label}</Text>
              <Text style={styles.lastSpinPrize}>{lastSpinResult.segment.prize}</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Reward Popup */}
      {showRewardPopup && lastSpinResult && (
        <RewardPopup
          segment={lastSpinResult.segment}
          onClose={handleRewardPopupClose}
        />
      )}
    </LinearGradient>
  );
};

export default HomeScreen;
