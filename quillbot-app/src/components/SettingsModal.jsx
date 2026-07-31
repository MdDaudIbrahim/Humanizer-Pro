import React, { useState } from 'react';
import { X, Key, Cpu, Check, Sparkles } from 'lucide-react';

const GEMINI_MODELS = [
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro (Highest Intelligence & Reasoning)', badge: 'Pro' },
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash (Ultra-Fast & Smart)', badge: 'Recommended' },
  { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash (Next-Gen Speed)', badge: 'Next-Gen' },
  { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro (Complex Context)', badge: 'Standard' },
  { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash (Fast)', badge: 'Standard' }
];

const OPENAI_MODELS = [
  { id: 'gpt-4o', name: 'GPT-4o (Omnimodal Intelligence)', badge: 'High Quality' },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini (Fast & Efficient)', badge: 'Fast' }
];

const GROQ_MODELS = [
  { id: 'llama-3.3-70b-versatile', name: 'LLaMA 3.3 70B (Groq Ultra-Fast Speed)', badge: 'Groq' }
];

export default function SettingsModal({
  isOpen,
  onClose,
  apiKey,
  onSaveApiKey,
  apiProvider,
  onSaveProvider,
  selectedModel,
  onSaveModel
}) {
  const [keyInput, setKeyInput] = useState(apiKey || '');
  const [providerInput, setProviderInput] = useState(apiProvider || 'built-in');
  const [modelInput, setModelInput] = useState(selectedModel || 'gemini-2.5-flash');
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    onSaveApiKey(keyInput);
    onSaveProvider(providerInput);
    onSaveModel(modelInput);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1000);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.75)',
      backdropFilter: 'blur(8px)',
      zIndex: 2000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem'
    }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '520px', padding: '1.5rem', animation: 'fadeIn 0.2s ease-out' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Cpu size={20} color="var(--accent-primary)" />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              API & Model Settings
            </h3>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSave}>
          
          {/* Provider Selection */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)', display: 'block', marginBottom: '0.5rem' }}>
              Select Execution Engine / Provider:
            </label>
            <select
              value={providerInput}
              onChange={(e) => {
                const newProvider = e.target.value;
                setProviderInput(newProvider);
                if (newProvider === 'gemini') setModelInput('gemini-2.5-flash');
                else if (newProvider === 'openai') setModelInput('gpt-4o-mini');
                else if (newProvider === 'groq') setModelInput('llama-3.3-70b-versatile');
              }}
              style={{
                width: '100%',
                padding: '0.65rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-input)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                fontSize: '0.9rem'
              }}
            >
              <option value="built-in">⚡ Built-in 3-Pass Anti-AI Engine (No API Key needed)</option>
              <option value="gemini">✨ Google Gemini API Models (Gemini 2.5 Pro, 2.5 Flash, 2.0 Flash, 1.5)</option>
              <option value="openai">🤖 OpenAI API Models (GPT-4o, GPT-4o-mini)</option>
              <option value="groq">🚀 Groq API Models (LLaMA 3.3 70B)</option>
            </select>
          </div>

          {/* Model Selection for Gemini */}
          {providerInput === 'gemini' && (
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)', display: 'block', marginBottom: '0.5rem' }}>
                <Sparkles size={14} style={{ display: 'inline', marginRight: '4px' }} color="var(--accent-primary)" />
                Choose Gemini Model:
              </label>
              <select
                value={modelInput}
                onChange={(e) => setModelInput(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.65rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-color)',
                  fontSize: '0.9rem'
                }}
              >
                {GEMINI_MODELS.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Model Selection for OpenAI */}
          {providerInput === 'openai' && (
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)', display: 'block', marginBottom: '0.5rem' }}>
                Choose OpenAI Model:
              </label>
              <select
                value={modelInput}
                onChange={(e) => setModelInput(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.65rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-color)',
                  fontSize: '0.9rem'
                }}
              >
                {OPENAI_MODELS.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* API Key Input */}
          {providerInput !== 'built-in' && (
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)', display: 'block', marginBottom: '0.5rem' }}>
                <Key size={14} style={{ display: 'inline', marginRight: '4px' }} />
                Enter {providerInput.toUpperCase()} API Key:
              </label>
              <input
                type="password"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder={`Paste your ${providerInput === 'gemini' ? 'AIza...' : providerInput === 'openai' ? 'sk-...' : 'gsk_...'} key here`}
                style={{
                  width: '100%',
                  padding: '0.65rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-color)',
                  fontSize: '0.9rem'
                }}
              />
              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                Keys are stored locally in your browser and used directly for API requests.
              </p>
            </div>
          )}

          {/* Save Button */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {saved ? <Check size={16} /> : null}
              <span>{saved ? 'Saved!' : 'Save Settings'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
