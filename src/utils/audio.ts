/**
 * Supported audio file formats
 */
export const SUPPORTED_AUDIO_FORMATS = ['.wav', '.mp3', '.ogg', '.flac', '.m4a'];

/**
 * Check if a file is a supported audio format
 */
export function isSupportedAudioFormat(filePath: string): boolean {
  const ext = getFileExtension(filePath).toLowerCase();
  return SUPPORTED_AUDIO_FORMATS.includes(ext);
}

/**
 * Get file extension from file path or name
 */
function getFileExtension(filePath: string): string {
  const lastDotIndex = filePath.lastIndexOf('.');
  return lastDotIndex !== -1 ? filePath.substring(lastDotIndex) : '';
}

/**
 * Validate audio file format (browser version)
 */
export function validateAudioFile(file: File): void {
  if (!isSupportedAudioFormat(file.name)) {
    throw new Error(`Unsupported audio format. Supported formats: ${SUPPORTED_AUDIO_FORMATS.join(', ')}`);
  }
}

/**
 * Get audio file information (browser version)
 */
export interface AudioFileInfo {
  size: number;
  format: string;
  name: string;
  type: string;
  lastModified: number;
}

export function getAudioFileInfo(file: File): AudioFileInfo {
  validateAudioFile(file);
  
  const format = getFileExtension(file.name).toLowerCase().substring(1);
  
  return {
    size: file.size,
    format,
    name: file.name,
    type: file.type,
    lastModified: file.lastModified
  };
}

/**
 * Convert audio buffer to WAV format (simplified implementation)
 */
export function bufferToWav(buffer: ArrayBuffer, sampleRate: number = 16000, channels: number = 1): ArrayBuffer {
  const length = buffer.byteLength;
  const arrayBuffer = new ArrayBuffer(44 + length);
  const view = new DataView(arrayBuffer);
  
  // WAV header
  const writeString = (offset: number, string: string): void => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };
  
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + length, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * channels * 2, true);
  view.setUint16(32, channels * 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, length, true);
  
  // Copy audio data
  const uint8Array = new Uint8Array(arrayBuffer);
  uint8Array.set(new Uint8Array(buffer), 44);
  
  return arrayBuffer;
}

/**
 * Normalize audio volume
 */
export function normalizeAudio(buffer: ArrayBuffer, targetVolume: number = 0.8): ArrayBuffer {
  const samples = new Int16Array(buffer);
  
  // Find peak amplitude
  let peak = 0;
  for (let i = 0; i < samples.length; i++) {
    const abs = Math.abs(samples[i]);
    if (abs > peak) peak = abs;
  }
  
  if (peak === 0) return buffer;
  
  // Calculate normalization factor
  const factor = (targetVolume * 32767) / peak;
  
  // Apply normalization
  for (let i = 0; i < samples.length; i++) {
    samples[i] = Math.round(samples[i] * factor);
  }
  
  return samples.buffer;
}

/**
 * Detect silence in audio buffer
 */
export function detectSilence(buffer: ArrayBuffer, threshold: number = 500): boolean {
  const samples = new Int16Array(buffer);
  
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    sum += Math.abs(samples[i]);
  }
  
  const average = sum / samples.length;
  return average < threshold;
}

/**
 * Split audio buffer into chunks
 */
export function chunkAudioBuffer(buffer: ArrayBuffer, chunkSize: number): ArrayBuffer[] {
  const chunks: ArrayBuffer[] = [];
  const uint8Array = new Uint8Array(buffer);
  
  for (let i = 0; i < uint8Array.length; i += chunkSize) {
    const end = Math.min(i + chunkSize, uint8Array.length);
    const chunk = uint8Array.slice(i, end);
    chunks.push(chunk.buffer);
  }
  
  return chunks;
}

/**
 * Merge multiple audio buffers
 */
export function mergeAudioBuffers(buffers: ArrayBuffer[]): ArrayBuffer {
  const totalLength = buffers.reduce((sum, buffer) => sum + buffer.byteLength, 0);
  const merged = new Uint8Array(totalLength);
  
  let offset = 0;
  for (const buffer of buffers) {
    merged.set(new Uint8Array(buffer), offset);
    offset += buffer.byteLength;
  }
  
  return merged.buffer;
}

/**
 * Convert sample rate (basic implementation)
 */
export function resampleAudio(buffer: ArrayBuffer, fromRate: number, toRate: number): ArrayBuffer {
  if (fromRate === toRate) return buffer;
  
  const samples = new Int16Array(buffer);
  const ratio = fromRate / toRate;
  const newLength = Math.floor(samples.length / ratio);
  const resampled = new Int16Array(newLength);
  
  for (let i = 0; i < newLength; i++) {
    const sourceIndex = Math.floor(i * ratio);
    resampled[i] = samples[sourceIndex];
  }
  
  return resampled.buffer;
}

/**
 * Create audio context for web audio processing
 */
export function createAudioContext(): AudioContext | null {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    return new AudioContextClass();
  } catch (error) {
    console.error('Failed to create AudioContext:', error);
    return null;
  }
}

/**
 * Load audio file as ArrayBuffer
 */
export function loadAudioFile(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read file as ArrayBuffer'));
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}

