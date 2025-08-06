import React, { useState } from 'react'
import { 
  VoiceToTextConverter, 
  VoiceRecorder, 
  FileUpload, 
  ResultsDisplay,
  useVoiceToText,
  checkBrowserSupport 
} from '@lakshmiprasanth/react-voice-to-text'
import './App.css'

function App() {
  const [results, setResults] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)
  const [browserSupport, setBrowserSupport] = useState<any>(null)

  React.useEffect(() => {
    // Check browser support
    const support = checkBrowserSupport()
    setBrowserSupport(support)
  }, [])

  const handleResult = (result: any) => {
    setResults(prev => [...prev, result])
  }

  const handleError = (error: string) => {
    setError(error)
  }

  const handleStart = () => {
    console.log('Recording started')
  }

  const handleStop = () => {
    console.log('Recording stopped')
  }

  const clearResults = () => {
    setResults([])
  }

  const clearError = () => {
    setError(null)
  }

  return (
    <div className="App">
      <header className="App-header">
        <h1>🎤 React Voice-to-Text Demo</h1>
        <p>Testing the @lakshmiprasanth/react-voice-to-text package</p>
      </header>

      <main className="App-main">
        {/* Browser Support Check */}
        <section className="demo-section">
          <h2>Browser Support</h2>
          {browserSupport && (
            <div className="browser-support">
              <p><strong>Web Speech API:</strong> {browserSupport.webSpeechAPI ? '✅ Supported' : '❌ Not Supported'}</p>
              <p><strong>Media Recorder:</strong> {browserSupport.mediaRecorder ? '✅ Supported' : '❌ Not Supported'}</p>
              <p><strong>Get User Media:</strong> {browserSupport.getUserMedia ? '✅ Supported' : '❌ Not Supported'}</p>
              <p><strong>Browser:</strong> {browserSupport.browser.name} {browserSupport.browser.version}</p>
            </div>
          )}
        </section>

        {/* Full Component Demo */}
        <section className="demo-section">
          <h2>Full Voice-to-Text Converter</h2>
          <VoiceToTextConverter
            onResult={handleResult}
            onError={handleError}
            onStart={handleStart}
            onStop={handleStop}
          />
        </section>

        {/* Individual Components Demo */}
        <section className="demo-section">
          <h2>Individual Components</h2>
          
          <div className="component-demo">
            <h3>Voice Recorder</h3>
            <VoiceRecorder
              onResult={handleResult}
              onError={handleError}
              onStart={handleStart}
              onStop={handleStop}
            />
          </div>

          <div className="component-demo">
            <h3>File Upload</h3>
            <FileUpload
              onConvert={(file, language) => {
                console.log('File conversion requested:', file.name, language)
                // Simulate conversion
                setTimeout(() => {
                  handleResult({
                    transcript: `Converted file: ${file.name}`,
                    confidence: 0.95,
                    isFinal: true
                  })
                }, 2000)
              }}
              onError={handleError}
            />
          </div>
        </section>

        {/* Results Display */}
        <section className="demo-section">
          <h2>Results</h2>
          <ResultsDisplay
            results={results}
            error={error}
            onClear={clearResults}
            showClearButton={true}
            showConfidence={true}
            showStatus={true}
          />
          {error && (
            <button onClick={clearError} className="clear-error-btn">
              Clear Error
            </button>
          )}
        </section>

        {/* Hook Demo */}
        <section className="demo-section">
          <h2>Hook Demo</h2>
          <HookDemo />
        </section>
      </main>
    </div>
  )
}

// Component to demonstrate the useVoiceToText hook
function HookDemo() {
  const [results, setResults] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)

  const voiceToText = useVoiceToText({
    defaultRecognitionConfig: {
      language: 'en-US',
      continuous: true,
      interimResults: true
    },
    onResult: (result) => {
      setResults(prev => [...prev, result])
    },
    onError: (error) => {
      setError(error)
    }
  })

  const handleStart = async () => {
    try {
      await voiceToText.startRecording()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start recording')
    }
  }

  const handleStop = async () => {
    try {
      await voiceToText.stopRecording()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to stop recording')
    }
  }

  return (
    <div className="hook-demo">
      <div className="hook-controls">
        <button 
          onClick={handleStart} 
          disabled={voiceToText.isRecording}
          className="record-btn"
        >
          {voiceToText.isRecording ? 'Recording...' : 'Start Recording'}
        </button>
        <button 
          onClick={handleStop} 
          disabled={!voiceToText.isRecording}
          className="stop-btn"
        >
          Stop Recording
        </button>
        <button onClick={() => setResults([])} className="clear-btn">
          Clear Results
        </button>
      </div>

      <div className="hook-status">
        <p><strong>Initialized:</strong> {voiceToText.isInitialized ? 'Yes' : 'No'}</p>
        <p><strong>Recording:</strong> {voiceToText.isRecording ? 'Yes' : 'No'}</p>
        <p><strong>Processing:</strong> {voiceToText.isProcessing ? 'Yes' : 'No'}</p>
        <p><strong>Results Count:</strong> {results.length}</p>
        {error && <p><strong>Error:</strong> {error}</p>}
      </div>

      <div className="hook-results">
        <h4>Hook Results:</h4>
        {results.map((result, index) => (
          <div key={index} className="result-item">
            <strong>{result.isFinal ? 'Final' : 'Interim'}:</strong> {result.transcript}
            <small> (Confidence: {(result.confidence * 100).toFixed(1)}%)</small>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App 