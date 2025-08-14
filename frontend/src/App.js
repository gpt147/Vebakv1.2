import React, { useState, useEffect } from 'react';
import './App.css';
import './styles/themes/cyberpunk.css';
import { useAI } from './hooks/useAI';
import { APP_CONFIG, THEMES } from './utils/constants';

// Components
import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';
import MainContent from './components/layout/MainContent';
import SettingsModal from './components/modals/SettingsModal';

// Lazy load heavy components
const MonacoEditor = React.lazy(() => import('./components/editor/MonacoEditor'));

function App() {
  // Core state
  const [theme, setTheme] = useState(localStorage.getItem('vebak-theme') || THEMES.CYBERPUNK);
  const [showSidebar, setShowSidebar] = useState(window.innerWidth >= 768);
  const [showSettings, setShowSettings] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  // File management
  const [files, setFiles] = useState([]);
  const [activeFileIndex, setActiveFileIndex] = useState(0);
  const [openTabs, setOpenTabs] = useState([]);
  
  // UI state
  const [activeTab, setActiveTab] = useState('editor');
  const [outputContent, setOutputContent] = useState('');
  
  // AI integration
  const ai = useAI();
  
  // Settings
  const [settings, setSettings] = useState({
    theme: theme,
    fontSize: parseInt(localStorage.getItem('vebak-fontsize')) || 14,
    autoSave: localStorage.getItem('vebak-autosave') === 'true',
    animations: localStorage.getItem('vebak-animations') !== 'false',
    holographicEffects: localStorage.getItem('vebak-holographic') !== 'false',
    aiProvider: localStorage.getItem('vebak-ai-provider') || 'emergent'
  });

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
    // Load saved session
    const saved = localStorage.getItem('vebak-session');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.files?.length > 0) {
          setFiles(data.files);
          setActiveFileIndex(0);
          setOpenTabs([0]);
        }
        if (data.result) {
          ai.setResult?.(data.result);
        }
      } catch (e) {
        console.warn('Failed to load saved session:', e);
      }
    }

    // Initialize output
    setOutputContent(`
╔══════════════════════════════════════════════════════════════════════════════╗
║                        🚀 VEBAK V-NEXT 2.0.0 INITIALIZED                    ║
║                        Advanced AI Development Nexus                         ║
╚══════════════════════════════════════════════════════════════════════════════╝

🔮 Emergent.sh Integration: ACTIVE
🧠 AI Models: Multi-Agent Collaboration Ready
🎯 Target: Ultra-High Performance Development
⚡ Status: ONLINE

Enter your project vision to begin AI-assisted development...
`);
    
  }, []);

  // Save session data
  useEffect(() => {
    if (files.length > 0 || ai.result) {
      const sessionData = {
        files,
        result: ai.result,
        timestamp: Date.now()
      };
      localStorage.setItem('vebak-session', JSON.stringify(sessionData));
    }
  }, [files, ai.result]);

  // Handle AI development result
  useEffect(() => {
    if (ai.result && ai.result.files) {
      setFiles(ai.result.files);
      setActiveFileIndex(0);
      setOpenTabs([0]);
      
      setOutputContent(prev => prev + `
🎉 PROJECT GENERATION COMPLETE!
📊 Generated ${ai.result.files.length} files
🧠 AI Collaboration: Architecture → Review → Implementation → Analysis
🗺️  Mind Map: Available in Structure tab
⚡ Ready for execution and iteration
`);
      
      // Auto-switch to structure view on mobile
      if (isMobile) {
        setActiveTab('structure');
      }
    }
  }, [ai.result, isMobile]);

  // Handle theme changes
  useEffect(() => {
    document.body.className = `theme-${theme}`;
    localStorage.setItem('vebak-theme', theme);
  }, [theme]);

  const handleDevelopProject = async (prompt) => {
    if (!prompt.trim()) {
      setOutputContent(prev => prev + '\n❌ Error: Please enter a project description\n');
      return;
    }

    setOutputContent(prev => prev + `
🚀 INITIATING AI DEVELOPMENT SEQUENCE...
📝 Project Request: "${prompt}"
🔄 Activating multi-agent AI collaboration...

Phase 1: 🏗️  Architecture Planning...
Phase 2: 👥 Peer Review & Optimization...
Phase 3: ⚡ Code Generation...
Phase 4: 🧠 Structure Analysis...
`);

    await ai.developProject(prompt, settings);
  };

  const openFileInTab = (fileIndex) => {
    setActiveFileIndex(fileIndex);
    if (!openTabs.includes(fileIndex)) {
      setOpenTabs(prev => [...prev, fileIndex]);
    }
  };

  const closeTab = (fileIndex) => {
    const newTabs = openTabs.filter(tab => tab !== fileIndex);
    setOpenTabs(newTabs);
    
    if (activeFileIndex === fileIndex && newTabs.length > 0) {
      setActiveFileIndex(newTabs[0]);
    }
  };

  const updateSettings = (newSettings) => {
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);
    
    // Save to localStorage
    Object.entries(newSettings).forEach(([key, value]) => {
      localStorage.setItem(`vebak-${key}`, value.toString());
    });
    
    // Handle theme change
    if (newSettings.theme) {
      setTheme(newSettings.theme);
    }
  };

  const runCode = () => {
    if (files.length === 0) {
      setOutputContent(prev => prev + '\n❌ No files available to run\n');
      return;
    }

    const currentFile = files[activeFileIndex];
    if (!currentFile) return;

    setOutputContent(prev => prev + `\n🏃 Executing: ${currentFile.path}...\n`);

    // Create safe sandbox
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.sandbox = 'allow-scripts';
    document.body.appendChild(iframe);

    try {
      const doc = iframe.contentDocument;
      
      // Console capture
      const script = doc.createElement('script');
      script.textContent = `
        window.output = [];
        ['log', 'warn', 'error', 'info'].forEach(method => {
          const original = console[method];
          console[method] = function(...args) {
            window.output.push({
              type: method,
              message: args.map(arg => 
                typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
              ).join(' ')
            });
            original.apply(console, args);
          };
        });
      `;
      doc.head.appendChild(script);

      // Execute code based on file type
      if (currentFile.path.endsWith('.html')) {
        doc.documentElement.innerHTML = currentFile.content;
      } else if (currentFile.path.endsWith('.js')) {
        const codeScript = doc.createElement('script');
        codeScript.textContent = currentFile.content;
        doc.body.appendChild(codeScript);
      }

      // Capture output
      setTimeout(() => {
        try {
          const output = iframe.contentWindow.output || [];
          let result = '';
          
          if (output.length === 0) {
            result = '✅ Code executed successfully (no output)';
          } else {
            output.forEach(entry => {
              const icon = {
                log: 'ℹ️',
                info: 'ℹ️', 
                warn: '⚠️',
                error: '❌'
              }[entry.type] || 'ℹ️';
              result += `${icon} ${entry.message}\n`;
            });
          }
          
          setOutputContent(prev => prev + result + '\n');
        } catch (e) {
          setOutputContent(prev => prev + `❌ Output capture failed: ${e.message}\n`);
        } finally {
          document.body.removeChild(iframe);
        }
      }, 1000);

    } catch (error) {
      setOutputContent(prev => prev + `❌ Execution failed: ${error.message}\n`);
      document.body.removeChild(iframe);
    }
  };

  return (
    <div className={`app theme-${theme}`}>
      <Header
        showSidebar={showSidebar}
        onToggleSidebar={() => setShowSidebar(!showSidebar)}
        onShowSettings={() => setShowSettings(true)}
        theme={theme}
        aiStatus={ai.isProcessing ? 'processing' : 'online'}
      />

      <div className="app-body">
        {showSidebar && (
          <Sidebar
            onDevelop={handleDevelopProject}
            files={files}
            activeFileIndex={activeFileIndex}
            onFileSelect={openFileInTab}
            aiState={{
              isProcessing: ai.isProcessing,
              currentPhase: ai.currentPhase,
              progress: ai.progress,
              error: ai.error
            }}
            isMobile={isMobile}
          />
        )}

        <MainContent
          activeTab={activeTab}
          onTabChange={setActiveTab}
          files={files}
          activeFileIndex={activeFileIndex}
          openTabs={openTabs}
          onFileSelect={setActiveFileIndex}
          onTabClose={closeTab}
          onRunCode={runCode}
          onClearCache={ai.clearCache}
          outputContent={outputContent}
          onClearOutput={() => setOutputContent('')}
          aiResult={ai.result}
          settings={settings}
          MonacoEditor={MonacoEditor}
        />
      </div>

      {showSettings && (
        <SettingsModal
          settings={settings}
          onSettingsChange={updateSettings}
          onClose={() => setShowSettings(false)}
          availableThemes={Object.values(THEMES)}
        />
      )}
    </div>
  );
}

export default App;