import React from 'react';
import { LanguageSelectorProps } from '../types';
import classNames from 'classnames';

const SUPPORTED_LANGUAGES = [
  { code: 'en-US', name: 'English (US)' },
  { code: 'en-GB', name: 'English (UK)' },
  { code: 'es-ES', name: 'Spanish' },
  { code: 'fr-FR', name: 'French' },
  { code: 'de-DE', name: 'German' },
  { code: 'it-IT', name: 'Italian' },
  { code: 'pt-BR', name: 'Portuguese (Brazil)' },
  { code: 'ja-JP', name: 'Japanese' },
  { code: 'ko-KR', name: 'Korean' },
  { code: 'zh-CN', name: 'Chinese (Simplified)' },
  { code: 'zh-TW', name: 'Chinese (Traditional)' },
  { code: 'ru-RU', name: 'Russian' },
  { code: 'ar-SA', name: 'Arabic' },
  { code: 'hi-IN', name: 'Hindi' },
  { code: 'th-TH', name: 'Thai' },
  { code: 'vi-VN', name: 'Vietnamese' },
  { code: 'tr-TR', name: 'Turkish' },
  { code: 'pl-PL', name: 'Polish' },
  { code: 'nl-NL', name: 'Dutch' },
  { code: 'sv-SE', name: 'Swedish' },
  { code: 'da-DK', name: 'Danish' },
  { code: 'no-NO', name: 'Norwegian' },
  { code: 'fi-FI', name: 'Finnish' },
  { code: 'cs-CZ', name: 'Czech' },
  { code: 'hu-HU', name: 'Hungarian' },
  { code: 'ro-RO', name: 'Romanian' },
  { code: 'bg-BG', name: 'Bulgarian' },
  { code: 'hr-HR', name: 'Croatian' },
  { code: 'sk-SK', name: 'Slovak' },
  { code: 'sl-SI', name: 'Slovenian' },
  { code: 'et-EE', name: 'Estonian' },
  { code: 'lv-LV', name: 'Latvian' },
  { code: 'lt-LT', name: 'Lithuanian' },
  { code: 'mt-MT', name: 'Maltese' },
  { code: 'el-GR', name: 'Greek' },
  { code: 'he-IL', name: 'Hebrew' },
  { code: 'id-ID', name: 'Indonesian' },
  { code: 'ms-MY', name: 'Malay' },
  { code: 'fil-PH', name: 'Filipino' },
  { code: 'uk-UA', name: 'Ukrainian' },
  { code: 'be-BY', name: 'Belarusian' },
  { code: 'kk-KZ', name: 'Kazakh' },
  { code: 'ky-KG', name: 'Kyrgyz' },
  { code: 'uz-UZ', name: 'Uzbek' },
  { code: 'mn-MN', name: 'Mongolian' },
  { code: 'ka-GE', name: 'Georgian' },
  { code: 'hy-AM', name: 'Armenian' },
  { code: 'az-AZ', name: 'Azerbaijani' },
  { code: 'fa-IR', name: 'Persian' },
  { code: 'ur-PK', name: 'Urdu' },
  { code: 'bn-BD', name: 'Bengali' },
  { code: 'si-LK', name: 'Sinhala' },
  { code: 'my-MM', name: 'Burmese' },
  { code: 'km-KH', name: 'Khmer' },
  { code: 'lo-LA', name: 'Lao' },
  { code: 'ne-NP', name: 'Nepali' },
  { code: 'gu-IN', name: 'Gujarati' },
  { code: 'pa-IN', name: 'Punjabi' },
  { code: 'te-IN', name: 'Telugu' },
  { code: 'kn-IN', name: 'Kannada' },
  { code: 'ml-IN', name: 'Malayalam' },
  { code: 'ta-IN', name: 'Tamil' },
  { code: 'mr-IN', name: 'Marathi' },
  { code: 'or-IN', name: 'Odia' },
  { code: 'as-IN', name: 'Assamese' },
  { code: 'sa-IN', name: 'Sanskrit' },
  { code: 'am-ET', name: 'Amharic' },
  { code: 'sw-KE', name: 'Swahili' },
  { code: 'yo-NG', name: 'Yoruba' },
  { code: 'ig-NG', name: 'Igbo' },
  { code: 'ha-NG', name: 'Hausa' },
  { code: 'zu-ZA', name: 'Zulu' },
  { code: 'af-ZA', name: 'Afrikaans' },
  { code: 'xh-ZA', name: 'Xhosa' },
  { code: 'st-ZA', name: 'Southern Sotho' },
  { code: 'tn-ZA', name: 'Tswana' },
  { code: 'ss-ZA', name: 'Swati' },
  { code: 've-ZA', name: 'Venda' },
  { code: 'ts-ZA', name: 'Tsonga' },
  { code: 'nr-ZA', name: 'Southern Ndebele' },
  { code: 'nd-ZA', name: 'Northern Ndebele' }
];

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  value = 'en-US',
  onChange,
  disabled = false,
  className,
  showLabel = true,
  label = 'Language',
  placeholder = 'Select language...',
  ...props
}) => {
  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    onChange?.(event.target.value);
  };

  return (
    <div className={classNames('language-selector', className)} {...props}>
      {showLabel && (
        <label className="language-selector__label">
          {label}
        </label>
      )}
      
      <select
        value={value}
        onChange={handleChange}
        disabled={disabled}
        className="language-selector__select"
      >
        <option value="" disabled>{placeholder}</option>
        {SUPPORTED_LANGUAGES.map((language) => (
          <option key={language.code} value={language.code}>
            {language.name}
          </option>
        ))}
      </select>
    </div>
  );
};

