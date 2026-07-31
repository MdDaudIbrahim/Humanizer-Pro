import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ModeSelector from './components/ModeSelector';
import TextEditor from './components/TextEditor';
import OutputPane from './components/OutputPane';
import AnalyticsBar from './components/AnalyticsBar';
import SettingsModal from './components/SettingsModal';
import VoiceCalibrationModal from './components/VoiceCalibrationModal';
import SynonymPopup from './components/SynonymPopup';

import { paraphrasingService } from './services/aiService';
import { analyzeText } from './utils/readability';
import { processTextByMode } from './services/humanizerEngine';

const INITIAL_TEXT = `The Ready-Made Garment (RMG) industry is the largest export-oriented sector in Bangladesh and plays a crucial role in the country's economic development. However, increasing supply chain uncertainties, including port congestion, shipment delays, logistics constraints, and exchange-rate fluctuations, significantly affect export performance and operational efficiency. This study proposes an explainable machine learning framework for predicting supply chain disruptions using integrated operational and economic indicators collected from historical records (2015-2024). Experimental results demonstrate that CatBoost achieved the best overall performance, obtaining an accuracy of 88.17%, serving as a pivotal milestone.`;

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [activeMode, setActiveMode] = useState('bypass');
  const [activePersona, setActivePersona] = useState('default');
  
  const [inputText, setInputText] = useState(INITIAL_TEXT);
  const [outputText, setOutputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Undo / Redo History Stack State
  const [historyStack, setHistoryStack] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Settings & Voice Calibration State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [voiceCalibration, setVoiceCalibration] = useState(null);

  const [apiKey, setApiKey] = useState(localStorage.getItem('quillbot_api_key') || '');
  const [apiProvider, setApiProvider] = useState(localStorage.getItem('quillbot_provider') || 'built-in');
  const [selectedModel, setSelectedModel] = useState(localStorage.getItem('quillbot_model') || 'gemini-2.5-flash');

  // Synonym & Sentence Popover State
  const [selectedWord, setSelectedWord] = useState(null);
  const [selectedSentence, setSelectedSentence] = useState(null);
  const [popupPos, setPopupPos] = useState(null);

  // Initial Paraphrase on Load
  useEffect(() => {
    handleParaphrase(INITIAL_TEXT, activeMode, activePersona, voiceCalibration);
  }, []);

  // Theme switch effect
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Keyboard Shortcuts (Ctrl+Z for Undo, Ctrl+Y for Redo)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [historyStack, historyIndex]);

  const updateOutputWithHistory = (newOutput) => {
    const newHistory = historyStack.slice(0, historyIndex + 1);
    newHistory.push(newOutput);
    setHistoryStack(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setOutputText(newOutput);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      setOutputText(historyStack[prevIndex]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < historyStack.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setOutputText(historyStack[nextIndex]);
    }
  };

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleParaphrase = async (
    textToProcess = inputText,
    modeToProcess = activeMode,
    personaToProcess = activePersona,
    calibrationToUse = voiceCalibration
  ) => {
    if (!textToProcess || textToProcess.trim() === '') {
      setOutputText('');
      setHistoryStack([]);
      setHistoryIndex(-1);
      return;
    }

    setIsLoading(true);
    try {
      let result = '';
      if (apiProvider === 'built-in') {
        await new Promise(r => setTimeout(r, 250));
        result = processTextByMode(textToProcess, modeToProcess, personaToProcess, calibrationToUse);
      } else {
        result = await paraphrasingService({
          text: textToProcess,
          mode: modeToProcess,
          apiKey,
          apiProvider,
          selectedModel
        });
      }
      updateOutputWithHistory(result);
    } catch (err) {
      console.error('Paraphrasing error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleModeChange = (newMode) => {
    setActiveMode(newMode);
    handleParaphrase(inputText, newMode, activePersona, voiceCalibration);
  };

  const handlePersonaChange = (newPersona) => {
    setActivePersona(newPersona);
    handleParaphrase(inputText, activeMode, newPersona, voiceCalibration);
  };

  const handleClearAll = () => {
    setInputText('');
    setOutputText('');
    setHistoryStack([]);
    setHistoryIndex(-1);
  };

  const handleSaveApiKey = (key) => {
    setApiKey(key);
    localStorage.setItem('quillbot_api_key', key);
  };

  const handleSaveProvider = (provider) => {
    setApiProvider(provider);
    localStorage.setItem('quillbot_provider', provider);
  };

  const handleSaveModel = (model) => {
    setSelectedModel(model);
    localStorage.setItem('quillbot_model', model);
  };

  const handleSaveVoiceCalibration = (calData) => {
    setVoiceCalibration(calData);
    handleParaphrase(inputText, activeMode, activePersona, calData);
  };

  const handleWordClick = (word, sentenceContext, event) => {
    setSelectedWord(word);
    setSelectedSentence(sentenceContext);
    setPopupPos({
      top: event.clientY,
      left: event.clientX
    });
  };

  const handleSelectSynonym = (oldWord, newSynonym) => {
    if (!outputText) return;
    const updated = outputText.replace(new RegExp(`\\b${oldWord}\\b`), newSynonym);
    updateOutputWithHistory(updated);
    setSelectedWord(null);
  };

  const handleReplaceSentence = (oldSentence, newSentence) => {
    if (!outputText || !oldSentence) return;
    const updated = outputText.replace(oldSentence, newSentence);
    updateOutputWithHistory(updated);
    setSelectedWord(null);
  };

  // Live Analytics Calculations
  const inputAnalytics = analyzeText(inputText);
  const outputAnalytics = analyzeText(outputText || inputText);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)', position: 'relative', overflow: 'hidden' }}>
      
      {/* Background Ambient Light Orbs */}
      <div className="ambient-glow-1" />
      <div className="ambient-glow-2" />

      {/* Top Header Navbar */}
      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenVoiceCalibration={() => setIsVoiceModalOpen(true)}
        onClearAll={handleClearAll}
        voiceCalibration={voiceCalibration}
      />

      {/* Main Container */}
      <main className="app-main">
        
        {/* Mode & Persona Selectors */}
        <ModeSelector
          activeMode={activeMode}
          onSelectMode={handleModeChange}
          activePersona={activePersona}
          onSelectPersona={handlePersonaChange}
        />

        {/* Dual Editor Layout */}
        <div className="dual-editor-grid">
          
          {/* Left Text Editor */}
          <TextEditor
            text={inputText}
            onChangeText={(val) => {
              setInputText(val);
              if (!val.trim()) {
                setOutputText('');
                setHistoryStack([]);
                setHistoryIndex(-1);
              }
            }}
            onParaphrase={() => handleParaphrase(inputText, activeMode, activePersona, voiceCalibration)}
            isLoading={isLoading}
            analytics={inputAnalytics}
            onClear={handleClearAll}
          />

          {/* Right Output Pane */}
          <OutputPane
            outputText={outputText}
            inputText={inputText}
            isLoading={isLoading}
            onReParaphrase={() => handleParaphrase(inputText, activeMode, activePersona, voiceCalibration)}
            onWordClick={handleWordClick}
            onChangeOutputText={(val) => updateOutputWithHistory(val)}
            analytics={outputAnalytics}
            canUndo={historyIndex > 0}
            canRedo={historyIndex < historyStack.length - 1}
            onUndo={handleUndo}
            onRedo={handleRedo}
          />

        </div>

        {/* Analytics & Quality Audit Bar */}
        <AnalyticsBar
          analytics={outputAnalytics}
          inputWords={inputAnalytics.words}
          outputWords={outputAnalytics.words}
          voiceCalibration={voiceCalibration}
        />

      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        apiKey={apiKey}
        onSaveApiKey={handleSaveApiKey}
        apiProvider={apiProvider}
        onSaveProvider={handleSaveProvider}
        selectedModel={selectedModel}
        onSaveModel={handleSaveModel}
      />

      {/* Voice Calibration Modal */}
      <VoiceCalibrationModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        voiceCalibration={voiceCalibration}
        onSaveCalibration={handleSaveVoiceCalibration}
        onResetCalibration={() => {
          setVoiceCalibration(null);
          handleParaphrase(inputText, activeMode, activePersona, null);
        }}
      />

      {/* Synonym & Sentence Popover */}
      {selectedWord && (
        <SynonymPopup
          targetWord={selectedWord}
          targetSentence={selectedSentence}
          position={popupPos}
          onClose={() => setSelectedWord(null)}
          onSelectSynonym={handleSelectSynonym}
          onReplaceSentence={handleReplaceSentence}
          apiKey={apiKey}
          apiProvider={apiProvider}
          selectedModel={selectedModel}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      )}

    </div>
  );
}
