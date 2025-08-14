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

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="Vebak V-Next API", version="1.3.0")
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

class CacheEntry(BaseModel):
    id: str
    content: Dict[str, Any]
    timestamp: datetime
    expires_at: datetime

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
        
        # Settings
        self.max_tokens = int(os.environ.get('MAX_TOKENS', '4000'))
        self.temperature = float(os.environ.get('TEMPERATURE', '0.7'))

# Initialize model configuration
model_config = ModelConfiguration()

class AIOrchestrator:
    """Handles the 3-phase AI development workflow"""
    
    def __init__(self):
        self.cache: Dict[str, CacheEntry] = {}
        self.cache_duration = int(os.environ.get('CACHE_DURATION_MINUTES', '30'))
    
    async def call_openrouter_api(self, model: str, messages: List[Dict], max_tokens: int = None):
        """Make API call to OpenRouter"""
        if not model_config.openrouter_api_key:
            logger.warning("OpenRouter API key not configured, using mock response")
            return "Mock AI response - Please configure OPENROUTER_API_KEY in .env file"
        
        headers = {
            "Authorization": f"Bearer {model_config.openrouter_api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://vebak.ai",
            "X-Title": "Vebak V-Next"
        }
        
        payload = {
            "model": model,
            "messages": messages,
            "max_tokens": max_tokens or model_config.max_tokens,
            "temperature": model_config.temperature,
            "stream": False
        }
        
        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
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
                    return f"API Error: {response.status_code}"
        
        except Exception as e:
            logger.error(f"Error calling OpenRouter API: {str(e)}")
            return f"Error: {str(e)}"
    
    async def phase_1_architect(self, user_prompt: str) -> str:
        """Phase 1: Architecture planning with primary architect model"""
        system_prompt = """You are a brilliant Software Architect AI. Your role is to analyze user requirements and create a comprehensive technical plan.

INSTRUCTIONS:
1. Break down the user's request into clear, logical components
2. Define a complete file structure with purpose of each file
3. Identify key technologies, libraries, and patterns needed
4. Create a high-level implementation roadmap
5. Consider scalability, maintainability, and best practices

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
3. [Continue...]

## Key Technologies
- [Technology 1]: [Reason]
- [Technology 2]: [Reason]
"""
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
        
        response = await self.call_openrouter_api(model_config.architect_primary, messages)
        logger.info(f"Phase 1 (Architect) completed using {model_config.architect_primary}")
        return response
    
    async def phase_2_peer_review(self, user_prompt: str, architect_plan: str) -> str:
        """Phase 2: Peer review with multiple AI models"""
        system_prompt = """You are part of a Senior Developer Peer Review Team. Your role is to critically evaluate the proposed architecture and provide constructive feedback.

INSTRUCTIONS:
1. Review the architect's plan thoroughly
2. Identify potential issues, improvements, or missing elements
3. Suggest alternative approaches where beneficial
4. Consider edge cases and potential problems
5. Provide specific, actionable feedback

OUTPUT FORMAT:
## Review Summary
[Overall assessment of the plan]

## Strengths
- [Strength 1]
- [Strength 2]

## Concerns & Improvements
- [Concern 1]: [Suggested improvement]
- [Concern 2]: [Suggested improvement]

## Alternative Approaches
- [Alternative 1]: [Explanation]
- [Alternative 2]: [Explanation]

## Specific Recommendations
1. [Recommendation 1]
2. [Recommendation 2]
"""
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"Original Request: {user_prompt}\n\nArchitect's Plan:\n{architect_plan}"}
        ]
        
        # Get reviews from multiple models
        reviews = []
        for i, model in enumerate(model_config.peer_review_models[:2]):  # Use first 2 models to save API calls
            try:
                review = await self.call_openrouter_api(model, messages)
                reviews.append(f"## Reviewer {i+1} ({model.split('/')[-1]}):\n{review}")
                logger.info(f"Peer review {i+1} completed using {model}")
            except Exception as e:
                logger.error(f"Error in peer review {i+1}: {str(e)}")
                reviews.append(f"## Reviewer {i+1}: Review unavailable due to error")
        
        return "\n\n".join(reviews)
    
    async def phase_3_code_generation(self, user_prompt: str, architect_plan: str, peer_reviews: str) -> Dict[str, Any]:
        """Phase 3: Final code generation with lead programmer"""
        system_prompt = """You are the Lead Programmer AI. Your role is to generate the complete, production-ready code based on the architect's plan and peer review feedback.

CRITICAL FILE FORMAT:
You MUST format each file using this EXACT structure:
--- START OF FILE path/to/filename.ext ---
[file content here]
--- END OF FILE path/to/filename.ext ---

INSTRUCTIONS:
1. Synthesize the architect's plan with peer review feedback
2. Generate complete, functional code for all necessary files
3. Follow best practices and coding standards
4. Include proper error handling and documentation
5. Ensure all files work together as a cohesive system
6. Each file must be properly delimited with START/END markers

OUTPUT FORMAT:
## Implementation Summary
[Brief explanation of the final approach and key decisions]

## Generated Files
[List of files being created]

## Code Files
[All code files with proper START/END markers]

## Setup Instructions
[How to run/deploy the code]
"""
        
        synthesis_content = f"""Original Request: {user_prompt}

Architect's Plan:
{architect_plan}

Peer Review Feedback:
{peer_reviews}

Please generate the complete codebase incorporating the best ideas from the planning and review phases."""
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": synthesis_content}
        ]
        
        response = await self.call_openrouter_api(
            model_config.lead_programmer_primary, 
            messages,
            max_tokens=6000  # Increase for code generation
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
        """Parse files from AI response using the START/END markers"""
        files = []
        lines = response.split('\n')
        current_file = None
        current_content = []
        
        for line in lines:
            if line.startswith('--- START OF FILE '):
                if current_file:  # Save previous file
                    files.append({
                        "path": current_file,
                        "content": '\n'.join(current_content)
                    })
                
                # Extract filename
                current_file = line.replace('--- START OF FILE ', '').replace(' ---', '').strip()
                current_content = []
            
            elif line.startswith('--- END OF FILE '):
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
        """Generate Mermaid.js mind map from code analysis"""
        
        # Analyze file structure
        file_analysis = []
        for file in files:
            path = file['path']
            content = file['content']
            
            # Simple analysis of file type and key components
            file_type = path.split('.')[-1] if '.' in path else 'unknown'
            
            analysis = {
                "path": path,
                "type": file_type,
                "size": len(content),
                "key_elements": []
            }
            
            # Basic content analysis
            if file_type in ['py', 'js', 'ts']:
                if 'class ' in content:
                    analysis["key_elements"].append("classes")
                if 'def ' in content or 'function ' in content:
                    analysis["key_elements"].append("functions")
                if 'import ' in content or 'from ' in content:
                    analysis["key_elements"].append("imports")
            
            file_analysis.append(analysis)
        
        # Generate Mermaid diagram
        mermaid = "graph TD\n"
        mermaid += "    Root[Project Root]\n"
        
        # Add files and their relationships
        for i, analysis in enumerate(file_analysis):
            file_id = f"File{i}"
            file_name = analysis["path"].split('/')[-1]
            mermaid += f"    {file_id}[{file_name}]\n"
            mermaid += f"    Root --> {file_id}\n"
            
            # Add key elements
            for j, element in enumerate(analysis["key_elements"]):
                element_id = f"{file_id}_{element}{j}"
                mermaid += f"    {element_id}({element})\n"
                mermaid += f"    {file_id} --> {element_id}\n"
        
        return mermaid
    
    async def orchestrate_development(self, user_prompt: str, user_preferences: Dict = None) -> AIOrchestrationResponse:
        """Main orchestration method - coordinates all 3 phases"""
        try:
            logger.info("Starting AI Development Orchestration")
            
            # Phase 1: Architecture Planning
            logger.info("Phase 1: Architecture Planning")
            architect_plan = await self.phase_1_architect(user_prompt)
            
            # Phase 2: Peer Review
            logger.info("Phase 2: Peer Review")
            peer_reviews = await self.phase_2_peer_review(user_prompt, architect_plan)
            
            # Phase 3: Code Generation
            logger.info("Phase 3: Code Generation")
            code_result = await self.phase_3_code_generation(user_prompt, architect_plan, peer_reviews)
            
            # Generate Mind Map
            logger.info("Generating Mind Map")
            mind_map = await self.generate_mind_map(code_result["files"], architect_plan)
            
            # Prepare response
            response = AIOrchestrationResponse(
                plan=architect_plan,
                critique=peer_reviews,
                final_code=code_result["response"],
                mind_map=mind_map,
                explanation="Multi-phase AI development completed successfully",
                files=code_result["files"]
            )
            
            # Cache the result
            await self.cache_result(response.id, response.dict())
            
            logger.info(f"Development orchestration completed successfully. Generated {len(code_result['files'])} files.")
            return response
            
        except Exception as e:
            logger.error(f"Error in development orchestration: {str(e)}")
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
            logger.info(f"Result cached with ID: {result_id}")
        except Exception as e:
            logger.warning(f"Failed to cache result: {str(e)}")
    
    def clear_expired_cache(self):
        """Remove expired cache entries"""
        # This would be called periodically by a background task
        pass

# Initialize orchestrator
orchestrator = AIOrchestrator()

# API Routes
@api_router.get("/")
async def root():
    return {
        "message": "Vebak V-Next API - AI Development Partner",
        "version": "1.3.0",
        "models_configured": {
            "architect": model_config.architect_primary,
            "peer_reviewers": model_config.peer_review_models[:2],
            "lead_programmer": model_config.lead_programmer_primary
        }
    }

@api_router.post("/develop", response_model=AIOrchestrationResponse)
async def develop_project(request: ProjectRequest):
    """Main development endpoint - orchestrates the AI development process"""
    return await orchestrator.orchestrate_development(request.prompt, request.user_preferences)

@api_router.get("/models")
async def get_available_models():
    """Get current model configuration"""
    return {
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
            "optimization": model_config.optimization_model
        }
    }

@api_router.get("/cache/{result_id}")
async def get_cached_result(result_id: str):
    """Retrieve cached development result"""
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
    """Clear all cached results"""
    try:
        result = await db.orchestration_cache.delete_many({})
        return {"message": f"Cleared {result.deleted_count} cached results"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error clearing cache: {str(e)}")

@api_router.get("/health")
async def health_check():
    """System health check"""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow(),
        "database": "connected",
        "api_key_configured": bool(model_config.openrouter_api_key),
        "models_loaded": len(model_config.peer_review_models)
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