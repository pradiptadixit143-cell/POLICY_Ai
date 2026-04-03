import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message, Attachment } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function chatWithGemini(
  messages: Message[],
  policy: string | null,
  newAttachments: Attachment[] = []
): Promise<string> {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `You are a helpful assistant your roal is content moderator . 
${policy ? `CRITICAL: You must always answer based on the following policy content:
---
${policy}
---
If the user's question is not covered by the policy, inform them but try to be as helpful as possible within the bounds of the policy.` : "You are a helpful assistant."}`;

  const history = messages.map(msg => ({
    role: msg.role,
    parts: [{ text: msg.content }]
  }));

  // For the current message, we might have attachments
  const currentMessage = messages[messages.length - 1];
  const parts: any[] = [{ text: currentMessage.content }];

  for (const attachment of newAttachments) {
    if (attachment.base64) {
      parts.push({
        inlineData: {
          data: attachment.base64,
          mimeType: attachment.mimeType
        }
      });
    }
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [
        ...history.slice(0, -1),
        { role: 'user', parts }
      ],
      config: {
        systemInstruction,
      }
    });

    return response.text || "I'm sorry, I couldn't generate a response.";
  } catch (error: any) {
    console.error("Chat error:", error);
    if (error.message?.includes("Document size exceeds supported limit")) {
      return "The attached file(s) are too large for the AI to process. Please use files smaller than 50MB.";
    }
    return "I'm sorry, I couldn't generate a response.";
  }
}

export async function extractPolicyText(attachment: Attachment): Promise<string> {
  const model = "gemini-3-flash-preview";
  
  try {
    const response = await ai.models.generateContent({
      model,
      contents: [
        {
          role: 'user',
          parts: [
            { text: "Please extract all the text from this policy document/image and return it as a clean markdown string. Do not add any commentary." },
            {
              inlineData: {
                data: attachment.base64!,
                mimeType: attachment.mimeType
              }
            }
          ]
        }
      ]
    });

    return response.text || "";
  } catch (error: any) {
    console.error("Extraction error:", error);
    if (error.message?.includes("Document size exceeds supported limit")) {
      throw new Error("The policy file is too large (over 50MB). Please upload a smaller file.");
    }
    throw error;
  }
}
