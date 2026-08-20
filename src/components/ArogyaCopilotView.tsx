import React, { useState, useRef, useEffect } from 'react';
import {
  BotMessageSquare,
  Send,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Clock
} from 'lucide-react';
import { useArogya } from '../context/ArogyaContext';

export const ArogyaCopilotView: React.FC = () => {
  const { copilotMessages, isCopilotLoading, sendCopilotMessage, setSelectedPhcById, setActiveTab } = useArogya();
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [copilotMessages, isCopilotLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isCopilotLoading) return;
    sendCopilotMessage(inputText);
    setInputText('');
  };

  const handleSuggestedClick = (text: string) => {
    if (isCopilotLoading) return;
    sendCopilotMessage(text);
  };

  const defaultSuggestedQuestions = [
    'Which PHCs are at highest stock-out risk?',
    'Which medicines need redistribution today?',
    'Why is demand increasing in Mysuru?',
    'Give me today\'s top five actions.'
  ];

  return (
    <div className="space-y-4 pb-12 max-w-4xl mx-auto flex flex-col h-[calc(100vh-140px)]">
      {/* Header */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 p-0.5 flex items-center justify-center shadow-lg shadow-sky-500/20">
            <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center">
              <BotMessageSquare className="w-5 h-5 text-sky-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-100">Arogya Copilot</h3>
              <span className="text-[10px] font-bold px-2 py-0.2 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                Gemini 3.7 Flash
              </span>
            </div>
            <p className="text-xs text-slate-400">
              National Health Administrative Decision Support & Triage Assistant
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 text-xs text-emerald-400 font-medium bg-emerald-950/40 border border-emerald-800/40 px-3 py-1 rounded-xl">
          <ShieldCheck className="w-4 h-4" />
          <span>Real-time Telemetry Grounded</span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 bg-slate-900/60 border border-slate-800 rounded-2xl p-4 overflow-y-auto space-y-4 custom-scrollbar">
        {copilotMessages.map((msg) => {
          const isUser = msg.sender === 'user';

          return (
            <div
              key={msg.id}
              className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-500/30 text-sky-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="w-4 h-4" />
                </div>
              )}

              <div
                className={`rounded-2xl p-4 text-xs md:text-sm max-w-2xl space-y-3 ${
                  isUser
                    ? 'bg-sky-600 text-white rounded-tr-none'
                    : 'bg-slate-950/80 border border-slate-800 text-slate-200 rounded-tl-none shadow-md'
                }`}
              >
                <div className="leading-relaxed whitespace-pre-wrap">{msg.text}</div>

                {/* Structured Decision Framework (Finding, Evidence, Risk, Recommended Action) */}
                {!isUser && (msg.finding || msg.evidence || msg.risk || msg.recommendedAction) && (
                  <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
                    {msg.finding && (
                      <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                        <strong className="text-teal-400 font-semibold uppercase text-[10px] block mb-0.5">
                          1. Core Diagnostic Finding
                        </strong>
                        <span className="text-slate-200">{msg.finding}</span>
                      </div>
                    )}

                    {msg.evidence && (
                      <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
                        <strong className="text-indigo-400 font-semibold uppercase text-[10px] block mb-0.5">
                          2. Clinical & Supply Telemetry Evidence
                        </strong>
                        <span className="text-slate-300">{msg.evidence}</span>
                      </div>
                    )}

                    {msg.risk && (
                      <div className="p-2.5 bg-rose-950/30 rounded-xl border border-rose-500/30">
                        <strong className="text-rose-400 font-semibold uppercase text-[10px] block mb-0.5">
                          3. Risk Projection
                        </strong>
                        <span className="text-rose-200">{msg.risk}</span>
                      </div>
                    )}

                    {msg.recommendedAction && (
                      <div className="p-2.5 bg-emerald-950/30 rounded-xl border border-emerald-500/30">
                        <strong className="text-emerald-400 font-semibold uppercase text-[10px] block mb-0.5">
                          4. Actionable Administrative Recommendation
                        </strong>
                        <span className="text-emerald-200">{msg.recommendedAction}</span>
                      </div>
                    )}

                    {/* Quick navigation action buttons */}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => setSelectedPhcById('phc-mys-042')}
                        className="text-[11px] text-teal-400 hover:text-teal-300 font-semibold flex items-center gap-1 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800"
                      >
                        <Building2 className="w-3 h-3" />
                        <span>Inspect PHC Mysuru 042</span>
                      </button>
                      <button
                        onClick={() => setActiveTab('redistribution')}
                        className="text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800"
                      >
                        <ArrowRight className="w-3 h-3" />
                        <span>Open Redistribution Engine</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Follow-up Question Chips */}
                {!isUser && msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                  <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                    <span className="text-[10px] text-slate-400 font-semibold uppercase">
                      Suggested Follow-Up Queries:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.suggestedFollowUps.map((q, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSuggestedClick(q)}
                          className="text-[11px] bg-slate-900 hover:bg-slate-800 text-sky-300 border border-slate-800 hover:border-sky-500/40 px-2.5 py-1 rounded-lg transition-colors text-left"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Loading Bubble */}
        {isCopilotLoading && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-500/30 text-sky-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 animate-spin" />
            </div>
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl rounded-tl-none p-4 text-xs text-slate-400 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-sky-400 animate-pulse"></div>
              <span>Analyzing national telemetry and synthesizing triage finding...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions Strip */}
      <div className="flex items-center gap-2 overflow-x-auto py-1 custom-scrollbar shrink-0">
        <span className="text-[10px] text-slate-400 font-bold uppercase whitespace-nowrap">
          Quick Prompts:
        </span>
        {defaultSuggestedQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSuggestedClick(q)}
            disabled={isCopilotLoading}
            className="text-[11px] bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-teal-500/40 px-3 py-1.5 rounded-xl whitespace-nowrap transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Field Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-slate-900/90 border border-slate-800 rounded-2xl p-2 flex items-center gap-2 shrink-0"
      >
        <input
          id="copilot-query-input"
          type="text"
          placeholder="Ask Arogya Copilot about stock-outs, demand surges, redistribution..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isCopilotLoading}
          className="flex-1 bg-transparent px-3 py-2 text-xs md:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
        />
        <button
          id="btn-send-copilot"
          type="submit"
          disabled={!inputText.trim() || isCopilotLoading}
          className="p-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-40 disabled:hover:bg-sky-500 text-slate-950 font-bold transition-colors shrink-0"
          title="Send query"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
