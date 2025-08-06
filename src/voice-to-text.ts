import { EventEmitter } from 'events';
import {
  VoiceToTextOptions,
  SpeechRecognitionConfig,
  SpeechRecognitionResult,
  AudioInputConfig,
  EngineConfig,
  MicrophoneOptions,
  SpeechRecognitionError,
  SpeechRecognitionErrorType,
  SpeechRecognitionEvents,
  BrowserSupport
} from './types';
import { 
  createEngine, 
  getAvailableEngines, 
  isEngineAvailable, 
  getEngineCapabilities,
  BaseSpeechRecognitionEngine 
} from './engines';
import { validateAudioFile } from './utils/audio';

/**
 * Main VoiceToText converter class
 */
export class VoiceToText extends EventEmitter {
  private options: VoiceToTextOptions;
  private currentEngine: BaseSpeechRecognitionEngine | null = null;
  private isInitialized = false;

  constructor(options: VoiceToTextOptions = {}) {
    super();
    
    this.options = {
      enableFallback: true,
      enginePriority: ['web-speech', 'vosk', 'google-cloud'],
      debug: false,
      ...options
    };

    if (this.options.debug) {
      console.log('VoiceToText initialized with options:', this.options);
    }
  }

  /**
   * Initialize the voice-to-text converter
   */
  public async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      // Select and initialize the best available engine
      const engine = await this.selectEngine();
      if (!engine) {
        throw new Error('No speech recognition engines are available');
      }

      this.currentEngine = engine;
      this.setupEngineEvents();
      this.isInitialized = true;

      if (this.options.debug) {
        console.log('VoiceToText initialized successfully');
      }

    } catch (error) {
      throw new Error(`Failed to initialize VoiceToText: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Convert speech from microphone to text
   */
  public async fromMicrophone(options: MicrophoneOptions = {}): Promise<void> {
    await this.ensureInitialized();

    const audioConfig: AudioInputConfig = {
      source: 'microphone',
      duration: options.duration,
      deviceId: options.deviceId
    };

    const recognitionConfig: SpeechRecognitionConfig = {
      sampleRate: options.sampleRate || this.options.defaultRecognitionConfig?.sampleRate,
      continuous: true,
      interimResults: true,
      ...this.options.defaultRecognitionConfig
    };

    await this.currentEngine!.start(audioConfig, recognitionConfig);
  }

  /**
   * Convert speech from audio file to text
   */
  public async fromFile(file: File, config?: SpeechRecognitionConfig): Promise<SpeechRecognitionResult[]> {
    await this.ensureInitialized();

    try {
      validateAudioFile(file);
      
      const mergedConfig = {
        ...this.options.defaultRecognitionConfig,
        ...config
      };

      return await this.currentEngine!.processFile(file, mergedConfig);

    } catch (error) {
      throw new Error(`Failed to process file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Convert speech from audio stream to text
   */
  public async fromStream(stream: NodeJS.ReadableStream, config?: SpeechRecognitionConfig): Promise<SpeechRecognitionResult[]> {
    await this.ensureInitialized();

    try {
      const mergedConfig = {
        ...this.options.defaultRecognitionConfig,
        ...config
      };

      return await this.currentEngine!.processStream(stream, mergedConfig);

    } catch (error) {
      throw new Error(`Failed to process stream: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Start continuous speech recognition
   */
  public async startListening(audioConfig: AudioInputConfig, config?: SpeechRecognitionConfig): Promise<void> {
    await this.ensureInitialized();

    const mergedConfig = {
      continuous: true,
      interimResults: true,
      ...this.options.defaultRecognitionConfig,
      ...config
    };

    await this.currentEngine!.start(audioConfig, mergedConfig);
  }

  /**
   * Stop speech recognition
   */
  public async stopListening(): Promise<void> {
    if (this.currentEngine && this.currentEngine.isActive) {
      await this.currentEngine.stop();
    }
  }

  /**
   * Abort speech recognition
   */
  public async abort(): Promise<void> {
    if (this.currentEngine) {
      await this.currentEngine.abort();
    }
  }

  /**
   * Check if currently listening/recording
   */
  public get isListening(): boolean {
    return this.currentEngine?.isActive || false;
  }

  /**
   * Get current engine information
   */
  public getCurrentEngine(): { type: string; available: boolean; capabilities: any } | null {
    if (!this.currentEngine) {
      return null;
    }

    // Determine engine type (simplified approach)
    const engineType = this.currentEngine.constructor.name.toLowerCase().replace('engine', '');
    
    return {
      type: engineType,
      available: this.currentEngine.isAvailable(),
      capabilities: getEngineCapabilities(engineType as EngineConfig['engine'])
    };
  }

  /**
   * Switch to a different engine
   */
  public async switchEngine(engineConfig: EngineConfig): Promise<void> {
    if (this.currentEngine?.isActive) {
      await this.currentEngine.stop();
    }

    try {
      const newEngine = createEngine(engineConfig);
      
      if (!newEngine.isAvailable()) {
        throw new Error(`Engine ${engineConfig.engine} is not available`);
      }

      this.currentEngine = newEngine;
      this.setupEngineEvents();

      if (this.options.debug) {
        console.log(`Switched to engine: ${engineConfig.engine}`);
      }

    } catch (error) {
      throw new Error(`Failed to switch engine: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get available engines in current environment
   */
  public static getAvailableEngines(): Array<EngineConfig['engine']> {
    return getAvailableEngines();
  }

  /**
   * Check if a specific engine is available
   */
  public static isEngineAvailable(engineType: EngineConfig['engine']): boolean {
    return isEngineAvailable(engineType);
  }

  /**
   * Get engine capabilities
   */
  public static getEngineCapabilities(engineType: EngineConfig['engine']): any {
    return getEngineCapabilities(engineType);
  }

  /**
   * Get browser support information
   */
  public static getBrowserSupport(): BrowserSupport {
    if (typeof window === 'undefined') {
      return {
        webSpeechAPI: false,
        mediaRecorder: false,
        getUserMedia: false,
        browser: { name: 'Node.js', version: process.version }
      };
    }

    const webSpeechAPI = !!(window.SpeechRecognition || (window as any).webkitSpeechRecognition);
    const mediaRecorder = !!window.MediaRecorder;
    const getUserMedia = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

    // Simple browser detection
    const userAgent = navigator.userAgent;
    let browserName = 'Unknown';
    let browserVersion = 'Unknown';

    if (userAgent.includes('Chrome')) {
      browserName = 'Chrome';
      const match = userAgent.match(/Chrome\/(\d+)/);
      browserVersion = match ? match[1] : 'Unknown';
    } else if (userAgent.includes('Firefox')) {
      browserName = 'Firefox';
      const match = userAgent.match(/Firefox\/(\d+)/);
      browserVersion = match ? match[1] : 'Unknown';
    } else if (userAgent.includes('Safari')) {
      browserName = 'Safari';
      const match = userAgent.match(/Version\/(\d+)/);
      browserVersion = match ? match[1] : 'Unknown';
    } else if (userAgent.includes('Edge')) {
      browserName = 'Edge';
      const match = userAgent.match(/Edge\/(\d+)/);
      browserVersion = match ? match[1] : 'Unknown';
    }

    return {
      webSpeechAPI,
      mediaRecorder,
      getUserMedia,
      browser: { name: browserName, version: browserVersion }
    };
  }

  /**
   * Create a quick instance for one-time use
   */
  public static async quickTranscribe(
    source: File | NodeJS.ReadableStream | 'microphone',
    options: {
      engine?: EngineConfig['engine'];
      duration?: number;
      language?: string;
      config?: SpeechRecognitionConfig;
    } = {}
  ): Promise<SpeechRecognitionResult[]> {
    const converter = new VoiceToText({
      defaultEngine: options.engine ? { engine: options.engine } : undefined,
      defaultRecognitionConfig: {
        language: options.language,
        ...options.config
      }
    });

    await converter.initialize();

    try {
      if (source === 'microphone') {
        return new Promise((resolve, reject) => {
          const results: SpeechRecognitionResult[] = [];
          
          converter.on('result', (result: SpeechRecognitionResult) => {
            if (result.isFinal) {
              results.push(result);
            }
          });

          converter.on('end', () => resolve(results));
          converter.on('error', reject);

          converter.fromMicrophone({ duration: options.duration || 5000 }).catch(reject);
        });
      } else if (source instanceof File) {
        return await converter.fromFile(source, options.config);
      } else {
        return await converter.fromStream(source, options.config);
      }
    } finally {
      await converter.cleanup();
    }
  }

  /**
   * Clean up resources
   */
  public async cleanup(): Promise<void> {
    if (this.currentEngine) {
      if (this.currentEngine.isActive) {
        await this.currentEngine.abort();
      }
      this.currentEngine.removeAllListeners();
    }
    
    this.removeAllListeners();
    this.isInitialized = false;
    this.currentEngine = null;
  }

  /**
   * Ensure the converter is initialized
   */
  private async ensureInitialized(): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }
  }

  /**
   * Select the best available engine
   */
  private async selectEngine(): Promise<BaseSpeechRecognitionEngine | null> {
    // If a default engine is specified, try it first
    if (this.options.defaultEngine) {
      try {
        const engine = createEngine(this.options.defaultEngine);
        if (engine.isAvailable()) {
          return engine;
        }
      } catch (error) {
        if (this.options.debug) {
          console.warn(`Default engine ${this.options.defaultEngine.engine} failed:`, error);
        }
      }
    }

    // Try engines in priority order
    const availableEngines = getAvailableEngines();
    const enginePriority = this.options.enginePriority || ['web-speech', 'vosk', 'google-cloud'];

    for (const engineType of enginePriority) {
      if (availableEngines.includes(engineType)) {
        try {
          const engineConfig: EngineConfig = { engine: engineType };
          
          // Add default configuration for specific engines
          if (engineType === 'google-cloud' && this.options.defaultEngine?.apiKey) {
            engineConfig.apiKey = this.options.defaultEngine.apiKey;
            engineConfig.projectId = this.options.defaultEngine.projectId;
          } else if (engineType === 'vosk' && this.options.defaultEngine?.modelPath) {
            engineConfig.modelPath = this.options.defaultEngine.modelPath;
          }

          const engine = createEngine(engineConfig);
          if (engine.isAvailable()) {
            if (this.options.debug) {
              console.log(`Selected engine: ${engineType}`);
            }
            return engine;
          }
        } catch (error) {
          if (this.options.debug) {
            console.warn(`Engine ${engineType} failed:`, error);
          }
        }
      }
    }

    return null;
  }

  /**
   * Set up event forwarding from engine to main class
   */
  private setupEngineEvents(): void {
    if (!this.currentEngine) {
      return;
    }

    // Forward all events from engine
    this.currentEngine.on('start', () => this.emit('start'));
    this.currentEngine.on('end', () => this.emit('end'));
    this.currentEngine.on('result', (result: SpeechRecognitionResult) => this.emit('result', result));
    this.currentEngine.on('error', (error: SpeechRecognitionError) => {
      if (this.options.enableFallback && !this.isListening) {
        this.handleEngineFallback(error).catch(fallbackError => {
          this.emit('error', fallbackError);
        });
      } else {
        this.emit('error', error);
      }
    });
    this.currentEngine.on('audiostart', () => this.emit('audiostart'));
    this.currentEngine.on('audioend', () => this.emit('audioend'));
    this.currentEngine.on('soundstart', () => this.emit('soundstart'));
    this.currentEngine.on('soundend', () => this.emit('soundend'));
    this.currentEngine.on('speechstart', () => this.emit('speechstart'));
    this.currentEngine.on('speechend', () => this.emit('speechend'));
  }

  /**
   * Handle engine fallback on error
   */
  private async handleEngineFallback(error: SpeechRecognitionError): Promise<void> {
    if (this.options.debug) {
      console.log('Attempting engine fallback due to error:', error.message);
    }

    const currentEngineType = this.getCurrentEngine()?.type;
    const availableEngines = getAvailableEngines();
    const remainingEngines = availableEngines.filter(engine => engine !== currentEngineType);

    for (const engineType of remainingEngines) {
      try {
        await this.switchEngine({ engine: engineType });
        if (this.options.debug) {
          console.log(`Successfully switched to fallback engine: ${engineType}`);
        }
        return;
      } catch (fallbackError) {
        if (this.options.debug) {
          console.warn(`Fallback engine ${engineType} also failed:`, fallbackError);
        }
      }
    }

    throw new SpeechRecognitionError(
      SpeechRecognitionErrorType.ENGINE_ERROR,
      `All engines failed. Original error: ${error.message}`,
      error
    );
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

