import { useState, useEffect, useCallback } from 'react';
import { WebSpeechEngine } from '../engines/web-speech-engine';
import {
  SpeechRecognitionConfig,
  SpeechRecognitionResult,
  VoiceToTextOptions,
  BrowserSupport
} from '../types';
import { getBrowserSupport } from '../utils/browser';

interface UseVoiceToTextOptions extends VoiceToTextOptions {
  onResult?: (result: SpeechRecognitionResult) => void;
  onError?: (error: string) => void;
  onStart?: () => void;
  onStop?: () => void;
}

interface UseVoiceToTextReturn {
  // State
  isInitialized: boolean;
  isRecording: boolean;
  isProcessing: boolean;
  results: SpeechRecognitionResult[];
  error: string | null;
  browserSupport: BrowserSupport | null;
  
  // Actions
  startRecording: (options?: Partial<SpeechRecognitionConfig>) => Promise<void>;
  stopRecording: () => Promise<void>;
  clearResults: () => void;
  clearError: () => void;
  
  // Configuration
  updateConfig: (config: Partial<VoiceToTextOptions>) => void;
  getConfig: () => VoiceToTextOptions;
}

export const useVoiceToText = (options: UseVoiceToTextOptions = {}): UseVoiceToTextReturn => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<SpeechRecognitionResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [browserSupport, setBrowserSupport] = useState<BrowserSupport | null>(null);
  const [config, setConfig] = useState<VoiceToTextOptions>({
    defaultRecognitionConfig: {
      language: 'en-US',
      continuous: true,
      interimResults: true
    },
    debug: false,
    ...options
  });
  
  const [engine, setEngine] = useState<WebSpeechEngine | null>(null);

  // Initialize the engine
  useEffect(() => {
    const initialize = async () => {
      try {
        // Check browser support
        const support = getBrowserSupport();
        setBrowserSupport(support);
        
        if (!support.webSpeechAPI) {
          throw new Error('Speech recognition is not supported in this browser');
        }

        // Initialize Web Speech engine
        const speechEngine = new WebSpeechEngine();
        await speechEngine.initialize(config.defaultRecognitionConfig);
        
        // Set up event listeners
        speechEngine.on('result', (result: SpeechRecognitionResult) => {
          setResults(prev => [...prev, result]);
          options.onResult?.(result);
        });

        speechEngine.on('error', (error: any) => {
          const errorMessage = error.message || 'Speech recognition error';
          setError(errorMessage);
          options.onError?.(errorMessage);
        });

        speechEngine.on('start', () => {
          setIsRecording(true);
          options.onStart?.();
        });

        speechEngine.on('end', () => {
          setIsRecording(false);
          options.onStop?.();
        });

        setEngine(speechEngine);
        setIsInitialized(true);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to initialize voice recognition';
        setError(errorMessage);
        options.onError?.(errorMessage);
      }
    };

    initialize();

    // Cleanup
    return () => {
      if (engine) {
        engine.cleanup();
      }
    };
  }, []);

  const startRecording = useCallback(async (recordingOptions?: Partial<SpeechRecognitionConfig>) => {
    if (!engine || !isInitialized) {
      throw new Error('Voice recognition not initialized');
    }

    try {
      setIsProcessing(true);
      setError(null);
      setResults([]);
      
      const finalConfig = {
        ...config.defaultRecognitionConfig,
        ...recordingOptions
      };
      
      await engine.startListening(finalConfig);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to start recording';
      setError(errorMessage);
      options.onError?.(errorMessage);
      throw err;
    } finally {
      setIsProcessing(false);
    }
  }, [engine, isInitialized, config.defaultRecognitionConfig, options]);

  const stopRecording = useCallback(async () => {
    if (!engine) {
      throw new Error('Voice recognition not initialized');
    }

    try {
      setIsProcessing(true);
      await engine.stopListening();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to stop recording';
      setError(errorMessage);
      options.onError?.(errorMessage);
      throw err;
    } finally {
      setIsProcessing(false);
    }
  }, [engine, options]);

  const clearResults = useCallback(() => {
    setResults([]);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const updateConfig = useCallback((newConfig: Partial<VoiceToTextOptions>) => {
    setConfig(prev => ({ ...prev, ...newConfig }));
  }, []);

  const getConfig = useCallback(() => config, [config]);

  return {
    isInitialized,
    isRecording,
    isProcessing,
    results,
    error,
    browserSupport,
    startRecording,
    stopRecording,
    clearResults,
    clearError,
    updateConfig,
    getConfig
  };
}; 