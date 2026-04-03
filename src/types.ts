export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  attachments?: Attachment[];
  timestamp: number;
}

export interface Attachment {
  type: 'image' | 'video' | 'pdf';
  url: string;
  base64?: string;
  name: string;
  mimeType: string;
}

export interface Policy {
  content: string;
  fileName: string;
  lastUpdated: number;
}
