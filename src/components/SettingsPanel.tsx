import React, { useState } from 'react';
import { X, Key, Eye, EyeOff, Sparkles, MessageSquare, Hash, Save, ShieldAlert } from 'lucide-react';
import type { UserSettings } from '../types';

interface SettingsPanelProps {
  settings: UserSettings;
  onSave: (newSettings: UserSettings) => void;
  onClose: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onSave, onClose }) => {
  const [activeTab, setActiveTab] = useState<'api' | 'defaults'>('api');
  const [openaiKey, setOpenaiKey] = useState(settings.openaiApiKey);
  const [geminiKey, setGeminiKey] = useState(settings.geminiApiKey);
  const [selectedModel, setSelectedModel] = useState(settings.selectedModel);
  const [defaultCta, setDefaultCta] = useState(settings.defaultCta);
  const [defaultHashtags, setDefaultHashtags] = useState(settings.defaultHashtags);

  const [showOpenaiKey, setShowOpenaiKey] = useState(false);
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [showSavedMsg, setShowSavedMsg] = useState(false);

  const handleSave = () => {
    onSave({
      openaiApiKey: openaiKey,
      geminiApiKey: geminiKey,
      selectedModel: selectedModel,
      defaultCta: defaultCta,
      defaultHashtags: defaultHashtags,
    });
    setShowSavedMsg(true);
    setTimeout(() => {
      setShowSavedMsg(false);
      onClose();
    }, 1200);
  };

  const handleModelChange = (model: string) => {
    setSelectedModel(model);
    // Auto-fill API keys or warn if mismatch
  };

  const isModelOpenAI = selectedModel.startsWith('gpt');
  const isModelGemini = selectedModel.startsWith('gemini');

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(5, 3, 10, 0.75)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px',
      animation: 'slideIn 0.3s ease-out'
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '540px',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.12)'
      }}>
        
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '20px 24px',
          borderBottom: '1px solid var(--border-glass)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sparkles size={20} className="text-gradient-purple" style={{ animation: 'pulse-animation 2s infinite' }} />
            <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)', color: 'white' }}>Engine Settings</h3>
          </div>
          <button className="btn btn-secondary btn-icon" onClick={onClose} style={{ borderRadius: '50%' }}>
            <X size={16} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid var(--border-glass)',
          background: 'rgba(0, 0, 0, 0.15)'
        }}>
          <button 
            onClick={() => setActiveTab('api')}
            style={{
              flex: 1,
              padding: '14px',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'api' ? '2px solid var(--accent-purple)' : '2px solid transparent',
              color: activeTab === 'api' ? 'white' : 'var(--text-muted)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'all 0.2s'
            }}
          >
            <Key size={16} />
            API Keys & Models
          </button>
          <button 
            onClick={() => setActiveTab('defaults')}
            style={{
              flex: 1,
              padding: '14px',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'defaults' ? '2px solid var(--accent-purple)' : '2px solid transparent',
              color: activeTab === 'defaults' ? 'white' : 'var(--text-muted)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'all 0.2s'
            }}
          >
            <MessageSquare size={16} />
            Output Defaults
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
          {activeTab === 'api' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Security Banner */}
              <div style={{
                background: 'rgba(139, 92, 246, 0.06)',
                border: '1px solid rgba(139, 92, 246, 0.15)',
                borderRadius: '8px',
                padding: '12px 16px',
                display: 'flex',
                gap: '12px',
                alignItems: 'flex-start'
              }}>
                <ShieldAlert size={18} style={{ color: 'var(--accent-purple)', flexShrink: 0, marginTop: '2px' }} />
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                  <strong>Client-Side Storage:</strong> Your API keys are saved locally in your own browser's cache. They are sent directly to the model provider (OpenAI or Google) and never pass through any secondary server.
                </p>
              </div>

              {/* Model Select */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Active LLM Model
                </label>
                <select 
                  className="glass-input" 
                  value={selectedModel} 
                  onChange={(e) => handleModelChange(e.target.value)}
                  style={{
                    padding: '12px',
                    width: '100%',
                    cursor: 'pointer',
                    background: 'rgba(10, 8, 20, 0.8)'
                  }}
                >
                  <optgroup label="OpenAI (requires OpenAI Key)">
                    <option value="gpt-4o-mini">GPT-4o Mini (Fast & Cost-Efficient)</option>
                    <option value="gpt-4o">GPT-4o (Premium Quality)</option>
                  </optgroup>
                  <optgroup label="Google Gemini (requires Gemini Key)">
                    <option value="gemini-1.5-flash">Gemini 1.5 Flash (Super Fast)</option>
                    <option value="gemini-1.5-pro">Gemini 1.5 Pro (High Reasoning)</option>
                  </optgroup>
                </select>
              </div>

              {/* OpenAI Key */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    OpenAI API Key
                  </label>
                  {isModelOpenAI && !openaiKey && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--accent-pink)' }}>Active model requires this key</span>
                  )}
                </div>
                <div style={{ position: 'relative' }}>
                  <input 
                    type={showOpenaiKey ? "text" : "password"} 
                    className="glass-input"
                    value={openaiKey}
                    onChange={(e) => setOpenaiKey(e.target.value)}
                    placeholder="sk-proj-..."
                    style={{ padding: '12px 42px 12px 12px', width: '100%', fontSize: '0.9rem' }}
                  />
                  <button 
                    onClick={() => setShowOpenaiKey(!showOpenaiKey)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer'
                    }}
                  >
                    {showOpenaiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Gemini Key */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Google Gemini API Key
                  </label>
                  {isModelGemini && !geminiKey && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--accent-pink)' }}>Active model requires this key</span>
                  )}
                </div>
                <div style={{ position: 'relative' }}>
                  <input 
                    type={showGeminiKey ? "text" : "password"} 
                    className="glass-input"
                    value={geminiKey}
                    onChange={(e) => setGeminiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    style={{ padding: '12px 42px 12px 12px', width: '100%', fontSize: '0.9rem' }}
                  />
                  <button 
                    onClick={() => setShowGeminiKey(!showGeminiKey)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer'
                    }}
                  >
                    {showGeminiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Status note */}
              {!openaiKey && !geminiKey && (
                <div style={{
                  fontSize: '0.8rem',
                  color: 'var(--text-muted)',
                  textAlign: 'center',
                  padding: '8px',
                  background: 'rgba(255,255,255,0.02)',
                  borderRadius: '6px',
                  border: '1px dashed var(--border-glass)'
                }}>
                  No keys set. The system will run in <strong>Mock/Demo Mode</strong> with local templates.
                </div>
              )}

            </div>
          )}

          {activeTab === 'defaults' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Default CTA */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Default Call-to-Action (CTA)
                </label>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Override the platform's default CTA with your own link, question, or sign-off.
                </p>
                <input 
                  type="text" 
                  className="glass-input"
                  value={defaultCta}
                  onChange={(e) => setDefaultCta(e.target.value)}
                  placeholder="e.g. Subscribe to our newsletter at yoursite.com!"
                  style={{ padding: '12px', width: '100%', fontSize: '0.9rem' }}
                />
              </div>

              {/* Default Hashtags */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Default Hashtags
                </label>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  A list of default hashtags appended at the end of generated social content.
                </p>
                <div style={{ position: 'relative' }}>
                  <span style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)'
                  }}>
                    <Hash size={16} />
                  </span>
                  <input 
                    type="text" 
                    className="glass-input"
                    value={defaultHashtags}
                    onChange={(e) => setDefaultHashtags(e.target.value)}
                    placeholder="growth marketing startups"
                    style={{ padding: '12px 12px 12px 34px', width: '100%', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '20px 24px',
          borderTop: '1px solid var(--border-glass)',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '12px',
          background: 'rgba(0, 0, 0, 0.15)'
        }}>
          <button className="btn btn-secondary" onClick={onClose} disabled={showSavedMsg}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSave} disabled={showSavedMsg}>
            <Save size={16} />
            {showSavedMsg ? 'Saved Configuration!' : 'Save Settings'}
          </button>
        </div>

      </div>
    </div>
  );
};
