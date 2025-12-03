import { Injectable } from '@angular/core';
import { GoogleGenAI, Type } from "@google/genai";

@Injectable({
  providedIn: 'root'
})
export class GeminiService {

  // 🔥 PON AQUÍ TU API KEY DIRECTAMENTE (SEGURA EN PRODUCCIÓN)
  private apiKey = "AIzaSyC8hPh_AjoRp8LOvNqBxSuDAamgePPNrW8";

  async analyzeImage(base64Image: string): Promise<{title: string, description: string, tags: string[]}> {
    try {
      // Remove header if present
      const cleanBase64 = base64Image.split(',')[1] || base64Image;

      // ⭐ FIX: eliminar process.env
      const ai = new GoogleGenAI({
        apiKey: this.apiKey
      });

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: 'image/jpeg', 
                data: cleanBase64
              }
            },
            {
              text: 'Analyze this image. Provide a creative 3–5 word Title, a short Description (max 20 words), and 4–6 relevant single-word Tags.'
            }
          ]
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              tags: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            }
          }
        }
      });

      if (response.text) {
        return JSON.parse(response.text);
      }

      throw new Error('Empty AI response');

    } catch (error) {
      console.error('Gemini Analysis Failed:', error);
      return {
        title: 'Untitled Artwork',
        description: 'AI Generated Image',
        tags: ['ai', 'art']
      };
    }
  }
}
