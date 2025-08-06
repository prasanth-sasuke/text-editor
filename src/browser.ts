// Browser-specific entry point for React components
// This file exports React components and hooks optimized for browser use

// React Components
export { VoiceToTextProvider, useVoiceToTextContext } from './components/VoiceToTextProvider';
export { VoiceRecorder } from './components/VoiceRecorder';
export { FileUpload } from './components/FileUpload';
export { VoiceToTextConverter } from './components/VoiceToTextConverter';
export { ResultsDisplay } from './components/ResultsDisplay';
export { LanguageSelector } from './components/LanguageSelector';
export { RecordingControls } from './components/RecordingControls';

// React Hooks
export { useVoiceToText } from './hooks/useVoiceToText';
export { useVoiceRecorder } from './hooks/useVoiceRecorder';
export { useFileUpload } from './hooks/useFileUpload';
export { useSpeechRecognition } from './hooks/useSpeechRecognition';

// Types and interfaces
export * from './types';

// Browser-compatible utilities
export { getBrowserSupport, getAudioDevices, requestMicrophonePermission } from './utils/browser';
export { isSupportedAudioFormat, SUPPORTED_AUDIO_FORMATS } from './utils/audio';

// Import components for window attachment
import { VoiceToTextConverter } from './components/VoiceToTextConverter';
import { VoiceRecorder } from './components/VoiceRecorder';
import { FileUpload } from './components/FileUpload';
import { useVoiceToText } from './hooks/useVoiceToText';
import { useVoiceRecorder } from './hooks/useVoiceRecorder';
import { getBrowserSupport, getAudioDevices, requestMicrophonePermission } from './utils/browser';

// Default export for convenience
export default VoiceToTextConverter;

// Browser-specific utility functions
/**
 * Check browser capabilities for speech recognition
 * @returns Browser support information
 */
export function checkBrowserSupport() {
  return getBrowserSupport();
}

// Version information
export const VERSION = '1.0.0';

// Browser-specific type exports
export type {
  SpeechRecognitionConfig,
  SpeechRecognitionResult,
  MicrophoneOptions,
  BrowserSupport,
  SpeechRecognitionError,
  SpeechRecognitionErrorType,
  VoiceRecorderProps,
  FileUploadProps,
  ResultsDisplayProps,
  LanguageSelectorProps,
  RecordingControlsProps
} from './types';

// Global type declarations for better TypeScript support in browser
declare global {
  interface Window {
    ReactVoiceToText: {
      VoiceToTextConverter: typeof VoiceToTextConverter;
      VoiceRecorder: typeof VoiceRecorder;
      FileUpload: typeof FileUpload;
      useVoiceToText: typeof useVoiceToText;
      useVoiceRecorder: typeof useVoiceRecorder;
      checkBrowserSupport: typeof checkBrowserSupport;
      getAudioDevices: typeof getAudioDevices;
      requestMicrophonePermission: typeof requestMicrophonePermission;
    };
  }
}

// Auto-attach to window in browser environment
if (typeof window !== 'undefined') {
  window.ReactVoiceToText = {
    VoiceToTextConverter,
    VoiceRecorder,
    FileUpload,
    useVoiceToText,
    useVoiceRecorder,
    checkBrowserSupport,
    getAudioDevices,
    requestMicrophonePermission
  };
}

