import React, { useState } from 'react';
import { useVoiceToTextContext } from './VoiceToTextProvider';
import { LanguageSelector } from './LanguageSelector';
import { RecordingControls } from './RecordingControls';
import { ResultsDisplay } from './ResultsDisplay';
import { VoiceRecorderProps } from '../types';
import classNames from 'classnames';

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  className,
  showLanguageSelector = true,
  showResults = true,
  showControls = true,
  language = 'en-US',
  continuous = true,
  interimResults = true,
  onResult: _onResult,
  onError,
  onStart,
  onStop,
  children,
  ...props
}) => {
  const {
    isInitialized,
    isRecording,
    isProcessing,
    results,
    error,
    startRecording,
    stopRecording,
    clearResults,
    clearError
  } = useVoiceToTextContext();

  const [selectedLanguage, setSelectedLanguage] = useState(language);

  const handleStartRecording = async () => {
    try {
      await startRecording({
        language: selectedLanguage,
        continuous,
        interimResults
      });
      onStart?.();
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Failed to start recording');
    }
  };

  const handleStopRecording = async () => {
    try {
      await stopRecording();
      onStop?.();
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Failed to stop recording');
    }
  };

  const handleLanguageChange = (newLanguage: string) => {
    setSelectedLanguage(newLanguage);
  };

  const handleClearResults = () => {
    clearResults();
  };

  const handleClearError = () => {
    clearError();
  };

  if (!isInitialized) {
    return (
      <div className={classNames('voice-recorder', 'voice-recorder--loading', className)} {...props}>
        <div className="voice-recorder__status">
          <div className="voice-recorder__loading-spinner"></div>
          <p>Initializing voice recognition...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={classNames('voice-recorder', 'voice-recorder--error', className)} {...props}>
        <div className="voice-recorder__error">
          <h3>❌ Error</h3>
          <p>{error}</p>
          <button 
            onClick={handleClearError}
            className="voice-recorder__error-button"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={classNames('voice-recorder', className)} {...props}>
      <div className="voice-recorder__header">
        <h2>🎤 Voice Recorder</h2>
        <p>Record your voice and see real-time transcription</p>
      </div>

      <div className="voice-recorder__content">
        {showLanguageSelector && (
          <div className="voice-recorder__language">
            <LanguageSelector
              value={selectedLanguage}
              onChange={handleLanguageChange}
              disabled={isRecording || isProcessing}
            />
          </div>
        )}

        {showControls && (
          <div className="voice-recorder__controls">
            <RecordingControls
              isRecording={isRecording}
              isProcessing={isProcessing}
              onStart={handleStartRecording}
              onStop={handleStopRecording}
              disabled={!isInitialized}
            />
          </div>
        )}

        {showResults && (
          <div className="voice-recorder__results">
            <ResultsDisplay
              results={results}
              error={error}
              onClear={handleClearResults}
              showClearButton={results.length > 0}
            />
          </div>
        )}

        {children && (
          <div className="voice-recorder__children">
            {children}
          </div>
        )}
      </div>
    </div>
  );
};

