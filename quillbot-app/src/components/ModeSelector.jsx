import React from 'react';
import { ShieldCheck, Zap, Sparkles, Palette, Scissors, Maximize2, MessageSquare, Newspaper, GraduationCap, UserCheck, Flame } from 'lucide-react';
import { PERSONA_PROFILES } from '../services/humanizerEngine';

const MODES = [
  {
    id: 'bypass',
    label: 'Deep Bypass',
    icon: Flame,
    badge: '6-Layer Engine',
    description: 'Maximum transformation: active voice, discourse humanization, burstiness modulation, RLHF fingerprint removal. Targets ZeroGPT & GPTZero.'
  },
  {
    id: 'humanize',
    label: 'Humanize',
    icon: ShieldCheck,
    badge: '120+ AI Rules',
    description: '6-layer system removing 120+ banned AI words, RLHF fingerprints, passive voice, and uniform sentence rhythm.'
  },
  {
    id: 'conversational',
    label: 'Conversational',
    icon: MessageSquare,
    description: 'Direct, natural speaking tone with contractions and punchy flow.'
  },
  {
    id: 'journalistic',
    label: 'Journalistic',
    icon: Newspaper,
    description: 'Fact-first, clear reporting style without filler.'
  },
  {
    id: 'academic',
    label: 'Academic Stealth',
    icon: GraduationCap,
    badge: 'RLHF Removed',
    description: 'Academic Stealth: removes all RLHF fingerprints and AI clichés while preserving formal academic register, no contractions.'
  },
  {
    id: 'standard',
    label: 'Standard',
    icon: Zap,
    description: 'Balanced rewriting for natural everyday clarity.'
  },
  {
    id: 'fluent',
    label: 'Fluent',
    icon: Sparkles,
    description: 'Fixes grammar errors and enhances smooth sentence transitions.'
  },
  {
    id: 'creative',
    label: 'Creative',
    icon: Palette,
    description: 'Expressive vocabulary and engaging stylistic variations.'
  },
  {
    id: 'shorten',
    label: 'Shorten',
    icon: Scissors,
    description: 'Trims fluff and condenses text to essential facts.'
  },
  {
    id: 'expand',
    label: 'Expand',
    icon: Maximize2,
    description: 'Adds contextual detail and descriptive depth.'
  }
];

export default function ModeSelector({ activeMode, onSelectMode, activePersona, onSelectPersona }) {
  return (
    <div style={{ marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      
      {/* Modes & Persona Bar Header */}
      <div className="mode-header-bar">
        
        {/* Mode Pills Container */}
        <div className="mode-pills-scroll">
          {MODES.map(mode => {
            const Icon = mode.icon;
            const isActive = activeMode === mode.id;

            return (
              <button
                key={mode.id}
                onClick={() => onSelectMode(mode.id)}
                className={`btn ${isActive ? 'btn-primary' : 'btn-ghost'}`}
                title={mode.description}
                style={{
                  borderRadius: '9999px',
                  padding: '0.45rem 1.1rem',
                  fontSize: '0.82rem',
                  whiteSpace: 'nowrap',
                  fontWeight: isActive ? 700 : 500,
                  boxShadow: isActive ? '0 4px 14px rgba(99, 102, 241, 0.35)' : 'none',
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              >
                <Icon size={15} color={mode.id === 'bypass' && !isActive ? '#10b981' : undefined} />
                <span>{mode.label}</span>
                {mode.badge && (
                  <span style={{
                    fontSize: '0.62rem',
                    padding: '1px 6px',
                    borderRadius: '9999px',
                    background: isActive ? 'rgba(255, 255, 255, 0.25)' : mode.id === 'bypass' ? 'rgba(16, 185, 129, 0.25)' : 'rgba(99, 102, 241, 0.2)',
                    color: isActive ? '#ffffff' : mode.id === 'bypass' ? '#34d399' : '#818cf8',
                    marginLeft: '3px',
                    fontWeight: 700
                  }}>
                    {mode.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Persona Selector Dropdown */}
        <div className="persona-selector-box">
          <UserCheck size={16} color="var(--accent-purple)" />
          <select
            value={activePersona}
            onChange={(e) => onSelectPersona(e.target.value)}
            title="Choose a Persona Profile for rewriting tone"
            style={{
              padding: '0.35rem 0.5rem',
              background: 'transparent',
              color: 'var(--text-primary)',
              border: 'none',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            {Object.entries(PERSONA_PROFILES).map(([key, persona]) => (
              <option key={key} value={key} style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
                Persona: {persona.name}
              </option>
            ))}
          </select>
        </div>

      </div>
    </div>
  );
}
