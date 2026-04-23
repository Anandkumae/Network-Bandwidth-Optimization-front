 Network Bandwidth Optimization

A full-stack project to model directed networks and compute maximum flow using Ford-Fulkerson or Edmonds-Karp.  
It includes:

- A FastAPI backend for graph processing and max-flow calculation
- A React + TypeScript frontend for graph input, visualization, analytics, and PDF report export

## Features

- Build custom directed graphs (nodes, edges, capacities)
- Choose algorithm: `ford_fulkerson` or `edmonds_karp`
- Compute:
  - Maximum flow
  - Augmenting paths
  - Edge flow/capacity/residual details
  - Bottleneck edges and utilization stats
- Interactive D3 graph visualization
- Export complete results as a formatted PDF report

## Tech Stack

- Backend: FastAPI, Python, NetworkX
- Frontend: React, TypeScript, Tailwind CSS, D3.js
- PDF Export: jsPDF + jspdf-autotable

## Project Structure

```text
.
├── backend/                 # FastAPI service + Python demos
│   ├── main.py              # FastAPI entrypoint
│   ├── requirements.txt     # Backend dependencies
│   └── demo/                # Ford-Fulkerson visualization scripts
├── frontend/                # React app
├── report/                  # Generated reports (optional/local)
├── assets/                  # Images and static assets
└── README.md
```

## Prerequisites

- Python 3.10+ (recommended)
- Node.js 18+ (or compatible with your local setup)
- npm

## Backend Setup (FastAPI)

From project root:

```bash
python -m venv venv
```

Activate virtual environment:

- Windows PowerShell:

```bash
.\venv\Scripts\Activate.ps1
```

Install backend dependencies:

```bash
pip install -r backend/requirements.txt
```

Run backend:

```bash
cd backend
..\venv\Scripts\python.exe main.py
```

Run Python visualization demo (optional):

```bash
cd backend/demo
..\..\venv\Scripts\python.exe run_visualization.py
```

Generated flow-step images are saved to the `report/` folder.

Backend runs on `http://127.0.0.1:8000`.

Health check:

- `GET http://127.0.0.1:8000/health`

## Frontend Setup (React)

From project root:

```bash
cd frontend
npm install
npm start
```

Frontend runs on `http://localhost:3000`.

The frontend is configured with:

- Proxy: `http://127.0.0.1:8000`

## API Endpoint

### Calculate Max Flow

- **POST** `/max-flow?algorithm_type=ford_fulkerson`
- **POST** `/max-flow?algorithm_type=edmonds_karp`

Sample request body:

```json
{
  "nodes": ["S", "A", "B", "T"],
  "edges": [
    { "source": "S", "target": "A", "capacity": 10 },
    { "source": "S", "target": "B", "capacity": 5 },
    { "source": "A", "target": "T", "capacity": 10 },
    { "source": "B", "target": "T", "capacity": 5 }
  ],
  "source": "S",
  "sink": "T"
}
```

## Using the App

1. Start backend and frontend
2. Enter nodes and edges in Graph Builder
3. Set source and sink
4. Click **Calculate Max Flow**
5. Review:
   - Graph visualization
   - Performance metrics
   - Augmenting paths
   - Bottleneck edges
   - Edge flow table
6. Click **Download PDF Report** to export results

## Build Frontend for Production

```bash
cd frontend
npm run build
```

## Troubleshooting

- **400 Bad Request on `/max-flow`**
  - Ensure source/sink are present in nodes list
  - Ensure edges are valid and capacities are positive integers
- **Frontend not styled**
  - Ensure dependencies are installed in `frontend`
  - Restart `npm start` after dependency/config updates
- **Backend not reachable**
  - Confirm backend is running on port `8000`
  - Check `http://127.0.0.1:8000/health`

## License

Use this project for learning, demos, and internal development unless your team defines a separate license.
