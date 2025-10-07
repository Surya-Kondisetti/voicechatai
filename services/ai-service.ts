import { API_KEY } from '@/constants/api';
import { Message } from '@/types/chat';

interface AIResponse {
  completion: string;
}

export async function generateAIResponse(messages: Message[]): Promise<string> {
  try {
    // Format messages for the AI API
    const formattedMessages = messages.map(msg => ({
      role: msg.role,
      content: msg.content
    }));

    // First try using the Gemini API key
    try {
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': API_KEY,
        },
        body: JSON.stringify({
          contents: formattedMessages.map(msg => ({
            role: msg.role === 'assistant' ? 'model' : msg.role,
            parts: [{ text: msg.content }]
          })),
          generationConfig: {
            temperature: 0.7,
            topP: 0.95,
            topK: 40,
          }
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
          return data.candidates[0].content.parts[0].text;
        }
      }
    } catch (error) {
      console.log('Error with Gemini API, falling back to toolkit:', error);
    }

    // Fallback to toolkit API
    const response = await fetch('https://toolkit.rork.com/text/llm/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messages: formattedMessages }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data: AIResponse = await response.json();
    return data.completion;
  } catch (error) {
    console.error('Error generating AI response:', error);
    throw error;
  }
}