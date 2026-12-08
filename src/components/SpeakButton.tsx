import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';

interface SpeakButtonProps {
  text: string;
  compact?: boolean;
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({ text, compact = false }) => {
  const { language, t } = useApp();
  const [speaking, setSpeaking] = useState(false);

  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    return () => {
      if (supported && speaking) {
        window.speechSynthesis.cancel();
      }
    };
  }, [supported, speaking]);

  if (!supported) return null;

  const handleToggle = () => {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === language);
    utterance.lang = langMeta?.speechLang ?? 'en-IN';
    utterance.rate = 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={speaking ? t('stopListening') : t('listenAloud')}
      className={`inline-flex items-center gap-1.5 rounded-lg border font-medium transition-colors cursor-pointer ${
        speaking
          ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
          : 'border-sky-200 bg-sky-50 text-sky-900 hover:bg-sky-100'
      } ${compact ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-sm'}`}
    >
      {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      <span>{speaking ? t('stopListening') : t('listenAloud')}</span>
    </button>
  );
};
