import React, { useState, useRef } from 'react';
import { FileUploadProps } from '../types';
import { LanguageSelector } from './LanguageSelector';
import classNames from 'classnames';

export const FileUpload: React.FC<FileUploadProps> = ({
  className,
  onFileSelect,
  onConvert,
  onError,
  acceptedFormats = ['audio/*'],
  maxFileSize = 50 * 1024 * 1024, // 50MB
  showLanguageSelector = true,
  language = 'en-US',
  dragAndDrop = true,
  multiple = false,
  disabled = false,
  children,
  ...props
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(language);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    // Validate file size
    if (file.size > maxFileSize) {
      const error = `File size (${(file.size / 1024 / 1024).toFixed(2)}MB) exceeds maximum allowed size (${(maxFileSize / 1024 / 1024).toFixed(2)}MB)`;
      onError?.(error);
      return;
    }

    // Validate file type
    const isValidType = acceptedFormats.some(format => {
      if (format === 'audio/*') {
        return file.type.startsWith('audio/');
      }
      return file.type === format;
    });

    if (!isValidType) {
      const error = `File type ${file.type} is not supported. Please select an audio file.`;
      onError?.(error);
      return;
    }

    setSelectedFile(file);
    onFileSelect?.(file);
  };

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);

    const files = event.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleConvert = async () => {
    if (!selectedFile) return;

    setIsConverting(true);
    try {
      await onConvert?.(selectedFile, selectedLanguage);
    } catch (error) {
      onError?.(error instanceof Error ? error.message : 'Failed to convert file');
    } finally {
      setIsConverting(false);
    }
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleLanguageChange = (newLanguage: string) => {
    setSelectedLanguage(newLanguage);
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={classNames('file-upload', className)} {...props}>
      <div className="file-upload__header">
        <h3>📁 File Upload & Convert</h3>
        <p>Upload an audio file to convert speech to text</p>
      </div>

      <div className="file-upload__content">
        {showLanguageSelector && (
          <div className="file-upload__language">
            <LanguageSelector
              value={selectedLanguage}
              onChange={handleLanguageChange}
              disabled={disabled || isConverting}
            />
          </div>
        )}

        <div className="file-upload__upload-area">
          {dragAndDrop ? (
            <div
              className={classNames('file-upload__drop-zone', {
                'file-upload__drop-zone--drag-over': isDragOver,
                'file-upload__drop-zone--disabled': disabled
              })}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={!disabled ? openFileDialog : undefined}
            >
              <div className="file-upload__drop-zone-content">
                <div className="file-upload__icon">📁</div>
                <p className="file-upload__drop-text">
                  {isDragOver ? 'Drop your audio file here' : 'Click to select or drag & drop audio file'}
                </p>
                <p className="file-upload__drop-hint">
                  Supported formats: MP3, WAV, OGG, FLAC, M4A
                </p>
                <p className="file-upload__drop-hint">
                  Max size: {formatFileSize(maxFileSize)}
                </p>
              </div>
            </div>
          ) : (
            <div className="file-upload__input-wrapper">
              <input
                ref={fileInputRef}
                type="file"
                accept={acceptedFormats.join(',')}
                onChange={handleFileInputChange}
                disabled={disabled}
                multiple={multiple}
                className="file-upload__input"
              />
              <button
                onClick={openFileDialog}
                disabled={disabled}
                className="file-upload__select-button"
              >
                Select Audio File
              </button>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept={acceptedFormats.join(',')}
            onChange={handleFileInputChange}
            disabled={disabled}
            multiple={multiple}
            className="file-upload__hidden-input"
          />
        </div>

        {selectedFile && (
          <div className="file-upload__file-info">
            <div className="file-upload__file-details">
              <div className="file-upload__file-name">{selectedFile.name}</div>
              <div className="file-upload__file-size">{formatFileSize(selectedFile.size)}</div>
            </div>
            <button
              onClick={handleClearFile}
              disabled={isConverting}
              className="file-upload__clear-button"
            >
              ✕
            </button>
          </div>
        )}

        <div className="file-upload__controls">
          <button
            onClick={handleConvert}
            disabled={!selectedFile || disabled || isConverting}
            className="file-upload__convert-button"
          >
            {isConverting ? '🔄 Converting...' : '🔄 Convert File'}
          </button>
        </div>

        {children && (
          <div className="file-upload__children">
            {children}
          </div>
        )}
      </div>

    </div>
  );
}; 