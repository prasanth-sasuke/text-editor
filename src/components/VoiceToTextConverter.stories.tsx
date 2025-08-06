import type { Meta, StoryObj } from '@storybook/react';
import { VoiceToTextConverter } from './VoiceToTextConverter';

const meta: Meta<typeof VoiceToTextConverter> = {
  title: 'Components/VoiceToTextConverter',
  component: VoiceToTextConverter,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    showFileUpload: {
      control: 'boolean',
      description: 'Whether to show the file upload section',
    },
    showVoiceRecorder: {
      control: 'boolean',
      description: 'Whether to show the voice recorder section',
    },
    showResults: {
      control: 'boolean',
      description: 'Whether to show the results display section',
    },
    defaultLanguage: {
      control: 'select',
      options: ['en-US', 'en-GB', 'es-ES', 'fr-FR', 'de-DE'],
      description: 'Default language for speech recognition',
    },
    onResult: {
      action: 'result',
      description: 'Callback when a result is received',
    },
    onError: {
      action: 'error',
      description: 'Callback when an error occurs',
    },
    onStart: {
      action: 'start',
      description: 'Callback when recording starts',
    },
    onStop: {
      action: 'stop',
      description: 'Callback when recording stops',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    showFileUpload: true,
    showVoiceRecorder: true,
    showResults: true,
    defaultLanguage: 'en-US',
  },
};

export const VoiceRecorderOnly: Story = {
  args: {
    showFileUpload: false,
    showVoiceRecorder: true,
    showResults: true,
    defaultLanguage: 'en-US',
  },
};

export const FileUploadOnly: Story = {
  args: {
    showFileUpload: true,
    showVoiceRecorder: false,
    showResults: true,
    defaultLanguage: 'en-US',
  },
};

export const Spanish: Story = {
  args: {
    showFileUpload: true,
    showVoiceRecorder: true,
    showResults: true,
    defaultLanguage: 'es-ES',
  },
};

export const French: Story = {
  args: {
    showFileUpload: true,
    showVoiceRecorder: true,
    showResults: true,
    defaultLanguage: 'fr-FR',
  },
}; 