'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Drawer } from 'vaul';
import {
  ArrowRight,
  Building2,
  GitBranch,
  Grid3X3,
  Loader2,
  Mic,
  MicOff,
  QrCode,
  Send,
  Sparkles,
  Ticket,
  Train,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useAiAssistant } from '@/context/AiAssistantContext';
import type { AssistantActionCard, AssistantChatMessage } from '@/lib/assistant-types';
import { cn } from '@/lib/utils';

const QUICK_SUGGESTIONS = [
  'Trains to Delhi tomorrow morning',
  'Check PNR 4829104821',
  'Order food at Surat',
  'Book NDLS Executive Lounge',
] as const;

interface BrowserSpeechRecognitionEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

const INITIAL_ASSISTANT_MESSAGE: AssistantChatMessage = {
  id: 'msg_welcome',
  role: 'assistant',
  content:
    'Namaste! Ask me about trains, 10-digit PNR status, Coach B4 berth vacancies, 1-stop connecting routes, Surat e-catering, or Executive Lounges.',
  timestamp: 'Now',
};

export function AiAssistantSheet() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const { open, setOpen, pendingPrompt, clearPendingPrompt, openAssistant } = useAiAssistant();

  const [messages, setMessages] = useState<AssistantChatMessage[]>([INITIAL_ASSISTANT_MESSAGE]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const listEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    setSpeechSupported(Boolean(win.SpeechRecognition || win.webkitSpeechRecognition));
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    listEndRef.current?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  }, [messages, open]);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text || isSending) return;

      const userMsg: AssistantChatMessage = {
        id: `u_${Date.now()}`,
        role: 'user',
        content: text,
        timestamp: new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      setIsSending(true);

      try {
        const res = await fetch('/api/assistant/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          reply?: string;
          cards?: AssistantActionCard[];
          engine?: 'local-rail-intent' | 'gemini-enhanced';
          error?: string;
        };

        const assistantMsg: AssistantChatMessage = {
          id: `a_${Date.now()}`,
          role: 'assistant',
          content:
            data.ok && data.reply
              ? data.reply
              : data.error || 'Unable to process your rail request right now. Please try again.',
          cards: data.cards,
          engine: data.engine,
          timestamp: new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: `err_${Date.now()}`,
            role: 'assistant',
            content: 'Network hiccup reaching Bharat Rail AI Assistant. Please retry in a moment.',
            timestamp: 'Now',
          },
        ]);
      } finally {
        setIsSending(false);
      }
    },
    [isSending, messages]
  );

  useEffect(() => {
    if (open && pendingPrompt) {
      const promptToRun = pendingPrompt;
      clearPendingPrompt();
      void sendMessage(promptToRun);
    }
  }, [open, pendingPrompt, clearPendingPrompt, sendMessage]);

  const toggleVoiceInput = () => {
    if (!speechSupported) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) return;

    const rec = new Ctor();
    rec.lang = 'en-IN';
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    let finalTranscript = '';
    rec.onresult = (event) => {
      const result = event.results[0];
      if (result && result[0]) {
        finalTranscript = result[0].transcript;
        setInput(finalTranscript);
      }
    };
    rec.onerror = () => {
      setIsListening(false);
    };
    rec.onend = () => {
      setIsListening(false);
      if (finalTranscript.trim()) {
        void sendMessage(finalTranscript);
      }
    };

    recognitionRef.current = rec;
    setIsListening(true);
    rec.start();
  };

  const navigateFromCard = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const renderActionCard = (card: AssistantActionCard, idx: number) => {
    if (card.kind === 'trains') {
      return (
        <div
          key={`trains_${idx}`}
          className={cn(
            'mt-2.5 rounded-xl border p-3 space-y-2.5',
            isDark
              ? 'bg-[#0B1120]/85 border-[#E8C166]/25'
              : 'bg-[#F4F7FC] border-slate-200'
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold tracking-tight">{card.title}</p>
              <p className={cn('text-[11px]', isDark ? 'text-slate-400' : 'text-slate-500')}>
                {card.subtitle}
              </p>
            </div>
            <Train size={15} className={isDark ? 'text-[#E8C166]' : 'text-[#2563EB]'} />
          </div>

          <div className="space-y-2">
            {card.trains.map((t) => (
              <div
                key={t.trainNumber}
                className={cn(
                  'rounded-lg border p-2.5 flex items-center justify-between gap-2.5',
                  isDark
                    ? 'bg-[#131C31] border-slate-700/70'
                    : 'bg-white border-slate-200'
                )}
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">
                    <span className="font-mono-num tabular-nums">{t.trainNumber}</span> • {t.trainName}
                  </p>
                  <p className={cn('text-[11px] font-mono-num tabular-nums mt-0.5', isDark ? 'text-slate-300' : 'text-slate-600')}>
                    {t.departureTime} ({t.fromCode}) → {t.arrivalTime} ({t.toCode}) • {t.duration}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-[10.5px]">
                    <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-bold text-emerald-600 dark:text-emerald-400">
                      {t.classCode} • {t.availabilityLabel}
                    </span>
                    <span className="font-mono-num tabular-nums font-bold">
                      ₹{t.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigateFromCard(t.bookHref)}
                  className={cn(
                    'shrink-0 inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold cursor-pointer',
                    isDark ? 'gold-gradient-btn' : 'navy-btn'
                  )}
                >
                  <span>Book Now</span>
                  <ArrowRight size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (card.kind === 'pnr') {
      return (
        <div
          key={`pnr_${idx}`}
          className={cn(
            'mt-2.5 rounded-xl border p-3.5 space-y-2.5',
            isDark
              ? 'bg-[#0B1120]/85 border-[#E8C166]/30'
              : 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-num tabular-nums text-xs font-bold tracking-wide text-[#E8C166]">
              PNR {card.formattedPnr}
            </span>
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
              {card.status}
            </span>
          </div>

          <div>
            <p className="text-xs font-bold text-white">
              {card.trainNumber} • {card.trainName} ({card.routeLabel})
            </p>
            <p className="text-[11px] text-slate-300 mt-0.5">
              Coach {card.coach} • Berth {card.berth} ({card.berthType})
            </p>
            <p className="text-[11px] text-emerald-300 mt-1">
              Next Halt: {card.nextHalt} at {card.nextHaltEta} • {card.platform}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => navigateFromCard(card.commandHref)}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold gold-gradient-btn cursor-pointer"
            >
              <span>Open Command Center</span>
              <ArrowRight size={12} />
            </button>
            <button
              type="button"
              onClick={() => navigateFromCard(card.passHref)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-white/15 cursor-pointer"
            >
              <QrCode size={12} />
              <span>Digital Pass</span>
            </button>
          </div>
        </div>
      );
    }

    if (card.kind === 'catering') {
      return (
        <div
          key={`catering_${idx}`}
          className={cn(
            'mt-2.5 rounded-xl border p-3 space-y-2.5',
            isDark ? 'bg-[#0B1120]/85 border-[#E8C166]/25' : 'bg-[#F4F7FC] border-slate-200'
          )}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-extrabold">E-Catering at {card.stationName}</p>
              <p className={cn('text-[11px]', isDark ? 'text-slate-400' : 'text-slate-500')}>
                PNR {card.pnr} • Delivery at {card.eta}
              </p>
            </div>
            <UtensilsCrossed size={15} className="text-[#D96B27]" />
          </div>

          <div className="space-y-1.5">
            {card.meals.map((m) => (
              <div
                key={m.id}
                className={cn(
                  'flex items-center justify-between rounded-lg border px-2.5 py-2 text-xs',
                  isDark ? 'bg-[#131C31] border-slate-700/70' : 'bg-white border-slate-200'
                )}
              >
                <div className="min-w-0 pr-2">
                  <p className="font-semibold truncate">{m.name}</p>
                  <p className={cn('text-[10.5px]', isDark ? 'text-slate-400' : 'text-slate-500')}>
                    {m.vendor} • ★ {m.rating}
                  </p>
                </div>
                <span className="font-mono-num tabular-nums font-bold shrink-0">₹{m.price}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigateFromCard(card.orderHref)}
            className={cn(
              'w-full inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold cursor-pointer',
              isDark ? 'gold-gradient-btn' : 'navy-btn'
            )}
          >
            <span>Order to Your Berth at {card.stationCode}</span>
            <ArrowRight size={13} />
          </button>
        </div>
      );
    }

    if (card.kind === 'station_hub') {
      return (
        <div
          key={`hub_${idx}`}
          className={cn(
            'mt-2.5 rounded-xl border p-3.5 space-y-2.5',
            isDark ? 'bg-[#0B1120]/85 border-[#E8C166]/25' : 'bg-[#F4F7FC] border-slate-200'
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-block rounded bg-[#D96B27]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#D96B27]">
                {card.badgeText}
              </span>
              <p className="mt-1 text-xs font-extrabold">
                {card.stationName} ({card.stationCode}) • {card.serviceTitle}
              </p>
              <p className={cn('text-[11px] mt-0.5', isDark ? 'text-slate-400' : 'text-slate-500')}>
                {card.platformNote}
              </p>
            </div>
            <Building2 size={16} className="text-[#D96B27] shrink-0" />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-bold font-mono-num tabular-nums">{card.priceLabel}</span>
            <button
              type="button"
              onClick={() => navigateFromCard(card.reserveHref)}
              className={cn(
                'inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold cursor-pointer',
                isDark ? 'gold-gradient-btn' : 'navy-btn'
              )}
            >
              <span>Reserve Voucher</span>
              <ArrowRight size={12} />
            </button>
          </div>
        </div>
      );
    }

    if (card.kind === 'connecting') {
      return (
        <div
          key={`conn_${idx}`}
          className={cn(
            'mt-2.5 rounded-xl border p-3.5 space-y-2',
            isDark ? 'bg-[#0B1120]/85 border-[#E8C166]/25' : 'bg-[#F4F7FC] border-slate-200'
          )}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-extrabold">
              1-Stop Via {card.hubName} ({card.hubCode})
            </p>
            <GitBranch size={15} className="text-emerald-500" />
          </div>
          <p className={cn('text-[11px]', isDark ? 'text-slate-300' : 'text-slate-600')}>
            Leg 1: {card.leg1Summary}
          </p>
          <p className={cn('text-[11px]', isDark ? 'text-slate-300' : 'text-slate-600')}>
            Leg 2: {card.leg2Summary}
          </p>
          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              Buffer {card.bufferDuration} • ₹{card.totalFare.toLocaleString('en-IN')}
            </span>
            <button
              type="button"
              onClick={() => navigateFromCard(card.routesHref)}
              className={cn(
                'inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold cursor-pointer',
                isDark ? 'gold-gradient-btn' : 'navy-btn'
              )}
            >
              <span>View Route</span>
              <ArrowRight size={12} />
            </button>
          </div>
        </div>
      );
    }

    return (
      <div
        key={`vac_${idx}`}
        className={cn(
          'mt-2.5 rounded-xl border p-3.5 space-y-2',
          isDark ? 'bg-[#0B1120]/85 border-[#E8C166]/25' : 'bg-[#F4F7FC] border-slate-200'
        )}
      >
        <div className="flex items-center justify-between">
          <p className="text-xs font-extrabold">
            {card.trainNumber} {card.trainName} • Coach {card.coach}
          </p>
          <Grid3X3 size={15} className={isDark ? 'text-[#E8C166]' : 'text-[#2563EB]'} />
        </div>
        <p className={cn('text-[11px]', isDark ? 'text-slate-300' : 'text-slate-600')}>
          {card.vacantCount} of {card.totalBerths} berths available • {card.platformNote}
        </p>
        <button
          type="button"
          onClick={() => navigateFromCard(card.vacancyHref)}
          className={cn(
            'w-full inline-flex items-center justify-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold cursor-pointer',
            isDark ? 'gold-gradient-btn' : 'navy-btn'
          )}
        >
          <span>Open 72-Berth Map</span>
          <ArrowRight size={12} />
        </button>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Floating AI Assistant Trigger */}
      <button
        type="button"
        onClick={() => openAssistant()}
        aria-label="Open Bharat Rail AI Assistant"
        className={cn(
          'hidden md:inline-flex fixed bottom-6 right-6 z-40 items-center gap-2.5 rounded-full px-4 py-3 text-xs font-bold shadow-xl border transition-transform hover:scale-[1.03] active:scale-[0.97] cursor-pointer',
          isDark
            ? 'gold-gradient-btn border-[#F3D58D]/40'
            : 'bg-[#0F1E3D] text-white border-[#0F1E3D] hover:bg-[#1A2D54]'
        )}
      >
        <Sparkles size={16} className={isDark ? 'text-[#0B1120]' : 'text-[#E8C166]'} />
        <span>Ask AI Assistant</span>
      </button>

      {/* Vaul Bottom Sheet (Mobile) / Centered Slide-Over Sheet (Desktop) */}
      <Drawer.Root open={open} onOpenChange={setOpen}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs" />
          <Drawer.Content
            aria-label="Bharat Rail AI Assistant"
            className={cn(
              'fixed bottom-0 inset-x-0 md:inset-auto md:right-6 md:bottom-6 md:w-[440px] z-50 flex flex-col rounded-t-3xl md:rounded-2xl border shadow-2xl max-h-[86dvh] md:max-h-[82vh] pb-safe outline-none',
              isDark
                ? 'bg-[#131C31] border-[#E8C166]/30 text-[#F8FAFC]'
                : 'bg-white border-[#E5E7EB] text-[#0F1E3D]'
            )}
          >
            {/* Drag Handle */}
            <div className="flex justify-center pt-2.5 pb-1 md:hidden">
              <span
                className={cn(
                  'h-1.5 w-11 rounded-full',
                  isDark ? 'bg-[#E8C166]/35' : 'bg-slate-300'
                )}
              />
            </div>

            {/* Header */}
            <div
              className={cn(
                'flex items-center justify-between gap-3 px-4 py-3 border-b',
                isDark ? 'border-[#E8C166]/20' : 'border-slate-100'
              )}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-xl',
                    isDark ? 'bg-[#E8C166]/15 text-[#E8C166]' : 'bg-[#0F1E3D] text-white'
                  )}
                >
                  <Ticket size={17} />
                </div>
                <div>
                  <Drawer.Title className="text-sm font-extrabold tracking-tight">
                    Bharat Rail AI Assistant
                  </Drawer.Title>
                  <Drawer.Description
                    className={cn('text-[11px]', isDark ? 'text-slate-400' : 'text-slate-500')}
                  >
                    Smart Rail Intent • Voice &amp; Instant Actions
                  </Drawer.Description>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI Assistant"
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full border cursor-pointer',
                  isDark
                    ? 'border-[#E8C166]/25 text-slate-300 hover:bg-white/5'
                    : 'border-slate-200 text-slate-500 hover:bg-slate-100'
                )}
              >
                <X size={15} />
              </button>
            </div>

            {/* Quick Suggestion Chips */}
            <div
              data-vaul-no-drag=""
              className={cn(
                'flex items-center gap-2 overflow-x-auto no-scrollbar px-4 py-2.5 border-b',
                isDark ? 'border-[#E8C166]/10 bg-[#0B1120]/40' : 'border-slate-100 bg-[#F4F7FC]'
              )}
            >
              {QUICK_SUGGESTIONS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => void sendMessage(chip)}
                  className={cn(
                    'chip shrink-0 rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition-transform active:scale-95 cursor-pointer',
                    isDark
                      ? 'border-[#E8C166]/30 bg-[#131C31] text-[#F3D58D] hover:border-[#E8C166]'
                      : 'border-slate-200 bg-white text-[#0F1E3D] hover:border-[#2563EB]'
                  )}
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Messages Thread */}
            <div
              data-vaul-no-drag=""
              className="flex-1 overflow-y-auto overscroll-contain px-4 py-3.5 space-y-3"
            >
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={cn('flex flex-col', isUser ? 'items-end' : 'items-start')}
                  >
                    <div
                      className={cn(
                        'max-w-[92%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed',
                        isUser
                          ? isDark
                            ? 'bg-[#E8C166] text-[#0B1120] font-semibold rounded-br-sm'
                            : 'bg-[#0F1E3D] text-white font-semibold rounded-br-sm'
                          : isDark
                            ? 'bg-[#0B1120]/80 border border-[#E8C166]/20 text-slate-100 rounded-bl-sm'
                            : 'bg-slate-100 border border-transparent text-[#0F1E3D] rounded-bl-sm'
                      )}
                    >
                      <p>{msg.content}</p>
                      {msg.cards?.map((c, idx) => renderActionCard(c, idx))}
                    </div>
                    <span className="mt-1 px-1 text-[10px] text-[var(--text-muted)]">
                      {msg.timestamp}
                      {msg.engine === 'gemini-enhanced' ? ' • Gemini' : ''}
                    </span>
                  </div>
                );
              })}

              {isSending && (
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] px-1">
                  <Loader2 size={14} className="animate-spin" />
                  <span>Checking live rail schedules &amp; PNRs...</span>
                </div>
              )}

              <div ref={listEndRef} />
            </div>

            {/* Composer */}
            <form
              data-vaul-no-drag=""
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className={cn(
                'flex items-center gap-2 px-3.5 py-3 border-t',
                isDark ? 'border-[#E8C166]/20 bg-[#0B1120]/60' : 'border-slate-200 bg-white'
              )}
            >
              {speechSupported && (
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer',
                    isListening
                      ? 'bg-rose-500 text-white border-rose-500 animate-pulse'
                      : isDark
                        ? 'border-[#E8C166]/30 bg-[#131C31] text-[#E8C166]'
                        : 'border-slate-200 bg-slate-50 text-[#0F1E3D]'
                  )}
                >
                  {isListening ? <MicOff size={17} /> : <Mic size={17} />}
                </button>
              )}

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                enterKeyHint="send"
                placeholder={isListening ? 'Listening… speak your rail query' : 'Ask about trains, PNR, food, lounges…'}
                className={cn(
                  'flex-1 rounded-xl border px-3.5 py-2.5 text-base md:text-sm outline-none transition-colors',
                  isDark
                    ? 'bg-[#131C31] border-[#E8C166]/25 text-white placeholder:text-slate-400 focus:border-[#E8C166]'
                    : 'bg-[#F4F7FC] border-slate-200 text-[#0F1E3D] placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white'
                )}
              />

              <button
                type="submit"
                disabled={!input.trim() || isSending}
                aria-label="Send message"
                className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full disabled:opacity-50 cursor-pointer',
                  isDark ? 'gold-gradient-btn' : 'navy-btn'
                )}
              >
                <Send size={16} />
              </button>
            </form>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </>
  );
}
