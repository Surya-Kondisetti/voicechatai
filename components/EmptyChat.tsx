import { useTheme } from '@/hooks/useTheme';
import { LinearGradient } from 'expo-linear-gradient';
import { Brain, Coffee, MessageSquare, Zap } from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface SuggestionProps {
  icon: React.ReactNode;
  title: string;
  onPress: () => void;
}

const Suggestion = ({ icon, title, onPress }: SuggestionProps) => {
  const { colors } = useTheme();
  
  return (
    <TouchableOpacity 
      style={[styles.suggestionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
    >
      <View style={styles.suggestionIcon}>
        {icon}
      </View>
      <Text style={[styles.suggestionText, { color: colors.text }]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
};

interface EmptyChatProps {
  onSuggestionPress?: (text: string) => void;
}

export const EmptyChat = ({ onSuggestionPress }: EmptyChatProps) => {
  const { colors, isDark } = useTheme();
  const windowWidth = Dimensions.get('window').width;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(30)).current;
  
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  const handleSuggestion = (text: string) => {
    if (onSuggestionPress) {
      onSuggestionPress(text);
    }
  };
  
  return (
    <Animated.View 
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY }]
        }
      ]}
    >
      <View style={styles.iconContainer}>
        <LinearGradient
          colors={[colors.primary, colors.secondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.iconGradient}
        >
          <MessageSquare size={40} color="#fff" />
        </LinearGradient>
      </View>
      
      <Text style={[styles.title, { color: colors.text }]}>
        Start a conversation
      </Text>
      
      <Text style={[
        styles.subtitle, 
        { 
          color: colors.subtext,
          maxWidth: windowWidth > 500 ? 400 : '80%'
        }
      ]}>
        Ask me anything and I'll do my best to help you
      </Text>
      
      <View style={styles.suggestionsContainer}>
        <Text style={[styles.suggestionsTitle, { color: colors.text }]}>
          Try asking
        </Text>
        
        <View style={styles.suggestions}>
          <Suggestion 
            icon={<Brain size={20} color={colors.primary} />}
            title="Explain quantum computing in simple terms"
            onPress={() => handleSuggestion("Explain quantum computing in simple terms")}
          />
          
          <Suggestion 
            icon={<Zap size={20} color={colors.secondary} />}
            title="Write a short poem about technology"
            onPress={() => handleSuggestion("Write a short poem about technology")}
          />
          
          <Suggestion 
            icon={<Coffee size={20} color={colors.accent} />}
            title="What are some creative ways to reuse coffee grounds?"
            onPress={() => handleSuggestion("What are some creative ways to reuse coffee grounds?")}
          />
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  iconContainer: {
    marginBottom: 24,
  },
  iconGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 40,
  },
  suggestionsContainer: {
    width: '100%',
    maxWidth: 500,
    alignItems: 'center',
  },
  suggestionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  suggestions: {
    width: '100%',
  },
  suggestionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  suggestionIcon: {
    marginRight: 16,
  },
  suggestionText: {
    fontSize: 15,
    flex: 1,
  },
});