# AI Interview Platform

A professional-grade AI-powered recruitment platform that streamlines the interview process using automated evaluation, resume parsing, and an intelligent technical support chatbot.

## 🚀 Key Features

### 👤 Candidate Journey
- **Smart Registration**: Candidates upload their resume (PDF), and the system automatically extracts skills and experience using PyMuPDF.
- **AI-Generated Interviews**: Unique interview questions are dynamically generated for each candidate based on their specific resume and the required job role.
- **Interactive Session**: A seamless interview interface where candidates answer questions, tracked in real-time.
- **Speech-to-Text Integration**: Automatic transcription of audio responses into text using **OpenAI Whisper**, ensuring high-accuracy assessment.
- **Instant Reporting**: After completion, AI generates a comprehensive performance report with scoring, strengths, and weaknesses.

### 💼 Recruiter Tools
- **Interview Management**: Create job roles, set difficulty levels, and specify the number of questions.
- **Unique Tokens**: Generate secure, single-use interview links for candidates.
- **Automated Invitations**: Send personalized email invitations to candidates directly from the recruiter dashboard.
- **Candidate Analytics**: Track candidate progress (Pending, Started, Completed) and view detailed AI evaluation reports.

### 🛡️ Admin Dashboard
- **System Telemetry**: Overview of system status and database health.
- **Chatbot Management**: Review questions the chatbot couldn't answer and "train" the system with new responses.
- **Operational Control**: Oversee all recruiters and active campaigns from a centralized hub.

### 💬 Intelligent Helpdesk (Chatbot)
- **Hybrid AI Logic**: Uses a combination of a curated technical dataset and **Ollama (Llama3)** for conversational technical support.
- **OCR Awareness**: Ability to read and interpret text from uploaded screenshots using **Tesseract OCR**.
- **Web Intelligence**: Feature to scrape and analyze content from live URLs provided by users to resolve complex queries.
- **Zero-Latency Responses**: Instant detection of greetings and common queries.
- **Problem Diagnosis**: Analyzes frontend console errors and page context to provide tailored troubleshooting steps.

### ⚙️ Core System Features
- **Adaptive Layouts**: Context-aware Sidebar and Dashboard navigation that morphs based on the user's role (Admin, Recruiter, Candidate).
- **Secure RBAC**: Robust Role-Based Access Control and Route protection to ensure data integrity.
- **Micro-Animation Suite**: Premium interactions powered by **Framer Motion** for a smooth, high-end SaaS experience.
- **Advanced Theme Synergy**: Seamless dark and light mode transitions with system-wide state persistence.
- **RESTful Architecture**: High-speed, stateless API communication between React and FastAPI.

---

## 🛠️ Tech Stack

- **Frontend**: 
  - [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
  - [Framer Motion](https://www.framer.com/motion/) for premium glassmorphism animations.
  - [Tailwind CSS 4](https://tailwindcss.com/) for modern, responsive styling.
- **Backend**: 
  - [FastAPI](https://fastapi.tiangolo.com/) (Python) for a high-performance asynchronous API.
  - [SQLAlchemy](https://www.sqlalchemy.org/) + [PostgreSQL](https://www.postgresql.org/) for robust data management.
- **AI/ML**:
  - **Google Gemini API**: Powering interview question generation and answer evaluation.
  - **Ollama (Llama3)**: Local LLM integration for the interactive support chatbot.
  - **Sentence Transformers**: Semantic search and matching for instant query resolution.
  - **NLTK/Scikit-learn**: Advanced NLP for query normalization and category detection.

### 📊 Comprehensive AI Reporting
- **Detailed Assessments**: Every interview results in a deep-dive report featuring:
  - **Composite Scoring**: A normalized percentage score based on technical accuracy and communication.
  - **Question-by-Question Breakdown**: Individual scores (0-10) for every response.
  - **AI Verdicts**: Instant, helpful feedback for each answer providing context on why a specific score was given.
  - **Strategic Summaries**: High-level qualitative analysis covering overall **Strengths**, **Weaknesses**, and a final **Executive Summary**.
- **Full Transcripts**: Access the complete candidate responses for manual verification if needed.
- **Talent Analytics**: Comparative dashboards for recruiters to see health trends and top performers at a glance.

---

## 📐 System Architecture

```mermaid
graph TD
    User((User)) -->|Interacts| Frontend[React/Vite Frontend]
    Frontend -->|API Requests| Backend[FastAPI Backend]
    
    subgraph "AI Services"
        Backend -->|Eval/Generation| Gemini[Google Gemini API]
        Backend -->|Support Chat| Ollama[Ollama Llama3]
        Backend -->|Semantic Matching| SBERT[Sentence Transformers]
    end
    
    subgraph "Data Layer"
        Backend -->|SQL| DB[(PostgreSQL)]
        Backend -->|File Storage| Uploads[Local Uploads Folder]
    end
```

---

## 📂 Project Structure

```text
Ai_interview/
├── backend/
│   ├── core/           # Configuration and Security (JWT, Config)
│   ├── database/       # Models, Connections, and Schemas
│   ├── routes/         # API Endpoints (Auth, Interview, Chatbot, etc.)
│   ├── services/       # Business Logic (AI, Resume Parsing)
│   ├── uploads/        # Stored candidate resumes
│   ├── utils/          # Helper functions
│   └── main.py         # Application Entry Point
└── frontend/
    ├── src/
    │   ├── api/        # Axios clients for backend communication
    │   ├── components/ # Reusable UI components (Navbar, Sidebar)
    │   ├── context/    # Global State management
    │   ├── pages/      # Page views (Dashboards, Auth, Interview)
    │   └── App.jsx     # Route definitions
```

---

## ⚙️ Setup & Installation

### Backend Setup
1. Navigate to `backend/`.
2. Create and activate a virtual environment:
   ```bash
   python -m venv env
   source env/bin/activate  # Windows: .\env\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure `.env` file:
   - `DATABASE_URL=postgresql://user:pass@localhost:5432/db`
   - `GEMINI_API_KEY=your_key`
   - `SECRET_KEY=your_secret`
5. Run migrations/initial data:
   ```bash
   python create_demo.py
   python seed_admin.py
   ```
6. Start the server:
   ```bash
   uvicorn main:app --reload
   ```

### Frontend Setup
1. Navigate to `frontend/`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

---

## 📄 License
Professional AI Interview Platform - 2026. All Rights Reserved.
