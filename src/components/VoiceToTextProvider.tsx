import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { WebSpeechEngine } from '../engines/web-speech-engine';
import {
  VoiceToTextOptions,
  SpeechRecognitionConfig,
  SpeechRecognitionResult,
  BrowserSupport
} from '../types';
import { getBrowserSupport } from '../utils/browser';

interface VoiceToTextContextType {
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

const VoiceToTextContext = createContext<VoiceToTextContextType | null>(null);

interface VoiceToTextProviderProps {
  children: ReactNode;
  options?: VoiceToTextOptions;
  onResult?: (result: SpeechRecognitionResult) => void;
  onError?: (error: string) => void;
  onStart?: () => void;
  onStop?: () => void;
}

export const VoiceToTextProvider: React.FC<VoiceToTextProviderProps> = ({
  children,
  options = {},
  onResult,
  onError,
  onStart,
  onStop
}) => {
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
          onResult?.(result);
        });

        speechEngine.on('error', (error: any) => {
          const errorMessage = error.message || 'Speech recognition error';
          setError(errorMessage);
          onError?.(errorMessage);
        });

        speechEngine.on('start', () => {
          setIsRecording(true);
          onStart?.();
        });

        speechEngine.on('end', () => {
          setIsRecording(false);
          onStop?.();
        });

        setEngine(speechEngine);
        setIsInitialized(true);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to initialize voice recognition';
        setError(errorMessage);
        onError?.(errorMessage);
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

  const startRecording = async (recordingOptions?: Partial<SpeechRecognitionConfig>) => {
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
      onError?.(errorMessage);
      throw err;
    } finally {
      setIsProcessing(false);
    }
  };

  const stopRecording = async () => {
    if (!engine) {
      throw new Error('Voice recognition not initialized');
    }

    try {
      setIsProcessing(true);
      await engine.stopListening();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to stop recording';
      setError(errorMessage);
      onError?.(errorMessage);
      throw err;
    } finally {
      setIsProcessing(false);
    }
  };

  const clearResults = () => {
    setResults([]);
  };

  const clearError = () => {
    setError(null);
  };

  const updateConfig = (newConfig: Partial<VoiceToTextOptions>) => {
    setConfig(prev => ({ ...prev, ...newConfig }));
  };

  const getConfig = () => config;

  const contextValue: VoiceToTextContextType = {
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

  return (
    <VoiceToTextContext.Provider value={contextValue}>
      {children}
    </VoiceToTextContext.Provider>
  );
};

export const useVoiceToTextContext = (): VoiceToTextContextType => {
  const context = useContext(VoiceToTextContext);
  if (!context) {
    throw new Error('useVoiceToTextContext must be used within a VoiceToTextProvider');
  }
  return context;
}; 