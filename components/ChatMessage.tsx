import { useTheme } from '@/hooks/useTheme';
import { Attachment, Message } from '@/types/chat';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { File, Heart, Music, ThumbsUp } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Animated, Dimensions, Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ChatMessageProps {
  message: Message;
  isLast?: boolean;
}

export const ChatMessage = ({ message, isLast }: ChatMessageProps) => {
  const { colors } = useTheme();
  const isUser = message.role === 'user';
  const opacity = React.useRef(new Animated.Value(0)).current;
  const translateY = React.useRef(new Animated.Value(20)).current;
  const windowWidth = Dimensions.get('window').width;
  const [showReactions, setShowReactions] = React.useState(false);
  const [reaction, setReaction] = React.useState<string | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  useEffect(() => {
    return sound
      ? () => {
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleLongPress = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setShowReactions(!showReactions);
  };

  const handleReaction = (type: string) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setReaction(type);
    setShowReactions(false);
  };

  const renderReactionIcon = () => {
    switch (reaction) {
      case 'like':
        return <ThumbsUp size={14} color={colors.accent} />;
      case 'love':
        return <Heart size={14} color={colors.accent} />;
      default:
        return null;
    }
  };

  const renderAttachment = (attachment: Attachment) => {
    switch (attachment.type) {
      case 'image':
        return (
          <View style={styles.attachmentContainer}>
            <Image
              source={{ uri: attachment.uri }}
              style={styles.attachmentImage}
              resizeMode="contain"
            />
          </View>
        );
      case 'document':
        return (
          <TouchableOpacity 
            style={[styles.attachmentItem, { backgroundColor: colors.card }]}
            onPress={() => {/* Handle document preview */}}
          >
            <File size={24} color={colors.text} />
            <Text style={[styles.attachmentText, { color: colors.text }]}>
              {attachment.name}
            </Text>
          </TouchableOpacity>
        );
      case 'audio':
        return (
          <TouchableOpacity 
            style={[styles.attachmentItem, { backgroundColor: colors.card }]}
            onPress={() => playSound(attachment.uri)}
          >
            <Music size={24} color={colors.text} />
            <Text style={[styles.attachmentText, { color: colors.text }]}>
              Voice Message
            </Text>
          </TouchableOpacity>
        );
      default:
        return null;
    }
  };

  const playSound = async (uri: string) => {
    try {
      const { sound } = await Audio.Sound.createAsync({ uri });
      setSound(sound);
      await sound.playAsync();
    } catch (error) {
      console.error('Error playing sound:', error);
    }
  };

  return (
    <View style={[
      styles.container,
      isUser ? styles.userContainer : styles.botContainer
    ]}>
      <View style={[
        styles.messageBubble,
        isUser ? styles.userBubble : styles.botBubble,
        { backgroundColor: isUser ? '#007AFF' : '#F2F2F7' }
      ]}>
        {message.content && (
          <Text style={[
            styles.messageText,
            { color: isUser ? '#fff' : '#000' }
          ]}>
            {message.content}
          </Text>
        )}
        {message.attachments?.map((attachment, index) => (
          <View key={index} style={styles.attachmentContainer}>
            {renderAttachment(attachment)}
          </View>
        ))}
      </View>

      <View style={styles.messageFooter}>
        {reaction && (
          <View style={[styles.reactionBadge, { backgroundColor: colors.card }]}>
            {renderReactionIcon()}
          </View>
        )}
        <Text style={[styles.timestamp, { color: colors.subtext }]}>
          {formatTime(message.timestamp)}
        </Text>
      </View>

      {showReactions && (
        <View style={[styles.reactionsContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity 
            style={styles.reactionButton} 
            onPress={() => handleReaction('like')}
          >
            <ThumbsUp size={20} color={colors.accent} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.reactionButton} 
            onPress={() => handleReaction('love')}
          >
            <Heart size={20} color={colors.accent} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
    position: 'relative',
  },
  userContainer: {
    alignSelf: 'flex-end',
    marginRight: 16,
  },
  botContainer: {
    alignSelf: 'flex-start',
    marginLeft: 16,
  },
  messageBubble: {
    borderRadius: 16,
    padding: 12,
    marginBottom: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  userBubble: {
    borderBottomRightRadius: 4,
  },
  botBubble: {
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  timestamp: {
    fontSize: 12,
    marginLeft: 4,
  },
  reactionsContainer: {
    position: 'absolute',
    top: -45,
    flexDirection: 'row',
    borderRadius: 20,
    padding: 8,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  reactionButton: {
    padding: 8,
    marginHorizontal: 4,
  },
  reactionBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 4,
  },
  attachmentContainer: {
    marginTop: 8,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
  },
  attachmentImage: {
    width: 250,
    height: 250,
    borderRadius: 12,
  },
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 12,
    gap: 8,
  },
  attachmentText: {
    fontSize: 14,
    maxWidth: 150,
  },
});