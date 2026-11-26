import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Square, Volume2 } from 'lucide-react';
import { audioEngine, SpeechSessionHandle, speakMalayWithHighlight } from '../utils/audioEngine';

interface DengarButtonProps {
  text: string;
  label?: string;
  speechRate?: number;
  onWordChange?: (wordIndex: number) => void;
  size?: 'sm' | 'md';
  className?: string;
}

export const DengarButton: React.FC<DengarButtonProps> = ({
  text,
  label = 'Dengar',
  speechRate = 0.95,
  onWordChange,
  size = 'sm',
  className = '',
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const handleRef = useRef<SpeechSessionHandle | null>(null);

  useEffect(() => {
    return () => {
      handleRef.current?.stop();
    };
  }, []);

  const toggleSpeak = () => {
    audioEngine.playClick();
    if (isSpeaking) {
      handleRef.current?.stop();
      setIsSpeaking(false);
      onWordChange?.(-1);
      return;
    }
    setIsSpeaking(true);
    handleRef.current = speakMalayWithHighlight(
      text,
      speechRate,
      (idx) => onWordChange?.(idx),
      () => {
        setIsSpeaking(false);
        onWordChange?.(-1);
      }
    );
  };

  return (
    <button
      type="button"
      onClick={toggleSpeak}
      aria-label={isSpeaking ? `Hentikan bacaan ${label}` : `${label}: Baca teks dengan kuat`}
      className={`inline-flex items-center gap-2 rounded-xl font-semibold transition-transform active:scale-95 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
        size === 'sm' ? 'px-3 py-2 text-sm min-h-[40px]' : 'px-4 py-2.5 text-base min-h-[44px]'
      } ${
        isSpeaking
          ? 'bg-amber-500 text-slate-950 shadow-sm hover:bg-amber-400'
          : 'bg-sky-100 text-sky-900 border border-sky-200 hover:bg-sky-200'
      } ${className}`}
    >
      {isSpeaking ? (
        <>
          <Square className="w-4 h-4 fill-current" aria-hidden="true" />
          <span>Berhenti</span>
        </>
      ) : (
        <>
          <Volume2 className="w-4 h-4" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};

interface KaraokeTextProps {
  text: string;
  activeWordIndex: number;
  className?: string;
}

export const KaraokeText: React.FC<KaraokeTextProps> = ({
  text,
  activeWordIndex,
  className = '',
}) => {
  const words = text.trim().split(/\s+/).filter(Boolean);
  return (
    <span className={className}>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span
            className={`inline-block rounded px-0.5 transition-colors duration-150 ${
              idx === activeWordIndex ? 'bg-amber-300 text-slate-950 font-bold shadow-xs' : ''
            }`}
          >
            {word}
          </span>
          {idx < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </span>
  );
};

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface VoiceResponseInputProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  label?: string;
}

export const VoiceResponseInput: React.FC<VoiceResponseInputProps> = ({
  value,
  onChange,
  placeholder = 'Taip atau sebut jawapan lengkap kamu di sini...',
  label = 'Ruangan Jawapan Murid',
}) => {
  const [isListening, setIsListening] = useState(false);
  const [micNote, setMicNote] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? (
          window as unknown as {
            SpeechRecognition?: new () => SpeechRecognitionInstance;
            webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
          }
        ).SpeechRecognition ||
        (
          window as unknown as {
            webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
          }
        ).webkitSpeechRecognition
      : undefined;

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // abaikan jika belum bermula
      }
    };
  }, []);

  const handleToggleMic = () => {
    audioEngine.playClick();
    if (!SpeechRecognitionCtor) {
      setMicNote(
        'Pelayar ini tidak menyokong mikrofon pengecaman suara. Kamu boleh terus menaip jawapan di bawah!'
      );
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    try {
      const rec = new SpeechRecognitionCtor();
      rec.lang = 'ms-MY';
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        if (transcript) {
          const formatted = value.trim() ? `${value.trim()} ${transcript}` : transcript;
          onChange(formatted);
          setMicNote('Suara kamu berjaya dirakam menjadi teks! Semak dan kemaskan jika perlu.');
        }
      };

      rec.onerror = () => {
        setIsListening(false);
        setMicNote(
          'Mikrofon tidak dapat diakses buat masa ini. Tiada masalah, kamu boleh terus menaip jawapan!'
        );
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
      setMicNote('Sila sebut ayat respons kamu dalam Bahasa Melayu dengan jelas...');
      setIsListening(true);
      rec.start();
    } catch {
      setIsListening(false);
      setMicNote('Mikrofon tidak tersedia. Sila taip jawapan kamu di kotak teks.');
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="student-response-box" className="text-base font-semibold text-slate-900">
          {label}
        </label>
        <button
          type="button"
          onClick={handleToggleMic}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm min-h-[44px] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
            isListening
              ? 'bg-rose-600 text-white hover:bg-rose-700'
              : 'bg-emerald-600 text-white hover:bg-emerald-700'
          }`}
        >
          {isListening ? (
            <>
              <MicOff className="w-4 h-4" aria-hidden="true" />
              <span>Henti Rakam Suara</span>
            </>
          ) : (
            <>
              <Mic className="w-4 h-4" aria-hidden="true" />
              <span>Sebut Guna Mikrofon (Lisan)</span>
            </>
          )}
        </button>
      </div>

      {micNote && (
        <p
          role="status"
          className="text-sm font-medium text-sky-900 bg-sky-50 border border-sky-200 rounded-xl px-4 py-2.5"
        >
          {micNote}
        </p>
      )}

      <textarea
        id="student-response-box"
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border-2 border-sky-200 bg-white p-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
      />
    </div>
  );
};
