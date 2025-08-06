import {
  EventEmitter,
  ISpeechRecognitionEngine,
  SpeechRecognitionConfig,
  SpeechRecognitionResult,
  AudioInputConfig,
  SpeechRecognitionError,
  SpeechRecognitionErrorType,
  SpeechRecognitionEvents
} from '../types';

/**
 * Base class for speech recognition engines
 */
export abstract class BaseSpeechRecognitionEngine extends EventEmitter implements ISpeechRecognitionEngine {
  protected isRecording = false;
  protected config: SpeechRecognitionConfig = {};

  constructor() {
    super();
  }

  /**
   * Start speech recognition
   */
  abstract start(audioConfig: AudioInputConfig, recognitionConfig?: SpeechRecognitionConfig): Promise<void>;

  /**
   * Stop speech recognition
   */
  abstract stop(): Promise<void>;

  /**
   * Abort speech recognition
   */
  abstract abort(): Promise<void>;

  /**
   * Check if engine is available
   */
  abstract isAvailable(): boolean;

  /**
   * Get supported languages
   */
  abstract getSupportedLanguages(): string[];

  /**
   * Process audio file directly
   */
  abstract processFile(file: File, config?: SpeechRecognitionConfig): Promise<SpeechRecognitionResult[]>;

  /**
   * Process audio stream
   */
  abstract processStream(stream: NodeJS.ReadableStream, config?: SpeechRecognitionConfig): Promise<SpeechRecognitionResult[]>;

  /**
   * Validate configuration
   */
  protected validateConfig(config: SpeechRecognitionConfig): void {
    if (config.confidenceThreshold && (config.confidenceThreshold < 0 || config.confidenceThreshold > 1)) {
      throw new SpeechRecognitionError(
        SpeechRecognitionErrorType.INVALID_CONFIG,
        'Confidence threshold must be between 0 and 1'
      );
    }

    if (config.maxAlternatives && config.maxAlternatives < 1) {
      throw new SpeechRecognitionError(
        SpeechRecognitionErrorType.INVALID_CONFIG,
        'Max alternatives must be at least 1'
      );
    }

    if (config.sampleRate && config.sampleRate < 8000) {
      throw new SpeechRecognitionError(
        SpeechRecognitionErrorType.INVALID_CONFIG,
        'Sample rate must be at least 8000 Hz'
      );
    }
  }

  /**
   * Validate audio input configuration
   */
  protected validateAudioConfig(audioConfig: AudioInputConfig): void {
    if (!audioConfig.source) {
      throw new SpeechRecognitionError(
        SpeechRecognitionErrorType.INVALID_CONFIG,
        'Audio source must be specified'
      );
    }

    if (audioConfig.source === 'file' && !audioConfig.filePath) {
      throw new SpeechRecognitionError(
        SpeechRecognitionErrorType.INVALID_CONFIG,
        'File path must be specified for file source'
      );
    }

    if (audioConfig.source === 'stream' && !audioConfig.audioStream) {
      throw new SpeechRecognitionError(
        SpeechRecognitionErrorType.INVALID_CONFIG,
        'Audio stream must be specified for stream source'
      );
    }
  }

  /**
   * Emit error event with proper error handling
   */
  protected emitError(type: SpeechRecognitionErrorType, message: string, originalError?: Error): void {
    const error = new SpeechRecognitionError(type, message, originalError);
    this.emit('error', error);
  }

  /**
   * Emit result event with validation
   */
  protected emitResult(result: SpeechRecognitionResult): void {
    // Validate result
    if (!result.transcript) {
      return; // Skip empty results
    }

    // Apply confidence threshold if configured
    if (this.config.confidenceThreshold && result.confidence < this.config.confidenceThreshold) {
      return; // Skip low-confidence results
    }

    this.emit('result', result);
  }

  /**
   * Get default configuration merged with provided config
   */
  protected getConfig(config?: SpeechRecognitionConfig): SpeechRecognitionConfig {
    return {
      language: 'en-US',
      sampleRate: 16000,
      continuous: false,
      interimResults: false,
      maxAlternatives: 1,
      confidenceThreshold: 0.0,
      encoding: 'LINEAR16',
      ...this.config,
      ...config
    };
  }

  /**
   * Check if currently recording
   */
  public get isActive(): boolean {
    return this.isRecording;
  }

  /**
   * Set recording state
   */
  protected setRecordingState(recording: boolean): void {
    this.isRecording = recording;
  }

  /**
   * Clean up resources
   */
  public cleanup(): void {
    this.removeAllListeners();
    this.isRecording = false;
  }

  /**
   * Type-safe event emitter methods
   */
  public emit<K extends keyof SpeechRecognitionEvents>(
    event: K,
    ...args: Parameters<SpeechRecognitionEvents[K]>
  ): boolean {
    return super.emit(event, ...args);
  }

  public on<K extends keyof SpeechRecognitionEvents>(
    event: K,
    listener: SpeechRecognitionEvents[K]
  ): this {
    return super.on(event, listener);
  }

  public once<K extends keyof SpeechRecognitionEvents>(
    event: K,
    listener: SpeechRecognitionEvents[K]
  ): this {
    return super.once(event, listener);
  }

  public off<K extends keyof SpeechRecognitionEvents>(
    event: K,
    listener: SpeechRecognitionEvents[K]
  ): this {
    return super.off(event, listener);
  }
}

