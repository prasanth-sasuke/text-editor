import { useCallback } from 'react';
import { useVoiceToText } from './useVoiceToText';
// import { SpeechRecognitionConfig } from '../types';

interface UseVoiceRecorderOptions {
  language?: string;
  continuous?: boolean;
  interimResults?: boolean;
  onResult?: (result: any) => void;
  onError?: (error: string) => void;
  onStart?: () => void;
  onStop?: () => void;
}

interface UseVoiceRecorderReturn {
  // State
  isInitialized: boolean;
  isRecording: boolean;
  isProcessing: boolean;
  results: any[];
  error: string | null;
  
  // Actions
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<void>;
  clearResults: () => void;
  clearError: () => void;
}

export const useVoiceRecorder = (options: UseVoiceRecorderOptions = {}): UseVoiceRecorderReturn => {
  const {
    language = 'en-US',
    continuous = true,
    interimResults = true,
    onResult,
    onError,
    onStart,
    onStop
  } = options;

  const voiceToText = useVoiceToText({
    defaultRecognitionConfig: {
      language,
      continuous,
      interimResults
    },
    onResult,
    onError,
    onStart,
    onStop
  });

  const startRecording = useCallback(async () => {
    await voiceToText.startRecording({
      language,
      continuous,
      interimResults
    });
  }, [voiceToText, language, continuous, interimResults]);

  const stopRecording = useCallback(async () => {
    await voiceToText.stopRecording();
  }, [voiceToText]);

  return {
    isInitialized: voiceToText.isInitialized,
    isRecording: voiceToText.isRecording,
    isProcessing: voiceToText.isProcessing,
    results: voiceToText.results,
    error: voiceToText.error,
    startRecording,
    stopRecording,
    clearResults: voiceToText.clearResults,
    clearError: voiceToText.clearError
  };
}; 