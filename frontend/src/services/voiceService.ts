/**
 * Phase 18: Voice Assistance Service for CM Intelligence Copilot
 * Provides speech-to-text (STT) and text-to-speech (TTS) with bilingual Hindi/English support,
 * Google Assistant-style automatic silence detection, auto-send, and hands-free continuous dialogue.
 */

// Declare Web Speech API types for TypeScript
interface IWindow extends Window {
  SpeechRecognition?: any;
  webkitSpeechRecognition?: any;
}

export class VoiceService {
  private static recognition: any = null;
  private static isListeningState = false;
  private static silenceTimer: any = null;
  private static lastHeardText = "";

  /**
   * Check if Speech Recognition (Voice Input) is supported by the client browser
   */
  static isSpeechRecognitionSupported(): boolean {
    if (typeof window === "undefined") return false;
    const win = window as unknown as IWindow;
    return !!(win.SpeechRecognition || win.webkitSpeechRecognition);
  }

  /**
   * Check if Speech Synthesis (Voice Output) is supported
   */
  static isSpeechSynthesisSupported(): boolean {
    if (typeof window === "undefined") return false;
    return "speechSynthesis" in window;
  }

  /**
   * Start listening for voice input with automatic Google Assistant-style silence detection
   */
  static startListening(options: {
    lang?: "hi-IN" | "en-IN" | "en-US";
    autoSendOnSilence?: boolean;
    silenceDelayMs?: number;
    onResult: (transcript: string, isFinal: boolean) => void;
    onAutoSend?: (finalText: string) => void;
    onError?: (error: string) => void;
    onEnd?: () => void;
  }): boolean {
    if (!this.isSpeechRecognitionSupported()) {
      options.onError?.(
        "आपके ब्राउज़र में स्पीच रिकग्निशन समर्थित नहीं है। (Speech Recognition not supported in this browser)"
      );
      return false;
    }

    try {
      this.stopListening();

      const win = window as unknown as IWindow;
      const SpeechRecognitionClass = win.SpeechRecognition || win.webkitSpeechRecognition;
      const rec = new SpeechRecognitionClass();

      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = options.lang || "hi-IN"; // Default to Hindi, auto detects bilingual

      this.lastHeardText = "";

      rec.onresult = (event: any) => {
        let interimTranscript = "";
        let finalTranscript = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        const text = (finalTranscript || interimTranscript).trim();
        if (text) {
          this.lastHeardText = text;
          options.onResult(text, !!finalTranscript);

          // Google Assistant Automatic Dispatch: Detect pause in speech and auto-send
          if (options.autoSendOnSilence) {
            if (this.silenceTimer) {
              clearTimeout(this.silenceTimer);
            }

            // Quick delay when browser detects finalized sentence (900ms), slightly longer on interim (1350ms)
            const delay = finalTranscript ? 900 : options.silenceDelayMs || 1350;

            this.silenceTimer = setTimeout(() => {
              if (this.lastHeardText && this.isListeningState) {
                const textToSend = this.lastHeardText;
                this.stopListening();
                options.onAutoSend?.(textToSend);
              }
            }, delay);
          }
        }
      };

      rec.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        if (event.error !== "no-speech") {
          options.onError?.(`माइक त्रुटि: ${event.error}`);
        }
      };

      rec.onend = () => {
        this.isListeningState = false;
        options.onEnd?.();
      };

      rec.start();
      this.recognition = rec;
      this.isListeningState = true;
      return true;
    } catch (err: unknown) {
      console.error("Failed to start voice recognition:", err);
      options.onError?.(err instanceof Error ? err.message : "माइक शुरू नहीं हो सका");
      return false;
    }
  }

  /**
   * Stop listening for voice input and cancel any pending auto-send timers
   */
  static stopListening(): void {
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer);
      this.silenceTimer = null;
    }
    this.lastHeardText = "";

    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // Ignore already stopped
      }
      this.recognition = null;
    }
    this.isListeningState = false;
  }

  static isListening(): boolean {
    return this.isListeningState;
  }

  /**
   * Clean text for natural speech synthesis
   * Strips markdown symbols, asterisks, URLs, and code blocks
   */
  static cleanTextForSpeech(text: string): string {
    return text
      .replace(/```[\s\S]*?```/g, " ") // remove code blocks
      .replace(/`.*?`/g, " ") // remove inline code
      .replace(/https?:\/\/\S+/g, " ") // remove URLs
      .replace(/[#*_~>\[\]\(\)\{\}]/g, " ") // remove markdown symbols
      .replace(/[-+*]\s+/g, " ") // remove list bullets
      .replace(/\s+/g, " ")
      .trim();
  }

  /**
   * Speak response aloud with Hindi / English voice prioritization
   */
  static speak(
    text: string,
    options?: {
      lang?: string;
      rate?: number;
      pitch?: number;
      onStart?: () => void;
      onEnd?: () => void;
      onError?: (err: any) => void;
    }
  ): boolean {
    if (!this.isSpeechSynthesisSupported()) {
      options?.onError?.("Speech synthesis not supported in this browser.");
      return false;
    }

    try {
      this.stopSpeaking();

      const cleaned = this.cleanTextForSpeech(text);
      if (!cleaned) return false;

      const utterance = new SpeechSynthesisUtterance(cleaned);
      const targetLang = options?.lang || "hi-IN";
      utterance.lang = targetLang;
      utterance.rate = options?.rate || 1.05;
      utterance.pitch = options?.pitch || 1.0;

      // Select matching voice if available
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(
        (v) =>
          v.lang.startsWith("hi") ||
          v.lang.startsWith("en-IN") ||
          v.name.includes("Hindi") ||
          v.name.includes("India")
      );
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onstart = () => {
        options?.onStart?.();
      };

      utterance.onend = () => {
        options?.onEnd?.();
      };

      utterance.onerror = (e) => {
        console.warn("Speech synthesis error:", e);
        options?.onError?.(e);
      };

      window.speechSynthesis.speak(utterance);
      return true;
    } catch (err) {
      console.error("Speech synthesis failed:", err);
      options?.onError?.(err);
      return false;
    }
  }

  /**
   * Stop any ongoing speech narration
   */
  static stopSpeaking(): void {
    if (this.isSpeechSynthesisSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  /**
   * Check if audio is currently playing
   */
  static isSpeaking(): boolean {
    if (!this.isSpeechSynthesisSupported()) return false;
    return window.speechSynthesis.speaking;
  }
}
