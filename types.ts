
export enum AttachmentType {
  IMAGE = 'image',
  VIDEO = 'video',
  LINK = 'link',
  EXCEL = 'excel',
  DOCUMENT = 'document'
}

export interface Attachment {
  id: string;
  type: AttachmentType;
  name: string;
  url: string;
  size?: number;
  data?: any; // For excel parsed data or base64
  mimeType?: string;
}

export interface MeetingNote {
  id: string;
  title: string;
  date: string;
  content: string;
  attachments: Attachment[];
  tags: string[];
  isSynced: boolean;
}

export interface GeminiAnalysis {
  summary: string;
  actionItems: string[];
  keyInsights: string[];
}
