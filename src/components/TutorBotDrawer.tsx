import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Lightbulb, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { ScreenId, TailorLevel } from '../types/game';
import { audioEngine } from '../utils/audioEngine';
import {
  buildAdaptiveHintFallback,
  buildTutorFallbackReply,
  buildTutorQuickPrompts,
  getScreenMissionLabel,
  getTailorLevelLabel,
} from '../utils/tutorLogic';
import { DengarButton } from './AudioControls';
import { CikguBestariSvg } from './VillageArt';

interface ChatMessage {
  id: string;
  role: 'bot' | 'user';
  text: string;
  kind?: 'hint' | 'chat';
  missionLabel?: string;
  tailorLabel?: string;
}

interface TutorBotDrawerProps {
  studentName: string;
  screen: ScreenId;
  tailorLevel: TailorLevel;
  completedMissions: number[];
  speechRate: number;
}

export const TutorBotDrawer: React.FC<TutorBotDrawerProps> = ({
  studentName,
  screen,
  tailorLevel,
  completedMissions,
  speechRate,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      role: 'bot',
      text: `Hai ${studentName || 'Detektif Muda'}! Saya Bot Pembimbing Cikgu Bestari. Tekan butang "Minta Petunjuk" di bawah atau tanya saya apa-apa tentang misi semasa kamu!`,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const missionLabel = getScreenMissionLabel(screen);
  const tailorLabel = getTailorLevelLabel(tailorLevel);
  const quickPrompts = useMemo(
    () => buildTutorQuickPrompts(screen, tailorLevel),
    [screen, tailorLevel]
  );

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || sending) return;

    audioEngine.playClick();
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    const ctx = {
      screen,
      tailorLevel,
      studentName: studentName || 'Detektif Muda',
      completedMissions,
    };

    try {
      const res = await fetch('/api/tutor-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'chat',
          message: trimmed,
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
          context: ctx,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const botReply =
          typeof data.reply === 'string' && data.reply.trim()
            ? data.reply.trim()
            : buildTutorFallbackReply(trimmed, ctx);
        setMessages((prev) => [
          ...prev,
          { id: `b-${Date.now()}`, role: 'bot', text: botReply, kind: 'chat' },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { id: `b-${Date.now()}`, role: 'bot', text: buildTutorFallbackReply(trimmed, ctx), kind: 'chat' },
        ]);
      }
      audioEngine.playCorrect();
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `b-${Date.now()}`, role: 'bot', text: buildTutorFallbackReply(trimmed, ctx), kind: 'chat' },
      ]);
    } finally {
      setSending(false);
    }
  };

  const requestTailoredHint = async () => {
    if (sending) return;
    audioEngine.playClick();

    const promptText = `Minta petunjuk untuk ${missionLabel} (${tailorLabel})`;
    const userMsg: ChatMessage = {
      id: `u-hint-${Date.now()}`,
      role: 'user',
      text: promptText,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setSending(true);

    const ctx = {
      screen,
      tailorLevel,
      studentName: studentName || 'Detektif Muda',
      completedMissions,
    };

    try {
      const res = await fetch('/api/tutor-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'hint',
          message: promptText,
          history: nextHistory.slice(-4).map((m) => ({ role: m.role, text: m.text })),
          context: ctx,
        }),
      });

      let hintReply = buildAdaptiveHintFallback(screen, tailorLevel, ctx.studentName);
      if (res.ok) {
        const data = await res.json();
        if (typeof data.reply === 'string' && data.reply.trim()) {
          hintReply = data.reply.trim();
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `b-hint-${Date.now()}`,
          role: 'bot',
          text: hintReply,
          kind: 'hint',
          missionLabel,
          tailorLabel,
        },
      ]);
      audioEngine.playCorrect();
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `b-hint-${Date.now()}`,
          role: 'bot',
          text: buildAdaptiveHintFallback(screen, tailorLevel, ctx.studentName),
          kind: 'hint',
          missionLabel,
          tailorLabel,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="no-print fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {isOpen && (
        <section
          aria-label="Bot Pembimbing Cikgu Bestari"
          className="mb-3 w-[calc(100vw-2rem)] sm:w-[400px] max-h-[78vh] bg-white border-2 border-sky-300 rounded-3xl shadow-xl flex flex-col overflow-hidden"
        >
          {/* Kepala Panel Bot */}
          <div className="bg-sky-800 text-white px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <CikguBestariSvg mood="happy" className="w-10 h-10 shrink-0 bg-white rounded-full p-0.5" />
              <div className="min-w-0">
                <h2 className="font-display text-base font-bold leading-tight truncate">
                  Bot Pembimbing Bestari
                </h2>
                <p className="text-xs text-sky-100 truncate">
                  {missionLabel} · {tailorLabel}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setIsOpen(false);
              }}
              aria-label="Tutup tetingkap Bot Pembimbing"
              className="p-2 rounded-xl hover:bg-sky-700 text-white min-w-[38px] min-h-[38px] flex items-center justify-center"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Senarai Mesej */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#F8FAFC] min-h-[200px] max-h-[300px]"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-sky-700 text-white font-medium'
                      : m.kind === 'hint'
                      ? 'bg-amber-50 border-2 border-amber-300 text-slate-900 shadow-xs'
                      : 'bg-white border border-sky-200 text-slate-900 shadow-xs'
                  }`}
                >
                  {m.role === 'bot' && m.kind === 'hint' && (
                    <p className="text-[11px] font-bold text-amber-800 flex items-center gap-1.5 mb-1">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                      <span>
                        Petunjuk Khas · {m.missionLabel || missionLabel} · {m.tailorLabel || tailorLabel}
                      </span>
                    </p>
                  )}
                  <p>{m.text}</p>
                  {m.role === 'bot' && (
                    <div className="mt-2 pt-1.5 border-t border-slate-200/70 flex justify-end">
                      <DengarButton text={m.text} speechRate={speechRate} label="Dengar" />
                    </div>
                  )}
                </div>
              </div>
            ))}
            {sending && (
              <div className="text-xs font-semibold text-sky-700 px-2">
                Cikgu Bestari sedang menyediakan bimbingan...
              </div>
            )}
          </div>

          {/* Butang Petunjuk Adaptif & Soalan Pantas */}
          <div className="bg-white border-t border-slate-100 px-3 pt-2.5 pb-2 space-y-2">
            <button
              type="button"
              disabled={sending}
              onClick={requestTailoredHint}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-200 disabled:text-slate-400 text-slate-950 border border-amber-500 font-display font-bold text-sm px-3 py-2.5 min-h-[42px] transition-colors"
            >
              <Lightbulb className="w-4 h-4 text-amber-900 shrink-0" aria-hidden="true" />
              <span>Minta Petunjuk ({tailorLabel})</span>
            </button>

            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                <span>Cadangan soalan pantas:</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {quickPrompts.map((qp) => (
                  <button
                    key={qp}
                    type="button"
                    disabled={sending}
                    onClick={() => sendMessage(qp)}
                    className="text-left text-xs font-semibold text-sky-900 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl px-2.5 py-1.5 transition-colors"
                  >
                    {qp}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Borang Hantar Soalan */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="bg-white border-t border-slate-200 p-3 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya Cikgu Bestari..."
              aria-label="Tulis soalan untuk Bot Pembimbing"
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none min-h-[42px]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Hantar soalan kepada bot pembimbing"
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-sky-700 hover:bg-sky-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm px-3.5 py-2 min-h-[42px]"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Hantar</span>
            </button>
          </form>
        </section>
      )}

      {/* Butang Pengaktif Terapung */}
      <button
        type="button"
        onClick={() => {
          audioEngine.playClick();
          setIsOpen((prev) => !prev);
        }}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Tutup panel bot pembimbing' : 'Buka Bot Pembimbing Murid'}
        className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 border-2 border-amber-500 font-display text-sm sm:text-base font-bold px-4 py-2.5 min-h-[48px] shadow-lg transition-transform active:scale-95"
      >
        <MessageCircle className="w-5 h-5 text-sky-900" aria-hidden="true" />
        <span>{isOpen ? 'Tutup Pembimbing' : 'Bot Pembimbing'}</span>
      </button>
    </div>
  );
};
