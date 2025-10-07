import { ChatState, Message } from '@/types/chat';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      messages: [
        {
          id: '1',
          role: 'assistant',
          content: 'Hello! I\'m T-Chat, powered by Techwing. How can I help you today?',
          timestamp: Date.now(),
        },
      ],
      isLoading: false,
      addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => 
        set((state) => ({
          messages: [
            ...state.messages,
            {
              ...message,
              id: Math.random().toString(36).substring(2, 9),
              timestamp: Date.now(),
            },
          ],
        })),
      clearMessages: () => 
        set({
          messages: [
            {
              id: '1',
              role: 'assistant',
              content: 'Hello! I\'m T-Chat, powered by Techwing. How can I help you today?',
              timestamp: Date.now(),
            },
          ],
        }),
      setLoading: (loading: boolean) => set({ isLoading: loading }),
    }),
    {
      name: 'chat-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);