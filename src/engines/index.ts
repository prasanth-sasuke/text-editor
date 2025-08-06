export { BaseSpeechRecognitionEngine } from './base-engine';
export { WebSpeechEngine } from './web-speech-engine';

// Engine factory function
import { BaseSpeechRecognitionEngine } from './base-engine';
import { WebSpeechEngine } from './web-speech-engine';
import { EngineConfig, SpeechRecognitionError, SpeechRecognitionErrorType } from '../types';

/**
 * Create a speech recognition engine based on configuration
 */
export function createEngine(config: EngineConfig): BaseSpeechRecognitionEngine {
  switch (config.engine) {
    case 'web-speech':
      return new WebSpeechEngine();
      
    default:
      throw new SpeechRecognitionError(
        SpeechRecognitionErrorType.INVALID_CONFIG,
        `Unsupported engine: ${config.engine}`
      );
  }
}

/**
 * Get available engines in current environment
 */
export function getAvailableEngines(): Array<EngineConfig['engine']> {
  const engines: Array<EngineConfig['engine']> = [];
  
  // Check Web Speech API
  if (new WebSpeechEngine().isAvailable()) {
    engines.push('web-speech');
  }
  
  return engines;
}

/**
 * Check if a specific engine is available
 */
export function isEngineAvailable(engineType: EngineConfig['engine']): boolean {
  try {
    const engine = createEngine({ engine: engineType });
    return engine.isAvailable();
  } catch {
    return false;
  }
}

/**
 * Get engine capabilities and features
 */
export interface EngineCapabilities {
  offline: boolean;
  streaming: boolean;
  fileProcessing: boolean;
  realtime: boolean;
  languages: string[];
  maxFileSize?: number;
  supportedFormats: string[];
}

export function getEngineCapabilities(engineType: EngineConfig['engine']): EngineCapabilities {
  switch (engineType) {
    case 'web-speech':
      return {
        offline: false,
        streaming: true,
        fileProcessing: false,
        realtime: true,
        languages: new WebSpeechEngine().getSupportedLanguages(),
        supportedFormats: ['microphone']
      };
      
    default:
      throw new Error(`Unknown engine: ${engineType}`);
  }
}

