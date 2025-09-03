import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000',
    // Add subtle gradient effect
    opacity: 0.8,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinningWheel: {
    width: 200,
    height: 200,
    marginBottom: 40,
  },
  outerRing: {
    width: 200,
    height: 200,
    borderRadius: 100,
    position: 'absolute',
    overflow: 'hidden',
  },
  wheelSegment: {
    position: 'absolute',
    width: 100,
    height: 100,
    transformOrigin: '100% 100%',
  },
  segment1: {
    backgroundColor: '#FF6B6B',
    transform: [{ rotate: '0deg' }],
  },
  segment2: {
    backgroundColor: '#4ECDC4',
    transform: [{ rotate: '45deg' }],
  },
  segment3: {
    backgroundColor: '#45B7D1',
    transform: [{ rotate: '90deg' }],
  },
  segment4: {
    backgroundColor: '#96CEB4',
    transform: [{ rotate: '135deg' }],
  },
  segment5: {
    backgroundColor: '#FFEAA7',
    transform: [{ rotate: '180deg' }],
  },
  segment6: {
    backgroundColor: '#DDA0DD',
    transform: [{ rotate: '225deg' }],
  },
  segment7: {
    backgroundColor: '#98D8C8',
    transform: [{ rotate: '270deg' }],
  },
  segment8: {
    backgroundColor: '#F7DC6F',
    transform: [{ rotate: '315deg' }],
  },
  innerCircle: {
    position: 'absolute',
    top: 50,
    left: 50,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#007AFF',
    shadowColor: '#007AFF',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 10,
  },
  logoText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
    letterSpacing: 2,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
  },
  loadingContainer: {
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: '#007AFF',
    marginBottom: 10,
    textAlign: 'center',
  },
  loadingDots: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#007AFF',
    marginHorizontal: 4,
  },
});
