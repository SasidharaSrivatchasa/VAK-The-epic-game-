import json
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import os

try:
    from langchain_google_genai import ChatGoogleGenerativeAI
    from langchain_core.prompts import ChatPromptTemplate
    HAS_LANGCHAIN = True
except ImportError:
    HAS_LANGCHAIN = False

router = APIRouter(prefix="/v1/theme", tags=["AI Theme Generator"])

class ThemeRequest(BaseModel):
    prompt: str

class ThemeResponse(BaseModel):
    ambientLightColor: str
    directionalLightColor: str
    rimLightColor: str
    fogColor: str
    auroraColor1: str
    auroraColor2: str
    terrainMossColor: str
    terrainRockColor: str
    terrainPeakColor: str
    crystalColor: str

# Fallback heuristic mock
def generate_mock_theme(prompt: str) -> dict:
    p = prompt.lower()
    if "toxic" in p or "poison" in p or "acid" in p:
        return {
            "ambientLightColor": "#051205",
            "directionalLightColor": "#a3e635",
            "rimLightColor": "#bef264",
            "fogColor": "#062b14",
            "auroraColor1": "#65a30d",
            "auroraColor2": "#84cc16",
            "terrainMossColor": "#14532d",
            "terrainRockColor": "#0f172a",
            "terrainPeakColor": "#334155",
            "crystalColor": "#84cc16"
        }
    elif "fire" in p or "volcano" in p or "hell" in p or "lava" in p:
        return {
            "ambientLightColor": "#1a0505",
            "directionalLightColor": "#ef4444",
            "rimLightColor": "#f97316",
            "fogColor": "#2b0606",
            "auroraColor1": "#dc2626",
            "auroraColor2": "#f59e0b",
            "terrainMossColor": "#450a0a",
            "terrainRockColor": "#1c1917",
            "terrainPeakColor": "#292524",
            "crystalColor": "#f59e0b"
        }
    elif "blood" in p or "vampire" in p or "crimson" in p:
         return {
            "ambientLightColor": "#0a0000",
            "directionalLightColor": "#7f1d1d",
            "rimLightColor": "#ef4444",
            "fogColor": "#1a0505",
            "auroraColor1": "#991b1b",
            "auroraColor2": "#b91c1c",
            "terrainMossColor": "#2a0808",
            "terrainRockColor": "#0f0f0f",
            "terrainPeakColor": "#1a1a1a",
            "crystalColor": "#dc2626"
        }
    else:
        # Default AI mystical theme
        return {
            "ambientLightColor": "#050a12",
            "directionalLightColor": "#3b82f6",
            "rimLightColor": "#00ffff",
            "fogColor": "#040a14",
            "auroraColor1": "#00ffff",
            "auroraColor2": "#0088ff",
            "terrainMossColor": "#080c08",
            "terrainRockColor": "#1a1c1e",
            "terrainPeakColor": "#0d0d10",
            "crystalColor": "#00ffff"
        }


@router.post("/generate", response_model=ThemeResponse)
async def generate_theme(request: ThemeRequest):
    api_key = os.environ.get("GOOGLE_API_KEY") or os.environ.get("OPENAI_API_KEY")
    
    # If we have an API key and langchain is installed, try real AI generation
    if HAS_LANGCHAIN and api_key:
        try:
            # We use a generic approach here. Assuming Google API Key for now as it's common.
            llm = ChatGoogleGenerativeAI(model="gemini-1.5-flash", google_api_key=api_key, temperature=0.7)
            
            prompt_template = ChatPromptTemplate.from_messages([
                ("system", """You are a Master Cinematic Lighting Director and Shader Artist for a AAA game. 
You will receive a descriptive prompt for an atmospheric theme.
You must output a JSON object containing EXACTLY these keys with hex color string values (e.g., "#ff0000"):
- ambientLightColor
- directionalLightColor (the main moon/sun light)
- rimLightColor (highlight edges)
- fogColor (deep distance fog)
- auroraColor1 (primary sky aurora)
- auroraColor2 (secondary sky aurora)
- terrainMossColor (ground/low areas)
- terrainRockColor (mid-level rocks)
- terrainPeakColor (high mountain peaks)
- crystalColor (glowing magic crystals in the world)

Ensure the colors are highly cinematic, moody, and cohesive with the user's prompt. Keep darks deep and lights vibrant for high contrast ACES filmic tone mapping.
DO NOT wrap the response in markdown blocks. Just pure JSON."""),
                ("user", "{prompt}")
            ])
            
            chain = prompt_template | llm
            response = chain.invoke({"prompt": request.prompt})
            
            # Clean response if it contains markdown blocks
            text = response.content.strip()
            if text.startswith("```json"):
                text = text[7:]
            if text.startswith("```"):
                text = text[3:]
            if text.endswith("```"):
                text = text[:-3]
                
            theme_data = json.loads(text.strip())
            return theme_data
            
        except Exception as e:
            print(f"AI Theme generation failed: {e}. Falling back to heuristic mock.")
            return generate_mock_theme(request.prompt)
    else:
        print("No AI API keys or langchain found. Falling back to heuristic mock.")
        return generate_mock_theme(request.prompt)
