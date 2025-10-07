import { useTheme } from '@/hooks/useTheme';
import { extractTextFromImage } from '@/services/ocr-service';
import { Audio } from 'expo-av';
import * as DocumentPicker from 'expo-document-picker';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { File, Image as ImageIcon, Mic, Music, Paperclip, Send } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

interface ChatInputProps {
  onSend: (text: string, attachments?: any[], role?: string) => void;
  isLoading: boolean;
}

export const ChatInput = ({ onSend, isLoading }: ChatInputProps) => {
  const { colors } = useTheme();
  const [message, setMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const [attachments, setAttachments] = useState<any[]>([]);
  const inputRef = useRef<TextInput>(null);
  const windowWidth = Dimensions.get('window').width;
  const recordingAnimation = useRef(new Animated.Value(0)).current;
  const attachmentsHeight = useRef(new Animated.Value(0)).current;
  const recording = useRef<Audio.Recording | null>(null);
  const [lastImageUri, setLastImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (showAttachments) {
      Animated.timing(attachmentsHeight, {
        toValue: 80,
        duration: 300,
        useNativeDriver: false,
      }).start();
    } else {
      Animated.timing(attachmentsHeight, {
        toValue: 0,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }
  }, [showAttachments]);

  useEffect(() => {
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

  const handleSend = async (text: string, role: 'user' | 'assistant' = 'user') => {
    if (!text.trim() && !attachments?.length) return;

    try {
      // Check if this is a "convert to text" command
      if (text.toLowerCase() === 'convert to text' && attachments?.length) {
        const lastImage = attachments.find(a => a.type === 'image');
        if (lastImage) {
          setLoading(true);
          try {
            // Extract text from the image
            const extractedText = await extractTextFromImage(lastImage.uri);
            
            if (extractedText) {
              // Send the extracted text to Gemini AI
              const geminiResponse = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${process.env.EXPO_PUBLIC_GEMINI_API_KEY}`
                },
                body: JSON.stringify({
                  contents: [{
                    parts: [{
                      text: `Here is text extracted from an image. Please analyze and respond to it: ${extractedText}`
                    }]
                  }]
                })
              });

              if (!geminiResponse.ok) {
                throw new Error('Failed to get response from Gemini');
              }

              const geminiData = await geminiResponse.json();
              if (!geminiData.candidates?.[0]?.content?.parts?.[0]?.text) {
                throw new Error('Invalid response from Gemini');
              }

              const responseText = geminiData.candidates[0].content.parts[0].text;

              // Add both the extracted text and Gemini's response to the chat
              onSend(extractedText, [], 'user');
              setTimeout(() => {
                onSend(responseText, [], 'assistant');
              }, 500);
            } else {
              Alert.alert('No Text Found', 'No text could be extracted from this image.');
            }
          } catch (error) {
            console.error('Error processing image:', error);
            Alert.alert('Error', 'Failed to process image. Please try again.');
          } finally {
            setLoading(false);
          }
          return;
        }
      }

      // Regular message handling
      onSend(text, [], role);
      setMessage('');
      setAttachments([]);
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Error', 'Failed to send message. Please try again.');
    }
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        setLastImageUri(imageUri);
        
        // Send only the image as a message
        onSend('', [{
          type: 'image',
          uri: imageUri,
          name: 'image.jpg'
        }]);
        
        // Show success message
        Alert.alert('Image Uploaded', 'Image has been uploaded successfully. Type "convert to text" to extract text from it.');
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Error', 'Failed to process image');
    }
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true
      });

      if (!result.canceled) {
        setAttachments([...attachments, {
          type: 'document',
          uri: result.assets[0].uri,
          name: result.assets[0].name
        }]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const startRecording = async () => {
    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording: audioRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      recording.current = audioRecording;
      setIsRecording(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to start recording');
    }
  };

  const stopRecording = async () => {
    try {
      if (!recording.current) return;
      
      await recording.current.stopAndUnloadAsync();
      const uri = recording.current.getURI();
      recording.current = null;
      setIsRecording(false);

      if (uri) {
        setAttachments([...attachments, {
          type: 'audio',
          uri,
          name: 'recording.m4a'
        }]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to stop recording');
    }
  };

  const handleMicPress = async () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    if (isRecording) {
      await stopRecording();
    } else {
      await startRecording();
    }
  };

  const toggleAttachments = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setShowAttachments(!showAttachments);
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
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View style={[
        styles.attachmentsContainer,
        { 
          backgroundColor: colors.card,
          height: attachmentsHeight,
          borderTopColor: colors.border,
          borderTopWidth: showAttachments ? StyleSheet.hairlineWidth : 0,
        }
      ]}>
        {showAttachments && (
          <View style={styles.attachmentButtons}>
            <TouchableOpacity 
              style={[styles.attachmentButton, { backgroundColor: colors.primary }]}
              onPress={pickImage}
            >
              <ImageIcon size={22} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.attachmentButton, { backgroundColor: colors.secondary }]}
              onPress={pickDocument}
            >
              <File size={22} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.attachmentButton, { backgroundColor: colors.accent }]}
              onPress={handleMicPress}
            >
              {isRecording ? (
                <Animated.View style={{
                  opacity: pulseOpacity,
                  transform: [{ scale: pulseScale }]
                }}>
                  <Mic size={22} color="#fff" />
                </Animated.View>
              ) : (
                <Mic size={22} color="#fff" />
              )}
            </TouchableOpacity>
          </View>
        )}
      </Animated.View>
      
      {attachments.length > 0 && (
        <View style={styles.attachmentsList}>
          {attachments.map((attachment, index) => (
            <View key={index} style={[styles.attachmentItem, { backgroundColor: colors.card }]}>
              {attachment.type === 'image' && <ImageIcon size={16} color={colors.text} />}
              {attachment.type === 'document' && <File size={16} color={colors.text} />}
              {attachment.type === 'audio' && <Music size={16} color={colors.text} />}
              <Text style={[styles.attachmentText, { color: colors.text }]}>
                {attachment.name}
              </Text>
            </View>
          ))}
        </View>
      )}
      
      <View style={[
        styles.inputContainer, 
        { 
          backgroundColor: colors.inputBackground,
          borderColor: colors.border,
          maxWidth: windowWidth > 800 ? 700 : windowWidth - 32,
          alignSelf: 'center',
          width: '100%'
        }
      ]}>
        <TouchableOpacity 
          style={styles.iconButton} 
          onPress={toggleAttachments}
          disabled={isLoading}
        >
          <Paperclip 
            size={22} 
            color={colors.primary} 
            style={{ opacity: isLoading ? 0.5 : 1 }}
          />
        </TouchableOpacity>
        
        <TextInput
          ref={inputRef}
          style={[styles.input, { color: colors.text }]}
          placeholder={isRecording ? "Recording..." : "Type a message..."}
          placeholderTextColor={colors.subtext}
          value={message}
          onChangeText={setMessage}
          multiline
          maxLength={1000}
          onSubmitEditing={() => handleSend(message, 'user')}
          editable={!isLoading && !isRecording}
        />
        
        <View style={styles.actions}>
          <TouchableOpacity 
            style={[
              styles.sendButton, 
              { 
                backgroundColor: message.trim() ? colors.primary : colors.border,
                opacity: isLoading ? 0.7 : 1
              }
            ]} 
            onPress={() => handleSend(message, 'user')}
            disabled={message.trim() === '' || isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Send size={18} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  attachmentsContainer: {
    overflow: 'hidden',
    marginBottom: 8,
    borderRadius: 12,
  },
  attachmentButtons: {
    flexDirection: 'row',
    padding: 16,
    justifyContent: 'space-around',
  },
  attachmentButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingTop: 8,
    paddingBottom: 8,
    paddingHorizontal: 8,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    padding: 8,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  attachmentsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
    gap: 8,
  },
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 12,
    gap: 8,
  },
  attachmentText: {
    fontSize: 12,
    maxWidth: 100,
  },
});