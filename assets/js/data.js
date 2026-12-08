/*
 * Portfolio content registry.
 * Content is separated from templates so project facts can be updated
 * without modifying the rendering or interaction code.
 */
window.PORTFOLIO = {
  profile: {
    name: "Ashwath Raj Mulakalapalli",
    shortName: "Ashwath Raj",
    title: "Computer Science Engineering · SRM University–AP",
    location: "Amaravati, India",
    email: "ashwathraj2007@gmail.com",
    phone: "+91 62813 05203",
    links: {
      linkedin: "https://www.linkedin.com/in/ashwath-raj-mulakalapalli/",
      github: "https://github.com/Ashwath-Raj",
      leetcode: "https://leetcode.com/Ashwath_Raj/",
      x: "https://x.com/AiRusted"
    },
    cgpa: "9.69 / 10",
    graduation: "2029 (expected; confirm latest academic record before use)"
  },
  projects: [
    {
      id: "rusted-ai", number: "01", name: "RUSTED AI", subtitle: "Rust-native local-first computer-operator runtime",
      category: "Systems & Agents", short: "A controlled computer-operation runtime: Rust owns orchestration, policy, state and execution boundaries around a local multimodal model.",
      tech: ["Rust", "Tokio", "SQLite", "QEMU", "Policy engine"],
      repo: "https://github.com/Ashwath-Raj/Rusted-AI", art: "assets/diagrams/rusted-ai.svg",
      status: "Implemented runtime foundations · VM execution integration in progress", featured: true,
      problem: "Most assistants stop at producing instructions. A computer operator must translate an instruction into bounded actions, execute them in an observable environment, and verify what changed.",
      work: [
        "Structured a modular Rust workspace around agent orchestration, API/application boundaries, persistent state and tool governance.",
        "Implemented deny-by-default policy and approval components, with durable job/session state and explicit execution records.",
        "Designed a QEMU-managed Ubuntu guest boundary for shell, filesystem and desktop operations, keeping guest execution separate from host control.",
        "Defined a Rust-native inference integration path and compatibility checks for the selected multimodal model/runtime."
      ],
      architecture: ["User task and control room", "Rust orchestration and task lifecycle", "Deterministic policy, risk checks and approvals", "Tool runtime inside a QEMU-managed Ubuntu guest", "Observed results, logs and verification"],
      evidence: ["Rust workspace and CI configuration are present in the public repository.", "Repository includes architecture/status documentation and policy/verification guidance."],
      caveat: "The project is a working engineering codebase, but do not represent every planned desktop tool or real model-inference path as production-complete unless the relevant runtime smoke tests have passed. This project does not depend on Ollama.",
      gallery: []
    },
    {
      id: "glyvex", number: "02", name: "GLYVEX", subtitle: "Linux touchpad gesture recognition and command execution",
      category: "Linux & ML", short: "A hardware-level Linux gesture pipeline combining evdev input, a fail-safe activation state machine, gesture rasterisation and local ONNX inference.",
      tech: ["C", "Java 17", "Linux evdev", "ONNX Runtime", "ResNet-18"],
      repo: "https://github.com/Ashwath-Raj/GLYPHX-Java", art: "assets/diagrams/glyvex.svg", status: "Implemented prototype", featured: true,
      problem: "Touchpad gestures need a deliberate activation mechanism and a reliable path from raw multi-touch events to desktop actions. Accidental activation and ambiguous handwriting-like strokes must be rejected.",
      work: [
        "Built native C input capture over Linux evdev and passed structured multi-touch events into Java processing.",
        "Implemented a four-corner activation state machine that requires an intentional tap sequence before gesture capture is armed.",
        "Added multi-stroke capture, timeouts and an aspect-preserving 128×128 rasteriser to convert trajectories into model inputs.",
        "Integrated a ResNet-18 ONNX inference engine with confidence gating and an allowlisted command registry, including dry-run and desktop feedback paths.",
        "Added state-machine, rasteriser and pipeline regression checks."
      ],
      architecture: ["Linux kernel /dev/input event stream", "C evdev multi-touch reader", "Four-corner activation FSM and gesture capture", "128×128 rasteriser and ResNet-18 ONNX inference", "Confidence gate and allowlisted desktop command"],
      evidence: ["Repository README documents the end-to-end pipeline, configurable command map and test script.", "Dataset evaluation plots and confusion matrices are available in the repository."],
      caveat: "The included DigiLeTs data originates from pen-tablet trajectories. Its evaluation does not independently establish touchpad-domain accuracy; real touchpad validation should be reported separately.",
      gallery: [
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/GLYPHX-Java/main/Dataset/GLYVEX/ml/evaluation/confusion_matrix.png", alt:"GLYVEX model confusion matrix", caption:"Classifier evaluation — confusion matrix"},
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/GLYPHX-Java/main/Dataset/GLYVEX/ml/evaluation/confusion_matrix_normalized.png", alt:"GLYVEX normalized confusion matrix", caption:"Classifier evaluation — normalized confusion matrix"},
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/GLYPHX-Java/main/Dataset/GLYVEX/ml/evaluation/misclassified_examples.png", alt:"GLYVEX misclassified examples", caption:"Evaluation review — misclassified examples"},
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/GLYPHX-Java/main/Dataset/GLYVEX/ml/demo_retrain/evaluation/accuracy_curve.png", alt:"GLYVEX training accuracy curve", caption:"Retraining evaluation — accuracy curve"},
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/GLYPHX-Java/main/Dataset/GLYVEX/ml/demo_retrain/evaluation/loss_curve.png", alt:"GLYVEX training loss curve", caption:"Retraining evaluation — loss curve"},
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/GLYPHX-Java/main/Dataset/GLYVEX/ml/demo_retrain/evaluation/macro_f1_curve.png", alt:"GLYVEX macro F1 curve", caption:"Retraining evaluation — macro F1 curve"}
      ]
    },
    {
      id: "lumen", number: "03", name: "LUMEN", subtitle: "Linked Urban Mapping Entities Network",
      category: "Data & Intelligence", short: "A crime-intelligence datathon prototype connecting fragmented records through entity resolution, graph relationships and geospatial exploration.",
      tech: ["React", "TypeScript", "FastAPI", "PostgreSQL", "NetworkX", "Leaflet"],
      repo: "https://github.com/Ashwath-Raj/LUMEN", art: "assets/diagrams/lumen.svg", status: "Datathon prototype", featured: true,
      problem: "Investigative information is fragmented across records. Analysts need a way to identify likely matching entities, inspect relationships and explore geographic patterns without treating uncertain matches as facts.",
      work: [
        "Contributed to a Karnataka State Police datathon crime-intelligence prototype with a React frontend and FastAPI backend.",
        "Worked with synthetic-data matching workflows using name normalisation, phonetic blocking and weighted similarity for candidate resolution.",
        "Connected entity relationships to graph exploration and district-level hotspot/map views.",
        "Worked within a PostgreSQL-backed application structure and a documented migration workflow."
      ],
      architecture: ["Structured and synthetic source records", "Normalisation and candidate blocking", "Weighted entity matching / review candidates", "Graph relationship projection", "District and geospatial visual exploration"],
      evidence: ["Public repository includes client/API packages, migration and architecture documentation, and seed/evaluation data."],
      caveat: "This was a datathon prototype. Do not imply operational deployment for Karnataka State Police or claim that synthetic matches are verified real-world identities.",
      gallery: []
    },
    {
      id: "riptide", number: "04", name: "RIPTIDE", subtitle: "Zero-trust voice and text RAG for the Enron email archive",
      category: "AI & Retrieval", short: "A retrieval interface that screens queries and individual email chunks, validates evidence and applies a backend privacy gate before releasing responses.",
      tech: ["Python", "FastAPI", "React", "TF-IDF", "Sentence Transformers", "RAG"],
      repo: "https://github.com/Ashwath-Raj/Riptide-Rag-Systems", art: "assets/diagrams/riptide.svg", status: "Implemented prototype", featured: true,
      problem: "Email archives contain quoted instructions, forwarded content and personal information. Retrieved text must remain untrusted evidence rather than becoming instructions for the model.",
      work: [
        "Built voice and typed-query entry points for search over Enron email records, using structure-aware chunking that respects headers, reply/forward boundaries, signatures and paragraph context.",
        "Applied a local ML classifier to screen the query before retrieval and score each candidate chunk before it enters generation context.",
        "Quarantined review/high-risk chunks and designed fail-closed behaviour when a required screening artifact is unavailable.",
        "Added evidence validation and backend-side scanning/redaction of supported PII patterns across response JSON before browser release."
      ],
      architecture: ["Voice transcript or typed query", "Query risk classifier", "Email-aware dynamic retrieval", "Per-chunk classifier and quarantine", "Evidence validation and backend PII release gate"],
      evidence: ["Repository includes architecture, security-flow, attack and UI visuals, qualification scripts and tests.", "README documents the exact supported identifier patterns and failure behaviour."],
      caveat: "PII scanning uses supported patterns and is not a guarantee of complete anonymisation. Live voice/LLM providers require their respective backend credentials; local retrieval and screening are separate from hosted inference.",
      gallery: [
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/Riptide-Rag-Systems/main/assets/readme/hero.png", alt:"RIPTIDE project overview visual", caption:"Project overview"},
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/Riptide-Rag-Systems/main/assets/readme/architecture.png", alt:"RIPTIDE architecture diagram", caption:"Retrieval and security architecture"},
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/Riptide-Rag-Systems/main/assets/readme/ui.png", alt:"RIPTIDE user interface", caption:"Search interface"},
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/Riptide-Rag-Systems/main/assets/readme/attack.png", alt:"RIPTIDE attack demonstration", caption:"Adversarial-content demonstration"},
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/Riptide-Rag-Systems/main/assets/readme/security-flow.png", alt:"RIPTIDE security flow diagram", caption:"Security flow — query, chunk, evidence and response gates"}
      ]
    },
    {
      id: "smart-resource-allocator", number: "05", name: "Smart Resource Allocator", subtitle: "Policy-aware human-in-the-loop engineering capacity planner",
      category: "AI & Workflow", short: "A local-first workflow CLI that decomposes PRDs, recommends capacity-aware assignments and evolves planning policies only after manager review.",
      tech: ["Python", "Textual", "Local LLM", "JSON", "Policy registry"],
      repo: "https://github.com/Ashwath-Raj/smart-resource-allocator", art: "assets/diagrams/smart-resource-allocator.svg", status: "Implemented local-first CLI prototype", featured: true,
      problem: "Team allocation needs to account for skills, availability, historical outcomes and collaboration—not just assign tasks to the first available person. Decisions also need to remain reviewable by managers.",
      work: [
        "Implemented a PRD-to-task workflow with task decomposition, dependencies, story points, priority and required-skill metadata.",
        "Built policy-aware assignment recommendations using skill match, availability, historical success and collaboration signals, with traceable decision reasoning.",
        "Created manager workflows to approve, override or reject suggestions and review execution outcomes.",
        "Added evidence-backed learning records and versioned candidate planning/evaluation policies; candidate changes are validated and require manager approval before activation.",
        "Preserved policy history and rollback support, with bounded weights and validation guards."
      ],
      architecture: ["PRD intake", "Task decomposition", "Policy-aware assignment scoring", "Manager approval / override", "Execution outcome and evidence", "Candidate policy review and versioned registry"],
      evidence: ["Repository documents the manager/agent terminal modes, assignment reasoning artifacts, candidate policy registry and rollback controls."],
      caveat: "This is a local-first CLI prototype, not a deployed enterprise workforce product. Local Ollama is used in this project only; it is not a RUSTED AI dependency.",
      gallery: []
    },
    {
      id: "lara", number: "06", name: "LARA", subtitle: "Lattice Agentic Runtime Accelerator · DeepMind × Google Cloud Startup Buildathon",
      category: "Enterprise AI", short: "An enterprise agentic-runtime buildathon project built around role-aware information routing, specialist agents and controlled evolution.",
      tech: ["Google Cloud", "Vertex AI", "Cloud Run", "Firestore", "RBAC / ABAC"],
      repo: "https://github.com/Ashwath-Raj/LARA-Lattice-Agentic-Runtime-Accelerator-", art: "assets/diagrams/lara.svg", status: "Buildathon prototype and architecture pack", featured: true,
      distinction: "Final 15 of approximately 200 shortlisted teams · Chennai jury stage · 2026",
      problem: "Enterprise agents need to route tasks across internal information and specialist capabilities while respecting who is asking, what they can access and which actions require approval.",
      work: [
        "Contributed to the team project presented at the in-person DeepMind × Google Cloud Startup Buildathon stage in Chennai.",
        "Worked with a Google Cloud-oriented architecture using Cloud Run, Vertex AI, Firestore and Cloud Storage as the intended runtime services.",
        "The design defines graph-backed information highways, identity-aware routing, specialist-agent delegation and policy-intercepting tool access.",
        "Designed a controlled evolution concept in which evidence-driven candidate prompt/skill/routing changes are evaluated, approved and versioned rather than silently activated."
      ],
      architecture: ["User identity and role context", "Task interpretation and routing", "Graph-backed information highways", "Specialist agents and model invocation", "Policy-gated actions, approvals, audit and controlled evolution"],
      evidence: ["Public repository includes a Google Cloud-only build pack, API contract, synthetic datasets, architecture/workflow specifications, deployment runbook and release checklists."],
      caveat: "The public repository is explicitly a build pack / target architecture with prototype honesty labels. Do not represent every documented Google Cloud service or planned integration as a production deployment. The buildathon result was Final 15 of 200, not Top 7.",
      gallery: [
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/LARA-Lattice-Agentic-Runtime-Accelerator-/main/references/provided-visual-reference.png", alt:"LARA visual design reference", caption:"Visual reference included in the LARA build pack"}
      ]
    },
    {
      id: "silver-qx-finance", number: "07", name: "Silver-Qx-Finance", subtitle: "QAOA portfolio selection and processor-topology study",
      category: "Quantum Optimisation", short: "A constrained four-asset, choose-two portfolio-selection study evaluated with p=1 QAOA and an exact classical reference.",
      tech: ["Python", "Qiskit", "QAOA", "QUBO / Ising", "Circuit benchmarking"],
      repo: "https://github.com/Ashwath-Raj/Silver-Qx-Finance", art: "assets/diagrams/silver-qx-finance.svg", status: "Competition implementation and benchmark study", featured: true,
      distinction: "1st Place · Qiskit Fall Fest 2026 Optimization Track · Team Lead · ₹50,000 team prize",
      problem: "The PS-O2 challenge asked teams to select exactly two assets from four while balancing expected return and risk under a cardinality constraint, then study the quantum circuit and processor trade-offs.",
      work: [
        "Led Team Coughing Baby (SRM AP × VIT AP) in implementing a binary cardinality-constrained portfolio-selection objective.",
        "Formulated the problem using a penalty-based QUBO/Ising objective and evaluated a depth-p=1 QAOA solution against exact classical enumeration.",
        "Benchmarked Processor A and B configurations and proposed/evaluated Processor D candidates using compiled circuit depth, CX count and SWAP overhead.",
        "Selected Processor D1 from the documented candidate sweep: 12 CX gates, depth 23 and zero SWAPs in the reported compilation configuration."
      ],
      architecture: ["Four-asset return/risk data", "Binary variables and cardinality penalty", "QUBO / Ising formulation", "p=1 QAOA and exact classical enumeration", "Processor topology and transpiled-resource comparison"],
      evidence: ["Repository includes a benchmark report, source notebooks/scripts, reproducibility artifacts and multiple processor/circuit comparison figures.", "Reported exact classical reference optimum: F*=4.75, bitstring 1100 for the documented reference instance."],
      caveat: "The results are simulation/benchmark results on a small four-variable instance. The project does not claim quantum advantage or real quantum-hardware superiority. Team prize was ₹50,000; the separate QTalks individual prize was ₹2,000.",
      gallery: [
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/Silver-Qx-Finance/main/results/figures/processor_d_topology.png", alt:"Selected Processor D topology", caption:"Selected Processor D1 topology"},
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/Silver-Qx-Finance/main/results/figures/processor_comparison_ps_o2.png", alt:"Processor A B and D comparison", caption:"Processor comparison for PS-O2"},
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/Silver-Qx-Finance/main/results/figures/processor_d_top3_comparison.png", alt:"Processor D candidate comparison", caption:"Processor D candidate sweep"},
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/Silver-Qx-Finance/main/results/figures/qaoa_distribution_processor_a_noisy.png", alt:"Noisy QAOA output distribution for Processor A", caption:"Noisy p=1 QAOA output distribution — Processor A"},
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/Silver-Qx-Finance/main/results/figures/qaoa_distribution_processor_b_noisy.png", alt:"Noisy QAOA output distribution for Processor B", caption:"Noisy p=1 QAOA output distribution — Processor B"},
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/Silver-Qx-Finance/main/results/figures/classical_portfolio_objectives.png", alt:"Classical portfolio objective values", caption:"Classical portfolio objective comparison"},
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/Silver-Qx-Finance/main/results/figures/processor_topologies.png", alt:"Processor topology comparison", caption:"Processor topology comparison"},
        {src:"https://raw.githubusercontent.com/Ashwath-Raj/Silver-Qx-Finance/main/results/figures/penalty_sensitivity.png", alt:"Penalty sensitivity analysis", caption:"Penalty sensitivity analysis"}
      ]
    },
    {
      id: "silverwing", number: "08", name: "SilverWing-QX-Aviation", subtitle: "MPI quantum-simulation connectivity prototype",
      category: "Distributed Computing", short: "A small MPI prototype that discovers process ranks and worker hosts, paired with a Qiskit Aer statevector QuantumVolume workload.",
      tech: ["Python", "mpi4py", "OpenMPI", "Qiskit Aer"],
      repo: "https://github.com/Ashwath-Raj/SilverWing-QX-Aviation", art: "assets/diagrams/silverwing.svg", status: "Experimental prototype", featured: true,
      problem: "Quantum simulation is memory-intensive, and multi-process execution needs a clear understanding of process topology before more advanced distribution experiments can be evaluated.",
      work: [
        "Implemented an mpi4py/OpenMPI connectivity check that reports MPI rank, process count and worker-host metadata.",
        "Paired the process-discovery test with a Qiskit Aer statevector QuantumVolume workload to explore the simulation configuration.",
        "Documented a simple master/worker launch setup for a small multi-process environment."
      ],
      architecture: ["MPI launcher", "Rank / size / hostname discovery", "Qiskit Aer statevector workload", "QuantumVolume circuit configuration", "Execution metadata"],
      evidence: ["Public repository contains the MPI connectivity script, Aer simulation script, run script and minimal cluster setup notes."],
      caveat: "This is a connectivity and simulation-configuration prototype. The current source does not demonstrate circuit slicing, distributed tensor contraction, validated multi-node speedup, dashboard telemetry or QKD integration.",
      gallery: []
    }
  ],
  additionalProjects: [
    {name:"HirePilot", event:"INDIA.RUNS · Intelligent Candidate Discovery", text:"Multi-signal candidate ranking that combines semantic profile matching and weighted signals; the challenge post describes a 100,000-profile pool narrowed to a Top 100 shortlist. Competition prototype, not a production hiring deployment.", tech:"Semantic search · Ranking · Embeddings", url:"https://www.linkedin.com/in/ashwath-raj-mulakalapalli/"},
    {name:"Ghost Data Still Exists", event:"HackerRank Orchestrate · October 2026", text:"Evidence-driven data-deletion audit agent that checks replicas, logs, backups and indexes, returning COMPLETE / INCOMPLETE / NOT_APPLICABLE with supporting evidence. Ranked #1680 of 4,094 participants/submissions as reported in the archive.", tech:"Agent workflows · Audit evidence · Privacy engineering", url:"https://github.com/Ashwath-Raj/hackerrank-orchestrate-october26-Submission-"},
    {name:"SRM Wiki", event:"Campus information architecture", text:"Designed a unified campus information layer with ingestion, change detection, PostgreSQL, pgvector/full-text search and source-grounded retrieval. Presented as an architecture/design initiative, not a deployed campus service.", tech:"PostgreSQL · pgvector · RAG · Information architecture", url:"https://github.com/Ashwath-Raj/SRM-wiki"},
    {name:"Vijayawada Water Quality Intelligence Dashboard", event:"Independent GIS / environmental intelligence project", text:"Reworked a heavyweight desktop-style concept into a LAN-oriented web dashboard with GIS exploration, Water Quality Index data for 2012–2025 and multilingual access. Faculty-guided prototype.", tech:"GIS · Data visualisation · Water quality indicators", url:"https://www.linkedin.com/in/ashwath-raj-mulakalapalli/"},
    {name:"Legal Document Demystifier", event:"Generative AI Hackathon", text:"Document-intelligence prototype for PDFs, scans and images, covering OCR, summarisation, entity extraction, clause identification and risk-oriented explanations.", tech:"OCR · NLP · Document intelligence", url:"https://www.linkedin.com/in/ashwath-raj-mulakalapalli/"},
    {name:"AI-Based Road Safety Cost Estimator", event:"Road Safety Hackathon · IIT Madras / CoERS", text:"Retrieval-driven concept mapping road-safety interventions to IRC standards, retrieving supporting clauses and generating quantity estimates and itemised cost reports.", tech:"Semantic retrieval · Standards mapping · Estimation", url:"https://www.linkedin.com/in/ashwath-raj-mulakalapalli/"},
    {name:"Content OS — AI-Native Content Infrastructure", event:"Vibecraft 2025", text:"Team project focused on ingestion and preprocessing of documents, URLs, images and unstructured content. Personal contribution documented in the archive includes OCR ingestion work.", tech:"OCR · Content ingestion · Validation", url:"https://www.linkedin.com/in/ashwath-raj-mulakalapalli/"},
    {name:"LARA IV — Cross-Device Personal AI Runtime", event:"iQOO Personal AI Hackathon 2026", text:"Separate from the Google Buildathon LARA. Designed a phone-to-PC assistant with intent capture, shared workflow state, context assembly, capability routing and human approval; external desktop actions were represented through deterministic simulations.", tech:"Cross-device workflow · Context routing · Approvals", url:"https://www.linkedin.com/in/ashwath-raj-mulakalapalli/"},
    {name:"Q-AERO — Distributed Quantum Workload System", event:"Quantum Computing Hackathon · QC Square", text:"Earlier prototype exploring orchestrator/worker execution of quantum workloads, workload decomposition, device coordination and Qiskit simulation across resources.", tech:"Qiskit · TCP / WebSockets · Distributed workload concepts", url:"https://www.linkedin.com/in/ashwath-raj-mulakalapalli/"},
    {name:"MONU — Modular Omni Cooking Equipment", event:"Hattori Industrial · Talent for Japan 2025", text:"Product concept for culinary equipment innovation; cleared initial screening in Theme 2. The proposal explored modular cooking and process/feedback control. No later competition result is claimed.", tech:"Product concept · Process modelling · Innovation pitch", url:"https://www.linkedin.com/in/ashwath-raj-mulakalapalli/"},
    {name:"MOTIX", event:"State-level innovation and startup evaluation", text:"Product concept presented at state-level innovation/startup evaluation events. Additional implementation details are not expanded in the public archive.", tech:"Product ideation · Technical pitching", url:"https://www.linkedin.com/in/ashwath-raj-mulakalapalli/"},
    {name:"SIRIUS — Sparse Quantum State Preparation", event:"Independent research implementation and benchmarking", text:"A substantial Python research implementation and benchmark system for sparse quantum state preparation. The repository documents an independent implementation of methods from Rupprecht and Wölk's 2026 Quantum paper, reference-artifact integrity checks, CPU/GPU basis-row experiments, validation reports and a partial reproduction/benchmark campaign. This is not a claim of authorship of the paper or quantum-hardware execution.", tech:"Python · Quantum algorithms · NumPy · CuPy · Reproducibility · Benchmarking", url:"https://github.com/Ashwath-Raj/SIRIUS-Sparse-Isometry-and-Reversible-Implementation-of-Unitary-State-preparation-"},
    {name:"RESILIANT-Z — Evidence-Driven Fleet Discovery", event:"Independent research prototype · Simulated multi-robot fleets", text:"Implemented a runnable first vertical slice for proposing, testing and validating operational hypotheses with a seeded synthetic fleet surrogate, bounded factorial experiments, held-out validation and provenance artifacts. The public repository explicitly distinguishes the synthetic surrogate from a real Isaac Sim scene or physics-based digital twin; Isaac Sim host integration remains future work.", tech:"Python · FastAPI · Experiment design · Evidence analysis · Synthetic simulation", url:"https://github.com/Ashwath-Raj/Resiliant-z"},
    {name:"IITGN × Odoo — Expense Management Architecture", event:"IITGN × Odoo Hackathon", text:"Team Lead for a hackathon concept focused on authentication, role boundaries, multi-level and conditional expense approvals, escalation and currency normalisation. The architecture and partial implementation were prioritised; the complete feature set was not delivered within the hackathon window.", tech:"System design · RBAC · Approval workflows · Currency normalisation", url:"https://www.linkedin.com/in/ashwath-raj-mulakalapalli/"},
    {name:"AgentHire — Skill-First Recruitment Concept", event:"Global Goals Hackathon · UN SDG 8 and SDG 10", text:"Team Lead for ideation, system design and technical planning of a skill-first recruitment concept covering resume parsing, skill extraction, role matching, assessments and screening. The idea did not reach full implementation during the hackathon.", tech:"Product architecture · Resume parsing · Skill matching · Fairness", url:"https://www.linkedin.com/in/ashwath-raj-mulakalapalli/"},
    {name:"Multithreaded OpenWeather CLI", event:"Independent systems programming project", text:"Built Python and C command-line tools to retrieve weather data for multiple cities. Experimented with thread-per-city and thread-per-task execution across 50–60 cities, then explored lower-level response handling and manual string parsing in C.", tech:"C · Python · Threads · HTTP APIs · CLI · JSON handling", url:"https://www.linkedin.com/in/ashwath-raj-mulakalapalli/"},
    {name:"Foundational C & Python Builds", event:"K&R C study and pre-B.Tech training · 2025", text:"Built command-line banking CRUD and linked-list grocery-inventory exercises while learning C from K&R, and completed a mentored Tkinter chat application with interface, application logic and database operations during an intensive C/Python training programme.", tech:"C · Python · Tkinter · Linked Lists · File I/O · Database operations", url:"https://www.linkedin.com/in/ashwath-raj-mulakalapalli/"}
  ],
  skills: {
    "Programming": ["C", "C++", "Python", "Rust", "Java", "C#", "JavaScript", "TypeScript", "SQL"],
    "CS & Systems": ["Data Structures & Algorithms", "Object-Oriented Programming", "Algorithm Design & Analysis", "Complexity Analysis", "Linux / Ubuntu", "Operating Systems", "Multithreading", "Concurrency", "Memory Management", "TCP/IP", "WebSockets", "Distributed Systems", "MPI"],
    "AI & ML": ["Generative AI", "Machine Learning", "NLP", "RAG", "Hybrid RAG", "GraphRAG", "Semantic Search", "Embeddings", "OCR", "LLM Integration", "Multi-Agent Systems", "Agent Orchestration", "Prompt Engineering", "Context Engineering", "LLMOps", "Model Evaluation"],
    "Backend & Data": ["FastAPI", "REST APIs", "SQLAlchemy", "PostgreSQL", "SQLite", "MySQL", "Qdrant", "NetworkX", "Information Retrieval", "Data Modelling"],
    "Web & UI": ["React", "Next.js", "Vite", "Tailwind CSS", "HTML5", "CSS3", "Responsive Web Design", "Component-Based Architecture"],
    "Quantum": ["Qiskit", "Qiskit Aer", "QAOA", "QUBO", "Ising Hamiltonian Formulation", "Quantum Circuit Simulation", "QKD", "BB84", "Superdense Coding", "QRNG"],
    "Tools & Reliability": ["Git", "GitHub", "GitHub Actions", "Docker", "Docker Compose", "NVIDIA CUDA", "ONNX Runtime", "scikit-learn", "XGBoost", "OpenMPI", "pytest", "Ruff", "Jupyter", "VS Code", "Cursor", "Claude Code", "OpenAI Codex", "Antigravity CLI", "Unit / Integration Testing", "Regression Testing", "Debugging", "Observability"]
  }
};
