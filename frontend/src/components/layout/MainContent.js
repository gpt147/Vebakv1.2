import React, { Suspense } from 'react';
import FileTabs from '../editor/FileTabs';
import OutputPanel from '../terminal/OutputPanel';
import MindMap from '../visualization/MindMap';

const MainContent = ({
  activeTab,
  onTabChange,
  files,
  activeFileIndex,
  openTabs,
  onFileSelect,
  onTabClose,
  onRunCode,
  onClearCache,
  outputContent,
  onClearOutput,
  aiResult,
  settings,
  MonacoEditor
}) => {
  const tabs = [
    { id: 'editor', label: '📝 EDITOR', icon: '📝' },
    { id: 'structure', label: '🗺️ STRUCTURE', icon: '🗺️' },
    { id: 'terminal', label: '💻 TERMINAL', icon: '💻' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'editor':
        return (
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            height: '100%',
            background: 'var(--bg-primary)'
          }}>
            {/* File Tabs */}
            {openTabs.length > 0 && (
              <FileTabs
                files={files}
                openTabs={openTabs}
                activeFileIndex={activeFileIndex}
                onFileSelect={onFileSelect}
                onTabClose={onTabClose}
              />
            )}

            {/* Editor */}
            <div style={{ flex: 1, overflow: 'hidden' }}>
              {files.length > 0 && files[activeFileIndex] ? (
                <Suspense fallback={
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-secondary)'
                  }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🔄</div>
                      <div className="neon-text">Loading Neural Editor...</div>
                    </div>
                  </div>
                }>
                  <MonacoEditor 
                    file={files[activeFileIndex]}
                    theme={settings.theme}
                    fontSize={settings.fontSize}
                    onChange={(newContent) => {
                      // Handle file content changes
                      const updatedFiles = [...files];
                      updatedFiles[activeFileIndex] = {
                        ...updatedFiles[activeFileIndex],
                        content: newContent
                      };
                      // You would call a prop here to update files
                    }}
                  />
                </Suspense>
              ) : (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  background: 'var(--bg-primary)',
                  textAlign: 'center',
                  padding: '2rem'
                }}>
                  <div>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🚀</div>
                    <h2 className="cyber-title" style={{ 
                      fontSize: '2rem', 
                      marginBottom: '1rem' 
                    }}>
                      Welcome to the Nexus
                    </h2>
                    <p className="cyber-text" style={{ 
                      fontSize: '1.1rem',
                      marginBottom: '2rem',
                      color: 'var(--text-secondary)'
                    }}>
                      Your AI Development Partner
                    </p>
                    
                    <div style={{ 
                      display: 'flex', 
                      gap: '2rem',
                      justifyContent: 'center',
                      flexWrap: 'wrap',
                      marginBottom: '2rem'
                    }}>
                      <div className="cyber-panel" style={{ 
                        padding: '1rem',
                        textAlign: 'center',
                        minWidth: '150px'
                      }}>
                        <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🧠</div>
                        <div className="neon-text">Multi-AI</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          Collaboration
                        </div>
                      </div>
                      
                      <div className="cyber-panel" style={{ 
                        padding: '1rem',
                        textAlign: 'center',
                        minWidth: '150px'
                      }}>
                        <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🗺️</div>
                        <div className="neon-text">Visual</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          Structure
                        </div>
                      </div>
                      
                      <div className="cyber-panel" style={{ 
                        padding: '1rem',
                        textAlign: 'center',
                        minWidth: '150px'
                      }}>
                        <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>📱</div>
                        <div className="neon-text">Termux</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          Optimized
                        </div>
                      </div>
                    </div>
                    
                    <p className="neon-text" style={{ fontSize: '0.9rem' }}>
                      ← Enter your project vision in the sidebar to begin
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Action Bar */}
            <div style={{
              display: 'flex',
              gap: '1rem',
              padding: '1rem',
              background: 'var(--bg-secondary)',
              borderTop: '1px solid var(--border-cyber)',
              flexShrink: 0
            }}>
              <button 
                className="cyber-button"
                onClick={onRunCode}
                disabled={files.length === 0}
                style={{ 
                  background: files.length > 0 ? 'var(--gradient-neon)' : undefined,
                  color: files.length > 0 ? 'var(--bg-primary)' : undefined
                }}
              >
                ▶️ EXECUTE
              </button>
              <button 
                className="cyber-button"
                onClick={onClearCache}
              >
                🗑️ CLEAR CACHE
              </button>
            </div>
          </div>
        );

      case 'structure':
        return (
          <div style={{ height: '100%', overflow: 'auto' }}>
            <MindMap aiResult={aiResult} />
          </div>
        );

      case 'terminal':
        return (
          <OutputPanel
            content={outputContent}
            onClear={onClearOutput}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div style={{ 
      flex: 1, 
      display: 'flex', 
      flexDirection: 'column',
      overflow: 'hidden'
    }}>
      {/* Tab Navigation */}
      <div style={{
        display: 'flex',
        background: 'var(--bg-secondary)',
        borderBottom: '2px solid rgba(0, 245, 255, 0.3)',
        overflowX: 'auto',
        flexShrink: 0
      }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`cyber-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => onTabChange(tab.id)}
            style={{
              background: activeTab === tab.id ? 'var(--glass-bg)' : 'transparent',
              border: 'none',
              borderBottom: activeTab === tab.id ? '3px solid var(--accent-cyan)' : '3px solid transparent',
              borderRadius: 0,
              padding: '1rem 1.5rem',
              whiteSpace: 'nowrap',
              color: activeTab === tab.id ? 'var(--accent-cyan)' : 'var(--text-secondary)',
              fontWeight: activeTab === tab.id ? '700' : '500'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {renderTabContent()}
      </div>
    </div>
  );
};

export default MainContent;