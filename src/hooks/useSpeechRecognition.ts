import { useState, useEffect, useCallback, useRef } from 'react';
import { getBrowserSupport } from '../utils/browser';

interface UseSpeechRecognitionOptions {
  language?: string;
  continuous?: boolean;
  interimResults?: boolean;
  maxAlternatives?: number;
  onResult?: (event: any) => void;
  onError?: (event: any) => void;
  onStart?: () => void;
  onEnd?: () => void;
  onAudioStart?: () => void;
  onAudioEnd?: () => void;
  onSoundStart?: () => void;
  onSoundEnd?: () => void;
  onSpeechStart?: () => void;
  onSpeechEnd?: () => void;
  onNoMatch?: () => void;
  onNomatch?: () => void;
}

interface UseSpeechRecognitionReturn {
  // State
  isSupported: boolean;
  isListening: boolean;
  transcript: string;
  finalTranscript: string;
  interimTranscript: string;
  error: string | null;
  
  // Actions
  start: () => void;
  stop: () => void;
  abort: () => void;
  reset: () => void;
  
  // Configuration
  updateConfig: (config: Partial<UseSpeechRecognitionOptions>) => void;
}

export const useSpeechRecognition = (options: UseSpeechRecognitionOptions = {}): UseSpeechRecognitionReturn => {
  const {
    language = 'en-US',
    continuous = true,
    interimResults = true,
    maxAlternatives = 1,
    onResult,
    onError,
    onStart,
    onEnd,
    onAudioStart,
    onAudioEnd,
    onSoundStart,
    onSoundEnd,
    onSpeechStart,
    onSpeechEnd,
    onNoMatch,
    onNomatch
  } = options;

  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<any | null>(null);
  const finalTranscriptRef = useRef('');

  // Check browser support and initialize
  useEffect(() => {
    const support = getBrowserSupport();
    setIsSupported(support.webSpeechAPI);

    if (support.webSpeechAPI) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      
      const recognition = recognitionRef.current;
      
      // Configure recognition
      recognition.continuous = continuous;
      recognition.interimResults = interimResults;
      recognition.lang = language;
      recognition.maxAlternatives = maxAlternatives;

      // Set up event listeners
      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        finalTranscriptRef.current = finalTranscript;
        setFinalTranscript(finalTranscript);
        setInterimTranscript(interimTranscript);
        setTranscript(finalTranscript + interimTranscript);
        
        onResult?.(event);
      };

      recognition.onerror = (event: any) => {
        setError(event.error);
        setIsListening(false);
        onError?.(event);
      };

      recognition.onstart = () => {
        setIsListening(true);
        setError(null);
        onStart?.();
      };

      recognition.onend = () => {
        setIsListening(false);
        onEnd?.();
      };

      recognition.onaudiostart = onAudioStart;
      recognition.onaudioend = onAudioEnd;
      recognition.onsoundstart = onSoundStart;
      recognition.onsoundend = onSoundEnd;
      recognition.onspeechstart = onSpeechStart;
      recognition.onspeechend = onSpeechEnd;
      recognition.onnomatch = onNomatch || onNoMatch;
    }

    // Cleanup
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [continuous, interimResults, language, maxAlternatives, onResult, onError, onStart, onEnd, onAudioStart, onAudioEnd, onSoundStart, onSoundEnd, onSpeechStart, onSpeechEnd, onNoMatch, onNomatch]);

  const start = useCallback(() => {
    if (!isSupported || !recognitionRef.current) {
      setError('Speech recognition is not supported');
      return;
    }

    try {
      recognitionRef.current.start();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start recognition');
    }
  }, [isSupported]);

  const stop = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  const abort = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.abort();
    }
  }, []);

  const reset = useCallback(() => {
    setTranscript('');
    setFinalTranscript('');
    setInterimTranscript('');
    setError(null);
    finalTranscriptRef.current = '';
  }, []);

  const updateConfig = useCallback((config: Partial<UseSpeechRecognitionOptions>) => {
    if (recognitionRef.current) {
      if (config.language !== undefined) {
        recognitionRef.current.lang = config.language;
      }
      if (config.continuous !== undefined) {
        recognitionRef.current.continuous = config.continuous;
      }
      if (config.interimResults !== undefined) {
        recognitionRef.current.interimResults = config.interimResults;
      }
      if (config.maxAlternatives !== undefined) {
        recognitionRef.current.maxAlternatives = config.maxAlternatives;
      }
    }
  }, []);

  return {
    isSupported,
    isListening,
    transcript,
    finalTranscript,
    interimTranscript,
    error,
    start,
    stop,
    abort,
    reset,
    updateConfig
  };
}; 