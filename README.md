# MoleScope

A browser-based 3D and AR molecule viewer with PubChem search, `.mol`/`.pdb` upload and plain-language explanations from Claude Haiku 4.5 on Amazon Bedrock.

## Live demo

https://molescope.codetrend.com

## Overview

MoleScope loads a molecule from PubChem (by name or CID), from an uploaded `.mol` or `.pdb` file, or from a bundled sample, parses the atoms and bonds in the browser, and renders them as an interactive ball-and-stick model with Three.js. The same structure can be projected onto a printed Hiro marker in AR, or shown in a "quantum" view with an illustrative electron-density cloud and orbital energy diagram.

A small Flask backend keeps the model call server-side: the frontend sends only the molecule name, and the backend asks Claude for a short, jargon-free explanation (structure, role in biology, medicine or industry, and one interesting fact). Inputs are sanitized and rate limited per IP, and no API key exists anywhere: Bedrock is reached through the AWS credential chain.

Other Lab projects deep-link into it, for example DecodeRx links each active compound to `?compound=<name>`.

## How it works

```mermaid
flowchart LR
    Q["Search (name or CID)<br/>or ?compound= / ?cid="] --> PC[PubChem PUG REST<br/>3D SDF, 2D fallback]
    F[.mol / .pdb upload<br/>or sample] --> P
    PC --> P[moleculeParser.js<br/>atoms + bonds]
    P --> V3[3D view<br/>Three.js + OrbitControls]
    P --> AR[AR view<br/>A-Frame + AR.js Hiro marker]
    P --> QV[Quantum view<br/>illustrative density + levels]
    PC --> INFO[PubChem properties panel]
    P --> X["POST /api/explain-molecule"]
    X --> B["Flask: sanitize, rate limit<br/>Claude Haiku 4.5 on Bedrock"]
    B --> E[Plain-language explanation]
```

## Features

- PubChem search by compound name or numeric CID, preferring 3D conformers and falling back to 2D
- Upload of `.mol` and `.pdb` files, plus bundled samples (caffeine, DNA fragment, protein)
- Interactive 3D viewer (rotate, zoom) with four color schemes: CPK, Jmol, RasMol and periodic groups
- Marker-based AR view (A-Frame and AR.js with the Hiro marker) on devices with a camera
- Quantum view with an electron-density point cloud and a HOMO/LUMO energy-level diagram
- PubChem properties panel: formula, molecular weight, IUPAC name, synonyms, XLogP, SMILES
- AI explanation from Claude Haiku 4.5 on Bedrock through the backend, with input sanitization and a per-IP limit (default 40 calls per hour)
- Deep links: `?compound=<name>` or `?cid=<id>` load a molecule on open

## Tech stack

- Frontend: React 19 (Create React App), React Router, Three.js, A-Frame and AR.js (loaded at runtime for AR), Axios
- Data: PubChem PUG REST API
- Backend: Python, Flask, flask-cors, Gunicorn
- AI: Claude Haiku 4.5 on Amazon Bedrock (`anthropic[bedrock]` SDK)
- Hosting: AWS EC2 (static build behind Nginx, Flask API behind the same host), Bedrock access through the instance role

## Project structure

```
MoleScope/
  frontend/
    public/sample-molecules/      Bundled .mol and .pdb files
    src/
      components/                 App, MoleculeViewer, ARScene, QuantumView, FileUpload, info and explanation panels
      services/                   PubChem clients, .mol/.pdb parser, explanation client
      utils/colorMap.js           Atom color schemes
      config.js                   Backend URL from REACT_APP_BACKEND_URL
    .env.example
  backend/
    application.py                Flask API: /api/explain-molecule, /health
    requirements.txt
    .env.example
```

## Getting started

Prerequisites:

- Node.js 18 or newer
- Python 3.10 or newer
- AWS credentials in the default chain (for example `aws configure` or `AWS_PROFILE`) with `bedrock:InvokeModel` permission and access to Claude Haiku 4.5. The default model ID is the US cross-region inference profile `us.anthropic.claude-haiku-4-5-20251001-v1:0`.

Backend:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python application.py            # http://localhost:5000
```

Frontend:

```bash
cd frontend
cp .env.example .env             # REACT_APP_BACKEND_URL=http://localhost:5000
npm install
npm start                        # http://localhost:3000
```

Production build: `npm run build` in `frontend/`; the backend runs under Gunicorn (`gunicorn application:application`).

## Known limitations

- The quantum view is illustrative, not computed chemistry: densities and energy levels are generated in the browser from valence-electron counts and simple heuristics, with hand-written notes for a few common molecules. No quantum chemistry package runs anywhere in the stack.
- AR uses AR.js marker tracking, so it needs a printed or on-screen Hiro marker and camera permission; it is not markerless WebXR.
- The in-app tech stack panel and header badge still describe an earlier version (Hugging Face and OpenAI, Google Cloud hosting); the current AI path is Claude on Bedrock and the app runs on AWS.
- `package.json` still lists dependencies that the current code does not import (`openai`, `@react-three/fiber`, `@react-three/drei`).
- The backend rate limiter is in memory and per process, so with several Gunicorn workers the effective limit is approximate.

> **About this repository.** This is a public snapshot of a project I develop privately. It was published with credentials, account identifiers and private data removed, so its history starts at publication.

## Author

Built by Efraim Hernandez · https://efraprojects.com
