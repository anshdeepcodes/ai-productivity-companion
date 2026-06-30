import React from 'react';
import { Brain, AlertTriangle, ShieldCheck, Zap, RefreshCw, Sparkles } from 'lucide-react';
import { AIWorkloadRecommendation } from '../types';

interface RecommendationCardProps {
  recommendation: AIWorkloadRecommendation | null;
  loading: boolean;
  onRefresh: () => void;
  hasTasks: boolean;
}

export default function RecommendationCard({ 
  recommendation, 
  loading, 
  onRefresh,
  hasTasks
}: RecommendationCardProps) {
  
  if (!hasTasks) {
    return (
      <div 
        className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm relative overflow-hidden"
        id="recommendation-empty-card"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center shrink-0">
              <Brain className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-800 font-display">Proactive AI Workload recommendation</h3>
              <p className="text-xs text-slate-500 mt-0.5">Queue is currently empty. Build task objectives to populate analytics.</p>
            </div>
          </div>
          <button 
            disabled 
            className="text-xs px-4 py-2 rounded-xl bg-slate-50 border border-slate-100 text-slate-400 font-mono"
          >
            Awaiting Workload
          </button>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm relative overflow-hidden transition-all duration-300 hover:shadow-md hover:border-purple-200"
      id="recommendation-coaching-card"
    >
      {/* Premium ambient decorative glowing blobs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-12 w-64 h-64 bg-cyan-500/5 rounded-full blur-[80px] pointer-events-none" />

      {/* Top Banner indicating Premium AI Insight */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
        <div className="flex items-center gap-3">
          {/* 1. AI ICON */}
          <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center relative shrink-0 shadow-sm">
            <Sparkles className="w-5 h-5 text-purple-600 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-cyan-500 animate-ping" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-cyan-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-mono font-bold tracking-widest text-purple-600 bg-purple-50 px-2 py-0.5 rounded border border-purple-100">
                PROACTIVE DIAGNOSTIC REPORT
              </span>
              <span className="text-[9px] font-mono text-cyan-600 font-medium">
                ⚡ Real-time Stream
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-800 font-display mt-0.5 tracking-tight">
              Live Backlog & Focus Diagnostic
            </h3>
          </div>
        </div>

        <button
          onClick={onRefresh}
          disabled={loading}
          className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 hover:bg-slate-100 text-slate-700 transition-all flex items-center gap-2 text-xs font-mono disabled:opacity-40 cursor-pointer"
          title="Recalculate AI recommendation metrics"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-purple-500' : ''}`} />
          {loading ? "Analyzing..." : "Refresh"}
        </button>
      </div>

      {loading ? (
        <div className="py-12 flex flex-col items-center justify-center space-y-4" id="loading-recommendation-block">
          <div className="relative">
            <div className="w-10 h-10 rounded-full border-2 border-purple-100 border-t-purple-600 animate-spin" />
            <Brain className="w-4 h-4 text-purple-600 absolute inset-0 m-auto animate-pulse" />
          </div>
          <p className="text-xs font-mono text-purple-600 animate-pulse">Running advanced workload modeling & parsing mental fatigue indices...</p>
        </div>
      ) : recommendation ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch" id="recommendation-content-view">
          
          {/* Quadrant Left: Stress Reasoning & Summary */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-4">
            
            {/* 3. REASONING Block */}
            <div className="space-y-2 bg-slate-50 border border-slate-100 p-4 rounded-xl">
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-purple-600 uppercase tracking-widest font-bold">
                <Brain className="w-3.5 h-3.5 text-purple-600" />
                AI Stress & Risk Rationale (Reasoning)
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
                {recommendation.currentWorkloadSummary}
              </p>
            </div>

            {/* 4. SUGGESTED ACTION Block */}
            <div className="bg-cyan-50/50 border border-cyan-100 rounded-xl p-4 flex items-start gap-3 relative overflow-hidden">
              <div className="absolute top-0 right-0 text-[8px] font-mono font-bold text-cyan-600/40 uppercase tracking-widest p-1.5 select-none pointer-events-none">
                SUGGESTED ACTION
              </div>
              <div className="p-2 bg-cyan-100 border border-cyan-200 rounded-lg text-cyan-600 mt-0.5 shrink-0 animate-pulse">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-mono text-cyan-600 uppercase tracking-wider font-bold">Optimization Protocol Directive</p>
                <p className="text-xs text-slate-700 font-medium mt-1 leading-relaxed">
                  {recommendation.recommendedAction}
                </p>
              </div>
            </div>
          </div>

          {/* Quadrant Right: High Risk Alerts & Confidence Score */}
          <div className="md:col-span-5 flex flex-col justify-between space-y-4 border-t md:border-t-0 md:border-l border-slate-100 md:pl-6 pt-4 md:pt-0">
            
            {/* Highest Risk Highlight */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                <span className="text-[10px] font-mono text-rose-600 uppercase tracking-wider font-semibold">Highest Risk Element Detected</span>
              </div>
              <div className="bg-rose-50 border border-rose-100 rounded-xl p-3.5">
                <p className="text-xs font-bold text-rose-700 line-clamp-1">{recommendation.highestRiskTask}</p>
                <p className="text-[11px] text-rose-600 mt-1 leading-relaxed font-medium">
                  {recommendation.reasonForRisk}
                </p>
              </div>
            </div>

            {/* 2. CONFIDENCE SCORE Display */}
            <div className="flex items-center justify-between gap-4 bg-slate-50 border border-slate-100 rounded-xl p-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4.5 h-4.5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-[9px] font-mono text-slate-400 uppercase">Decision Engine Trust</p>
                  <p className="text-xs text-slate-700 font-semibold font-display">Plan Confidence Index</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xl font-mono font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-xl inline-block shadow-sm">
                  {recommendation.aiConfidenceScore}%
                </span>
              </div>
            </div>

          </div>

        </div>
      ) : (
        <div className="py-6 text-center text-xs text-slate-500 font-mono">
          Proactive advice is being prepared. Click Refresh or add tasks to trigger live stress diagnostics.
        </div>
      )}
    </div>
  );
}
