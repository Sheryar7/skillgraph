#  SkillGraph — AI Candidate Knowledge Search & RAG Engine

**SkillGraph** is an enterprise-grade AI candidate verification platform built with a full-stack monorepo architecture. It extracts, chunks, and indexes candidate resumes (PDFs) into vector embeddings using Google Gemini AI and performs high-precision similarity searches via Supabase (`pgvector`).

---

##  Architecture & Tech Stack

- **Monorepo Management:** Driven via `concurrently` / Turborepo structure.
- **Frontend (`apps/frontend`):** Next.js 14, TypeScript, Tailwind CSS, Lucide Icons.
- **Backend (`apps/backend`):** NestJS, TypeScript, Multer, `pdf-parse`.
- **Vector Database:** Supabase PostgreSQL with the `pgvector` extension.
- **AI & Embeddings:** Google Gemini AI API (`text-embedding-004` / Gemini Flash).

---

##  Core Features

- 📄 **Automated PDF Parsing & Chunking:** Extracts text from uploaded candidate resumes and splits context into optimized semantic chunks.
- 🧠 **Vector Embeddings Pipeline:** Converts textual chunks into dense vector representations using Gemini API embeddings.
- 🔍 **Cosine Similarity Search:** Queries Supabase `pgvector` for candidate capabilities with real-time confidence scores (75%+ precision).
- 💬 **Interactive Knowledge Assistant:** Provides a chat interface for recruiters to query candidate background, skills, and project experience.

---

##  Repository Structure

```text
skillgraph/
├── apps/
│   ├── backend/      # NestJS application (PDF handling, Gemini embeddings, Supabase sync)
│   └── frontend/     # Next.js 14 client dashboard & AI chat interface
├── package.json      # Monorepo configuration with unified start scripts
└── README.md