# Backend IA local

Ce serveur est réservé au développement sur le PC d'Amos. Il écoute uniquement sur 127.0.0.1 et appelle Ollama localement. Il ne doit pas être déployé publiquement.

## Démarrage Windows
```powershell
cd backend/local
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
ollama serve
# dans un autre terminal :
uvicorn main:app --host 127.0.0.1 --port 8000
```

Modèle par défaut : qwen2.5:3b. Le mode local n'est activé que depuis une interface ouverte sur localhost.
