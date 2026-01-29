/**
 * ResearchInsightPanel.tsx
 * Displays the raw "Thinking" log from MiniMax M2.1
 * Shows the AI's reasoning process for BPM decisions
 */

import React from 'react';
import { Brain, Lightbulb, BookOpen, Target, ChevronRight } from 'lucide-react';
import { useThinkingLog, useCoachDecision } from '../store/useStrideSyncStore';
import { useStrideSyncStore } from '../store/useStrideSyncStore';

export const ResearchInsightPanel: React.FC = () => {
  const thinkingLog = useThinkingLog();
  const coachDecision = useCoachDecision();
  const isAnalyzing = useStrideSyncStore((state) => state.isAnalyzing);

  // Parse thinking sections
  const parseSections = (log: string) => {
    if (!log) return [];

    const sections = log.split('---').filter(Boolean);
    return sections.map((section) => {
      const lines = section.trim().split('\n');
      const headerMatch = lines[0]?.match(/([🔍📚⚡🎯])\s*\[(\w+)\]/);

      if (headerMatch) {
        return {
          icon: headerMatch[1],
          category: headerMatch[2],
          content: lines.slice(1).join('\n').trim()
        };
      }

      return {
        icon: '📝',
        category: 'NOTE',
        content: section.trim()
      };
    });
  };

  const sections = parseSections(thinkingLog);

  const getCategoryIcon = (category: string) => {
    switch (category.toUpperCase()) {
      case 'ANALYSIS':
        return <Brain className="w-4 h-4" />;
      case 'RESEARCH':
        return <BookOpen className="w-4 h-4" />;
      case 'DECISION':
        return <Lightbulb className="w-4 h-4" />;
      case 'OPTIMIZATION':
        return <Target className="w-4 h-4" />;
      default:
        return <ChevronRight className="w-4 h-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category.toUpperCase()) {
      case 'ANALYSIS':
        return 'text-stride-accent border-stride-accent/30 bg-stride-accent/10';
      case 'RESEARCH':
        return 'text-purple-400 border-purple-400/30 bg-purple-400/10';
      case 'DECISION':
        return 'text-stride-energy border-stride-energy/30 bg-stride-energy/10';
      case 'OPTIMIZATION':
        return 'text-stride-warning border-stride-warning/30 bg-stride-warning/10';
      default:
        return 'text-gray-400 border-gray-400/30 bg-gray-400/10';
    }
  };

  return (
    <div className="bg-stride-darker/80 rounded-2xl border border-stride-accent/20 p-6 backdrop-blur-sm h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-display font-bold text-white tracking-wider flex items-center gap-2">
            <Brain className="w-5 h-5 text-stride-accent" />
            RESEARCH INSIGHT
          </h2>
          <p className="text-stride-accent-dim text-sm font-mono mt-1">
            MiniMax M2.1 Interleaved Thinking Log
          </p>
        </div>

        {/* Analysis Status */}
        {isAnalyzing && (
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-stride-accent/20 border border-stride-accent/30">
            <div className="w-2 h-2 rounded-full bg-stride-accent animate-pulse" />
            <span className="text-stride-accent text-sm font-mono">ANALYZING</span>
          </div>
        )}
      </div>

      {/* Thinking Log Content */}
      <div className="flex-1 overflow-y-auto space-y-4 scrollbar-thin scrollbar-thumb-stride-accent/30 scrollbar-track-transparent">
        {sections.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <Brain className="w-16 h-16 text-stride-accent/30 mb-4" />
            <p className="text-stride-accent-dim font-mono">
              Awaiting biometric data...
            </p>
            <p className="text-stride-accent-dim/50 text-sm font-mono mt-2">
              AI analysis will begin after 5 seconds of data collection
            </p>
          </div>
        ) : (
          sections.map((section, index) => (
            <div
              key={index}
              className={`rounded-lg border p-4 ${getCategoryColor(section.category)}`}
            >
              <div className="flex items-center gap-2 mb-2">
                {getCategoryIcon(section.category)}
                <span className="font-display font-bold text-sm tracking-wider">
                  {section.category}
                </span>
              </div>
              <pre className="font-mono text-xs whitespace-pre-wrap opacity-90 leading-relaxed">
                {section.content}
              </pre>
            </div>
          ))
        )}
      </div>

      {/* Research Citation */}
      {coachDecision && (
        <div className="mt-4 pt-4 border-t border-stride-accent/20">
          <div className="flex items-start gap-2">
            <BookOpen className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-purple-400 text-xs font-mono font-bold mb-1">
                RESEARCH CITATION
              </p>
              <p className="text-purple-300/70 text-xs font-mono leading-relaxed">
                {coachDecision.research_citation}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Decision Summary */}
      {coachDecision && (
        <div className="mt-4 pt-4 border-t border-stride-accent/20">
          <div className="bg-stride-dark/50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="w-4 h-4 text-stride-energy" />
              <span className="text-stride-energy font-display font-bold text-sm">
                AI DECISION SUMMARY
              </span>
            </div>
            <p className="text-white/80 text-sm font-mono leading-relaxed">
              {coachDecision.reasoning}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResearchInsightPanel;
