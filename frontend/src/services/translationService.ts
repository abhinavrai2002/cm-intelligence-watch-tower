import { apiFetch, ApiError } from "./apiClient";
import { API_CONFIG } from "@/config/api.config";
import {
  TranslationRequest,
  TranslationResponse,
  TranslationSample,
  LanguageInfo,
} from "@/types/translation";

export interface ServiceResult<T> {
  data: T | null;
  isFallback: boolean;
  error: string | null;
}

const FALLBACK_SAMPLES: TranslationSample[] = [
  {
    id: "sample-1",
    category: "Cabinet Directive",
    english: "Hon'ble Chief Minister directed all district magistrates to complete flood protection repairs before the onset of monsoon.",
    hindi: "माननीय मुख्यमंत्री ने सभी जिलाधिकारियों को मानसून की शुरुआत से पहले बाढ़ सुरक्षा मरम्मत कार्य पूरा करने का निर्देश दिया।",
    department: "Disaster Management & Water Resources",
  },
  {
    id: "sample-2",
    category: "Public Infrastructure",
    english: "Under Har Ghar Nal Ka Jal mission, 96.9% of rural households in Bihar now have functional household tap connections.",
    hindi: "हर घर नल का जल मिशन के तहत, बिहार के 96.9% ग्रामीण परिवारों के पास अब कार्यात्मक घरेलू नल कनेक्शन उपलब्ध हैं।",
    department: "Public Health Engineering Department",
  },
  {
    id: "sample-3",
    category: "Economic Progress",
    english: "Bihar registered a robust 10.6% real GSDP growth rate, positioning the state among the fastest growing economies in India.",
    hindi: "बिहार ने 10.6% की मजबूत वास्तविक जीएसडीपी विकास दर दर्ज की, जिससे राज्य भारत की सबसे तेजी से बढ़ती अर्थव्यवस्थाओं में शामिल हो गया।",
    department: "Finance Department",
  },
  {
    id: "sample-4",
    category: "Education Quality",
    english: "State government recruited 1.7 lakh teachers with biometric attendance to improve school learning outcomes across all 38 districts.",
    hindi: "राज्य सरकार ने सभी 38 जिलों में स्कूलों के सीखने के परिणामों में सुधार के लिए बायोमेट्रिक उपस्थिति के साथ 1.7 लाख शिक्षकों की भर्ती की।",
    department: "Education Department",
  },
  {
    id: "sample-5",
    category: "Emergency Alert",
    english: "High water discharge reported from Birpur barrage; SDRF and NDRF relief teams placed on 24x7 standby along northern districts.",
    hindi: "बीरपुर बैराज से भारी जल प्रवाह दर्ज किया गया; उत्तरी जिलों में एसडीआरएफ और एनडीआरएफ की राहत टीमों को 24x7 अलर्ट पर रखा गया है।",
    department: "State Emergency Operation Centre",
  },
  {
    id: "sample-6",
    category: "Agriculture & Farmers",
    english: "Bihar ranks first nationally in makhana and maize production, benefiting over 40 lakh agricultural households under Fourth Krishi Road Map.",
    hindi: "चौथे कृषि रोड मैप के तहत 40 लाख से अधिक किसान परिवारों को लाभान्वित करते हुए मखाना और मक्का उत्पादन में बिहार राष्ट्रीय स्तर पर प्रथम स्थान पर है।",
    department: "Agriculture Department",
  },
];

export const TranslationService = {
  /**
   * Translate text between English and Hindi
   */
  async translate(
    request: TranslationRequest
  ): Promise<ServiceResult<TranslationResponse>> {
    try {
      const response = await apiFetch<TranslationResponse>(
        API_CONFIG.endpoints.translate,
        {
          method: "POST",
          body: JSON.stringify(request),
        }
      );

      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
          ? err.message
          : "Translation request failed";

      // Fallback local heuristic translation for sample texts
      const raw = request.text.trim();
      let matchedTranslation = "";

      for (const s of FALLBACK_SAMPLES) {
        if (request.source_language === "en" && s.english.toLowerCase() === raw.toLowerCase()) {
          matchedTranslation = s.hindi;
          break;
        } else if (request.source_language === "hi" && s.hindi === raw) {
          matchedTranslation = s.english;
          break;
        }
      }

      if (matchedTranslation) {
        return {
          data: {
            original_text: raw,
            translated_text: matchedTranslation,
            source_language: request.source_language || "en",
            target_language: request.target_language || "hi",
            character_count: raw.length,
            word_count: raw.split(/\s+/).length,
            engine_used: "Bilingual Governance Fallback Engine",
            latency_ms: 25.0,
            timestamp: new Date().toISOString(),
          },
          isFallback: true,
          error: null,
        };
      }

      return {
        data: null,
        isFallback: true,
        error: msg,
      };
    }
  },

  /**
   * Get sample translations
   */
  async getSamples(): Promise<TranslationSample[]> {
    try {
      const res = await apiFetch<TranslationSample[]>(
        API_CONFIG.endpoints.translateSamples
      );
      return res.data && res.data.length > 0 ? res.data : FALLBACK_SAMPLES;
    } catch {
      return FALLBACK_SAMPLES;
    }
  },

  /**
   * Get supported languages
   */
  async getLanguages(): Promise<LanguageInfo[]> {
    try {
      const res = await apiFetch<LanguageInfo[]>(
        API_CONFIG.endpoints.translateLanguages
      );
      return res.data || [];
    } catch {
      return [
        { code: "en", name_en: "English", name_hi: "अंग्रेज़ी", flag: "🇬🇧", script: "Latin" },
        { code: "hi", name_en: "Hindi", name_hi: "हिन्दी", flag: "🇮🇳", script: "Devanagari" },
      ];
    }
  },
};
