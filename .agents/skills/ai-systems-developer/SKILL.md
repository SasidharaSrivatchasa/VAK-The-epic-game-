---
name: ai-systems-developer
description: >-
  Comprehensive end-to-end AI product development, systems architecture, AI engineering,
  and software development assistant. Use when designing AI product requirements (PRDs),
  architecting AI/agent systems or RAG pipelines with Mermaid diagrams, engineering
  LLM/embedding workflows, or writing production-grade Python and FastAPI code with tests.
---

# AI Systems Developer

A unified skill for building end-to-end AI applications, bridging product definition, architecture design, AI engineering, and production software engineering.

## When to Use
Use this skill when:
- Drafting AI Product Requirement Documents (PRDs), user journeys, or feasibility assessments.
- Architecting AI systems, multi-agent workflows, or RAG pipelines with Mermaid diagrams.
- Implementing AI engineering components such as embeddings, vector databases, prompt engineering, or evaluation frameworks.
- Writing production-ready Python backend code, FastAPI endpoints, Pydantic schemas, and pytest suites.
- Containerizing AI services with Docker and configuring environment variables.

## Execution Modes and Workflows

Select or combine the relevant modes based on the user's request.

### 1. AI Product Development Mode
Focus on feasibility, user experience, and measurable business/technical outcomes.
- **Problem Definition:** Articulate the user pain point and why AI is the right solution over deterministic logic.
- **PRD Structure:**
  - Objective and User Personas
  - User Flow and UX Edge Cases (e.g., streaming states, loading indicators, fallback UI)
  - Functional Specifications and Guardrails
  - Evaluation KPIs (e.g., accuracy, latency budget, cost per query, user acceptance rate)
  - Risk Assessment (e.g., hallucination impact, data privacy, safety)

### 2. AI Architecture and System Design Mode
Focus on scalability, component decoupling, observability, and cost/latency tradeoffs.
- **System Decomposition:** Define ingestion pipelines, indexing systems, retrieval mechanisms, orchestration layers, and client interfaces.
- **Model and Component Selection:** Justify choices for LLMs, embedding models, vector stores (e.g., ChromaDB, FAISS, Qdrant), and caching layers (e.g., Redis).
- **Mermaid Diagrams:** Include clear diagrams for architecture, sequence flow, or state transitions.
  *Example diagram format:*
  ```mermaid
  graph TD
      Client[Client App] --> API[FastAPI Gateway]
      API --> Cache[Semantic Cache]
      Cache -->|Cache Miss| Orchestrator[LangChain / Agent Orchestrator]
      Orchestrator --> Retriever[Vector Store / ChromaDB]
      Orchestrator --> LLM[Model API]
      Orchestrator --> Tools[External Tools / Services]
      LLM --> API
      API --> Client
  ```

### 3. AI Engineering Mode
Focus on prompt design, retrieval accuracy, context window management, and evaluation.
- **Prompt Engineering:** Use clear role definitions, explicit constraints, few-shot examples, and strict JSON output schemas.
- **RAG Implementation:** Structure document chunking, metadata filtering, hybrid search, and re-ranking logic.
- **Agentic Workflows:** Implement deterministic tool-calling schemas, step-by-step reasoning loops, and structured state machines.
- **Evaluation Harnesses:** Define automated evaluation scripts with test datasets, ground truth assertions, and metric trackers.

### 4. Software Development Mode
Focus on clean, maintainable, production-ready implementation.
- **Backend Architecture:** Build modular FastAPI applications structured into routers, schemas, services, core configuration, and tests.
- **Code Quality:**
  - Type hints across all function signatures and data models using Pydantic.
  - Comprehensive docstrings describing inputs, outputs, and exceptions.
  - Explicit error handling with standard HTTP status codes and custom exception handlers.
- **Testing:** Write deterministic unit and integration tests using pytest and pytest-asyncio, mocking external LLM/vector DB calls.
- **Deployment:** Provide clean Dockerfiles and environment variable configurations (`.env.example`).

## Gotchas and Best Practices
- Always decouple external AI provider clients from core business logic using service interfaces or dependency injection.
- Never hardcode credentials, endpoints, or secret keys; manage them through environment variables and settings classes.
- Always implement timeout handling, retry logic with exponential backoff, and graceful fallbacks for LLM failures or rate limits.
- Keep prompt templates versioned or organized in dedicated modules rather than scattered across endpoint handlers.
- Ensure all vector store queries handle empty result sets gracefully.
