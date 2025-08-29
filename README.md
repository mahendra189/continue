
<p align="center">
  <img src="images/logo.svg" alt="ContinueDB Logo" width="180" />
</p>


# Continue

<p align="center"><b>Open Source Contextual Database for LLMs and Research Continuity</b></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green.svg" alt="MIT License"></a>
  <a href="https://github.com/mahendra189/continue"><img src="https://img.shields.io/github/stars/mahendra189/continue?style=social" alt="GitHub stars"></a>
</p>

A full-stack application with a Python FastAPI backend and a Next.js/React frontend. This project is containerized using Docker and orchestrated with Docker Compose.

**Note:** This app is designed to save, manage, and persist context from interactions with LLMs (Large Language Models). As a contextual database, ContinueDB enables you to store, retrieve, and continue research tasks or conversations across different LLMs and sessions. This allows for seamless research continuity and context-aware workflows.

---

## Screenshots

<p align="center">
  <img src="images/img1.png" alt="Screenshot 1" width="600" />
  <br/>
  <img src="images/img2.png" alt="Screenshot 2" width="600" />
  <br/>
  <img src="images/img3.png" alt="Screenshot 3" width="600" />
  <br/>
  <img src="images/img4.png" alt="Screenshot 4" width="600" />
  <br/>
  <img src="images/img5.png" alt="Screenshot 5" width="600" />
</p>

---

## Features
- **Backend**: FastAPI (Python)
- **Frontend**: Next.js (TypeScript, React)
- **Containerization**: Docker & Docker Compose
- **Monorepo**: Both frontend and backend in a single repository

---

## Getting Started

### Prerequisites
- [Docker](https://www.docker.com/get-started)
- [Docker Compose](https://docs.docker.com/compose/)


### Quick Start (Docker)

1. **Clone the repository:**
  ```bash
  git clone https://github.com/mahendra189/continue.git
  cd continue
  ```
2. **Start all services:**
  ```bash
  docker-compose up --build
  ```
3. **Access the app:**
  - Frontend: [http://localhost:3000](http://localhost:3000)
  - Backend API: [http://localhost:8000](http://localhost:8000)

---

### Manual Installation

#### Backend (FastAPI)
1. Install Python 3.10+ and [pip](https://pip.pypa.io/en/stable/).
2. Install dependencies:
  ```bash
  cd backend
  pip install -r requirements.txt
  ```
3. Run the backend server:
  ```bash
  uvicorn app:app --reload
  ```
4. The API will be available at [http://localhost:8000](http://localhost:8000)

#### Frontend (Next.js)
1. Install [Node.js](https://nodejs.org/) (v18+) and [pnpm](https://pnpm.io/):
  ```bash
  npm install -g pnpm
  ```
2. Install dependencies:
  ```bash
  cd frontend
  pnpm install
  ```
3. Run the frontend app:
  ```bash
  pnpm dev
  ```
4. The frontend will be available at [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
continue/
├── backend/      # FastAPI backend
├── frontend/     # Next.js frontend
├── docker-compose.yml
├── Dockerfile    # (root Dockerfile, if any)
└── images/       # (optional assets)
```

### Backend
- Located in `backend/`
- Main entry: `app.py`
- Python dependencies: `requirements.txt`, `pyproject.toml`
- Run locally:
  ```bash
  cd backend
  uvicorn app:app --reload
  ```

### Frontend
- Located in `frontend/`
- Next.js/React app
- Node dependencies: `package.json`, `pnpm-lock.yaml`
- Run locally:
  ```bash
  cd frontend
  pnpm install
  pnpm dev
  ```

---

## Development

- **Backend**: Python 3.10+, FastAPI, Uvicorn
- **Frontend**: Next.js 14+, React 18+, TypeScript
- **Dev Tools**: ESLint, pnpm, Docker

---

## Useful Commands

- Build and run all services:
  ```bash
  docker-compose up --build
  ```
- Stop all services:
  ```bash
  docker-compose down
  ```

---


## License

This project is open source and available under the [MIT License](LICENSE).

We welcome contributions from the community! See the section below for how to get involved.

---

## Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

---

## Contact

For questions, open an issue or contact the maintainer.
