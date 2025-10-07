import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChatHeader } from '@/components/ChatHeader';
import { ChatInput } from '@/components/ChatInput';
import { ChatMessage } from '@/components/ChatMessage';
import { EmptyChat } from '@/components/EmptyChat';
import { ThinkingIndicator } from '@/components/ThinkingIndicator';
import VoiceChat from '@/components/VoiceChat';
import { useTheme } from '@/hooks/useTheme';
import { generateAIResponse } from '@/services/ai-service';
import { useChatStore } from '@/store/chat-store';

export default function ChatScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { messages, addMessage, clearMessages, isLoading, setLoading } = useChatStore();
  const flatListRef = useRef<FlatList>(null);
  const windowWidth = Dimensions.get('window').width;
  const [showThinking, setShowThinking] = useState(false);
  const thinkingOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  useEffect(() => {
    if (isLoading) {
      setShowThinking(true);
      Animated.timing(thinkingOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(thinkingOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start(() => {
        setShowThinking(false);
      });
    }
  }, [isLoading]);

  const handleSendMessage = async (text: string, attachments?: any[]) => {
    // Add user message
    addMessage({
      role: 'user',
      content: text,
      attachments,
    });

    // Generate AI response
    setLoading(true);
    try {
      const aiResponse = await generateAIResponse([
        ...messages,
        { 
          id: 'temp', 
          role: 'user', 
          content: text, 
          timestamp: Date.now(),
          attachments 
        }
      ]);
      
      addMessage({
        role: 'assistant',
        content: aiResponse,
      });
    } catch (error) {
      addMessage({
        role: 'assistant',
        content: "I'm sorry, I couldn't process your request. Please try again later.",
      });
    } finally {
      setLoading(false);
    }
  };

  const renderFooter = () => {
    if (!showThinking) return null;
    
    return (
      <Animated.View style={{ opacity: thinkingOpacity }}>
        <ThinkingIndicator />
      </Animated.View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      <View style={{ paddingTop: insets.top }}>
        <ChatHeader onClearChat={clearMessages} />
      </View>
      
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.chatContainer}>
          {messages.length === 0 ? (
            <EmptyChat onSuggestionPress={handleSendMessage} />
          ) : (
            <FlatList
              ref={flatListRef}
              data={messages}
              keyExtractor={(item) => item.id}
              renderItem={({ item, index }) => (
                <ChatMessage 
                  message={item} 
                  isLast={index === messages.length - 1} 
                />
              )}
              contentContainerStyle={[
                styles.messageList,
                {
                  maxWidth: windowWidth > 800 ? 700 : windowWidth,
                  alignSelf: 'center',
                  width: '100%'
                }
              ]}
              showsVerticalScrollIndicator={false}
              ListFooterComponent={renderFooter}
            />
          )}
        </View>
      </TouchableWithoutFeedback>
      
      <View style={[styles.inputContainer, { paddingBottom: insets.bottom }]}>
        <VoiceChat />
        <ChatInput onSend={handleSendMessage} isLoading={isLoading} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  chatContainer: {
    flex: 1,
  },
  messageList: {
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  inputContainer: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
});