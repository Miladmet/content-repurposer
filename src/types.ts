export interface ContentPiece {
  platform: string;
  format_type: string; // "post" | "thread" | "script" | "carousel" | "hook_variant_1" etc.
  content: string;
  hook: string;
  cta: string;
  hashtags: string;
  estimated_engagement: 'high' | 'medium' | 'low';
}

export interface RepurposingJob {
  source_title: string;
  source_url?: string;
  source_type: string; // "blog" | "podcast" | "video" | "pdf" | "custom"
  created_at: string;
  pieces: ContentPiece[];
}

export interface PlatformConfig {
  name: string;
  max_length: number;
  style: string;
  hashtag_style: string;
  cta: string;
  format: string;
  color: string; // Theme color for styling
}

export type PlatformKey = 'twitter' | 'linkedin' | 'tiktok' | 'instagram' | 'youtube_shorts' | 'newsletter';

export interface UserSettings {
  openaiApiKey: string;
  geminiApiKey: string;
  selectedModel: string;
  defaultCta: string;
  defaultHashtags: string;
}
