import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import "./App.css";

// Monaco Editor component will be loaded dynamically
const MonacoEditor = React.lazy(() => import('./components/MonacoEditor'));

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  // Core state
  const [isLoading, setIsLoading] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState('');
  const [developmentResult, setDevelopmentResult] = useState(null);
  const [activeTab, setActiveTab] = useState('editor');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  // File management
  const [files, setFiles] = useState([]);
  const [activeFileIndex, setActiveFileIndex] = useState(0);
  const [openTabs, setOpenTabs] = useState([]);
  
  // UI state
  const [showSettings, setShowSettings] = useState(false);
  const [showSidebar, setShowSidebar] = useState(!isMobile);
  const [outputContent, setOutputContent] = useState('');
  
  // Settings state
  const [settings, setSettings] = useState({
    theme: localStorage.getItem('vebak-theme') || 'dark',
    fontSize: localStorage.getItem('vebak-fontsize') || '14',
    autoSave: localStorage.getItem('vebak-autosave') === 'true'
  });
  
  // Refs
  const sandboxRef = useRef(null);
  
  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      setShowSidebar(!mobile);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Initialize app
  useEffect(() => {
    checkAPIConnection();
    
    // Load saved data
    const saved = localStorage.getItem('vebak-session');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.files) setFiles(data.files);
        if (data.result) setDevelopmentResult(data.result);
      } catch (e) {
        console.warn('Failed to load saved session:', e);
      }
    }
  }, []);
  
  // Save session data
  useEffect(() => {
    const sessionData = {
      files,
      result: developmentResult,
      timestamp: Date.now()
    };
    localStorage.setItem('vebak-session', JSON.stringify(sessionData));
  }, [files, developmentResult]);
  
  const checkAPIConnection = async () => {
    try {
      const response = await axios.get(`${API}/health`);
      console.log('✅ Vebak API Connected:', response.data);
    } catch (error) {
      console.error('❌ API Connection Failed:', error);
    }
  };
  
  const handleDevelopProject = async () => {
    if (!currentPrompt.trim()) {
      alert('Please enter a project description');
      return;
    }
    
    setIsLoading(true);
    setOutputContent('🚀 Starting AI Development Orchestration...\n');
    
    try {
      const response = await axios.post(`${API}/develop`, {
        prompt: currentPrompt,
        user_preferences: settings
      });
      
      const result = response.data;
      setDevelopmentResult(result);
      
      // Process files
      if (result.files && result.files.length > 0) {
        setFiles(result.files);
        setActiveFileIndex(0);
        
        // Open first file in tab
        setOpenTabs([0]);
      }
      
      setOutputContent(prev => prev + 
        `✅ Development completed!\n` +
        `📁 Generated ${result.files?.length || 0} files\n` +
        `🧠 AI Models used: Architect → Peer Review → Code Generation\n` +
        `🗺️ Mind map generated for project structure\n`
      );
      
      // Switch to structure tab if on mobile to show results
      if (isMobile) {
        setActiveTab('structure');
      }
      
    } catch (error) {
      console.error('Development failed:', error);
      setOutputContent(prev => prev + 
        `❌ Development failed: ${error.response?.data?.detail || error.message}\n`
      );
    } finally {
      setIsLoading(false);
    }
  };
  
  const openFileInTab = (fileIndex) => {
    setActiveFileIndex(fileIndex);
    if (!openTabs.includes(fileIndex)) {
      setOpenTabs(prev => [...prev, fileIndex]);
    }
  };
  
  const closeTab = (fileIndex) => {
    setOpenTabs(prev => prev.filter(tab => tab !== fileIndex));
    if (activeFileIndex === fileIndex && openTabs.length > 1) {
      // Switch to another open tab
      const remainingTabs = openTabs.filter(tab => tab !== fileIndex);
      setActiveFileIndex(remainingTabs[0]);
    }
  };
  
  const runCodeInSandbox = () => {
    if (files.length === 0 || activeFileIndex >= files.length) {
      setOutputContent('No code to run. Please generate a project first.\n');
      return;
    }
    
    const currentFile = files[activeFileIndex];
    if (!currentFile) return;
    
    // Create sandbox iframe
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.sandbox = 'allow-scripts';
    
    document.body.appendChild(iframe);
    
    try {
      const iframeDoc = iframe.contentDocument;
      
      // Inject console capturing script
      const script = iframeDoc.createElement('script');
      script.textContent = `
        const originalConsole = {
          log: console.log,
          warn: console.warn,
          error: console.error
        };
        
        window.capturedOutput = [];
        
        ['log', 'warn', 'error'].forEach(method => {
          console[method] = function(...args) {
            window.capturedOutput.push({
              type: method,
              message: args.map(arg => 
                typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
              ).join(' ')
            });
            originalConsole[method].apply(console, args);
          };
        });
        
        window.addEventListener('error', function(e) {
          window.capturedOutput.push({
            type: 'error',
            message: e.error ? e.error.toString() : e.message
          });
        });
      `;
      
      iframeDoc.head.appendChild(script);
      
      // Execute the code
      if (currentFile.path.endsWith('.html')) {
        iframeDoc.documentElement.innerHTML = currentFile.content;
      } else if (currentFile.path.endsWith('.js')) {
        const codeScript = iframeDoc.createElement('script');
        codeScript.textContent = currentFile.content;
        iframeDoc.body.appendChild(codeScript);
      } else {
        setOutputContent('Code execution only supported for HTML and JavaScript files currently.\n');
        return;
      }
      
      // Capture output after execution
      setTimeout(() => {
        try {
          const output = iframe.contentWindow.capturedOutput || [];
          let outputText = `🏃 Running: ${currentFile.path}\n\n`;
          
          if (output.length === 0) {
            outputText += 'Code executed successfully (no console output)\n';
          } else {
            output.forEach(entry => {
              const icon = entry.type === 'error' ? '❌' : entry.type === 'warn' ? '⚠️' : 'ℹ️';
              outputText += `${icon} ${entry.message}\n`;
            });
          }
          
          setOutputContent(outputText);
        } catch (e) {
          setOutputContent(`Error capturing output: ${e.message}\n`);
        } finally {
          document.body.removeChild(iframe);
        }
      }, 1000);
      
    } catch (error) {
      setOutputContent(`Execution error: ${error.message}\n`);
      document.body.removeChild(iframe);
    }
  };
  
  const clearCache = async () => {
    try {
      await axios.delete(`${API}/cache`);
      setOutputContent('Cache cleared successfully.\n');
    } catch (error) {
      setOutputContent(`Failed to clear cache: ${error.message}\n`);
    }
  };
  
  const updateSettings = (newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
    
    // Save to localStorage
    Object.entries(newSettings).forEach(([key, value]) => {
      localStorage.setItem(`vebak-${key}`, value.toString());
    });
  };

  return (
    <div className={`app ${settings.theme}`}>
      {/* Header */}
      <header className="app-header">
        <div className="header-left">
          <button 
            className="sidebar-toggle"
            onClick={() => setShowSidebar(!showSidebar)}
          >
            ☰
          </button>
          <h1 className="app-title">
            <span className="gradient-text">Vebak V-Next</span>
            <span className="version">v1.3</span>
          </h1>
        </div>
        
        <div className="header-right">
          <button 
            className="settings-btn"
            onClick={() => setShowSettings(true)}
          >
            ⚙️
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="app-body">
        {/* Sidebar */}
        {showSidebar && (
          <div className="sidebar">
            {/* Prompt Input */}
            <div className="prompt-section">
              <h3>AI Development Partner</h3>
              <textarea
                className="prompt-input"
                placeholder="Describe your project idea... 
e.g., 'Create a todo app with drag-and-drop functionality'"
                value={currentPrompt}
                onChange={(e) => setCurrentPrompt(e.target.value)}
                rows={4}
              />
              <button 
                className="develop-btn"
                onClick={handleDevelopProject}
                disabled={isLoading}
              >
                {isLoading ? '🧠 AI Team Working...' : '🚀 Develop Project'}
              </button>
            </div>

            {/* File Tree */}
            <div className="file-tree">
              <h4>📁 Project Files</h4>
              {files.length === 0 ? (
                <p className="no-files">No files generated yet</p>
              ) : (
                <div className="file-list">
                  {files.map((file, index) => (
                    <div 
                      key={index}
                      className={`file-item ${index === activeFileIndex ? 'active' : ''}`}
                      onClick={() => openFileInTab(index)}
                    >
                      <span className="file-icon">
                        {file.path.endsWith('.js') ? '📜' : 
                         file.path.endsWith('.html') ? '🌐' : 
                         file.path.endsWith('.css') ? '🎨' : 
                         file.path.endsWith('.py') ? '🐍' : '📄'}
                      </span>
                      <span className="file-name">{file.path.split('/').pop()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Main Editor Area */}
        <div className="main-content">
          {/* Tabs */}
          <div className="tabs">
            <button 
              className={`tab ${activeTab === 'editor' ? 'active' : ''}`}
              onClick={() => setActiveTab('editor')}
            >
              📝 Editor
            </button>
            <button 
              className={`tab ${activeTab === 'structure' ? 'active' : ''}`}
              onClick={() => setActiveTab('structure')}
            >
              🗺️ Structure
            </button>
            <button 
              className={`tab ${activeTab === 'output' ? 'active' : ''}`}
              onClick={() => setActiveTab('output')}
            >
              📟 Output
            </button>
          </div>

          {/* Tab Content */}
          <div className="tab-content">
            {/* Editor Tab */}
            {activeTab === 'editor' && (
              <div className="editor-panel">
                {/* File Tabs */}
                {openTabs.length > 0 && (
                  <div className="file-tabs">
                    {openTabs.map(tabIndex => (
                      <div 
                        key={tabIndex}
                        className={`file-tab ${tabIndex === activeFileIndex ? 'active' : ''}`}
                      >
                        <span 
                          onClick={() => setActiveFileIndex(tabIndex)}
                          className="tab-label"
                        >
                          {files[tabIndex]?.path.split('/').pop()}
                        </span>
                        <button 
                          onClick={() => closeTab(tabIndex)}
                          className="tab-close"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Monaco Editor */}
                <div className="editor-container">
                  {files.length > 0 && files[activeFileIndex] ? (
                    <React.Suspense fallback={<div className="loading">Loading editor...</div>}>
                      <MonacoEditor 
                        file={files[activeFileIndex]}
                        theme={settings.theme}
                        fontSize={parseInt(settings.fontSize)}
                        onChange={(newContent) => {
                          const updatedFiles = [...files];
                          updatedFiles[activeFileIndex] = {
                            ...updatedFiles[activeFileIndex],
                            content: newContent
                          };
                          setFiles(updatedFiles);
                        }}
                      />
                    </React.Suspense>
                  ) : (
                    <div className="editor-placeholder">
                      <div className="placeholder-content">
                        <h3>🚀 Welcome to Vebak V-Next</h3>
                        <p>Your AI Development Partner</p>
                        <div className="features">
                          <div className="feature">
                            <span>🧠</span>
                            <span>Multi-AI Collaboration</span>
                          </div>
                          <div className="feature">
                            <span>🗺️</span>
                            <span>Visual Code Structure</span>
                          </div>
                          <div className="feature">
                            <span>📱</span>
                            <span>Termux Optimized</span>
                          </div>
                        </div>
                        <p className="get-started">Enter your project idea in the sidebar to get started!</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Bar */}
                <div className="action-bar">
                  <button 
                    onClick={runCodeInSandbox}
                    className="action-btn run-btn"
                    disabled={files.length === 0}
                  >
                    ▶️ Run Code
                  </button>
                  <button 
                    onClick={clearCache}
                    className="action-btn clear-btn"
                  >
                    🗑️ Clear Cache
                  </button>
                </div>
              </div>
            )}

            {/* Structure Tab - Mind Map */}
            {activeTab === 'structure' && (
              <div className="structure-panel">
                <h3>🗺️ Project Structure Mind Map</h3>
                {developmentResult?.mind_map ? (
                  <div 
                    className="mermaid-container"
                    dangerouslySetInnerHTML={{
                      __html: `<div class="mermaid">${developmentResult.mind_map}</div>`
                    }}
                  />
                ) : (
                  <div className="structure-placeholder">
                    <p>Generate a project to see its structure visualization</p>
                  </div>
                )}
              </div>
            )}

            {/* Output Tab */}
            {activeTab === 'output' && (
              <div className="output-panel">
                <div className="output-header">
                  <h3>📟 Console Output</h3>
                  <button 
                    onClick={() => setOutputContent('')}
                    className="clear-output-btn"
                  >
                    Clear
                  </button>
                </div>
                <div className="output-content">
                  <pre>{outputContent || 'No output yet. Generate a project or run code to see output here.'}</pre>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="modal-overlay" onClick={() => setShowSettings(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>⚙️ Settings</h3>
              <button onClick={() => setShowSettings(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="setting-group">
                <label>Theme</label>
                <select 
                  value={settings.theme}
                  onChange={e => updateSettings({ theme: e.target.value })}
                >
                  <option value="dark">Dark</option>
                  <option value="light">Light</option>
                </select>
              </div>
              
              <div className="setting-group">
                <label>Font Size</label>
                <select 
                  value={settings.fontSize}
                  onChange={e => updateSettings({ fontSize: e.target.value })}
                >
                  <option value="12">12px</option>
                  <option value="14">14px</option>
                  <option value="16">16px</option>
                  <option value="18">18px</option>
                </select>
              </div>
              
              <div className="setting-group">
                <label>
                  <input 
                    type="checkbox"
                    checked={settings.autoSave}
                    onChange={e => updateSettings({ autoSave: e.target.checked })}
                  />
                  Auto Save
                </label>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;