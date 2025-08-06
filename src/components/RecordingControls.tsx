import React from 'react';
import { RecordingControlsProps } from '../types';
import classNames from 'classnames';

export const RecordingControls: React.FC<RecordingControlsProps> = ({
  isRecording,
  isProcessing,
  onStart,
  onStop,
  disabled = false,
  className,
  showStatus = true,
  startText = '🎤 Start Recording',
  stopText = '⏹️ Stop Recording',
  processingText = '🔄 Processing...',
  ...props
}) => {
  const handleStart = () => {
    if (!disabled && !isRecording && !isProcessing) {
      onStart?.();
    }
  };

  const handleStop = () => {
    if (!disabled && isRecording && !isProcessing) {
      onStop?.();
    }
  };

  const getStatusText = () => {
    if (isProcessing) return processingText;
    if (isRecording) return '🔴 Recording...';
    return 'Ready to record';
  };

  const getStatusColor = () => {
    if (isProcessing) return '#f39c12';
    if (isRecording) return '#e74c3c';
    return '#27ae60';
  };

  return (
    <div className={classNames('recording-controls', className)} {...props}>
      <div className="recording-controls__buttons">
        {!isRecording ? (
          <button
            onClick={handleStart}
            disabled={disabled || isProcessing}
            className={classNames('recording-controls__button', 'recording-controls__button--start', {
              'recording-controls__button--disabled': disabled || isProcessing
            })}
          >
            {startText}
          </button>
        ) : (
          <button
            onClick={handleStop}
            disabled={disabled || isProcessing}
            className={classNames('recording-controls__button', 'recording-controls__button--stop', {
              'recording-controls__button--disabled': disabled || isProcessing
            })}
          >
            {stopText}
          </button>
        )}
      </div>

      {showStatus && (
        <div className="recording-controls__status">
          <div 
            className="recording-controls__status-indicator"
            style={{ backgroundColor: getStatusColor() }}
          />
          <span className="recording-controls__status-text">
            {getStatusText()}
          </span>
        </div>
      )}

    </div>
  );
}; 