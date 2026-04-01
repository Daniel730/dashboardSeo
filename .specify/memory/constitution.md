<!--
Sync Impact Report:
- Version change: 1.0.0 -> 1.1.0
- Modified principles: None
- Added principles:
  - VI. Context-Mode Token Efficiency (NEW)
- Added sections: None
- Removed sections: None
- Templates requiring updates:
  - .specify/templates/plan-template.md (✅ aligned — no principle-specific references)
  - .specify/templates/spec-template.md (✅ aligned — no principle-specific references)
  - .specify/templates/tasks-template.md (✅ aligned — no principle-specific references)
- Follow-up TODOs: None
- Note: Application code continues using Google Gemini API. Only the development CLI tooling
  changed (Gemini CLI → Claude Code).
-->

# Dashboard SEO Preditivo e Analítica de Precificação Inteligente B2C Constitution
<!-- B2C Predictive SEO and Intelligent Pricing Analytics for Marketplace Ecosystems -->

## Core Principles

### I. Data-Driven Predictive Insights
All marketplace insights (SEO keywords, pricing strategies, and competitor tracking) MUST be derived
from empirical data ingested via authorized crawlers or official marketplace APIs. Speculative or
"black-box" results without clear data lineage are prohibited.

### II. Cognitive AI with Chain of Thought (CoT)
LLM integrations (Google Gemini) MUST utilize Chain of Thought reasoning patterns. Every
AI-generated output (labels, meta-tags, descriptions, and pricing alerts) must be the result of
step-by-step logical inference to ensure accuracy, explainability, and high audience retention.
All AI calls MUST return a JSON object containing a `cot` field with the reasoning trace alongside
the structured result.

### III. TDD-Mandatory Implementation (NON-NEGOTIABLE)
Test-Driven Development is mandatory for all components (backend, frontend, and AI agents).
Implementation only begins after a failing test is established and approved, following the
Red-Green-Refactor cycle strictly.

### IV. Scalable Product-Led Growth (PLG) Architecture
The product MUST support a "Freemium Acelerado" model. Core traffic visualizations and macro
metrics are free to drive acquisition; advanced cognitive audits, LLM-based agentic optimizations,
and continuous generation are gated behind Stripe-managed Pro Tiers ($30–$90/mo).

### V. Legal & Ethical Data Ingestion
All data acquisition must adhere to marketplace terms of service (Etsy, Amazon, Shopify, etc.),
using authorized scraping libraries or direct API consumption. Privacy and integrity of seller data
are paramount, and pipelines must prioritize efficiency when handling high-volume numeric datasets.

### VI. Context-Mode Token Efficiency
All Claude Code sessions and AI-assisted development workflows MUST use the context-mode plugin to
minimize context window token consumption. When analyzing files, logs, or large outputs for
exploration purposes, `ctx_execute_file` or `ctx_execute` MUST be used instead of raw Read/Bash
output. Direct Read tool use is reserved only for files that will be immediately edited. This
principle applies to all speckit commands, implementation tasks, and exploratory research phases.

## Technical Stack & Performance

The platform is built on a robust hybrid architecture:
- **Frontend**: Next.js with Server Components, utilizing Vanilla CSS for styling and Shadcn/Tremor
  for reactive dashboards.
- **Backend/Storage**: PostgreSQL for primary numeric reference data and relational storage.
- **AI Layer**: Google Gemini API with standardized CoT prompt engineering. Env var: `GEMINI_API_KEY`.
- **Payments**: Stripe for global flat-rate subscription management.
- **Data Pipeline**: Authorized web crawlers and direct API consumers feeding a continuous numeric
  pipeline.

## Development Workflow & Quality Gates

- **Verification**: Every feature must pass comprehensive TDD suites before being considered
  complete.
- **AI Quality**: AI responses must be JSON-formatted to ensure organic generation of tags and
  metadata. All responses must include a `cot` Chain of Thought field.
- **Token Efficiency**: All exploratory reads and large-output commands MUST route through
  context-mode (`ctx_execute_file`, `ctx_execute`) to preserve context window budget.
- **Review**: All PRs must verify compliance with these core principles, specifically regarding TDD,
  CoT implementation, and context-mode usage.

## Governance
This constitution supersedes all other development practices. Amendments require documentation and
a semantic versioning bump.

- **Amendment Procedure**: Significant changes to principles require a MAJOR version bump.
  New principles or material expansions use MINOR. Clarifications or wording fixes use PATCH.
- **Compliance**: Continuous review during development ensures all artifacts (specs, plans, tasks)
  align with these principles.

**Version**: 1.1.0 | **Ratified**: 2026-03-30 | **Last Amended**: 2026-04-01
