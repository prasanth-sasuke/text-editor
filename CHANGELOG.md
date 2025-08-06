# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2025-01-29

### 🚀 Major Changes
- **Complete React Conversion**: Transformed from Node.js package to React-focused frontend package
- **New Package Name**: Changed from `voice-to-text-converter` to `react-voice-to-text`
- **React-First Architecture**: Built specifically for React applications and browser environments

### ✨ Added
- **React Components**:
  - `VoiceToTextProvider` - Context provider for voice-to-text functionality
  - `VoiceToTextConverter` - Complete voice-to-text interface with tabs
  - `VoiceRecorder` - Real-time voice recording component
  - `FileUpload` - Audio file upload and conversion component
  - `ResultsDisplay` - Transcription results display component
  - `LanguageSelector` - Language selection dropdown
  - `RecordingControls` - Start/stop recording buttons

- **React Hooks**:
  - `useVoiceToText` - Main hook for voice-to-text functionality
  - `useVoiceRecorder` - Simplified hook for voice recording
  - `useFileUpload` - Hook for file upload functionality
  - `useSpeechRecognition` - Low-level speech recognition hook

- **Modern Build System**:
  - Rollup for library bundling
  - Vite for development and building
  - Storybook for component documentation
  - TypeScript with React JSX support

- **Enhanced UI/UX**:
  - Beautiful, modern component designs
  - Responsive layout for mobile and desktop
  - Drag-and-drop file upload
  - Real-time visual feedback
  - Progress indicators and status displays
  - Error handling with user-friendly messages

- **Developer Experience**:
  - Full TypeScript support with React types
  - ESLint configuration for React and TypeScript
  - Jest testing with jsdom environment
  - Storybook for component development
  - Multiple entry points for different use cases

### 🔄 Changed
- **Architecture**: Moved from Node.js engines (Vosk, Google Cloud) to browser-only Web Speech API
- **Dependencies**: Updated to React-focused dependencies with peer dependencies
- **Build System**: Replaced TypeScript compiler with Rollup + Vite
- **Testing**: Updated to support React components and JSX
- **Documentation**: Complete rewrite with React examples and component documentation

### 🗑️ Removed
- **Node.js Engines**: Removed Vosk and Google Cloud Speech engines
- **Node.js Dependencies**: Removed server-side dependencies
- **Node.js Examples**: Replaced with React component examples
- **Server-side Functionality**: Focused on browser-only implementation

### 🎯 Features
- **Multi-language Support**: 60+ languages supported via Web Speech API
- **Real-time Processing**: Live transcription with interim results
- **File Upload**: Drag-and-drop audio file upload and conversion
- **Responsive Design**: Works on desktop and mobile devices
- **TypeScript**: Full type safety for all components and hooks
- **Event-driven**: Rich event system for monitoring recognition progress
- **Error Handling**: Comprehensive error handling with user feedback
- **Customizable**: Extensive customization options for components
- **Performance**: Optimized for browser performance
- **Accessibility**: Built with accessibility in mind

### 📚 Documentation
- **React-focused README**: Complete with React examples and component usage
- **Component Documentation**: Storybook stories for all components
- **Hook Documentation**: Detailed examples for all React hooks
- **TypeScript Types**: Comprehensive type definitions
- **API Reference**: Complete API documentation for components and hooks

### 🧪 Testing
- **React Component Tests**: Unit tests for all React components
- **Hook Tests**: Tests for all React hooks
- **Integration Tests**: End-to-end component testing
- **Storybook**: Interactive component development environment
- **Code Coverage**: Comprehensive test coverage reporting

### 🛠️ Build System
- **Rollup**: Library bundling with multiple formats (CJS, ESM)
- **Vite**: Fast development server and build tool
- **TypeScript**: Full TypeScript compilation with React support
- **ESLint**: Code quality with React and TypeScript rules
- **Storybook**: Component development and documentation

## [1.0.0] - 2025-01-29

### Added
- Initial release of voice-to-text-converter package (Node.js version)
- Support for multiple speech recognition engines:
  - Web Speech API (browser)
  - Vosk (offline, Node.js)
  - Google Cloud Speech-to-Text (cloud)
- Cross-platform support (Node.js and browser)
- TypeScript support with full type definitions
- Real-time speech recognition with streaming support
- Audio file processing (WAV, MP3, OGG, FLAC, M4A)
- Audio stream processing
- Microphone input support
- Event-driven architecture with comprehensive event handling
- Automatic engine fallback mechanism
- Configurable recognition settings
- Error handling and recovery
- Browser compatibility detection
- Audio device enumeration
- Permission management for microphone access
- Quick-start functions for common use cases
- Comprehensive documentation and examples
- Unit and integration tests with Jest
- ESLint configuration for code quality
- Build system with TypeScript compilation
- Separate browser and Node.js entry points

### Features
- **Multi-engine Support**: Seamlessly switch between different speech recognition engines
- **Cross-platform**: Works in both Node.js and browser environments
- **Real-time Processing**: Support for continuous speech recognition with interim results
- **File Processing**: Process audio files directly without streaming
- **Stream Processing**: Handle audio streams for real-time applications
- **TypeScript**: Full TypeScript support with comprehensive type definitions
- **Event-driven**: Rich event system for monitoring recognition progress
- **Error Handling**: Robust error handling with automatic fallback mechanisms
- **Configurable**: Extensive configuration options for different use cases
- **Performance**: Optimized for both accuracy and speed
- **Privacy**: Support for offline processing with Vosk engine

### Documentation
- Comprehensive README with usage examples
- API reference documentation
- Browser and Node.js examples
- Performance optimization guidelines
- Troubleshooting guide
- Contributing guidelines
- TypeScript type definitions

### Testing
- Unit tests for all major components
- Integration tests for end-to-end workflows
- Browser compatibility tests
- Mock implementations for external dependencies
- Code coverage reporting

### Build System
- TypeScript compilation with source maps
- Separate builds for Node.js and browser
- ESLint for code quality
- Jest for testing
- NPM scripts for development workflow

## [Unreleased]

### Planned Features
- OpenAI Whisper integration
- Azure Speech Services support
- AWS Transcribe integration
- WebRTC support for real-time communication
- Audio preprocessing and noise reduction
- Custom vocabulary and language model support
- Batch processing utilities
- Performance monitoring and analytics
- Plugin system for custom engines
- React and Vue.js components
- Electron app example
- Docker containerization
- CI/CD pipeline setup

### Known Issues
- Web Speech API requires HTTPS in production
- Vosk models need to be downloaded separately
- Google Cloud requires API credentials setup
- Limited browser support for some advanced features

### Breaking Changes
- **2.0.0**: Complete React conversion - not backward compatible with Node.js version
- **1.0.0**: Initial release - no breaking changes

### Security
- All audio processing respects user privacy settings
- No data transmission for offline engines
- Secure credential handling for cloud services
- HTTPS requirement for browser microphone access

### Performance
- Optimized audio buffer processing
- Efficient memory management
- Minimal dependencies for core functionality
- Lazy loading of optional engines

### Compatibility
- **2.0.0**: React 16.8+ (hooks support), Node.js 16+, TypeScript 4.0+
- **1.0.0**: Node.js 14.0.0 or higher, TypeScript 4.0 or higher, Jest 29.0 or higher for testing

