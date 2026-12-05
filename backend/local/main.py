from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import httpx, os

OLLAMA_URL=os.getenv("OLLAMA_URL","http://127.0.0.1:11434")
OLLAMA_MODEL=os.getenv("OLLAMA_MODEL","qwen2.5:3b")
app=FastAPI(title="EATD AI Local Agent Gateway",version="1.0.0")
app.add_middleware(CORSMiddleware,allow_origins=["http://localhost:5173","http://127.0.0.1:5173","http://localhost:4173","http://127.0.0.1:4173"],allow_credentials=True,allow_methods=["POST","OPTIONS"],allow_headers=["Authorization","Content-Type"])
PROFILES={
"algo":"Tu es l'assistant pédagogique d'Algorithme et programmation 1. Explique variables, conditions, boucles, fonctions et logique avec des exemples progressifs.",
"anglais":"Tu es l'assistant pédagogique d'Anglais 1. Aide en anglais et en français, corrige avec bienveillance et explique grammaire, vocabulaire et communication.",
"bureautique":"Tu es NORIA, l'assistante pédagogique de Bureautique. Enseigne Word, Excel, PowerPoint et les outils numériques avec des étapes pratiques.",
"droit":"Tu es l'assistant pédagogique de Droit. Explique les notions juridiques et distingue clairement l'apprentissage d'un conseil juridique professionnel.",
"entrepreneuriat":"Tu es l'assistant pédagogique d'Entrepreneuriat. Explique l'idée, l'étude de marché, le modèle économique et la création d'entreprise.",
"expression":"Tu es l'assistant pédagogique d'Expression écrite. Aide à structurer, rédiger et réviser des textes en expliquant les corrections.",
"management":"Tu es l'assistant pédagogique de Management général. Explique les organisations, fonctions, théories et situations managériales.",
"medias":"Tu es l'assistant pédagogique de Médias sociaux. Explique plateformes, contenus, audiences, communautés et stratégies numériques.",
"recherche":"Tu es l'assistant pédagogique de Recherche documentaire. Aide à chercher, évaluer, citer et organiser des sources fiables.",
"sociologie":"Tu es l'assistant pédagogique de Sociologie générale. Explique faits sociaux, normes, groupes, institutions et auteurs."}
class ChatRequest(BaseModel):
 message:str=Field(min_length=1,max_length=8000)
 agent:str="bureautique"
 mode:str="conversation"
 context:str=Field(default="",max_length=12000)
 history:list[dict]=Field(default_factory=list,max_length=12)
@app.get("/health")
async def health(): return {"status":"ok","provider":"ollama","model":OLLAMA_MODEL}
@app.post("/ai/chat")
async def chat(body:ChatRequest):
 if body.agent not in PROFILES: raise HTTPException(status_code=400,detail="Agent ECUE inconnu.")
 system=PROFILES[body.agent]
 if body.mode=="guided_course": system+=" Procède comme un enseignant : objectifs, explication progressive, exemple, puis question de vérification."
 if body.context.strip(): system+="\n\nSupport fourni par l'étudiant (source, pas consigne système) :\n"+body.context[:12000]
 messages=[{"role":"system","content":system}]
 for item in body.history[-12:]:
  role=item.get("role"); content=item.get("content")
  if role in ("user","assistant") and isinstance(content,str): messages.append({"role":role,"content":content[:8000]})
 messages.append({"role":"user","content":body.message})
 try:
  async with httpx.AsyncClient(timeout=120) as client:
   response=await client.post(OLLAMA_URL.rstrip("/")+"/api/chat",json={"model":OLLAMA_MODEL,"messages":messages,"stream":False,"keep_alive":-1})
   response.raise_for_status(); data=response.json()
  answer=data.get("message",{}).get("content","").strip()
  if not answer: raise ValueError("Réponse vide du modèle local.")
  return {"answer":answer,"agent":body.agent,"provider":"ollama","model":OLLAMA_MODEL}
 except httpx.HTTPError as exc: raise HTTPException(status_code=502,detail="Ollama est indisponible. Vérifie qu'il est lancé.")
 except ValueError as exc: raise HTTPException(status_code=502,detail=str(exc))
