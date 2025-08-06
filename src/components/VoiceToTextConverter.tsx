import React, { useState } from 'react';
import { VoiceToTextProvider } from './VoiceToTextProvider';
import { VoiceRecorder } from './VoiceRecorder';
import { FileUpload } from './FileUpload';
import { ResultsDisplay } from './ResultsDisplay';
import { SpeechRecognitionResult } from '../types';
import classNames from 'classnames';

interface VoiceToTextConverterProps {
  className?: string;
  showFileUpload?: boolean;
  showVoiceRecorder?: boolean;
  showResults?: boolean;
  defaultLanguage?: string;
  onResult?: (result: SpeechRecognitionResult) => void;
  onError?: (error: string) => void;
  onStart?: () => void;
  onStop?: () => void;
  children?: React.ReactNode;
}

export const VoiceToTextConverter: React.FC<VoiceToTextConverterProps> = ({
  className,
  showFileUpload = true,
  showVoiceRecorder = true,
  showResults = true,
  defaultLanguage = 'en-US',
  onResult,
  onError,
  onStart,
  onStop,
  children
}) => {
  const [activeTab, setActiveTab] = useState<'recorder' | 'upload'>('recorder');
  const [fileResults, setFileResults] = useState<SpeechRecognitionResult[]>([]);

  const handleFileConvert = async (file: File, _language: string) => {
    try {
      // For file conversion, we'll use a simple approach with Web Speech API
      // In a real implementation, you might want to use a different service
      // const audio = new Audio(URL.createObjectURL(file));
      
      // Note: This is a simplified implementation
      // Real file conversion would require a backend service or different approach
      console.log('File conversion not fully implemented in this demo');
      
      // For demo purposes, we'll create a mock result
      const mockResult: SpeechRecognitionResult = {
        transcript: `Converted audio file: ${file.name}`,
        confidence: 0.95,
        isFinal: true,
        timestamp: { start: Date.now(), end: Date.now() }
      };
      
      setFileResults([mockResult]);
      onResult?.(mockResult);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to convert file';
      onError?.(errorMessage);
    }
  };

  const handleFileError = (error: string) => {
    onError?.(error);
  };

  return (
    <VoiceToTextProvider
      options={{
        defaultRecognitionConfig: {
          language: defaultLanguage,
          continuous: true,
          interimResults: true
        }
      }}
      onResult={onResult}
      onError={onError}
      onStart={onStart}
      onStop={onStop}
    >
      <div className={classNames('voice-to-text-converter', className)}>
        <div className="voice-to-text-converter__header">
          <h1>🎤 Voice-to-Text Converter</h1>
          <p>Convert speech to text in real-time or from audio files</p>
        </div>

        <div className="voice-to-text-converter__content">
          {showFileUpload && showVoiceRecorder && (
            <div className="voice-to-text-converter__tabs">
              <button
                onClick={() => setActiveTab('recorder')}
                className={classNames('voice-to-text-converter__tab', {
                  'voice-to-text-converter__tab--active': activeTab === 'recorder'
                })}
              >
                🎙️ Voice Recorder
              </button>
              <button
                onClick={() => setActiveTab('upload')}
                className={classNames('voice-to-text-converter__tab', {
                  'voice-to-text-converter__tab--active': activeTab === 'upload'
                })}
              >
                📁 File Upload
              </button>
            </div>
          )}

          <div className="voice-to-text-converter__main">
            {showVoiceRecorder && (activeTab === 'recorder' || !showFileUpload) && (
              <VoiceRecorder
                showResults={false}
                onResult={onResult}
                onError={onError}
                onStart={onStart}
                onStop={onStop}
              />
            )}

            {showFileUpload && (activeTab === 'upload' || !showVoiceRecorder) && (
              <FileUpload
                onConvert={handleFileConvert}
                onError={handleFileError}
                language={defaultLanguage}
              />
            )}
          </div>

          {showResults && (
            <div className="voice-to-text-converter__results">
              <ResultsDisplay
                results={fileResults}
                showClearButton={true}
                onClear={() => setFileResults([])}
              />
            </div>
          )}

          {children && (
            <div className="voice-to-text-converter__children">
              {children}
            </div>
          )}
        </div>
      </div>
    </VoiceToTextProvider>
  );
};

