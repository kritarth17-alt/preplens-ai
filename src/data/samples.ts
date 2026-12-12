import type { SampleTrackId } from '../types';

export interface SamplePreset {
  id: SampleTrackId;
  label: string;
  roleSummary: string;
  resumeText: string;
  jobDescription: string;
}

export const SAMPLE_PRESETS: Record<SampleTrackId, SamplePreset> = {
  engineering: {
    id: 'engineering',
    label: 'Full-Stack Engineer',
    roleSummary: 'Senior Full-Stack Engineer · Cloud SaaS',
    resumeText: `JORDAN CHEN
San Francisco, CA | jordan.chen@email.com | github.com/jordanchen

SUMMARY
Full-Stack Software Engineer with 5 years of experience building customer-facing React web applications and Node.js REST APIs for B2B analytics platforms.

EXPERIENCE
Software Engineer II — MetricFlow Inc. (2022 – Present)
- Built interactive customer dashboards using React, TypeScript, and Tailwind CSS for 45,000 monthly active users.
- Maintained Express.js backend services connected to PostgreSQL and wrote SQL queries for reporting endpoints.
- Worked on frontend performance improvements and fixed bugs across the billing and team permissions modules.
- Participated in weekly sprint planning, code reviews, and mentored two junior engineers.

Frontend Engineer — HarborGrid Systems (2020 – 2022)
- Developed reusable UI component library in React and JavaScript, reducing duplicated code across three product teams.
- Integrated third-party Stripe checkout and webhook handlers into the customer onboarding flow.
- Wrote Jest unit tests for core utility functions and state hooks.

SKILLS
Languages: TypeScript, JavaScript, SQL, HTML, CSS
Frameworks & Libraries: React, Next.js, Node.js, Express, Tailwind CSS, Jest
Databases & Tools: PostgreSQL, Git, GitHub Actions, Docker, Figma`,
    jobDescription: `Senior Full-Stack Engineer — Core Platform
Company: Northstar Cloud Systems

About the Role
We are looking for a Senior Full-Stack Engineer to architect high-throughput developer workflows, real-time collaboration views, and resilient distributed APIs for our enterprise observability platform.

Responsibilities
- Design and ship end-to-end TypeScript applications across React (Next.js App Router) and distributed Node.js/GraphQL microservices.
- Architect low-latency event streaming and caching layers to handle 20,000+ requests per second with 99.95% uptime SLOs.
- Lead production observability initiatives using OpenTelemetry, Datadog, and structured tracing to cut p99 latency.
- Partner with infrastructure engineers on Kubernetes deployments, Terraform IaC modules, and automated CI/CD canary rollouts.
- Drive end-to-end automated testing strategy with Playwright and contract testing across frontend and backend teams.

Requirements
- 5+ years of production full-stack engineering experience with TypeScript, React, and Node.js.
- Deep expertise in PostgreSQL query tuning, Redis caching strategies, and event-driven architecture (Kafka or SQS).
- Hands-on experience with GraphQL API design, schema federation, and strict authorization patterns.
- Production experience with AWS (ECS/EKS, RDS, CloudFront), Kubernetes, and Terraform.
- Proven track record quantifying system impact (latency reduction, throughput gains, reliability improvements) and mentoring engineers.`,
  },
  pm: {
    id: 'pm',
    label: 'Product Manager',
    roleSummary: 'Senior Product Manager · B2B Growth & Analytics',
    resumeText: `MAYA PATEL
New York, NY | maya.patel@email.com | linkedin.com/in/mayapatel

SUMMARY
Product Manager with 6 years of experience launching workflow and reporting capabilities for mid-market SaaS companies. Strong background in customer discovery, roadmap prioritization, and cross-functional delivery.

EXPERIENCE
Product Manager — LedgerPulse Software (2022 – Present)
- Owned the core reporting and dashboard roadmap for a B2B finance platform serving 1,800 SMB accounts.
- Conducted 40+ customer interviews to identify onboarding friction and partnered with design to simplify workspace setup.
- Collaborated with engineering and QA to ship quarterly releases on schedule and wrote detailed PRDs in Notion and Jira.
- Helped sales and customer success teams with product demos and release enablement documentation.

Associate Product Manager — VerveCommerce (2020 – 2022)
- Managed merchant checkout settings and notification preferences across web and mobile surfaces.
- Analyzed basic funnel drop-off using Google Analytics and built weekly feature adoption decks for leadership.
- Coordinated beta launch feedback with 25 design-partner merchants.

SKILLS
Product: Roadmapping, User Research, PRD Authoring, Agile / Scrum, Stakeholder Alignment
Tools: Jira, Notion, Figma, Google Analytics, Mixpanel, Salesforce`,
    jobDescription: `Senior Product Manager — Product-Led Growth & Activation
Company: Meridian Workspace

About the Role
Meridian Workspace is hiring a Senior Product Manager to own self-serve acquisition, activation, and monetization across our collaborative enterprise platform.

Responsibilities
- Define and execute a multi-quarter PLG experimentation roadmap that increases free-to-paid conversion and Day-30 team retention.
- Partner closely with Data Science to design statistically rigorous A/B tests, define North Star KPIs, and analyze cohort LTV/CAC impact using SQL and Amplitude.
- Lead pricing & packaging iterations, usage-based paywall triggers, and self-serve enterprise billing upgrades with Stripe.
- Build executive-ready business cases connecting product bets to ARR expansion and net dollar retention (NDR).
- Collaborate with Growth Engineering and Lifecycle Marketing to launch automated in-product activation nudges.

Requirements
- 5+ years in SaaS Product Management with measurable ownership of activation, conversion, or expansion revenue metrics.
- Strong analytical fluency: ability to write SQL queries, build funnel/cohort analyses in Amplitude or Looker, and evaluate A/B test significance.
- Proven experience owning pricing & packaging, self-serve monetization, or enterprise expansion workflows.
- Track record of driving measurable revenue or retention lift backed by clear experimentation metrics.`,
  },
  ai: {
    id: 'ai',
    label: 'AI / ML Engineer',
    roleSummary: 'Senior Applied AI Engineer · LLM Systems',
    resumeText: `DEVON BROOKS
Seattle, WA | devon.brooks@email.com | github.com/devonbrooks

SUMMARY
Machine Learning Engineer with 4.5 years of experience training tabular and NLP models in Python and deploying FastAPI inference services for customer support automation.

EXPERIENCE
Machine Learning Engineer — SignalDesk AI (2022 – Present)
- Built ticket routing and intent classification models using Python, scikit-learn, and PyTorch for enterprise support queues.
- Created a prototype RAG document search assistant using LangChain and OpenAI APIs for internal knowledge base articles.
- Deployed inference endpoints with FastAPI and Docker on AWS EC2 instances.
- Maintained model training notebooks and preprocessing scripts in Python and Pandas.

Data Scientist — ClearRoute Logistics (2020 – 2022)
- Built demand forecasting models using XGBoost and SQL feature pipelines on Snowflake.
- Automated weekly model accuracy reports for operations stakeholders.

SKILLS
Languages: Python, SQL
ML & AI: PyTorch, scikit-learn, XGBoost, Hugging Face Transformers, LangChain, Pandas
Infrastructure: FastAPI, Docker, AWS EC2, Snowflake, Git`,
    jobDescription: `Senior Applied AI Engineer — Production LLM & Agent Systems
Company: Kestrel Intelligence

About the Role
Join our Applied AI team to build reliable, low-latency LLM workflows, retrieval pipelines, and automated evaluation harnesses for mission-critical enterprise document analysis.

Responsibilities
- Architect hybrid retrieval-augmented generation (RAG) pipelines combining dense vector search, BM25 reranking, and structured citation grounding.
- Design and maintain automated LLM evaluation suites (golden datasets, LLM-as-a-judge rubrics, hallucination & latency regression gates) integrated into CI.
- Optimize inference latency, token budgets, and throughput using prompt caching, structured JSON outputs, model routing, and vLLM or serverless GPU endpoints.
- Implement production LLM observability and trace debugging with LangSmith, Arize Phoenix, or OpenTelemetry.
- Collaborate with security and platform teams on prompt-injection defenses, PII redaction guardrails, and SOC 2 compliant deployment on Kubernetes / GCP Vertex AI.

Requirements
- 4+ years building and operating production ML or LLM systems in Python or TypeScript.
- Deep hands-on experience with hybrid RAG, vector databases (pgvector, Qdrant, or Pinecone), chunking strategies, and rerankers.
- Strong background in systematic LLM evaluation, benchmark design, and error analysis rather than ad-hoc prompting.
- Experience optimizing model serving (vLLM, quantization, streaming, or structured decoding) and production tracing/guardrails.`,
  },
};
