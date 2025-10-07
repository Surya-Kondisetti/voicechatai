import * as FileSystem from 'expo-file-system';

// Replace this with your OCR.space API key
const OCR_API_KEY = 'K88765469988957';

export const extractTextFromImage = async (imageUri: string): Promise<string> => {
  try {
    // Read the file as base64
    const base64Image = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Create form data
    const formData = new FormData();
    formData.append('base64Image', `data:image/jpeg;base64,${base64Image}`);
    formData.append('language', 'eng');
    formData.append('isOverlayRequired', 'false');
    formData.append('detectOrientation', 'true');
    formData.append('scale', 'true');
    formData.append('OCREngine', '2');

    // Use OCR API
    const response = await fetch('https://api.ocr.space/parse/image', {
      method: 'POST',
      headers: {
        'apikey': OCR_API_KEY,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OCR API Error:', errorText);
      return '';
    }

    const data = await response.json();
    const extractedText = data.ParsedResults?.[0]?.ParsedText || '';
    
    // Clean up the extracted text
    return extractedText
      .replace(/\n\s*\n/g, '\n') // Remove multiple newlines
      .trim(); // Remove leading/trailing whitespace
  } catch (error) {
    console.error('OCR Error:', error);
    return '';
  }
}; 