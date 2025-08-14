import React, { useState } from 'react';
import { LANGUAGES } from '../../utils/constants';

const Sidebar = ({ 
  onDevelop, 
  files, 
  activeFileIndex, 
  onFileSelect, 
  aiState,
  isMobile 
}) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = () => {
    if (prompt.trim()) {
      onDevelop(prompt.trim());
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleSubmit();
    }
  };

  const getFileIcon = (filePath) => {
    const ext = filePath.split('.').pop()?.toLowerCase();
    return LANGUAGES[ext]?.icon || LANGUAGES.default.icon;
  };

  const getFileColor = (filePath) => {
    const ext = filePath.split('.').pop()?.toLowerCase();
    return LANGUAGES[ext]?.color || LANGUAGES.default.color;
  };

  return (
    <div className="cyber-panel" style={{
      width: isMobile ? '100%' : '380px',
      height: isMobile ? 'auto' : 'calc(100vh - 80px)',
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem',
      overflowY: 'auto',
      margin: 0,
      borderRadius: 0,
      borderRight: '2px solid rgba(0, 245, 255, 0.3)'
    }}>
      {/* AI Prompt Section */}
      <div className="cyber-panel" style={{ padding: '1.5rem' }}>
        <h3 className="neon-text" style={{ 
          margin: '0 0 1rem 0',
          fontSize: '1.1rem',
          fontWeight: '600'
        }}>
          🧠 AI DEVELOPMENT NEXUS
        </h3>
        
        <textarea
          className="cyber-input"
          placeholder="Describe your project vision...
Example: 'Create a real-time chat app with React and WebSocket'
Use Ctrl+Enter to generate"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyPress={handleKeyPress}
          style={{
            width: '100%',
            minHeight: '120px',
            resize: 'vertical',
            fontFamily: 'inherit',
            fontSize: '0.9rem',
            lineHeight: '1.4'
          }}
          disabled={aiState.isProcessing}
        />
        
        <button 
          className="cyber-button-primary"
          onClick={handleSubmit}
          disabled={aiState.isProcessing || !prompt.trim()}
          style={{
            width: '100%',
            marginTop: '1rem',
            padding: '1rem',
            fontSize: '0.9rem',
            fontWeight: '700'
          }}
        >
          {aiState.isProcessing ? '🧠 AI TEAM ACTIVE...' : '🚀 GENERATE PROJECT'}
        </button>

        {/* AI Progress Display */}
        {aiState.isProcessing && (
          <div style={{ marginTop: '1rem' }}>
            <div className="cyber-text" style={{ 
              fontSize: '0.8rem',
              marginBottom: '0.5rem',
              color: 'var(--accent-cyan)'
            }}>
              {aiState.currentPhase}
            </div>
            <div className="cyber-progress">
              <div 
                className="cyber-progress-bar"
                style={{ width: `${aiState.progress}%` }}
              />
            </div>
          </div>
        )}

        {aiState.error && (
          <div style={{
            marginTop: '1rem',
            padding: '0.75rem',
            background: 'rgba(255, 0, 128, 0.1)',
            border: '1px solid rgba(255, 0, 128, 0.3)',
            borderRadius: '6px',
            color: 'var(--accent-magenta)',
            fontSize: '0.8rem'
          }}>
            ❌ {aiState.error}
          </div>
        )}
      </div>

      {/* Project Files Section */}
      <div className="cyber-panel" style={{ 
        padding: '1.5rem',
        flex: 1,
        display: 'flex',
        flexDirection: 'column'
      }}>
        <h3 className="neon-text" style={{ 
          margin: '0 0 1rem 0',
          fontSize: '1rem',
          fontWeight: '600'
        }}>
          📁 PROJECT FILES
        </h3>

        {files.length === 0 ? (
          <div style={{
            textAlign: 'center',
            color: 'var(--text-muted)',
            fontStyle: 'italic',
            padding: '2rem 0',
            border: '2px dashed rgba(255, 255, 255, 0.1)',
            borderRadius: '8px'
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎯</div>
            <div>No files generated yet</div>
            <div style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>
              Create a project above to see files here
            </div>
          </div>
        ) : (
          <div className="cyber-file-tree" style={{ flex: 1, overflowY: 'auto' }}>
            {files.map((file, index) => (
              <div 
                key={index}
                className={`cyber-file-item ${index === activeFileIndex ? 'active' : ''}`}
                onClick={() => onFileSelect(index)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem',
                  cursor: 'pointer',
                  borderRadius: '6px',
                  marginBottom: '0.25rem',
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  fontSize: '0.85rem'
                }}
              >
                <span 
                  style={{ 
                    fontSize: '1.1rem',
                    color: getFileColor(file.path),
                    flexShrink: 0
                  }}
                >
                  {getFileIcon(file.path)}
                </span>
                <span style={{
                  flex: 1,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}>
                  {file.path.split('/').pop()}
                </span>
                <span style={{
                  fontSize: '0.7rem',
                  color: 'var(--text-muted)',
                  flexShrink: 0
                }}>
                  {Math.round(file.content?.length / 1024 || 0)}KB
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="cyber-panel" style={{ padding: '1rem' }}>
        <div style={{ 
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '0.8rem',
          color: 'var(--text-secondary)'
        }}>
          <div>Files: <span className="neon-text">{files.length}</span></div>
          <div>Size: <span className="neon-text">
            {Math.round(files.reduce((acc, f) => acc + (f.content?.length || 0), 0) / 1024)}KB
          </span></div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;