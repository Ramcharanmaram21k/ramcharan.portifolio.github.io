export default [
  [
    "Nightshift",
    "Distributed systems",
    "Go · PostgreSQL · Redis · Docker",
    "When a worker crashes mid-job, how can another worker take over safely?",
    "Workers claim scheduled jobs by priority. Expiring leases let another worker take over, and fencing tokens block stale results. In a single-machine test, Nightshift completed and verified 100,000 text jobs in 40.96 seconds while the test harness killed and replaced workers three times.",
  ],
  [
    "Switchboard",
    "AI infrastructure",
    "Python · FastAPI · Redis · Ollama · OpenTelemetry",
    "One gateway chooses a model by price, response time or a configured quality score.",
    "Switchboard streams responses, enforces per-client budgets and compares model latency and cost in a live console. It reserves tokens before each attempt. A concurrency test sent 50 simultaneous reservations against a budget for ten. Redis admitted exactly ten.",
  ],
  [
    "Domino",
    "Developer tools",
    "Tree-sitter · Python · React · Three.js · Ollama",
    "Select a source file in a 3D map to see which other modules a change could affect.",
    "Domino maps imports, traces function calls and flags dependency cycles in Python, JavaScript and TypeScript. A local model uses changed paths and graph evidence to suggest regression tests. I verified the impact analysis on a chain of 1,000 files.",
  ],
  [
    "FinRAG",
    "Document intelligence",
    "Python · FastAPI · PostgreSQL · pgvector · Ollama · Next.js",
    "Ask a question about a financial report, then click the citation to see the exact row behind the answer.",
    "The pipeline extracts PDF text by page, splits it into sections and indexes local embeddings in pgvector. It can rerank retrieved passages before sending them to a local model. The PDF viewer opens the cited page and highlights the supporting evidence.",
  ],
  [
    "PrepDeck",
    "Adaptive learning",
    "React · Python · FastAPI · Ollama",
    "An interview practice app that turns missed questions into a personal revision schedule.",
    "PrepDeck builds a study plan around the time available, prioritizing weak and overdue topics across 594 cards. Timed mock interviews keep the original score separate from retries. An optional local AI coach generates follow-up questions and feedback, while the study planner works without a model.",
  ],
  [
    "CRE Deal Intelligence",
    "Private prototype",
    "Next.js · TypeScript · FastAPI · PostgreSQL",
    "Compare commercial real estate financing offers without digging through email threads.",
    "This company prototype organizes financing emails and documents into deal records. A reviewer can compare lender quotes, ask questions about a deal and trace a figure back to its source. The demo uses fictional data.",
  ],
];
