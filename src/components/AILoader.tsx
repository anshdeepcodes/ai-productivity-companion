import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';

interface AILoaderProps {
  messages: string[];
  intervalMs?: number;
}

export default function AILoader({ messages, intervalMs = 2500 }: AILoaderProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (messages.length <= 1) return;
    const timer = setInterval(() => {
      setIndex(prev => (prev + 1) % messages.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [messages, intervalMs]);

  return (
    <div className="flex flex-col items-center justify-center p-6 text-center space-y-4 animate-fade-in" id="ai-loader-container">
      <div className="relative">
        {/* Spinner outer circle */}
        <div className="w-12 h-12 rounded-full border-2 border-purple-100 border-t-purple-600 border-r-purple-400 animate-spin" />
        {/* Pulsing inner core */}
        <div className="absolute inset-0 m-auto w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center shadow-md animate-pulse">
          <Sparkles className="w-3 h-3 text-white" />
        </div>
      </div>
      <div className="space-y-1">
        <p className="text-xs font-mono font-bold text-purple-600 uppercase tracking-widest animate-pulse">
          AI Engine Active
        </p>
        <p className="text-sm font-semibold text-slate-700 min-h-[20px] transition-all duration-300">
          {messages[index]}
        </p>
      </div>
    </div>
  );
}
