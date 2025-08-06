import { BaseSpeechRecognitionEngine } from './base-engine';
import {
  SpeechRecognitionConfig,
  SpeechRecognitionResult,
  AudioInputConfig,
  SpeechRecognitionErrorType
} from '../types';

// Extend global interface for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

/**
 * Web Speech API engine for browser environments
 */
export class WebSpeechEngine extends BaseSpeechRecognitionEngine {
  private recognition: any | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];

  constructor() {
    super();
  }

  /**
   * Check if Web Speech API is available
   */
  public isAvailable(): boolean {
    if (typeof window === 'undefined') {
      return false; // Not in browser environment
    }

    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  /**
   * Get supported languages (common languages supported by most browsers)
   */
  public getSupportedLanguages(): string[] {
    return [
      'en-US', 'en-GB', 'en-AU', 'en-CA', 'en-IN', 'en-NZ', 'en-ZA',
      'es-ES', 'es-MX', 'es-AR', 'es-CO', 'es-CL', 'es-PE', 'es-VE',
      'fr-FR', 'fr-CA', 'fr-CH', 'fr-BE',
      'de-DE', 'de-AT', 'de-CH',
      'it-IT', 'it-CH',
      'pt-BR', 'pt-PT',
      'ru-RU',
      'ja-JP',
      'ko-KR',
      'zh-CN', 'zh-TW', 'zh-HK',
      'ar-SA', 'ar-EG',
      'hi-IN',
      'th-TH',
      'tr-TR',
      'pl-PL',
      'nl-NL', 'nl-BE',
      'sv-SE',
      'da-DK',
      'no-NO',
      'fi-FI'
    ];
  }

  /**
   * Initialize the speech recognition engine
   */
  public async initialize(_config?: SpeechRecognitionConfig): Promise<void> {
    if (!this.isAvailable()) {
      throw new Error('Web Speech API is not available in this environment');
    }

    this.config = this.getConfig(_config);
    this.validateConfig(this.config);

    try {
      await this.initializeRecognition();
      this.emit('initialized');
    } catch (error) {
      this.emitError(
        SpeechRecognitionErrorType.ENGINE_ERROR,
        `Failed to initialize Web Speech recognition: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error : undefined
      );
    }
  }

  /**
   * Start listening for speech
   */
  public async startListening(config?: SpeechRecognitionConfig): Promise<void> {
    if (!this.recognition) {
      throw new Error('Speech recognition not initialized. Call initialize() first.');
    }

    if (this.isRecording) {
      await this.stopListening();
    }

    try {
      this.recognition.start();
      this.isRecording = true;
      this.emit('started');
    } catch (error) {
      this.emitError(
        SpeechRecognitionErrorType.ENGINE_ERROR,
        `Failed to start listening: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error : undefined
      );
    }
  }

  /**
   * Stop listening for speech
   */
  public async stopListening(): Promise<void> {
    if (!this.recognition) {
      return;
    }

    try {
      this.recognition.stop();
      this.isRecording = false;
      this.emit('stopped');
    } catch (error) {
      this.emitError(
        SpeechRecognitionErrorType.ENGINE_ERROR,
        `Failed to stop listening: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error : undefined
      );
    }
  }

  /**
   * Start speech recognition
   */
  public async start(audioConfig: AudioInputConfig, recognitionConfig?: SpeechRecognitionConfig): Promise<void> {
    if (!this.isAvailable()) {
      throw new Error('Web Speech API is not available in this environment');
    }

    this.validateAudioConfig(audioConfig);
    this.config = this.getConfig(recognitionConfig);
    this.validateConfig(this.config);

    if (this.isRecording) {
      await this.stop();
    }

    try {
      await this.initializeRecognition();
      
      if (audioConfig.source === 'microphone') {
        await this.startMicrophoneRecognition(audioConfig);
      } else if (audioConfig.source === 'file') {
        await this.processAudioFile(audioConfig.filePath!);
      } else {
        throw new Error('Web Speech API only supports microphone and file input');
      }
    } catch (error) {
      this.emitError(
        SpeechRecognitionErrorType.ENGINE_ERROR,
        `Failed to start Web Speech recognition: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error : undefined
      );
    }
  }

  /**
   * Initialize speech recognition instance
   */
  private async initializeRecognition(): Promise<void> {
    const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.recognition = new SpeechRecognitionClass();

    // Configure recognition
    this.recognition.continuous = this.config.continuous || false;
    this.recognition.interimResults = this.config.interimResults || false;
    this.recognition.lang = this.config.language || 'en-US';
    this.recognition.maxAlternatives = this.config.maxAlternatives || 1;

    // Set up event handlers
    this.recognition.onstart = () => {
      this.setRecordingState(true);
      this.emit('start');
      this.emit('audiostart');
    };

    this.recognition.onend = () => {
      this.setRecordingState(false);
      this.emit('audioend');
      this.emit('end');
    };

    this.recognition.onresult = (event: any) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const alternative = result[0];

        const speechResult: SpeechRecognitionResult = {
          transcript: alternative.transcript,
          confidence: alternative.confidence,
          isFinal: result.isFinal,
          alternatives: Array.from(result).map((alt: any) => ({
            transcript: alt.transcript,
            confidence: alt.confidence
          }))
        };

        this.emitResult(speechResult);
      }
    };

    this.recognition.onerror = (event: any) => {
      let errorType: SpeechRecognitionErrorType;
      
      switch (event.error) {
        case 'no-speech':
          errorType = SpeechRecognitionErrorType.NO_SPEECH;
          break;
        case 'aborted':
          errorType = SpeechRecognitionErrorType.ABORTED;
          break;
        case 'audio-capture':
          errorType = SpeechRecognitionErrorType.AUDIO_CAPTURE;
          break;
        case 'network':
          errorType = SpeechRecognitionErrorType.NETWORK;
          break;
        case 'not-allowed':
          errorType = SpeechRecognitionErrorType.NOT_ALLOWED;
          break;
        case 'service-not-allowed':
          errorType = SpeechRecognitionErrorType.SERVICE_NOT_ALLOWED;
          break;
        case 'bad-grammar':
          errorType = SpeechRecognitionErrorType.BAD_GRAMMAR;
          break;
        case 'language-not-supported':
          errorType = SpeechRecognitionErrorType.LANGUAGE_NOT_SUPPORTED;
          break;
        default:
          errorType = SpeechRecognitionErrorType.ENGINE_ERROR;
      }

      this.emitError(errorType, `Web Speech API error: ${event.error}`);
    };

    this.recognition.onspeechstart = () => this.emit('speechstart');
    this.recognition.onspeechend = () => this.emit('speechend');
    this.recognition.onsoundstart = () => this.emit('soundstart');
    this.recognition.onsoundend = () => this.emit('soundend');
  }

  /**
   * Start microphone recognition
   */
  private async startMicrophoneRecognition(audioConfig: AudioInputConfig): Promise<void> {
    if (!this.recognition) {
      throw new Error('Recognition not initialized');
    }

    try {
      // Request microphone permission and start recognition
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          deviceId: audioConfig.deviceId ? { exact: audioConfig.deviceId } : undefined,
          sampleRate: this.config.sampleRate || 16000
        } 
      });

      // Start recognition
      this.recognition.start();

      // If duration is specified, stop after that time
      if (audioConfig.duration) {
        setTimeout(() => {
          this.stop().catch(console.error);
        }, audioConfig.duration);
      }

      // Clean up stream when recognition ends
      this.recognition.onend = () => {
        stream.getTracks().forEach(track => track.stop());
        this.setRecordingState(false);
        this.emit('audioend');
        this.emit('end');
      };

    } catch (error) {
      this.emitError(
        SpeechRecognitionErrorType.AUDIO_CAPTURE,
        `Failed to access microphone: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error : undefined
      );
    }
  }

  /**
   * Process audio file (requires MediaRecorder API)
   */
  private async processAudioFile(_filePath: string): Promise<void> {
    // Note: Direct file processing with Web Speech API is limited
    // This is a simplified implementation that would need additional audio processing
    throw new Error('File processing with Web Speech API requires additional audio processing libraries');
  }

  /**
   * Stop speech recognition
   */
  public async stop(): Promise<void> {
    if (this.recognition && this.isRecording) {
      this.recognition.stop();
    }

    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.stop();
    }

    this.setRecordingState(false);
  }

  /**
   * Abort speech recognition
   */
  public async abort(): Promise<void> {
    if (this.recognition) {
      this.recognition.abort();
    }

    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.stop();
    }

    this.setRecordingState(false);
  }

  /**
   * Process audio file directly (not supported by Web Speech API)
   */
  public async processFile(_file: File, _config?: SpeechRecognitionConfig): Promise<SpeechRecognitionResult[]> {
    throw new Error('Direct file processing is not supported by Web Speech API. Use start() with file source instead.');
  }

  /**
   * Process audio stream (not supported by Web Speech API)
   */
  public async processStream(_stream: NodeJS.ReadableStream, _config?: SpeechRecognitionConfig): Promise<SpeechRecognitionResult[]> {
    throw new Error('Direct stream processing is not supported by Web Speech API. Use start() with stream source instead.');
  }

  /**
   * Get available audio input devices
   */
  public static async getAudioDevices(): Promise<MediaDeviceInfo[]> {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices) {
      return [];
    }

    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices.filter(device => device.kind === 'audioinput');
    } catch (error) {
      console.error('Failed to enumerate audio devices:', error);
      return [];
    }
  }

  /**
   * Check browser compatibility
   */
  public static getBrowserSupport(): { supported: boolean; features: string[] } {
    const features: string[] = [];
    let supported = false;

    if (typeof window !== 'undefined') {
      if (window.SpeechRecognition || window.webkitSpeechRecognition) {
        features.push('SpeechRecognition');
        supported = true;
      }

      if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') {
        features.push('getUserMedia');
      }

      if (window.MediaRecorder) {
        features.push('MediaRecorder');
      }
    }

    return { supported, features };
  }
}

