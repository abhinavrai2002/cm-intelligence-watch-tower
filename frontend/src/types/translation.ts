export interface TranslationRequest {
  text: string;
  source_language?: string;
  target_language?: string;
}

export interface TranslationResponse {
  original_text: string;
  translated_text: string;
  source_language: string;
  target_language: string;
  character_count: number;
  word_count: number;
  engine_used: string;
  latency_ms: number;
  timestamp: string;
}

export interface TranslationSample {
  id: string;
  category: string;
  english: string;
  hindi: string;
  department?: string;
}

export interface LanguageInfo {
  code: string;
  name_en: string;
  name_hi: string;
  flag: string;
  script: string;
}
