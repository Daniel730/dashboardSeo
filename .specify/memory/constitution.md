<!--
Sync Impact Report:
- Version change: Initial -> 1.0.0
- List of modified principles:
  - [PRINCIPLE_1_NAME] -> I. Data-Driven Predictive Insights
  - [PRINCIPLE_2_NAME] -> II. Cognitive AI with Chain of Thought (CoT)
  - [PRINCIPLE_3_NAME] -> III. TDD-Mandatory Implementation (NON-NEGOTIABLE)
  - [PRINCIPLE_4_NAME] -> IV. Scalable Product-Led Growth (PLG) Architecture
  - [PRINCIPLE_5_NAME] -> V. Legal & Ethical Data Ingestion
- Added sections: Technical Stack & Performance, Development Workflow & Quality Gates
- Removed sections: None
- Templates requiring updates: 
  - .specify/templates/plan-template.md (✅ aligned)
  - .specify/templates/spec-template.md (✅ aligned)
  - .specify/templates/tasks-template.md (✅ aligned)
- Follow-up TODOs: None
-->

# Dashboard SEO Preditivo e Analítica de Precificação Inteligente B2C Constitution
<!-- B2C Predictive SEO and Intelligent Pricing Analytics for Marketplace Ecosystems -->

## Core Principles

### I. Data-Driven Predictive Insights
All marketplace insights (SEO keywords, pricing strategies, and competitor tracking) MUST be derived from empirical data ingested via authorized crawlers or official marketplace APIs. Speculative or "black-box" results without clear data lineage are prohibited.

### II. Cognitive AI with Chain of Thought (CoT)
LLM integrations (specifically Google Gemini) MUST utilize Chain of Thought reasoning patterns. Every AI-generated output (labels, meta-tags, descriptions, and pricing alerts) must be the result of step-by-step logical inference to ensure accuracy, explainability, and high audience retention.

### III. TDD-Mandatory Implementation (NON-NEGOTIABLE)
As per the project's foundational mandates, Test-Driven Development is mandatory for all components (backend, frontend, and AI agents). Implementation only begins after a failing test is established and approved, following the Red-Green-Refactor cycle strictly.

### IV. Scalable Product-Led Growth (PLG) Architecture
The product MUST support a "Freemium Acelerado" model. Core traffic visualizations and macro metrics are free to drive acquisition; advanced cognitive audits, LLM-based agentic optimizations, and continuous generation are gated behind Stripe-managed Pro Tiers ($30-$90/mo).

### V. Legal & Ethical Data Ingestion
All data acquisition must adhere to marketplace terms of service (Etsy, Amazon, Shopify, etc.), using authorized scraping libraries or direct API consumption. Privacy and integrity of seller data are paramount, and pipelines must prioritize efficiency when handling high-volume numeric datasets.

## Technical Stack & Performance

The platform is built on a robust hybrid architecture:
- **Frontend**: Next.js with Server Components, utilizing Vanilla CSS for styling and Shadcn/Tremor for reactive dashboards.
- **Backend/Storage**: PostgreSQL for primary numeric reference data and relational storage.
- **AI Layer**: Google Gemini API with standardized prompt engineering (CoT).
- **Payments**: Stripe for global flat-rate subscription management.
- **Data Pipeline**: Authorized web crawlers and direct API consumers feeding a continuous numeric pipeline.

## Development Workflow & Quality Gates

- **Verification**: Every feature must pass comprehensive TDD suites before being considered complete.
- **AI Quality**: AI responses must be JSON-formatted to ensure organic generation of tags and metadata.
- **Security**: Strict protection of API keys and credentials; no sensitive data in logs or source control.
- **Review**: All PRs must verify compliance with these core principles, specifically regarding TDD and CoT implementation.

## Governance
This constitution supersedes all other development practices. Amendments require documentation and a semantic versioning bump.

- **Amendment Procedure**: Significant changes to principles require a MAJOR version bump. Clarifications or minor additions use MINOR or PATCH.
- **Compliance**: Continuous review during development ensures all artifacts (specs, plans, tasks) align with these principles.

**Version**: 1.0.0 | **Ratified**: 2026-03-30 | **Last Amended**: 2026-03-30
