import { useTheme } from '@/hooks/useTheme';
import * as Haptics from 'expo-haptics';
import { Mic } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, TouchableOpacity } from 'react-native';

export default function VoiceChat() {
  const { colors } = useTheme();
  const [isRecording, setIsRecording] = useState(false);
  const recordingAnimation = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (isRecording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(recordingAnimation, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(recordingAnimation, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      recordingAnimation.setValue(0);
    }
  }, [isRecording]);

  const handleMicPress = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setIsRecording(!isRecording);
  };

  const pulseOpacity = recordingAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  });

  const pulseScale = recordingAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.2],
  });

  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={handleMicPress}
    >
      {isRecording ? (
        <Animated.View style={{
          opacity: pulseOpacity,
          transform: [{ scale: pulseScale }]
        }}>
          <Mic size={22} color={colors.accent} />
        </Animated.View>
      ) : (
        <Mic size={22} color={colors.primary} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
}); 