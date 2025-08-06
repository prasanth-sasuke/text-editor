import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import typescript from '@rollup/plugin-typescript';
import peerDepsExternal from 'rollup-plugin-peer-deps-external';
import { dts } from 'rollup-plugin-dts';
import { readFileSync } from 'fs';

const packageJson = JSON.parse(readFileSync('./package.json', 'utf8'));

export default [
  // Main bundle
  {
    input: 'src/index.ts',
    output: [
      {
        file: packageJson.main,
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: packageJson.module,
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [
      peerDepsExternal(),
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
    ],
    external: ['react', 'react-dom'],
  },
  
  // Browser-specific bundle
  {
    input: 'src/browser.ts',
    output: [
      {
        file: 'lib/browser.js',
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: 'lib/browser.esm.js',
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [
      peerDepsExternal(),
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
    ],
    external: ['react', 'react-dom'],
  },
  
  // Individual component files
  {
    input: 'src/components/VoiceToTextProvider.tsx',
    output: [
      {
        file: 'lib/components/VoiceToTextProvider.js',
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: 'lib/components/VoiceToTextProvider.esm.js',
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [
      peerDepsExternal(),
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
    ],
    external: ['react', 'react-dom'],
  },
  {
    input: 'src/components/VoiceRecorder.tsx',
    output: [
      {
        file: 'lib/components/VoiceRecorder.js',
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: 'lib/components/VoiceRecorder.esm.js',
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [
      peerDepsExternal(),
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
    ],
    external: ['react', 'react-dom'],
  },
  {
    input: 'src/components/FileUpload.tsx',
    output: [
      {
        file: 'lib/components/FileUpload.js',
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: 'lib/components/FileUpload.esm.js',
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [
      peerDepsExternal(),
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
    ],
    external: ['react', 'react-dom'],
  },
  {
    input: 'src/components/VoiceToTextConverter.tsx',
    output: [
      {
        file: 'lib/components/VoiceToTextConverter.js',
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: 'lib/components/VoiceToTextConverter.esm.js',
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [
      peerDepsExternal(),
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
    ],
    external: ['react', 'react-dom'],
  },
  {
    input: 'src/components/ResultsDisplay.tsx',
    output: [
      {
        file: 'lib/components/ResultsDisplay.js',
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: 'lib/components/ResultsDisplay.esm.js',
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [
      peerDepsExternal(),
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
    ],
    external: ['react', 'react-dom'],
  },
  {
    input: 'src/components/LanguageSelector.tsx',
    output: [
      {
        file: 'lib/components/LanguageSelector.js',
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: 'lib/components/LanguageSelector.esm.js',
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [
      peerDepsExternal(),
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
    ],
    external: ['react', 'react-dom'],
  },
  {
    input: 'src/components/RecordingControls.tsx',
    output: [
      {
        file: 'lib/components/RecordingControls.js',
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: 'lib/components/RecordingControls.esm.js',
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [
      peerDepsExternal(),
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
    ],
    external: ['react', 'react-dom'],
  },
  
  // Individual hook files
  {
    input: 'src/hooks/useVoiceToText.ts',
    output: [
      {
        file: 'lib/hooks/useVoiceToText.js',
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: 'lib/hooks/useVoiceToText.esm.js',
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [
      peerDepsExternal(),
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
    ],
    external: ['react', 'react-dom'],
  },
  {
    input: 'src/hooks/useVoiceRecorder.ts',
    output: [
      {
        file: 'lib/hooks/useVoiceRecorder.js',
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: 'lib/hooks/useVoiceRecorder.esm.js',
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [
      peerDepsExternal(),
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
    ],
    external: ['react', 'react-dom'],
  },
  {
    input: 'src/hooks/useFileUpload.ts',
    output: [
      {
        file: 'lib/hooks/useFileUpload.js',
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: 'lib/hooks/useFileUpload.esm.js',
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [
      peerDepsExternal(),
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
    ],
    external: ['react', 'react-dom'],
  },
  {
    input: 'src/hooks/useSpeechRecognition.ts',
    output: [
      {
        file: 'lib/hooks/useSpeechRecognition.js',
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: 'lib/hooks/useSpeechRecognition.esm.js',
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [
      peerDepsExternal(),
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
    ],
    external: ['react', 'react-dom'],
  },
  
  // Utility files
  {
    input: 'src/utils/browser.ts',
    output: [
      {
        file: 'lib/utils/browser.js',
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: 'lib/utils/browser.esm.js',
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [
      peerDepsExternal(),
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
    ],
    external: ['react', 'react-dom'],
  },
  {
    input: 'src/utils/recognition.ts',
    output: [
      {
        file: 'lib/utils/recognition.js',
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: 'lib/utils/recognition.esm.js',
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [
      peerDepsExternal(),
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
    ],
    external: ['react', 'react-dom'],
  },
  
  // Components bundle
  {
    input: 'src/components/index.ts',
    output: [
      {
        file: 'lib/components.js',
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: 'lib/components.esm.js',
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [
      peerDepsExternal(),
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
    ],
    external: ['react', 'react-dom'],
  },
  
  // Hooks bundle
  {
    input: 'src/hooks/index.ts',
    output: [
      {
        file: 'lib/hooks.js',
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: 'lib/hooks.esm.js',
        format: 'esm',
        sourcemap: true,
      },
    ],
    plugins: [
      peerDepsExternal(),
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }),
    ],
    external: ['react', 'react-dom'],
  },
  
  // Type definitions
  {
    input: 'src/index.ts',
    output: [{ file: 'lib/index.d.ts', format: 'es' }],
    plugins: [dts()],
  },
  {
    input: 'src/browser.ts',
    output: [{ file: 'lib/browser.d.ts', format: 'es' }],
    plugins: [dts()],
  },
  {
    input: 'src/components/index.ts',
    output: [{ file: 'lib/components.d.ts', format: 'es' }],
    plugins: [dts()],
  },
  {
    input: 'src/hooks/index.ts',
    output: [{ file: 'lib/hooks.d.ts', format: 'es' }],
    plugins: [dts()],
  },
]; 