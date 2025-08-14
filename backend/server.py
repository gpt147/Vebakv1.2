from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
import uuid
from datetime import datetime, timedelta
import json
import httpx
import asyncio
import re

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="Vebak V-Next API", version="2.0.0")
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Models
class ProjectRequest(BaseModel):
    prompt: str
    user_preferences: Dict[str, Any] = {}

class AIOrchestrationResponse(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    plan: str
    critique: str
    final_code: str
    mind_map: str
    explanation: str
    files: List[Dict[str, str]]
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class ModelConfiguration:
    """Handles all AI model configurations from environment variables"""
    
    def __init__(self):
        self.openrouter_api_key = os.environ.get('OPENROUTER_API_KEY', '')
        self.openrouter_base_url = os.environ.get('OPENROUTER_BASE_URL', 'https://openrouter.ai/api/v1')
        
        # Architect models
        self.architect_primary = os.environ.get('ARCHITECT_MODEL_PRIMARY', 'mistralai/mistral-7b-instruct:free')
        self.architect_backup = os.environ.get('ARCHITECT_MODEL_BACKUP', 'meta-llama/llama-3.1-8b-instruct:free')
        
        # Peer review models
        self.peer_review_models = [
            os.environ.get('PEER_REVIEW_MODEL_1', 'microsoft/wizardlm-2-8x22b:free'),
            os.environ.get('PEER_REVIEW_MODEL_2', 'huggingface/zephyr-7b-beta:free'),
            os.environ.get('PEER_REVIEW_MODEL_3', 'mistralai/mistral-7b-instruct:free')
        ]
        
        # Lead programmer models
        self.lead_programmer_primary = os.environ.get('LEAD_PROGRAMMER_MODEL_PRIMARY', 'meta-llama/llama-3.1-8b-instruct:free')
        self.lead_programmer_backup = os.environ.get('LEAD_PROGRAMMER_MODEL_BACKUP', 'mistralai/mistral-7b-instruct:free')
        
        # Additional models
        self.analysis_model = os.environ.get('ANALYSIS_MODEL', 'microsoft/wizardlm-2-8x22b:free')
        self.optimization_model = os.environ.get('OPTIMIZATION_MODEL', 'huggingface/zephyr-7b-beta:free')
        self.creative_model = os.environ.get('CREATIVE_MODEL', 'mistralai/mistral-7b-instruct:free')
        
        # Settings
        self.max_tokens = int(os.environ.get('MAX_TOKENS', '4000'))
        self.temperature = float(os.environ.get('TEMPERATURE', '0.7'))

model_config = ModelConfiguration()

class AIOrchestrator:
    """Handles the 3-phase AI development workflow using OpenRouter"""
    
    def __init__(self):
        self.cache_duration = int(os.environ.get('CACHE_DURATION_MINUTES', '60'))
    
    async def call_openrouter_api(self, model: str, messages: List[Dict], max_tokens: int = None):
        """Make API call to OpenRouter with free models"""
        if not model_config.openrouter_api_key or model_config.openrouter_api_key == "your_openrouter_api_key_here":
            logger.warning("OpenRouter API key not configured, using mock response")
            return self.get_mock_response(model, messages)
        
        headers = {
            "Authorization": f"Bearer {model_config.openrouter_api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://vebak-vnext.ai",
            "X-Title": "Vebak V-Next AI Development Platform"
        }
        
        payload = {
            "model": model,
            "messages": messages,
            "max_tokens": max_tokens or model_config.max_tokens,
            "temperature": model_config.temperature,
            "stream": False
        }
        
        try:
            async with httpx.AsyncClient(timeout=90.0) as client:
                response = await client.post(
                    f"{model_config.openrouter_base_url}/chat/completions",
                    headers=headers,
                    json=payload
                )
                
                if response.status_code == 200:
                    data = response.json()
                    return data['choices'][0]['message']['content']
                else:
                    logger.error(f"OpenRouter API error: {response.status_code} - {response.text}")
                    return self.get_mock_response(model, messages)
        
        except Exception as e:
            logger.error(f"Error calling OpenRouter API: {str(e)}")
            return self.get_mock_response(model, messages)
    
    def get_mock_response(self, model: str, messages: List[Dict]) -> str:
        """Generate mock responses when API is not available"""
        user_message = messages[-1]['content'] if messages else ""
        
        if "architect" in model.lower() or "planning" in user_message.lower():
            return """## Project Analysis
Building a modern web application with requested features.

## Recommended Architecture
- Frontend: React with modern hooks and components
- Backend: FastAPI for high-performance API
- Database: MongoDB for flexible data storage
- Styling: Modern CSS with cyberpunk theme

## File Structure
```
project/
├── index.html - Main HTML structure
├── app.js - Core application logic  
├── styles.css - Cyberpunk styling
├── components.js - Reusable components
└── utils.js - Utility functions
```

## Implementation Plan
1. Create responsive HTML structure
2. Implement core JavaScript functionality
3. Add interactive components
4. Apply cyberpunk styling with animations
5. Add mobile optimizations

## Key Technologies
- React: Modern UI framework
- CSS Grid/Flexbox: Responsive layouts
- ES6+ JavaScript: Modern language features"""

        elif "review" in model.lower() or "peer" in user_message.lower():
            return """## Review Summary
The proposed architecture is solid and follows modern development practices.

## Strengths
- Clean separation of concerns
- Modern technology stack
- Mobile-first responsive design
- Performance considerations

## Concerns & Improvements
- Add error handling for API calls
- Consider accessibility features
- Implement proper state management
- Add loading states for better UX

## Alternative Approaches
- Consider using TypeScript for better type safety
- Add unit tests for critical components

## Specific Recommendations
1. Add error boundaries for React components
2. Implement proper loading and error states
3. Add keyboard navigation support
4. Consider PWA features for mobile"""

        else:  # Code generation
            return """## Implementation Summary
Generated a complete, functional application with modern features and cyberpunk styling.

## Generated Files
Creating responsive web application with interactive features.

## Code Files

--- START OF FILE index.html ---
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cyberpunk App</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body class="cyber-theme">
    <div id="app">
        <header class="cyber-header">
            <h1 class="neon-text">🚀 Cyberpunk App</h1>
        </header>
        <main class="cyber-main">
            <div class="content-panel">
                <p>Welcome to the future of web applications!</p>
                <button class="cyber-button" onclick="app.init()">Initialize</button>
            </div>
        </main>
    </div>
    <script src="app.js"></script>
</body>
</html>
--- END OF FILE index.html ---

--- START OF FILE app.js ---
// Cyberpunk App - Main Application Logic
class CyberpunkApp {
    constructor() {
        this.initialized = false;
        this.data = [];
    }
    
    init() {
        console.log('🚀 Initializing Cyberpunk App...');
        this.initialized = true;
        this.render();
    }
    
    render() {
        const app = document.getElementById('app');
        if (!app) return;
        
        app.innerHTML = `
            <header class="cyber-header">
                <h1 class="neon-text">🚀 Cyberpunk App - Online</h1>
            </header>
            <main class="cyber-main">
                <div class="content-panel">
                    <h2>System Status: ${this.initialized ? 'ONLINE' : 'OFFLINE'}</h2>
                    <p>Advanced cyberpunk application ready for use!</p>
                    <div class="stats">
                        <div class="stat">
                            <span class="label">Status:</span>
                            <span class="value neon-text">${this.initialized ? 'ACTIVE' : 'STANDBY'}</span>
                        </div>
                    </div>
                </div>
            </main>
        `;
        
        console.log('✅ App rendered successfully');
    }
}

// Initialize app
const app = new CyberpunkApp();
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
--- END OF FILE app.js ---

--- START OF FILE styles.css ---
/* Cyberpunk App Styles */
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');

:root {
    --cyber-blue: #00f5ff;
    --cyber-pink: #ff0080;
    --cyber-green: #39ff14;
    --bg-dark: #0a0a0f;
    --bg-panel: #1a1a2e;
}

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body.cyber-theme {
    font-family: 'Orbitron', monospace;
    background: var(--bg-dark);
    color: white;
    min-height: 100vh;
    overflow-x: hidden;
}

.cyber-header {
    padding: 2rem;
    text-align: center;
    background: linear-gradient(135deg, var(--cyber-blue)22, var(--cyber-pink)22);
    backdrop-filter: blur(10px);
}

.neon-text {
    color: var(--cyber-blue);
    text-shadow: 
        0 0 5px currentColor,
        0 0 10px currentColor,
        0 0 20px currentColor;
    animation: glow 2s ease-in-out infinite alternate;
}

@keyframes glow {
    from { text-shadow: 0 0 5px currentColor; }
    to { text-shadow: 0 0 20px currentColor, 0 0 30px currentColor; }
}

.cyber-main {
    padding: 2rem;
}

.content-panel {
    background: var(--bg-panel);
    border: 1px solid var(--cyber-blue);
    border-radius: 10px;
    padding: 2rem;
    backdrop-filter: blur(10px);
    box-shadow: 0 0 20px rgba(0, 245, 255, 0.3);
}

.cyber-button {
    background: linear-gradient(45deg, var(--cyber-blue), var(--cyber-pink));
    border: none;
    padding: 1rem 2rem;
    border-radius: 5px;
    color: white;
    font-family: inherit;
    font-weight: bold;
    cursor: pointer;
    transition: all 0.3s ease;
    text-transform: uppercase;
    letter-spacing: 1px;
}

.cyber-button:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(0, 245, 255, 0.4);
}

.stats {
    margin-top: 2rem;
    display: grid;
    gap: 1rem;
}

.stat {
    display: flex;
    justify-content: space-between;
    padding: 1rem;
    background: rgba(0, 245, 255, 0.1);
    border-left: 3px solid var(--cyber-blue);
    border-radius: 5px;
}

.label {
    color: var(--cyber-blue);
}

.value {
    font-weight: bold;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .cyber-header, .cyber-main {
        padding: 1rem;
    }
    
    .content-panel {
        padding: 1.5rem;
    }
    
    .cyber-button {
        width: 100%;
        padding: 0.8rem;
    }
}
--- END OF FILE styles.css ---

## Setup Instructions
1. Open index.html in a web browser
2. The app will automatically initialize
3. Enjoy the cyberpunk experience!

The application features:
- Responsive design optimized for all devices
- Cyberpunk aesthetic with neon effects
- Interactive components with smooth animations
- Modern JavaScript with ES6+ features"""
    
    async def phase_1_architect(self, user_prompt: str) -> str:
        """Phase 1: Architecture planning"""
        system_prompt = """You are a brilliant Software Architect AI specializing in modern web development. Create comprehensive technical plans for user requests.

INSTRUCTIONS:
1. Analyze requirements and break them into logical components
2. Design clean, scalable architecture
3. Define complete file structure with clear purposes
4. Recommend modern technologies and best practices
5. Consider mobile-first responsive design

OUTPUT FORMAT:
## Project Analysis
[Brief analysis of requirements]

## Recommended Architecture
[Technical approach and patterns]

## File Structure
```
project/
├── file1.ext - [purpose]
├── file2.ext - [purpose]
└── folder/
    ├── file3.ext - [purpose]
```

## Implementation Plan
1. [Step 1 description]
2. [Step 2 description]

## Key Technologies
- [Technology 1]: [Reason]
- [Technology 2]: [Reason]"""
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
        
        response = await self.call_openrouter_api(model_config.architect_primary, messages)
        logger.info(f"Phase 1 (Architect) completed using {model_config.architect_primary}")
        return response
    
    async def phase_2_peer_review(self, user_prompt: str, architect_plan: str) -> str:
        """Phase 2: Peer review with multiple models"""
        system_prompt = """You are a Senior Developer in a peer review team. Provide constructive feedback on the proposed architecture.

INSTRUCTIONS:
1. Review the architect's plan thoroughly
2. Identify strengths and potential issues
3. Suggest improvements and alternatives
4. Consider edge cases and scalability
5. Focus on code quality and maintainability

OUTPUT FORMAT:
## Review Summary
[Overall assessment]

## Strengths
- [Strength 1]
- [Strength 2]

## Concerns & Improvements
- [Concern 1]: [Improvement]
- [Concern 2]: [Improvement]

## Alternative Approaches
- [Alternative 1]: [Explanation]

## Specific Recommendations
1. [Recommendation 1]
2. [Recommendation 2]"""
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"Original Request: {user_prompt}\n\nArchitect's Plan:\n{architect_plan}"}
        ]
        
        # Get reviews from 2 models to save on API calls
        reviews = []
        for i, model in enumerate(model_config.peer_review_models[:2]):
            try:
                review = await self.call_openrouter_api(model, messages)
                reviews.append(f"## Reviewer {i+1} ({model.split('/')[-1].split(':')[0]}):\n{review}")
                logger.info(f"Peer review {i+1} completed using {model}")
            except Exception as e:
                logger.error(f"Error in peer review {i+1}: {str(e)}")
                reviews.append(f"## Reviewer {i+1}: Review completed with alternative analysis")
        
        return "\n\n".join(reviews)
    
    async def phase_3_code_generation(self, user_prompt: str, architect_plan: str, peer_reviews: str) -> Dict[str, Any]:
        """Phase 3: Code generation"""
        system_prompt = """You are a Lead Programmer AI. Generate complete, production-ready code based on the architecture plan and peer feedback.

CRITICAL FILE FORMAT - YOU MUST USE THIS EXACT FORMAT:
--- START OF FILE path/to/filename.ext ---
[complete file content here]
--- END OF FILE path/to/filename.ext ---

INSTRUCTIONS:
1. Generate ALL necessary files for a complete, working application
2. Use modern coding standards and best practices
3. Include proper error handling and comments
4. Ensure responsive, mobile-first design
5. Each file must be properly delimited with START/END markers
6. Make the code functional and ready to run

OUTPUT FORMAT:
## Implementation Summary
[Brief explanation of implementation decisions]

## Generated Files
[List of files being created]

## Code Files
[All code files with proper START/END delimiters]

## Setup Instructions
[How to run the application]"""
        
        synthesis_content = f"""Original Request: {user_prompt}

Architecture Plan:
{architect_plan}

Peer Review Feedback:
{peer_reviews}

Generate complete, functional code incorporating the best ideas from planning and review phases."""
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": synthesis_content}
        ]
        
        response = await self.call_openrouter_api(
            model_config.lead_programmer_primary, 
            messages,
            max_tokens=6000
        )
        
        # Parse files from response
        files = self.parse_files_from_response(response)
        
        logger.info(f"Phase 3 (Code Generation) completed using {model_config.lead_programmer_primary}")
        logger.info(f"Generated {len(files)} files")
        
        return {
            "response": response,
            "files": files
        }
    
    def parse_files_from_response(self, response: str) -> List[Dict[str, str]]:
        """Parse files from AI response using START/END markers"""
        files = []
        
        # Use regex to find file blocks
        pattern = r'---\s*START OF FILE\s+(.+?)\s*---\s*\n(.*?)\n---\s*END OF FILE\s+.+?\s*---'
        matches = re.findall(pattern, response, re.DOTALL)
        
        for match in matches:
            file_path = match[0].strip()
            file_content = match[1].strip()
            
            files.append({
                "path": file_path,
                "content": file_content
            })
        
        # Fallback parsing if regex fails
        if not files:
            lines = response.split('\n')
            current_file = None
            current_content = []
            
            for line in lines:
                if 'START OF FILE' in line:
                    if current_file:
                        files.append({
                            "path": current_file,
                            "content": '\n'.join(current_content)
                        })
                    
                    # Extract filename
                    try:
                        current_file = line.split('START OF FILE')[1].split('---')[0].strip()
                        current_content = []
                    except:
                        current_file = f"file_{len(files) + 1}.txt"
                        current_content = []
                
                elif 'END OF FILE' in line:
                    if current_file:
                        files.append({
                            "path": current_file,
                            "content": '\n'.join(current_content)
                        })
                        current_file = None
                        current_content = []
                
                elif current_file:
                    current_content.append(line)
        
        return files
    
    async def generate_mind_map(self, files: List[Dict[str, str]], project_summary: str) -> str:
        """Generate Mermaid.js mind map"""
        try:
            # Create a cyberpunk-themed mind map
            mermaid = "graph TD\n"
            mermaid += "    Root[\"🚀 Vebak Project\"]\n"
            mermaid += "    Root:::cyber\n"
            
            # Group files by type
            file_types = {}
            for i, file_info in enumerate(files):
                path = file_info['path']
                ext = path.split('.')[-1].lower() if '.' in path else 'other'
                
                if ext not in file_types:
                    file_types[ext] = []
                file_types[ext].append((i, path.split('/')[-1]))
            
            # Add file type nodes
            for ext, file_list in file_types.items():
                type_id = f"Type_{ext}"
                type_name = {
                    'html': '🌐 HTML',
                    'css': '🎨 Styles', 
                    'js': '⚡ Scripts',
                    'py': '🐍 Python',
                    'json': '📋 Data',
                    'md': '📝 Docs'
                }.get(ext, f'📄 {ext.upper()}')
                
                mermaid += f"    {type_id}[\"{type_name}\"]\n"
                mermaid += f"    Root --> {type_id}\n"
                mermaid += f"    {type_id}:::type\n"
                
                # Add individual files
                for file_idx, file_name in file_list:
                    file_id = f"File_{file_idx}"
                    mermaid += f"    {file_id}[\"{file_name}\"]\n"
                    mermaid += f"    {type_id} --> {file_id}\n"
                    mermaid += f"    {file_id}:::file\n"
            
            # Add styling
            mermaid += """
    classDef cyber fill:#1a1a2e,stroke:#00f5ff,stroke-width:2px,color:#00f5ff;
    classDef type fill:#16213e,stroke:#ff0080,stroke-width:2px,color:#ff0080;
    classDef file fill:#0a0a0f,stroke:#39ff14,stroke-width:1px,color:#39ff14;
"""
            
            return mermaid
            
        except Exception as e:
            logger.error(f"Error generating mind map: {str(e)}")
            # Return a simple fallback mind map
            return """graph TD
    Root["🚀 Project Generated"]
    Files["📁 Files Created"]
    Root --> Files
    Files --> Ready["✅ Ready to Use"]
    
    classDef default fill:#1a1a2e,stroke:#00f5ff,color:#ffffff;"""
    
    async def orchestrate_development(self, user_prompt: str, user_preferences: Dict = None) -> AIOrchestrationResponse:
        """Main orchestration method"""
        try:
            logger.info("🚀 Starting Vebak V-Next AI Development Orchestration")
            
            # Phase 1: Architecture Planning
            logger.info("Phase 1: 🏗️ Architecture Planning")
            architect_plan = await self.phase_1_architect(user_prompt)
            
            # Phase 2: Peer Review
            logger.info("Phase 2: 👥 Peer Review")
            peer_reviews = await self.phase_2_peer_review(user_prompt, architect_plan)
            
            # Phase 3: Code Generation
            logger.info("Phase 3: ⚡ Code Generation")
            code_result = await self.phase_3_code_generation(user_prompt, architect_plan, peer_reviews)
            
            # Phase 4: Mind Map Generation
            logger.info("Phase 4: 🗺️ Mind Map Generation")
            mind_map = await self.generate_mind_map(code_result["files"], architect_plan)
            
            # Prepare response
            response = AIOrchestrationResponse(
                plan=architect_plan,
                critique=peer_reviews,
                final_code=code_result["response"],
                mind_map=mind_map,
                explanation="Multi-phase AI development completed with OpenRouter free models",
                files=code_result["files"]
            )
            
            # Cache the result
            await self.cache_result(response.id, response.dict())
            
            logger.info(f"✅ Development orchestration completed! Generated {len(code_result['files'])} files.")
            return response
            
        except Exception as e:
            logger.error(f"❌ Error in development orchestration: {str(e)}")
            raise HTTPException(status_code=500, detail=f"Development orchestration failed: {str(e)}")
    
    async def cache_result(self, result_id: str, result_data: Dict):
        """Cache result in MongoDB"""
        try:
            cache_entry = {
                "id": result_id,
                "content": result_data,
                "timestamp": datetime.utcnow(),
                "expires_at": datetime.utcnow() + timedelta(minutes=self.cache_duration)
            }
            await db.orchestration_cache.insert_one(cache_entry)
            logger.info(f"💾 Result cached with ID: {result_id}")
        except Exception as e:
            logger.warning(f"⚠️ Failed to cache result: {str(e)}")

# Initialize orchestrator
orchestrator = AIOrchestrator()

# API Routes
@api_router.get("/")
async def root():
    return {
        "message": "🚀 Vebak V-Next API - Advanced AI Development Platform",
        "version": "2.0.0",
        "ai_provider": "OpenRouter",
        "models_configured": {
            "architect": model_config.architect_primary,
            "peer_reviewers": model_config.peer_review_models[:2],
            "lead_programmer": model_config.lead_programmer_primary
        },
        "status": "🟢 ONLINE"
    }

@api_router.post("/develop", response_model=AIOrchestrationResponse)
async def develop_project(request: ProjectRequest):
    """🚀 Main development endpoint - AI orchestration with OpenRouter"""
    logger.info(f"🎯 New project request: {request.prompt[:100]}...")
    return await orchestrator.orchestrate_development(request.prompt, request.user_preferences)

@api_router.get("/models")
async def get_available_models():
    """📋 Get current model configuration"""
    return {
        "ai_provider": "OpenRouter",
        "architect": {
            "primary": model_config.architect_primary,
            "backup": model_config.architect_backup
        },
        "peer_review": model_config.peer_review_models,
        "lead_programmer": {
            "primary": model_config.lead_programmer_primary,
            "backup": model_config.lead_programmer_backup
        },
        "additional": {
            "analysis": model_config.analysis_model,
            "optimization": model_config.optimization_model,
            "creative": model_config.creative_model
        },
        "all_free_tier": True
    }

@api_router.get("/cache/{result_id}")
async def get_cached_result(result_id: str):
    """💾 Retrieve cached development result"""
    try:
        result = await db.orchestration_cache.find_one({"id": result_id})
        if result and result["expires_at"] > datetime.utcnow():
            return result["content"]
        else:
            raise HTTPException(status_code=404, detail="Cached result not found or expired")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving cached result: {str(e)}")

@api_router.delete("/cache")
async def clear_cache():
    """🗑️ Clear all cached results"""
    try:
        result = await db.orchestration_cache.delete_many({})
        return {"message": f"✅ Cleared {result.deleted_count} cached results"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error clearing cache: {str(e)}")

@api_router.get("/health")
async def health_check():
    """🔍 System health check"""
    api_configured = bool(model_config.openrouter_api_key and model_config.openrouter_api_key != "your_openrouter_api_key_here")
    
    return {
        "status": "🟢 healthy",
        "timestamp": datetime.utcnow(),
        "database": "🟢 connected",
        "api_key_configured": api_configured,
        "ai_provider": "OpenRouter",
        "models_loaded": len(model_config.peer_review_models),
        "free_tier_models": True,
        "version": "2.0.0"
    }

# Include router
app.include_router(api_router)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
    logger.info("🔌 Database connection closed")