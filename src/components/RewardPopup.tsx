import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { WheelSegment } from '../store/spinStore';
import { styles } from '../styles/RewardPopup.styles';

const { width, height } = Dimensions.get('window');

interface RewardPopupProps {
  segment: WheelSegment;
  onClose: () => void;
}

const RewardPopup: React.FC<RewardPopupProps> = ({ segment, onClose }) => {
  const scaleAnimation = useRef(new Animated.Value(0)).current;
  const fadeAnimation = useRef(new Animated.Value(0)).current;
  const confettiAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Haptic feedback for reward

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Entrance animation
    Animated.parallel([
      Animated.spring(scaleAnimation, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnimation, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(confettiAnimation, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scaleAnimation, fadeAnimation, confettiAnimation, segment.label]);

  const handleClose = () => {

    Animated.parallel([
      Animated.timing(scaleAnimation, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnimation, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  };

  const getRewardIcon = (prize: string): string => {
    if (prize.toLowerCase().includes('coin')) return 'cash';
    if (prize.toLowerCase().includes('gem')) return 'diamond';
    if (prize.toLowerCase().includes('gift')) return 'gift';
    if (prize.toLowerCase().includes('bonus')) return 'trophy';
    if (prize.toLowerCase().includes('jackpot')) return 'medal';
    if (prize.toLowerCase().includes('special')) return 'star';
    if (prize.toLowerCase().includes('lucky')) return 'leaf';
    if (prize.toLowerCase().includes('rare')) return 'diamond';
    return 'gift';
  };

  const getRewardMessage = (prize: string) => {
    if (prize.toLowerCase().includes('jackpot')) {
      return 'JACKPOT! You hit the big one!';
    }
    if (prize.toLowerCase().includes('bonus')) {
      return 'Bonus reward unlocked!';
    }
    if (prize.toLowerCase().includes('special')) {
      return 'Special prize awarded!';
    }
    return 'Congratulations! You won!';
  };

  return (
    <Modal
      visible={true}
      transparent={true}
      animationType="none"
      onRequestClose={handleClose}
    >
      <Animated.View
        style={[
          styles.overlay,
          {
            opacity: fadeAnimation,
          },
        ]}
      >
        {/* Confetti Effect */}
        <Animated.View
          style={[
            styles.confettiContainer,
            {
              opacity: confettiAnimation,
            },
          ]}
        >
          {[...Array(20)].map((_, index) => (
            <Animated.View
              key={index}
              style={[
                styles.confetti,
                {
                  left: Math.random() * width,
                  backgroundColor: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7'][
                    Math.floor(Math.random() * 5)
                  ],
                  transform: [
                    {
                      rotate: confettiAnimation.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0deg', '360deg'],
                      }),
                    },
                    {
                      translateY: confettiAnimation.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-100, height + 100],
                      }),
                    },
                  ],
                },
              ]}
            />
          ))}
        </Animated.View>

        {/* Popup Content */}
        <Animated.View
          style={[
            styles.popupContainer,
            {
              transform: [{ scale: scaleAnimation }],
            },
          ]}
        >
          <LinearGradient
            colors={['#1a1a2e', '#16213e', '#0f3460']}
            style={styles.popupGradient}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerIcon}>
                <Ionicons name="trophy" size={32} color="#ff6b6b" />
              </View>
              <Text style={styles.congratulationsText}>Congratulations!</Text>
              <Text style={styles.rewardMessage}>{getRewardMessage(segment.prize)}</Text>
            </View>

            {/* Reward Card */}
            <View style={styles.rewardCard}>
              <LinearGradient
                colors={[segment.color, segment.color + '80']}
                style={styles.rewardGradient}
              >
                <View style={styles.rewardIcon}>
                  <Ionicons 
                    name={getRewardIcon(segment.prize) as any} 
                    size={40} 
                    color="#fff" 
                  />
                </View>
                
                <Text style={styles.segmentLabel}>{segment.label}</Text>
                <Text style={styles.prizeText}>{segment.prize}</Text>
                
                <View style={styles.rewardDetails}>
                  <Text style={styles.detailsText}>
                    You've won this amazing prize!
                  </Text>
                </View>
              </LinearGradient>
            </View>

            {/* Action Buttons */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                onPress={handleClose}
                style={styles.claimButton}
              >
                <LinearGradient
                  colors={['#ff6b6b', '#ee5a24']}
                  style={styles.claimButtonGradient}
                >
                  <Text style={styles.claimButtonText}>Claim Reward</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Close Button */}
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={16} color="#fff" />
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

export default RewardPopup;
