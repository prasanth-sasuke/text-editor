// React Voice-to-Text Package - Main Entry Point
// This package provides React components and hooks for voice-to-text functionality

// Core React components
export { VoiceToTextProvider } from './components/VoiceToTextProvider';
export { VoiceRecorder } from './components/VoiceRecorder';
export { FileUpload } from './components/FileUpload';
export { VoiceToTextConverter } from './components/VoiceToTextConverter';
export { ResultsDisplay } from './components/ResultsDisplay';
export { LanguageSelector } from './components/LanguageSelector';
export { RecordingControls } from './components/RecordingControls';

// React hooks
export { useVoiceToText } from './hooks/useVoiceToText';
export { useVoiceRecorder } from './hooks/useVoiceRecorder';
export { useFileUpload } from './hooks/useFileUpload';
export { useSpeechRecognition } from './hooks/useSpeechRecognition';

// Core utilities and types
export * from './types';
export * from './utils/audio';
export * from './utils/browser';
export * from './utils/recognition';

// Core engine (Web Speech API only for browser)
export { WebSpeechEngine } from './engines/web-speech-engine';

// Default export for convenience
import { VoiceToTextProvider } from './components/VoiceToTextProvider';
export default VoiceToTextProvider;

// Version information
export const VERSION = '1.0.0';

// Re-export commonly used types for convenience
export type {
  VoiceToTextOptions,
  SpeechRecognitionConfig,
  SpeechRecognitionResult,
  AudioInputConfig,
  MicrophoneOptions,
  BrowserSupport,
  VoiceRecorderProps,
  FileUploadProps,
  ResultsDisplayProps,
  LanguageSelectorProps,
  RecordingControlsProps
} from './types';

