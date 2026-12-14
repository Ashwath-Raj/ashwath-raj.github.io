/*
 * Ashwath Raj — Portfolio application shell
 * Vanilla JavaScript only. The content registry lives in data.js.
 * This file owns page rendering, navigation and small progressive interactions.
 */
(() => {
  "use strict";

  const DATA = window.PORTFOLIO;
  const path = window.location.pathname;
  const currentPage = document.body.dataset.page || "home";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = (value = "") => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const external = (url, label, cls = "") => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  const buttonLink = (url, label, secondary = false) => `<a class="button ${secondary ? "secondary" : ""}" href="${esc(url)}">${label}</a>`;
  const tags = items => `<div class="project-tags">${items.map(item => `<span class="tag">${esc(item)}</span>`).join("")}</div>`;
  const sectionHeading = (number, title, id = "") => `<div class="section-heading" ${id ? `id="${esc(id)}"` : ""}><span class="section-index">${esc(number)}</span><h2>${esc(title)}</h2></div>`;
  const section = (number, title, id, content) => `<section class="section-block" id="${esc(id)}">${sectionHeading(number, title)}${content}</section>`;
  const localIndex = items => `<aside class="local-index" aria-label="On this page"><div class="local-index-title">On this page</div>${items.map((item, i) => `<a href="#${esc(item.id)}"${item.sub ? ' class="sub"' : ""}>${esc(item.label)}</a>`).join("")}</aside>`;
  const pageHero = (kicker, title, description, actions = "") => `
    <section class="page-hero"><div class="container">
      <div class="hero-topline"><span class="hero-kicker">${esc(kicker)}</span><span class="availability">Profile · December 2026</span></div>
      <h1 class="hero-title">${title}</h1><p class="hero-subtitle">${description}</p>${actions ? `<div class="hero-actions">${actions}</div>` : ""}
    </div></section>`;
  const frame = (hero, indexItems, content) => `${hero}<div class="container page-body">${localIndex(indexItems)}<div class="content-main">${content}</div></div>`;
  const metric = (value, label) => `<div class="metric"><span class="metric-value">${esc(value)}</span><span class="metric-label">${esc(label)}</span></div>`;


  // Group the complete uploaded skills inventory into navigable workbenches.
  // Every source row remains available; categories only affect presentation.
  function getSkillWorkbenchGroups() {
    const rows = window.PORTFOLIO_REFERENCE?.skillsInventory || [];
    const definitions = [
      { name: "Programming & CS", match: section => /programming|algorithms|data structures/i.test(section) },
      { name: "Systems & Runtime", match: section => /systems, operating systems|developer tools, operating systems|domain-specific/i.test(section) },
      { name: "AI & ML", match: section => /artificial intelligence|ai frameworks|ai, agentic/i.test(section) },
      { name: "Retrieval & Data", match: section => /rag, information retrieval|databases, data engineering|web, backend/i.test(section) },
      { name: "Web & Product", match: section => /ui\/ux|web, frontend/i.test(section) },
      { name: "Quantum & Research", match: section => /quantum|research, scientific/i.test(section) },
      { name: "Tools, Security & Professional", match: () => true }
    ];
    const groups = Object.fromEntries(definitions.map(item => [item.name, []]));
    rows.forEach((row, index) => {
      const sectionName = String(row.Section || "");
      const bucket = definitions.find(item => item.match(sectionName)) || definitions[definitions.length - 1];
      groups[bucket.name].push({ ...row, _sourceIndex: index });
    });
    return { rows, groups, definitions };
  }

  const activeNavPage = currentPage === "project" ? "projects" : currentPage;
  const nav = [
    ["Home", "index.html", "home"], ["Experience", "experience.html", "experience"],
    ["Projects", "projects.html", "projects"], ["Research", "research.html", "research"],
    ["Technical Areas", "domains.html", "domains"], ["Achievements", "achievements.html", "achievements"],
    ["Community", "community.html", "community"], ["Skills", "skills.html", "skills"],
    ["Journal", "journal.html", "journal"], ["Profile", "profile.html", "profile"], ["Contact", "contact.html", "contact"]
  ];

  function renderHeader() {
    const host = $("#site-header");
    if (!host || host.innerHTML.trim()) return;
    host.innerHTML = `<header class="site-header"><div class="container header-inner">
      <a class="brand" href="index.html" aria-label="Ashwath Raj home"><span class="brand-mark">AR</span><span class="brand-name">Ashwath Raj<small>Technical Portfolio</small></span></a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="global-navigation">Menu</button>
      <nav class="main-nav" id="global-navigation" aria-label="Primary navigation">${nav.map(([label, href, key]) => `<a class="nav-link" href="${href}"${activeNavPage === key ? ' aria-current="page"' : ""}>${label}</a>`).join("")}</nav>
    </div></header>`;
  }

  function renderFooter() {
    const host = $("#site-footer");
    if (!host || host.innerHTML.trim()) return;
    host.innerHTML = `<footer class="site-footer"><div class="container footer-inner">
      <div class="footer-person"><div><strong>Ashwath Raj Mulakalapalli</strong><span class="footer-meta">Computer Science Engineering · SRM University–AP · ${DATA.profile.location}</span><a class="footer-resume" href="assets/documents/Ashwath_Raj_Mulakalapalli_Resume.pdf" target="_blank" rel="noopener">View résumé ↗</a></div><figure class="footer-portrait"><img src="assets/portraits/ashwath-ascii-portrait.png" alt="Monochrome ASCII portrait of Ashwath Raj" loading="lazy"></figure></div>
      <nav class="footer-links" aria-label="Footer links"><a href="${DATA.profile.links.github}" target="_blank" rel="noopener noreferrer">GitHub</a><a href="${DATA.profile.links.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a><a href="${DATA.profile.links.leetcode}" target="_blank" rel="noopener noreferrer">LeetCode</a><a href="${DATA.profile.links.x}" target="_blank" rel="noopener noreferrer">X</a><a href="contact.html">Contact</a></nav>
      <div class="footer-note">A technical portfolio of engineering work, research, systems exploration and community activity. Project status and scope notes are included where relevant. <span data-year></span></div>
    </div></footer>`;
  }

  function projectCard(project) {
    const preview = project.gallery?.[0]?.src || project.art;
    const previewAlt = project.gallery?.[0]?.alt || `${project.name} architecture overview`;
    return `<article class="project-card" data-category="${esc(project.category)}" data-search="${esc((project.name+" "+project.subtitle+" "+project.short+" "+project.tech.join(" ")).toLowerCase())}">
      <a class="card-hit" href="project-${encodeURIComponent(project.id)}.html" aria-label="Explore ${esc(project.name)}">
        <div class="project-art-wrap"><img class="project-art" src="${esc(preview)}" ${project.gallery?.[0]?.src ? `data-original-src="${esc(project.gallery[0].src)}"` : ""} data-fallback="${esc(project.art)}" alt="${esc(previewAlt)}" loading="lazy"></div>
        <div class="project-copy"><div class="card-topline"><span class="project-number">PROJECT ${esc(project.number)}</span><span>${esc(project.category)}</span><span class="card-arrow">↗</span></div>
          <h3>${esc(project.name)}</h3><p>${esc(project.short)}</p>${tags(project.tech.slice(0,4))}</div>
      </a></article>`;
  }

  function homePage() {
    const calcFill = value => (((value - 9.0) / (10.0 - 9.0)) * 100).toFixed(0);
    const hero = `<section class="page-hero home-hero home-hero-morph"><div class="container">
      <div class="hero-topline"><span class="hero-kicker">Computer Science · Applied Research &amp; Engineering</span><span class="availability">Portfolio · December 2026</span></div>
      <div class="hero-grid home-hero-grid"><div class="home-hero-copy"><p class="home-overline" data-morph-overline>ASHWATH RAJ MULAKALAPALLI · SRM UNIVERSITY–AP</p><h1 class="hero-title" data-morph-heading>Engineering<br><span class="accent">intelligent</span><br>systems.</h1>
        <p class="hero-subtitle" data-morph-subtitle>I work across software engineering, applied AI, agent runtimes, Linux systems, retrieval engineering and quantum optimisation. I like building systems where the architecture, constraints and evidence matter as much as the model or interface.</p>
        <div class="hero-actions">${buttonLink("projects.html","Explore projects")}${buttonLink("experience.html","Experience",true)}${external(DATA.profile.links.github,"GitHub ↗","button text-button")}${buttonLink("assets/documents/Ashwath_Raj_Mulakalapalli_Resume.pdf","Download résumé",true)}</div>
        <div class="home-social-row">${external(DATA.profile.links.linkedin,"LinkedIn ↗")}${external(DATA.profile.links.github,"GitHub ↗")}${external(DATA.profile.links.leetcode,"LeetCode ↗")}${external(DATA.profile.links.x,"X ↗")}</div>
      </div><aside class="home-hero-visual" aria-label="ASCII portrait and profile summary">
        <div class="header-art-region" id="header-art-region" data-ascii-source>
          <img class="ascii-portrait-fallback" src="assets/cgpa-morph/cgpa-ascii-preview.svg" alt="ASCII character composition of Ashwath Raj" width="864" height="864" fetchpriority="high">
        </div>
        <div class="home-portrait-colophon" data-morph-colophon>
          <div class="colophon-topline"><span>96 × 54 GLYPH MATRIX · SCROLL TO RECONSTRUCT RECORD</span></div>
          <div class="colophon-meta">
            <div><strong>${esc(DATA.profile.shortName)}</strong><p>${esc(DATA.profile.title)} · ${esc(DATA.profile.location)}</p></div>
            <div><span class="identity-label">CURRENT FOCUS</span><p>Agentic systems · Retrieval &amp; information systems · Linux &amp; distributed software</p></div>
          </div>
        </div>
      </aside></div>
    </div></section>`;
    const metrics = `<div class="container"><div class="morph-corridor-bar" aria-hidden="true"><span class="morph-corridor-label">00 · ASCII PORTRAIT MATRIX</span><span class="morph-corridor-track"><i class="morph-corridor-progress" id="morph-corridor-progress"></i></span><span class="morph-corridor-state" id="morph-corridor-state">SCROLL → ACADEMIC RECORD</span></div><div class="metrics">${metric("9.69","Current CGPA / 10")}${metric("400+","LeetCode problems")}${metric("5","LeetCode badges")}${metric("40+","Hackathon participations")}${metric("2","Internships")}${metric("₹52K","Combined competition prizes")}</div></div>`;
    const index = [
      {id:"academic-cgpa",label:"Academic performance"},{id:"milestones",label:"Milestones"},{id:"experience",label:"Approach"},{id:"featured-projects",label:"Selected work"},{id:"discover",label:"Explore"}
    ];
    const academicSection = `<section class="section-block home-academic-section" id="academic-cgpa" aria-labelledby="academic-cgpa-title">
      <div class="section-heading"><span class="section-index">01</span><h2 id="academic-cgpa-title">Academic performance</h2></div>
      <figure class="cgpa-morph-figure" id="cgpa-morph-target">
        <div class="academic-chart-heading">
          <div><span class="eyebrow">THREE-POINT ACADEMIC SNAPSHOT</span><h3>SRM University–AP · B.Tech Computer Science &amp; Engineering</h3></div>
          <div class="academic-chart-legend"><span><i class="legend-dot sgpa"></i>Semester SGPA</span><span><i class="legend-dot cgpa"></i>Current CGPA</span></div>
        </div>
        <div class="cgpa-bar-graph" role="img" aria-label="Academic performance comparison on a ten-point scale from 9.0 to 10.0: Semester 1 SGPA 9.78, Semester 2 SGPA 9.61, and current cumulative CGPA 9.69.">
          <div class="cgpa-bar-axis" aria-hidden="true"><span>9.0</span><span>9.5</span><span>10.0</span></div>
          <div class="cgpa-bar-row">
            <div class="cgpa-bar-label"><strong>SEMESTER 1</strong><small>SGPA · PREVIOUSLY LISTED</small></div>
            <div class="cgpa-bar-track"><div class="cgpa-fill is-semester" data-bar-id="semester-1" data-value="9.78" style="width:${calcFill(9.78)}%"><strong class="cgpa-value">9.78</strong></div></div>
          </div>
          <div class="cgpa-bar-row">
            <div class="cgpa-bar-label"><strong>SEMESTER 2</strong><small>SGPA · PREVIOUSLY LISTED</small></div>
            <div class="cgpa-bar-track"><div class="cgpa-fill is-semester" data-bar-id="semester-2" data-value="9.61" style="width:${calcFill(9.61)}%"><strong class="cgpa-value">9.61</strong></div></div>
          </div>
          <div class="cgpa-bar-row">
            <div class="cgpa-bar-label"><strong>CURRENT CGPA</strong><small>CUMULATIVE · USER-CONFIRMED</small></div>
            <div class="cgpa-bar-track"><div class="cgpa-fill is-cumulative" data-bar-id="current-cgpa" data-value="9.69" style="width:${calcFill(9.69)}%"><strong class="cgpa-value">9.69</strong></div></div>
          </div>
          <div class="cgpa-bar-axis-foot"><span>Bar scale begins at 9.0</span><span>10-point scale · <a href="profile.html#semester">Full academic record →</a></span></div>
        </div>
        <figcaption>Semester 1 (9.78) and Semester 2 (9.61) values are previously listed SGPAs; the 9.69 cumulative CGPA is user-confirmed. Each bar represents an independent record across the 9.0–10.0 interval.</figcaption>
      </figure>
      <div class="milestone-dateline" id="milestones" aria-labelledby="milestones-dateline-heading">
        <div class="milestone-dateline-head">
          <span class="eyebrow" id="milestones-dateline-heading">SELECTED MILESTONES · CHRONOLOGY &amp; RECOGNITION</span>
          <a class="milestone-dateline-more" href="achievements.html">Full record →</a>
        </div>
        <div class="milestone-dateline-list">
          <article class="milestone-dateline-row">
            <span class="milestone-date">FEATURED · 2026</span>
            <div class="milestone-entry"><h3>Final 15 — DeepMind × Google Cloud Startup Buildathon India</h3><p>LARA — Lattice Agentic Runtime Accelerator · Selected among approximately 200 shortlisted teams; advanced to the in-person Chennai stage.</p></div>
          </article>
          <article class="milestone-dateline-row">
            <span class="milestone-date">OCTOBER 2026</span>
            <div class="milestone-entry"><h3>1st Place — Qiskit Fall Fest 2026 · Optimization Track</h3><p>Team Lead, Team Coughing Baby (SRM AP × VIT AP) · ₹50,000 team prize.</p></div>
          </article>
          <article class="milestone-dateline-row">
            <span class="milestone-date">OCTOBER 2026</span>
            <div class="milestone-entry"><h3>1st Place — QTalks 2026</h3><p>Individual presentation on quantum computing in defence logistics · ₹2,000 individual prize.</p></div>
          </article>
          <article class="milestone-dateline-row">
            <span class="milestone-date">2025</span>
            <div class="milestone-entry"><h3>ICML-ALGO 2025</h3><p>Co-author and presenter on machine-learning-driven predictive modelling and process optimisation in biogas systems.</p></div>
          </article>
        </div>
        <p class="note milestone-dateline-note">This selection is ordered by prominence, with the DeepMind × Google Cloud Final 15 result featured first. Qiskit and QTalks remain separately identified with their prize amounts.</p>
      </div>
    </section>`;
    const content = `
      ${academicSection}
      ${section("02","A systems-first approach","experience",`<p class="page-intro">My work starts with the system around a feature: data, execution, permissions, state, observability and verification. I am interested in making intelligent software useful under real operational constraints.</p><p>That perspective runs through local-first runtimes, enterprise agent harnesses, retrieval security, Linux input systems, graph-backed intelligence and quantum optimisation.</p><div class="callout"><strong>Working principle.</strong> A model output is not a completed outcome. A useful system needs clear boundaries, traceable decisions, reliable execution and verification.</div>`)}
      ${section("03","Selected engineering work","featured-projects",`<div class="project-grid">${DATA.projects.filter(p=>["rusted-ai","glyvex","riptide","silver-qx-finance"].includes(p.id)).map(projectCard).join("")}</div><p style="margin-top:18px"><a href="projects.html">Browse all eight principal projects and the additional-work index →</a></p>`)}
      ${section("04","Explore the portfolio","discover",`<div class="directory-grid">
        <article class="directory-card"><div class="card-topline"><span>01 / Career</span><span class="card-arrow">↗</span></div><h3><a href="experience.html">Experience</a></h3><p>AI Engineering at GYTWorkz and Program Development at RURO/GOPIKA, with detailed project stages and contributions.</p></article>
        <article class="directory-card"><div class="card-topline"><span>02 / Work</span><span class="card-arrow">↗</span></div><h3><a href="projects.html">Projects</a></h3><p>Eight principal engineering projects, individual case files, architecture and repository-linked visuals.</p></article>
        <article class="directory-card"><div class="card-topline"><span>03 / Research</span><span class="card-arrow">↗</span></div><h3><a href="research.html">Research</a></h3><p>ICML-ALGO research, Singularity Student Lab membership and Aanu Tattva quantum division.</p></article>
        <article class="directory-card"><div class="card-topline"><span>04 / Methods</span><span class="card-arrow">↗</span></div><h3><a href="domains.html">Technical areas</a></h3><p>AI and retrieval, agentic engineering, systems programming and quantum computing.</p></article>
        <article class="directory-card"><div class="card-topline"><span>05 / Recognition</span><span class="card-arrow">↗</span></div><h3><a href="achievements.html">Achievements</a></h3><p>DeepMind × Google Cloud Final 15, Qiskit and QTalks first places, hackathons and LeetCode contribution.</p></article>
        <article class="directory-card"><div class="card-topline"><span>06 / Community</span><span class="card-arrow">↗</span></div><h3><a href="community.html">Community & leadership</a></h3><p>Student leadership, research community, speaking engagements and product pitches.</p></article>
        <article class="directory-card"><div class="card-topline"><span>07 / Toolbox</span><span class="card-arrow">↗</span></div><h3><a href="skills.html">Skills lab</a></h3><p>An interactive terminal containing all 445 source skill records, with evidence and qualification details on selection.</p></article>
        <article class="directory-card"><div class="card-topline"><span>08 / Background</span><span class="card-arrow">↗</span></div><h3><a href="profile.html">Education & profile</a></h3><p>Academic record, a semester performance graph, credentials and external profiles.</p></article>
        <article class="directory-card"><div class="card-topline"><span>09 / Journal</span><span class="card-arrow">↗</span></div><h3><a href="journal.html">LinkedIn journal</a></h3><p>All source posts preserved with original text, attribution, metrics and context.</p></article>
      </div>`)}
    `;
    return `${hero}${metrics}<div class="container page-body">${localIndex(index)}<div class="content-main">${content}</div></div>`;
  }

  function experiencePage() {
    const hero = pageHero("Professional experience · Applied AI · Systems engineering","Experience.","Two internships spanning agricultural decision-support systems, deterministic retrieval, multimodal streaming, governed agent harnesses and enterprise AI product development.");
    const index = [{id:"gytworkz",label:"GYTWorkz Technologies"},{id:"gopika",label:"RURO / GOPIKA"},{id:"engineering-themes",label:"Engineering themes"}];
    const content = `
      ${section("01","GYTWorkz Technologies","gytworkz",`<p class="meta">AI Engineering Intern · Hyderabad, India · June–August 2026</p>
      <p class="page-intro">Worked across a governed Agent Harness proof of concept and a collaborative contribution to the Onyx Enterprise demonstration platform. The internship moved from agent-runtime concepts and local prototyping into enterprise codebase familiarisation, hybrid knowledge architectures and product-demo integration.</p>
      <h3>Stage 1 · Week 1 — Governed AI Agent Harness PoC</h3>
      <p>Built a terminal-first, local-first proof of concept to turn enterprise engineering workflows into a governed, observable loop rather than a one-shot LLM interaction.</p>
      <div class="architecture-visual"><img src="assets/diagrams/smart-resource-allocator.svg" alt="Agent harness workflow from PRD intake through policy evolution" loading="lazy"></div>
      <ol><li><strong>PRD intake and task decomposition:</strong> converted requirements into engineering tasks with dependencies, required skills, story points and priority.</li><li><strong>Engineering Capacity Planner Agent:</strong> combined engineer skills, availability, collaboration history, delivery metrics, organisational memory, SOPs, business constraints, planning/evaluation policies and policy weights to recommend explainable allocations.</li><li><strong>Decision traceability:</strong> emitted task rationale, confidence, evidence and expected KPI impact rather than opaque assignments.</li><li><strong>Learning Engine:</strong> analysed assignment history, delivery outcomes, defects, rework, review quality and manager feedback to identify operational patterns and propose evidence-backed policy candidates.</li><li><strong>Governance boundary:</strong> kept organisational rules, compliance and approval workflows fixed while allowing planning heuristics, evaluation criteria, assignment patterns and thresholds to evolve. Candidate policies were versioned, validated, rollback-ready and required explicit manager approval before activation.</li></ol>
      <p><strong>Local execution model:</strong> the PoC used Ollama-based local model workflows, JSON-backed organisational memory, Markdown policy registries, append-only audit logs, structured reasoning artifacts and deterministic fallbacks. The post describes no cloud services or external database dependency for this PoC.</p>
      <h3>Stage 2 · Weeks 2–3 — Onyx Enterprise demonstration platform</h3>
      <p>After reviewing an existing production codebase to understand enterprise architecture and collaborative engineering workflows, contributed with the product team to the Onyx Enterprise demonstration platform (also referred to in project materials as Onyx Meridian), GYTWorkz's AI-native enterprise platform prepared for a GITEX Europe / GITEX AI Europe showcase in Berlin.</p>
      <ul><li>Worked within a structured product-development workflow alongside colleagues, contributing to demonstration-platform development and workflow integration.</li><li>Explored the engineering patterns behind enterprise knowledge access, agent orchestration, governance and LLMOps.</li><li>Kept the contribution collaborative; the LinkedIn post does not attribute sole ownership of the platform or a specific confidential subsystem.</li></ul>
      <h3>Stage 3 · Two-month reflection — Enterprise knowledge and multi-agent workflows</h3>
      <p>Explored how enterprise AI systems combine multiple context and retrieval pathways instead of forcing every query through one RAG pipeline:</p>
      <ul><li><strong>RAG:</strong> semantic retrieval of relevant knowledge.</li><li><strong>CAG:</strong> prepared context for richer grounding.</li><li><strong>GraphRAG:</strong> relationship-aware reasoning over connected enterprise knowledge.</li><li><strong>Text-to-SQL:</strong> natural-language access to structured enterprise data.</li></ul>
      <p>Additional areas included prompt and context engineering, schema-aware generation, structured knowledge grounding, multi-agent coordination, organisational knowledge engineering, workflow orchestration and LLM evaluation.</p>
      <div class="project-tags">${["Python","FastAPI","LangChain","CrewAI","Qdrant","Ollama (GYTWorkz PoC)","Agent Harnesses","Policy Evolution","LLMOps","RAG / CAG / GraphRAG","Text-to-SQL"].map(x=>`<span class="tag">${esc(x)}</span>`).join("")}</div>
      <p class="note">Attribution and maturity: the Agent Harness was a proof of concept; Onyx was a collaborative demonstration-platform contribution. Do not interpret these descriptions as a claim that every explored architecture was deployed in production or that the entire Onyx platform was individually authored.</p>
      <p>${external(DATA.profile.links.linkedin,"LinkedIn experience and project posts ↗")}</p>`)}
      ${section("02","RURO — GOPIKA Initiative","gopika",`<p class="meta">Program Development Intern · Visakhapatnam, India · December 2025–January 2026</p>
      <p class="page-intro">Contributed to an AI-powered agricultural decision-support initiative, connecting retrieval, document intelligence, local inference and multimodal interaction to farm-field operating constraints.</p>
      <h3>GOPIKA I · Deterministic retrieval and adversarial validation</h3>
      <ul><li>Implemented an embedding-based candidate retrieval path followed by semantic-equivalence validation and top-1 context selection.</li><li>Isolated memory and explicit fallback handling to prevent ambiguous or missing context from silently contaminating downstream generation.</li><li>Evaluated semantic drift, near-neighbour confusion, synthetic noise and missing-context conditions through controlled adversarial tests.</li></ul>
      <div class="callout"><strong>Reported evaluation:</strong> 93.4% context-selection correctness on the controlled test distributions described in the project post. This is not a general model-accuracy metric.</div>
      <h3>GOPIKA II · Streaming execution and multimodal rendering</h3>
      <ul><li>Worked with token-boundary detection, FIFO queues and backpressure for streaming execution.</li><li>Coordinated parallel audio synthesis with subtitle generation and avatar-rendering timelines.</li><li>Explored viseme mapping and morph-target updates to synchronise visual speech with generated audio.</li></ul>
      <h3>GOPIKA III · Constraint-bound execution and synchronisation</h3>
      <ul><li>Worked toward a local-only execution path with bounded compute/latency, queue isolation and explicit fallbacks.</li><li>Connected retrieval, inference, audio, subtitles and avatar rendering through an observable execution flow.</li><li>Contributed to architecture reviews, deployment planning and stakeholder discussions around CCTV, GPS, livestock and operational datasets.</li></ul>
      <h3>Field requirements</h3><p>Farm exposure highlighted practical constraints such as obstructed camera views, overlapping audio, operational noise and the need for actionable rather than merely descriptive outputs. These observations informed system requirements and the phased workflow roadmap shared with farm operations stakeholders.</p>
      <div class="project-tags">${["RAG","Qdrant","OCR","LLM inference","Local execution","Multimodal streaming","FIFO queues","Backpressure","Retrieval validation","Runtime diagnostics"].map(x=>`<span class="tag">${esc(x)}</span>`).join("")}</div>
      <p>${external(DATA.profile.links.linkedin,"LinkedIn GOPIKA technical series ↗")}</p>`)}
      ${section("03","Recurring engineering themes","engineering-themes",`<div class="directory-grid"><article class="directory-card"><h3>Trust boundaries</h3><p>Validate retrieval, context and candidate policy changes at explicit boundaries.</p></article><article class="directory-card"><h3>Governed autonomy</h3><p>Separate adaptive planning from fixed policy, compliance and human approval.</p></article><article class="directory-card"><h3>Observable execution</h3><p>Keep reasoning artifacts, queue state, failures, fallbacks and outputs inspectable.</p></article><article class="directory-card"><h3>Real-world constraints</h3><p>Design for local infrastructure, noisy inputs, latency budgets and practical user workflows.</p></article></div>`)}
    `;
    return frame(hero,index,content);
  }


  function projectsPage() {
    const hero = pageHero("Selected engineering work · 08 principal projects","Projects.","A curated catalogue of systems, AI engineering, retrieval, Linux software and quantum optimisation. Each project opens as a separate technical case file.");
    const index = [{id:"principal",label:"Principal projects"},{id:"additional",label:"Additional work"},{id:"how-to-read",label:"Project maturity"}];
    const categories = ["All","Systems & Agents","Linux & ML","Data & Intelligence","AI & Retrieval","AI & Workflow","Enterprise AI","Quantum Optimisation","Distributed Computing"];
    const content = `${section("01","Principal projects","principal",`<div class="filter-row" id="project-filters">${categories.map((c,i)=>`<button class="filter-button" type="button" data-filter="${esc(c)}" aria-pressed="${i===0?"true":"false"}">${esc(c)}</button>`).join("")}<input class="search-field" id="project-search" type="search" placeholder="Search projects or technologies" aria-label="Search projects"></div><div class="project-grid" id="project-grid">${DATA.projects.map(projectCard).join("")}</div><p class="note" id="project-count" aria-live="polite">Showing ${DATA.projects.length} principal projects.</p>`)}
      ${section("02","Additional builds and competition work","additional",`<div class="timeline">${DATA.additionalProjects.map((p,i)=>`<div class="timeline-item"><h3>${esc(p.name)} <span class="meta">· ${esc(p.event)}</span></h3><p>${esc(p.text)}</p><p class="meta">${esc(p.tech)} · ${external(p.url,"Reference ↗")}</p></div>`).join("")}</div>`)}
      ${section("03","Project maturity and evidence","how-to-read",`<p>The catalogue distinguishes implemented prototypes, competition builds and architecture packs. Project pages describe what was built, what the public repository contains, and which claims require qualification.</p><p class="note">The status label is intentionally precise: a prototype can be implemented and demonstrable without being a production deployment. Architecture diagrams on this site are explanatory redraws; original repository images are linked on case pages where available.</p>`)}
    `;
    return frame(hero,index,content);
  }

  function projectPage() {
    const id = document.body.dataset.project || new URLSearchParams(window.location.search).get("id");
    const p = DATA.projects.find(item=>item.id===id);
    if (!p) {
      const title = id ? "Project not found." : "Choose a project.";
      const description = id ? "The requested project entry is not available. Return to the principal project catalogue." : "Each project has its own technical case file with implementation notes, architecture, evidence and scope details.";
      return `${pageHero("Project case files",title,description,buttonLink("projects.html","Browse principal projects"))}<div class="container page-body"><div></div><div class="content-main"><div class="project-grid">${DATA.projects.map(projectCard).join("")}</div></div></div>`;
    }
    const hero = `<section class="page-hero"><div class="container"><div class="hero-topline"><span class="hero-kicker"><a href="projects.html">Projects</a> / Project ${esc(p.number)}</span><span class="availability">${esc(p.status)}</span></div>
      <div class="project-detail-hero"><div><div class="breadcrumbs">${esc(p.category)} · Engineering case file</div><h1>${esc(p.name)}</h1><p class="summary">${esc(p.subtitle)}. ${esc(p.short)}</p><div class="hero-actions">${buttonLink(p.repo,"View source repository")}${buttonLink("projects.html","All projects",true)}</div></div>
      <dl class="project-factbox"><dt>Category</dt><dd>${esc(p.category)}</dd><dt>Project status</dt><dd>${esc(p.status)}</dd><dt>Stack</dt><dd>${esc(p.tech.join(" · "))}</dd>${p.distinction?`<dt>Recognition</dt><dd>${esc(p.distinction)}</dd>`:""}</dl></div></div></section>`;
    const index=[{id:"problem",label:"Problem"},{id:"engineering",label:"Engineering work"},{id:"architecture",label:"Architecture"},{id:"evidence",label:"Evidence"},{id:"visuals",label:"Visuals"},{id:"scope",label:"Scope notes"}];
    const gallery = p.gallery.length ? `<div class="project-gallery">${p.gallery.map(g=>`<figure><img src="${esc(g.src)}" data-original-src="${esc(g.src)}" alt="${esc(g.alt)}" loading="lazy"><figcaption>${esc(g.caption)} <span class="media-hint">· select for full-size view</span><br><a class="media-source-link" href="${esc(g.src)}" target="_blank" rel="noopener noreferrer">Open original repository asset ↗</a></figcaption></figure>`).join("")}</div>` : `<div class="architecture-visual"><img src="${esc(p.art)}" alt="${esc(p.name)} architecture overview"></div><p class="note">No product screenshots are committed in the public repository at the time of inspection. This is a portfolio-authored architecture diagram, not a screenshot of the running application.</p>`;
    const content = `${section("01","Problem context","problem",`<p class="page-intro">${esc(p.problem)}</p>`)}
      ${section("02","Engineering work","engineering",`<ul>${p.work.map(item=>`<li>${esc(item)}</li>`).join("")}</ul><div class="project-tags">${p.tech.map(t=>`<span class="tag">${esc(t)}</span>`).join("")}</div>`)}
      ${section("03","System architecture","architecture",`<p>The following diagram is a portfolio-level explanation of the system flow. It is a concise redraw, not a screenshot from the product.</p><div class="architecture-visual"><img src="${esc(p.art)}" alt="${esc(p.name)} system architecture overview"></div><ol>${p.architecture.map(item=>`<li>${esc(item)}</li>`).join("")}</ol>`)}
      ${section("04","Repository evidence","evidence",`<ul>${p.evidence.map(item=>`<li>${esc(item)}</li>`).join("")}</ul><p>${external(p.repo,"Open GitHub repository ↗")}</p>`)}
      ${section("05","Project visuals","visuals",gallery)}
      ${section("06","Scope and interpretation","scope",`<div class="callout"><strong>Scope note.</strong> ${esc(p.caveat)}</div><p class="note">Project details are based on the public repository and portfolio archive. Any performance number, deployment claim or competition result is limited to the evidence identified on this page.</p>`)}
      <p><a href="projects.html">← Back to all projects</a></p>`;
    return frame(hero,index,content);
  }

  function researchPage() {
    const hero=pageHero("Research · Lab affiliation · Technical inquiry","Research.","Predictive modelling, optimisation and quantum computing — with a focus on turning technical questions into reproducible experiments and useful systems.");
    const index=[{id:"paper",label:"ICML-ALGO 2025"},{id:"lab",label:"Research affiliation"},{id:"interests",label:"Research interests"},{id:"sirius",label:"SIRIUS implementation"}];
    const content=`${section("01","Machine-learning-driven predictive modelling and process optimisation in biogas systems","paper",`<p class="meta">ICML-ALGO 2025 · Co-author and presenter · August 2025</p><p class="page-intro">Co-authored and presented research on predictive modelling and multi-objective optimisation for biogas production systems, working with noisy real-world data and competing process objectives.</p><h3>Methods</h3><ul><li>Developed and compared Artificial Neural Network, Random Forest, Support Vector Machine and XGBoost models for predictive analysis.</li><li>Applied Genetic Algorithms and NSGA-II for multi-objective optimisation.</li><li>Used Pareto-front analysis to examine trade-offs between biogas yield and process conditions.</li></ul><div class="project-tags">${["ANN","Random Forest","SVM","XGBoost","Genetic Algorithms","NSGA-II","Pareto fronts"].map(x=>`<span class="tag">${x}</span>`).join("")}</div><p>${external("https://www.srmap.edu.in/seas/computer-science-and-engineering/singularity-research-lab/","SRM University–AP · Singularity Research Lab ↗")}</p>`)}
      ${section("02","Research affiliation","lab",`<h3>Singularity Student Lab — Member</h3><p>Member of the student-led Singularity Student Lab at SRM University–AP.</p><h3>Aanu Tattva — Quantum Computing Division</h3><p>Aanu Tattva is the quantum-computing division within the student-led Singularity Student Lab. The confirmed role is Member of Singularity Student Lab; Aanu Tattva is the division, not a separately stated employment or faculty appointment.</p><p class="note">Affiliation wording follows the LinkedIn portfolio archive and the user-confirmed distinction between lab membership and the Aanu Tattva quantum division.</p>`)}
      ${section("03","Research interests","interests",`<div class="directory-grid"><article class="directory-card"><h3>Applied machine learning</h3><p>Predictive modelling, evaluation, optimisation and the limits of noisy real-world datasets.</p></article><article class="directory-card"><h3>Retrieval and knowledge systems</h3><p>Information retrieval, semantic search, evidence grounding and validation at system boundaries.</p></article><article class="directory-card"><h3>Agentic systems</h3><p>Governed workflows, multi-agent coordination, persistent state and human approval.</p></article><article class="directory-card"><h3>Quantum computing</h3><p>Constrained optimisation, circuit simulation, quantum communication and distributed simulation.</p></article></div>`)}
      ${section("04","Independent implementation — sparse quantum state preparation","sirius",`<p class="meta">SIRIUS · Sparse Isometry and Reversible Implementation of Unitary State Preparation</p><p class="page-intro">Developed an independent Python implementation and benchmarking system for sparse quantum state preparation, based on methods from Rupprecht and Wölk's 2026 paper, <em>Sparse quantum state preparation with improved Toffoli cost</em>.</p><ul><li>Implemented sparse-state preparation components, including compact-label/batched isometry construction, phase synthesis, reference baselines and exact CPU verification.</li><li>Built a reproducibility and benchmark framework with structured machine manifests, raw run records, paired comparisons and validation checks.</li><li>Validated the official authors' artifact integrity and adapter mapping constraints; maintained explicit distinctions between authors' reference counts and SIRIUS's own emitted-resource counts.</li><li>Published a partial reproduction and benchmark evidence, including CPU and GPU basis-row experiments. The repository documents skipped CUDA tests and limitations where the local host or reference API could not support a direct comparison.</li></ul><p class="note">Attribution: this is an independent implementation and benchmark study of a published paper by Felix Rupprecht and Sabine Wölk. It does not claim authorship of that paper, complete reproduction of every published result or execution on quantum hardware.</p><p>${external("https://github.com/Ashwath-Raj/SIRIUS-Sparse-Isometry-and-Reversible-Implementation-of-Unitary-State-preparation-","SIRIUS source repository ↗")} · ${external("https://doi.org/10.22331/q-2026-09-10-2208","Original paper DOI ↗")}</p>`)}
    `;
    return frame(hero,index,content);
  }

  function domainsPage() {
    const hero=pageHero("Technical domains · Methods · System design","Technical areas.","A map of the engineering disciplines explored across coursework, research, internships and independent projects.");
    const index=[{id:"agents",label:"Agentic systems"},{id:"retrieval",label:"Retrieval & knowledge"},{id:"systems",label:"Systems engineering"},{id:"quantum",label:"Quantum computing"},{id:"product",label:"Product & interface"}];
    const content=`${section("01","Agentic systems and applied AI","agents",`<p class="page-intro">Agentic engineering is approached as a runtime and governance problem as much as a model problem: who can act, what context is available, how actions are validated and how results are observed.</p><ul><li>Task decomposition, planning and multi-agent orchestration.</li><li>Human-in-the-loop approvals, deny-by-default policy and traceable execution.</li><li>Persistent memory, versioned policies, controlled evolution and rollback.</li><li>Model integration, structured outputs, function calling and evaluation workflows.</li></ul>`)}
      ${section("02","Information retrieval and knowledge engineering","retrieval",`<p>Work spans retrieval pipelines that select evidence and keep untrusted content within defined boundaries.</p><ul><li>RAG, hybrid retrieval, GraphRAG and Text-to-SQL exploration.</li><li>Embedding-based semantic search, candidate ranking and retrieval validation.</li><li>Email-aware chunking, prompt-injection screening, quarantine and evidence checks.</li><li>OCR and document-intelligence workflows that turn unstructured inputs into validated data.</li></ul>`)}
      ${section("03","Systems and software engineering","systems",`<p>Systems work focuses on the relationship between operating systems, concurrency, networks, storage and the reliability of the overall application.</p><ul><li>Linux and Ubuntu internals, evdev input, native C components and local inference.</li><li>Rust asynchronous orchestration, tool boundaries, persistent state and QEMU isolation design.</li><li>TCP/IP, WebSockets, MPI process topology and worker coordination concepts.</li><li>Backend services, APIs, relational databases, testing, observability and failure handling.</li></ul>`)}
      ${section("04","Quantum computing and optimisation","quantum",`<p>Quantum computing work includes algorithmic study, simulation, communication protocols and benchmark analysis.</p><ul><li>QAOA and constrained optimisation using QUBO and Ising formulations.</li><li>Qiskit circuit construction, Qiskit Aer and statevector simulation.</li><li>Processor topology analysis through CX count, circuit depth and SWAP overhead.</li><li>BB84 / QKD simulation, Superdense Coding and quantum random-number generation experiments.</li></ul><p class="note">Quantum portfolio claims distinguish simulator outcomes from hardware results and do not claim demonstrated quantum advantage.</p>`)}
      ${section("05","Product and interface engineering","product",`<p>Product work includes React-based interfaces, responsive UI implementation, information architecture, interaction design and workflow-focused product prototyping. The portfolio itself is intentionally built with semantic HTML, CSS and vanilla JavaScript.</p>`)}
    `;
    return frame(hero,index,content);
  }

  function achievementsPage() {
    const hero=pageHero("Competition results · Technical recognition · Platform contribution","Achievements.","A featured selection milestone followed by event results in their actual sequence. Team and individual awards are identified separately.");
    const index=[{id:"google-buildathon",label:"DeepMind × Google Cloud"},{id:"qiskit",label:"Qiskit Fall Fest & QTalks"},{id:"other-results",label:"Other results"},{id:"leetcode",label:"LeetCode contribution"},{id:"participation",label:"Participation"}];
    const content=`${section("01","Featured milestone — DeepMind × Google Cloud Startup Buildathon India 2026","google-buildathon",`<div class="buildathon-feature-panel"><div><span class="eyebrow">LARA · LATTICE AGENTIC RUNTIME ACCELERATOR</span><h3>Final 15 <span>from 200 shortlisted teams</span></h3><p class="meta">Online selection → in-person buildathon · Chennai · India 2026</p></div><div class="buildathon-number"><strong>15</strong><span>OF 200</span></div></div><p class="page-intro">Cleared the online selection round and travelled to Chennai for the in-person buildathon, where the team had to turn its idea into a working implementation within a fixed deadline and present it before the jury.</p><p>Worked with the team on LARA (Lattice Agentic Runtime Accelerator), an enterprise-oriented agentic runtime exploring multi-structured and unstructured data management, RBAC, dynamic workflows and self-evolving capabilities. Applied AI and LLMOps were central to the system.</p><ul><li>Reached the <strong>Final 15 from approximately 200 shortlisted teams</strong>.</li><li>The next milestone was the Top 7; the team did not advance to that round.</li><li>The LinkedIn post says LARA remained under active development after the event.</li><li>Baratam Praneeth Gupta is explicitly credited as a teammate; the post does not assign subsystem ownership exclusively to one person.</li></ul><p><a href="project-lara.html">Read the LARA project case file →</a></p><p class="note">This milestone is deliberately featured first for prominence. Qiskit Fall Fest occurred earlier in the event sequence.</p>`)}
      ${section("02","October 2026 — Qiskit Fall Fest: two first-place finishes","qiskit",`<p class="meta">IBM × SRM University–AP · Five-day Qiskit Fall Fest 2026</p><div class="achievement-grid"><article class="achievement-card"><div class="card-topline"><span>Optimization Track · Team award</span><span class="card-arrow">01</span></div><h3>1st Place · Team Lead</h3><p>Led Team Coughing Baby (SRM AP × VIT AP) through processor benchmarking, architectural trade-off analysis, a constrained portfolio-selection implementation and a proposed Processor D design.</p><p class="meta">Silver-Qx-Finance · ₹50,000 team prize</p></article><article class="achievement-card"><div class="card-topline"><span>QTalks · Individual award</span><span class="card-arrow">02</span></div><h3>1st Place · Individual</h3><p>Presented a theoretical quantum-computing application for defence logistics, focusing on constrained combinatorial optimisation and resource allocation.</p><p class="meta">₹2,000 individual prize</p></article></div><div class="callout"><strong>Combined prize money: ₹52,000.</strong> ₹50,000 was awarded to the Optimization Track team; ₹2,000 was the separate individual QTalks prize.</div><p><a href="project-silver-qx-finance.html">Explore Silver-Qx-Finance and benchmark evidence →</a></p>`)}
      ${section("03","Other competition results","other-results",`<div class="timeline"><div class="timeline-item"><h3>Top-6 Finalist — Sudo Build Hackathon 2K25</h3><p>Simulated quantum-communication prototype based on QKD and Superdense Coding; Top-6 finalist, not a winning placement.</p></div><div class="timeline-item"><h3>1st Runner-Up — Analytical Challenge (Resident Evil)</h3><p>SRM University–AP · February 2026 · Time-constrained analytical problem solving.</p></div><div class="timeline-item"><h3>Best Design Award — My1stHack 2025</h3><p>Team Lead for MindSpace, an AI wellness platform.</p></div><div class="timeline-item"><h3>Finalist — IIIT Nagpur Quantum Computing Hackathon</h3><p>Solo QRNG prototype using simulated quantum noise; the post records a quiz score of 92.</p></div><div class="timeline-item"><h3>Semifinalist — Amaravati Quantum Valley Hackathon 2025</h3><p>QKD and Superdense Coding interactive demonstration; satellite communication described in the post was simulated.</p></div><div class="timeline-item"><h3>HackerRank Orchestrate — Ghost Data Still Exists</h3><p>Ranked #1680 among 4,094 participants in the October 2026 edition.</p></div></div>`)}
      ${section("04","LeetCode and engineering contribution","leetcode",`<p class="page-intro"><strong>400+ problems solved · 5 platform badges.</strong> Identified and reproduced a test-suite weakness in Problem 297 (Serialize and Deserialize Binary Tree) using a C++ counterexample.</p><ul><li>Proposed a regression test using a fresh deserialization context to expose the test-suite gap.</li><li>LeetCode confirmed the feedback was used to strengthen the problem tests.</li><li>Received 100 LeetCoins for the contribution.</li></ul><p>${external(DATA.profile.links.leetcode,"Open LeetCode profile ↗")}</p>`)}
      ${section("05","Participation","participation",`<p class="page-intro"><strong>40+ hackathon participations</strong> across software engineering, applied AI, quantum computing, product design, decision systems and innovation challenges.</p><p class="note">Participation count is user-confirmed. Individual placements and project outcomes are listed separately; the Journal preserves non-winning entries and design-stage prototypes.</p>`)}
    `;
    return frame(hero,index,content);
  }

  function communityPage() {
    const hero=pageHero("Leadership · Outreach · Product innovation","Community & leadership.","Research-community participation, student leadership, technical outreach and early-stage product pitching beyond project implementation.");
    const index=[{id:"research-community",label:"Research community"},{id:"leadership",label:"Student leadership"},{id:"speaking",label:"Speaking & outreach"},{id:"entrepreneurship",label:"Entrepreneurship"}];
    const content=`${section("01","Research community","research-community",`<article class="role-card"><h3>Singularity Student Lab — Member</h3><p>Member of the student-led research lab at SRM University–AP.</p><h3>Aanu Tattva — Quantum Computing Division</h3><p>Aanu Tattva is the quantum-computing division within Singularity Student Lab; the affiliation is described as part of the same student-led research community.</p></article>`)}
      ${section("02","Student leadership and community roles","leadership",`<div class="timeline"><div class="timeline-item"><h3>Convenor — Quantum Nexus Student Club</h3><p>SRM University–AP · Helped organise three student activities.</p></div><div class="timeline-item"><h3>Executive Member — Nature Welfare Council (India)</h3><p>Visakhapatnam District Chapter.</p></div><div class="timeline-item"><h3>Internshala Student Partner</h3><p>Campus student-partner role.</p></div></div>`)}
      ${section("03","Technical outreach and public speaking","speaking",`<div class="callout"><strong>700+ students reached</strong> through a quantum-computing orientation talk and technical outreach session.</div><p>Separately invited as a <strong>Special Guest Speaker at VIJET Freshers’ Day 2025</strong>, sharing perspectives on technical learning and early engineering development.</p>`)}
      ${section("04","Entrepreneurship and product pitching","entrepreneurship",`<h3>MONU — Modular Omni Cooking Equipment</h3><p>Proposal cleared initial screening in Hattori Industrial’s Talent for Japan 2025, Theme 2: Culinary Equipment Innovation. The concept explored modular cooking equipment and process/feedback control. No subsequent competition placement is claimed.</p><h3>MOTIX</h3><p>Presented the product concept at state-level innovation and startup evaluation events. Additional implementation detail is not stated in the public portfolio archive.</p>`)}
    `;
    return frame(hero,index,content);
  }

  function skillsPage() {
    const { rows, groups, definitions } = getSkillWorkbenchGroups();
    const groupNames = definitions.map(item => item.name);
    const makeChip = row => `<button class="skill-chip" type="button" data-skill-index="${row._sourceIndex}" aria-label="Inspect ${esc(row.Skill_or_Tool)} evidence">${esc(row.Skill_or_Tool)}<span aria-hidden="true"> ↗</span></button>`;
    const initialMarkup = rows.map(row => makeChip({ ...row, _sourceIndex: rows.indexOf(row) })).join("");
    const allTab = `<button class="skill-category" type="button" role="tab" aria-controls="skill-list" aria-selected="true" aria-pressed="true" data-skill-category="All">00 · All inventory <span>${rows.length}</span></button>`;
    const tabs = allTab + groupNames.map((name, i) => `<button class="skill-category" type="button" role="tab" aria-controls="skill-list" aria-selected="false" aria-pressed="false" data-skill-category="${esc(name)}">${String(i+1).padStart(2,"0")} · ${esc(name)} <span>${groups[name].length}</span></button>`).join("");
    const hero = pageHero("Technical toolkit · Complete source inventory · Evidence-aware index", "Technical profile.", "Search the full skill inventory from the uploaded source files. Filter by capability area, then open any entry to inspect its context, evidence, confidence and qualification notes.");
    const index = [{ id: "workbench", label: "Full skill workbench" }];
    const content = `${section("01", "Explore the complete skill inventory", "workbench", `<div class="skill-console"><div class="skill-console-head"><div class="console-lights"><i></i><i></i><i></i></div><span>ASHWATH / COMPLETE SKILL INDEX</span><span class="console-shortcut">KEYS 0–7</span><span class="console-state">● ${rows.length} RECORDS LOADED</span></div><div class="skill-console-body"><div class="skill-console-prompt"><span>PROFILE / SOURCE-BOUND INVENTORY</span><strong>query capability, tool or evidence<span class="cursor-block">_</span></strong><p class="skill-console-intro">${rows.length} master records loaded · 13 source fields retained · Select an entry to inspect its provenance and qualification notes.</p></div><div class="skill-search-row"><label class="skill-search-label" for="skill-search">Search the inventory</label><input class="search-field" type="search" id="skill-search" placeholder="Search all skills, evidence, source or notes…" aria-label="Search the complete skill inventory"></div><div class="skills-layout"><div class="skill-categories" role="tablist" aria-label="Skill workbenches">${tabs}</div><div class="skill-results-panel"><div class="skill-results-top"><span class="eyebrow" id="skill-domain-label">All inventory</span><span id="skill-count" class="skill-count">${rows.length} of ${rows.length} records</span></div><div class="skill-list" id="skill-list" role="tabpanel" aria-live="polite">${initialMarkup}</div><div class="skill-detail" id="skill-detail" aria-live="polite"><span class="skill-detail-kicker">INSPECT A RECORD</span><strong>Select any skill chip.</strong><p>Its original section, subcategory, evidence context, confidence, status, source and qualification notes will appear here.</p></div><p class="skill-console-foot">// 0 = all records · 1–7 = workbenches · Search covers the selected scope · Click a skill for source detail.</p></div></div></div></div><p class="note skill-disclaimer">The inventory preserves user-declared, project-derived and exploratory items. Inclusion is not a certification or a claim of expert-level proficiency.</p>`)}`;
    return frame(hero, index, content);
  }

  function journalPage() {
    const R = window.PORTFOLIO_REFERENCE || {};
    const posts = R.linkedinArchive || [];
    const headings = Object.keys(posts[0] || {});
    const blank = value => value === null || value === undefined || value === "" ? "—" : String(value);
    const group = (row, keys) => `<div class="archive-field-grid">${keys.map(key=>`<div class="archive-field"><dt>${esc(key.replaceAll("_"," "))}</dt><dd>${esc(blank(row[key]))}</dd></div>`).join("")}</div>`;
    const archiveMarkup = posts.map((row,i)=>{
      const topKeys=["Archive_Row_ID","Archive_Snapshot_Date","Relative_Time_As_Archived","Post_Type_As_Archived","Original_Category_Tag","Portfolio_Domain","Post_Title","Event_Organizer_or_Program","Project_or_Artifact","Personal_Role_and_Attribution","Outcome_and_Recognition","Quantitative_Evidence","Build_Maturity_and_Status","Caveats_and_NonClaims"];
      const detailKeys=headings.filter(k=>!topKeys.includes(k));
      const search=Object.values(row).join(" ").toLowerCase();
      return `<article class="archive-post" data-archive-post data-category="${esc(row.Portfolio_Domain)}" data-search="${esc(search)}"><div class="archive-post-top"><span>FIELD NOTE ${String(i+1).padStart(2,"0")} / ${esc(row.Archive_Row_ID)}</span><span>${esc(row.Relative_Time_As_Archived)} · ${esc(row.Post_Type_As_Archived)}</span></div><h3>${esc(row.Post_Title)}</h3><p class="archive-domain">${esc(row.Portfolio_Domain)} · ${esc(row.Event_Organizer_or_Program)}</p><p class="archive-summary">${esc(row.Original_Archive_Summary)}</p><div class="archive-impact"><strong>Outcome / recognition</strong><p>${esc(row.Outcome_and_Recognition)}</p><strong>Quantitative evidence</strong><p>${esc(row.Quantitative_Evidence)}</p></div><details class="archive-source-record"><summary>Open full source record — all ${headings.length} CSV columns</summary>${group(row,topKeys)}${group(row,detailKeys.filter(k=>!k.startsWith("Original_Post_Text")))}<details class="archive-original-text"><summary>Original LinkedIn text — normalized</summary><pre>${esc(row.Original_Post_Text_Normalized || "—")}</pre></details><details class="archive-original-text"><summary>Original LinkedIn text — raw export</summary><pre>${esc(row.Original_Post_Text_Raw || "—")}</pre></details></details></article>`;
    }).join("");
    const domains=[...new Set(posts.map(p=>p.Portfolio_Domain).filter(Boolean))].sort();
    const hero=pageHero("LinkedIn writing · Professional updates · Source records","Journal.","A searchable record of professional updates, project notes, competition posts and learning milestones. Original text and source fields remain available inside each entry.");
    const index=[{id:"post-records",label:"Post log"}];
    const content=`${section("01","Post log","post-records",`<p class="note">All 47 original LinkedIn records are retained in the journal. Event chronology is presented separately on the Achievements page. Expand any entry to inspect its complete source fields and original text.</p><div class="filter-row"><input type="search" class="search-field" id="archive-search" placeholder="Search post text, project, event, tool or metric" aria-label="Search LinkedIn journal"><select class="search-field" id="archive-domain" aria-label="Filter by journal domain"><option value="All">All domains</option>${domains.map(d=>`<option value="${esc(d)}">${esc(d)}</option>`).join("")}</select></div><p class="note" id="archive-count">${posts.length} source records available.</p><div class="archive-list" id="archive-list">${archiveMarkup}</div>`)}
    `;
    return frame(hero,index,content);
  }

  function profilePage() {
    const hero=pageHero("Education · Academic profile · Credentials","Profile.","Computer Science Engineering at SRM University–AP, with academic performance supported by independent study, research, internships and engineering projects.");
    const index=[{id:"education",label:"Education"},{id:"semester",label:"Academic graph"},{id:"credentials",label:"Credentials"},{id:"links",label:"External profiles"}];
    const chart=`<figure class="academic-figure"><div class="academic-chart-heading"><div><span class="eyebrow">ACADEMIC PERFORMANCE</span><h3>Three-point academic snapshot</h3></div><div class="academic-chart-legend"><span><i class="legend-dot sgpa"></i>Semester SGPA</span><span><i class="legend-dot cgpa"></i>Current CGPA</span></div></div><div class="academic-bar-graph" role="img" aria-label="Academic performance comparison on a ten-point scale: Semester 1 SGPA 9.78, Semester 2 SGPA 9.61, and current cumulative CGPA 9.69. Bars show the range from 9.0 to 10.0."><div class="academic-bar-axis"><span>9.0</span><span>9.5</span><span>10.0</span></div><div class="academic-bar-row"><div class="academic-bar-label"><strong>SEMESTER 1</strong><small>SGPA · previously listed</small></div><div class="academic-bar-track"><div class="academic-bar-fill sgpa" style="--score:78%"><strong>9.78</strong></div></div></div><div class="academic-bar-row"><div class="academic-bar-label"><strong>SEMESTER 2</strong><small>SGPA · previously listed</small></div><div class="academic-bar-track"><div class="academic-bar-fill sgpa" style="--score:61%"><strong>9.61</strong></div></div></div><div class="academic-bar-row"><div class="academic-bar-label"><strong>CURRENT CGPA</strong><small>Cumulative · user-confirmed</small></div><div class="academic-bar-track"><div class="academic-bar-fill cgpa" style="--score:69%"><strong>9.69</strong></div></div></div><div class="academic-bar-axis-foot"><span>Bars begin at 9.0</span><span>10-point scale</span></div></div><figcaption>Semester 1 and Semester 2 values are previously listed SGPAs; the 9.69 cumulative CGPA is user-confirmed. These are three separate records, not one continuous time series.</figcaption></figure>`;
    const content=`${section("01","Education","education",`<p class="meta">SRM University–AP · B.Tech, Computer Science and Engineering · 2025–2029 (expected)</p><p class="page-intro"><strong>Current CGPA: 9.69 / 10</strong></p><p>Academic work includes data structures and algorithms, linear algebra, operating systems and computer networks, alongside independent study and practical engineering projects.</p>`)}
      ${section("02","Academic graph","semester",`${chart}<table class="data-table"><thead><tr><th>Academic period</th><th>Record</th><th>Type</th></tr></thead><tbody><tr><td>Semester 1</td><td>9.78</td><td>SGPA · previously listed</td></tr><tr><td>Semester 2</td><td>9.61</td><td>SGPA · previously listed</td></tr><tr><td>Current cumulative record</td><td><strong>9.69 / 10</strong></td><td>CGPA · user-confirmed</td></tr></tbody></table><p class="note">Semester-level SGPA figures are carried forward from the earlier academic profile. Verify them against the latest transcript before formal use.</p>`)}
      ${section("03","Credentials and learning","credentials",`<div class="timeline"><div class="timeline-item"><h3>Quantum Fundamentals & Advanced Algorithms</h3><p>WISER / Amaravati Quantum Valley learning programme · 2026.</p></div><div class="timeline-item"><h3>ICML-ALGO 2025</h3><p>Co-author and presenter — machine learning and multi-objective optimisation in biogas systems.</p></div></div>`)}
      ${section("04","External profiles","links",`<div class="contact-links">${external(DATA.profile.links.linkedin,"LinkedIn profile ↗")}${external(DATA.profile.links.github,"GitHub repositories ↗")}${external(DATA.profile.links.leetcode,"LeetCode profile ↗")}${external(DATA.profile.links.x,"X profile ↗")}</div><p class="note">X is included as a contact/social link only; no timeline or feed is embedded.</p>`)}
    `;
    return frame(hero,index,content);
  }

  function contactPage() {
    const hero=pageHero("Contact · Profiles · Résumé · Collaboration","Get in touch.","For engineering opportunities, research conversations, technical collaboration and project discussions.");
    const index=[{id:"contact-panel",label:"Contact details"},{id:"elsewhere",label:"Elsewhere"}];
    const content=`${section("01","Contact details","contact-panel",`<div class="contact-panel contact-feature-panel"><div class="contact-copy"><div class="eyebrow">LET’S CONNECT</div><h2>Have a technical problem worth exploring?</h2><p>Reach out by email or connect through the profiles below. Include a short note about the role, project or collaboration so I can respond with the right context.</p><div class="hero-actions"><a class="button" href="mailto:${esc(DATA.profile.email)}">Email Ashwath</a><a class="button secondary" href="assets/documents/Ashwath_Raj_Mulakalapalli_Resume.pdf" target="_blank" rel="noopener">View résumé ↗</a></div><div class="contact-links contact-direct"><strong>${esc(DATA.profile.name)}</strong><a href="mailto:${esc(DATA.profile.email)}">${esc(DATA.profile.email)}</a><span>${esc(DATA.profile.phone)}</span><span>${esc(DATA.profile.location)}</span></div></div><figure class="contact-photo-frame"><img src="assets/portraits/ashwath-profile-photo.png" alt="Portrait photograph of Ashwath Raj" loading="eager"><figcaption>ASHWATH RAJ / COMPUTER SCIENCE · SRM UNIVERSITY–AP</figcaption></figure></div>`)}
      ${section("02","Elsewhere","elsewhere",`<div class="directory-grid"><article class="directory-card"><h3>${external(DATA.profile.links.github,"GitHub ↗")}</h3><p>Repositories, source code, project documentation and engineering experiments.</p></article><article class="directory-card"><h3>${external(DATA.profile.links.linkedin,"LinkedIn ↗")}</h3><p>Professional experience, project updates, achievements and community activity.</p></article><article class="directory-card"><h3>${external(DATA.profile.links.leetcode,"LeetCode ↗")}</h3><p>Algorithmic problem-solving profile and platform contributions.</p></article><article class="directory-card"><h3>${external(DATA.profile.links.x,"X ↗")}</h3><p>Social/contact link only. No feed or activity section is embedded.</p></article></div>`)}
    `;
    return frame(hero,index,content);
  }

  const renderers = {
    home: homePage, experience: experiencePage, projects: projectsPage, project: projectPage,
    research: researchPage, domains: domainsPage, achievements: achievementsPage,
    community: communityPage, skills: skillsPage, journal: journalPage, profile: profilePage, contact: contactPage
  };

  function enhanceNavigation() {
    const header = $(".site-header");
    const toggle = $(".menu-toggle");
    const navElement = $(".main-nav");
    if (!header || !toggle || !navElement) return;
    toggle.addEventListener("click", () => {
      const open = header.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Close" : "Menu";
    });
    navElement.addEventListener("click", event => {
      if (event.target.closest("a")) {
        header.classList.remove("menu-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "Menu";
      }
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        header.classList.remove("menu-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "Menu";
      }
    });
  }

  function enhanceLocalIndex() {
    const links = $$(".local-index a[href^='#']");
    const sections = links.map(link => $(link.getAttribute("href"))).filter(Boolean);
    if (!("IntersectionObserver" in window) || !sections.length) return;
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry=>entry.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top);
      if (!visible.length) return;
      links.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${visible[0].target.id}`));
    }, {rootMargin:"-18% 0px -70% 0px",threshold:0});
    sections.forEach(section => observer.observe(section));
  }

  function enhanceProjectFilters() {
    const grid = $("#project-grid");
    if (!grid) return;
    const cards = $$(".project-card", grid);
    const buttons = $$("[data-filter]");
    const input = $("#project-search");
    const count = $("#project-count");
    let category = "All";
    const update = () => {
      const query = (input?.value || "").trim().toLowerCase();
      let visible = 0;
      cards.forEach(card => {
        const catMatch = category === "All" || card.dataset.category === category;
        const textMatch = !query || card.dataset.search.includes(query);
        const show = catMatch && textMatch;
        card.hidden = !show;
        if (show) visible++;
      });
      if (count) count.textContent = `Showing ${visible} of ${cards.length} principal projects.`;
    };
    buttons.forEach(button => button.addEventListener("click", () => {
      category = button.dataset.filter;
      buttons.forEach(item => item.setAttribute("aria-pressed", String(item===button)));
      update();
    }));
    input?.addEventListener("input", update);
    update();
  }

  function enhanceSkills() {
    const list = $("#skill-list");
    const cats = $$("[data-skill-category]");
    const input = $("#skill-search");
    const detail = $("#skill-detail");
    if (!list || !cats.length) return;
    const { rows, groups } = getSkillWorkbenchGroups();
    let category = "All";
    const fieldRows = row => [
      ["Section", row.Section], ["Subcategory", row.Subcategory],
      ["Skill / tool", row.Skill_or_Tool], ["Evidence / context", row.Evidence_or_Context],
      ["Evidence status", row.Evidence_Status], ["Confidence", row.Confidence],
      ["Source", row.Source], ["Qualification notes", row.Notes_or_Qualification],
      ["CSV row evidence", row.CSV_Row_Evidence], ["Explicitly user-listed", row.User_Explicitly_Listed],
      ["User-list category", row.User_List_Category], ["User-list subcategory", row.User_List_Subcategory],
      ["User-list occurrences", row.User_List_Occurrences]
    ];
    const showDetail = row => {
      if (!detail || !row) return;
      detail.innerHTML = `<div class="skill-detail-head"><span class="skill-detail-kicker">SOURCE RECORD · ${row._sourceIndex + 1} / ${rows.length}</span><strong>${esc(row.Skill_or_Tool)}</strong></div><dl class="skill-detail-grid">${fieldRows(row).map(([label,value])=>`<div><dt>${esc(label)}</dt><dd>${esc(value === null || value === undefined || value === "" ? "—" : value)}</dd></div>`).join("")}</dl>`;
    };
    const render = () => {
      const query = (input?.value || "").toLowerCase().trim();
      const pool = category === "All" ? rows : (groups[category] || []);
      const values = query ? pool.filter(row => [row.Skill_or_Tool,row.Section,row.Subcategory,row.Evidence_or_Context,row.Evidence_Status,row.Confidence,row.Source,row.Notes_or_Qualification,row.CSV_Row_Evidence].join(" ").toLowerCase().includes(query)) : pool;
      list.innerHTML = values.map(row => `<button class="skill-chip" type="button" data-skill-index="${row._sourceIndex}" aria-label="Inspect ${esc(row.Skill_or_Tool)} evidence">${esc(row.Skill_or_Tool)}<span aria-hidden="true"> ↗</span></button>`).join("") || `<p class="skill-no-results">No records match this filter.</p>`;
      const count = $("#skill-count");
      if (count) count.textContent = `${values.length} shown · ${pool.length} in scope · ${rows.length} total`;
      const label = $("#skill-domain-label");
      if (label) label.textContent = category === "All" ? "All inventory" : category;
    };
    cats.forEach(button => button.addEventListener("click", () => {
      category = button.dataset.skillCategory;
      cats.forEach(item=>{ item.setAttribute("aria-pressed",String(item===button)); item.setAttribute("aria-selected",String(item===button)); });
      render();
    }));
    list.addEventListener("click", event => {
      const chip = event.target.closest("[data-skill-index]");
      if (!chip) return;
      const row = rows[Number(chip.dataset.skillIndex)];
      showDetail(row);
      list.querySelectorAll(".skill-chip").forEach(item=>item.classList.toggle("is-inspected",item===chip));
    });
    input?.addEventListener("input", render);
    document.addEventListener("keydown", event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
      if (event.key === "0") { cats.find(item=>item.dataset.skillCategory === "All")?.click(); return; }
      const index = Number(event.key) - 1;
      const workbenchButtons = cats.filter(item=>item.dataset.skillCategory !== "All");
      if (Number.isInteger(index) && index >= 0 && index < workbenchButtons.length) workbenchButtons[index].click();
    });
    render();
  }

  function enhanceSourceSearch() {
    const inventoryInput = $("#inventory-search");
    const inventorySection = $("#inventory-section");
    const inventoryRows = $$("[data-skill-record]");
    const inventoryCount = $("#inventory-count");
    const updateInventory = () => {
      const q = (inventoryInput?.value || "").toLowerCase().trim();
      const category = inventorySection?.value || "All";
      let shown = 0;
      inventoryRows.forEach(row => {
        const match = (!q || row.dataset.search.includes(q)) && (category === "All" || row.dataset.section === category);
        row.hidden = !match;
        if (match) shown++;
      });
      if (inventoryCount) inventoryCount.textContent = `Showing ${shown} of ${inventoryRows.length} inventory records.`;
    };
    inventoryInput?.addEventListener("input", updateInventory);
    inventorySection?.addEventListener("change", updateInventory);
    updateInventory();

    const coverageInput = $("#coverage-search");
    const coverageRows = $$("[data-coverage-record]");
    const coverageCount = $("#coverage-count");
    const updateCoverage = () => {
      const q = (coverageInput?.value || "").toLowerCase().trim();
      let shown = 0;
      coverageRows.forEach(row => {
        const match = !q || row.dataset.search.includes(q);
        row.hidden = !match;
        if (match) shown++;
      });
      if (coverageCount) coverageCount.textContent = `Showing ${shown} of ${coverageRows.length} original user-list rows.`;
    };
    coverageInput?.addEventListener("input", updateCoverage);
    updateCoverage();
  }

  function enhanceArchiveSearch() {
    const input = $("#archive-search");
    const domain = $("#archive-domain");
    const posts = $$("[data-archive-post]");
    const count = $("#archive-count");
    const update = () => {
      const query = (input?.value || "").toLowerCase().trim();
      const selectedDomain = domain?.value || "All";
      let shown = 0;
      posts.forEach(post => {
        const matches = (!query || post.dataset.search.includes(query)) && (selectedDomain === "All" || post.dataset.category === selectedDomain);
        post.hidden = !matches;
        if (matches) shown++;
      });
      if (count) count.textContent = `Showing ${shown} of ${posts.length} LinkedIn archive records.`;
    };
    input?.addEventListener("input", update);
    domain?.addEventListener("change", update);
    update();
  }

  function enhanceImageViewer() {
    const images = $$(".architecture-visual img, .project-gallery img");
    if (!images.length) return;
    const dialog = document.createElement("dialog");
    dialog.className = "image-viewer";
    dialog.setAttribute("aria-label", "Full-size project image viewer");
    dialog.innerHTML = `<div class="image-viewer-bar"><span class="image-viewer-caption"></span><div class="image-viewer-actions"><a class="image-viewer-open" href="#" target="_blank" rel="noopener noreferrer">Open original ↗</a><button type="button" class="image-viewer-close" aria-label="Close image viewer">Close ×</button></div></div><img alt="">`;
    document.body.appendChild(dialog);
    const viewerImage = $("img", dialog);
    const caption = $(".image-viewer-caption", dialog);
    const close = $(".image-viewer-close", dialog);
    const openOriginal = $(".image-viewer-open", dialog);
    images.forEach(image => {
      image.tabIndex = 0;
      image.setAttribute("role", "button");
      image.setAttribute("aria-label", `${image.alt || "Project image"}. Open full-size view.`);
      image.addEventListener("click", () => {
        viewerImage.src = image.currentSrc || image.src;
        viewerImage.alt = image.alt || "Full-size project image";
        caption.textContent = image.closest("figure")?.querySelector("figcaption")?.textContent || image.alt || "Project visual";
        openOriginal.href = image.dataset.originalSrc || image.currentSrc || image.src;
        dialog.showModal();
      });
      image.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); image.click(); }
      });
    });
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  }

  function main() {
    renderHeader();
    renderFooter();
    const host = $("#page-content");
    let renderedAtRuntime = false;
    if (host) {
      const hasPrerenderedContent = Boolean(host.textContent.trim()) && !$("[data-page-placeholder]", host);
      if (renderers[currentPage]) {
        // Keep build-time HTML intact. Render at runtime only when the page is
        // still an explicit placeholder, or when the generic project route
        // receives a query string selecting a different project.
        if (!hasPrerenderedContent || (currentPage === "project" && window.location.search)) {
          host.innerHTML = renderers[currentPage]();
          renderedAtRuntime = true;
        }
      } else {
        host.innerHTML = pageHero("Portfolio", "Page unavailable.", "This page could not be loaded.", buttonLink("index.html", "Return home"));
        renderedAtRuntime = true;
      }
    }
    // Preserve the page-specific title written by the static build. Only
    // generate a generic title for runtime-rendered fallback content.
    if (renderedAtRuntime || !document.title) {
      document.title = `${currentPage === "home" ? "Ashwath Raj" : `${currentPage[0].toUpperCase()}${currentPage.slice(1)} · Ashwath Raj`} — Technical Portfolio`;
    }
    $$('[data-year]').forEach(node=>node.textContent=`© ${new Date().getFullYear()} Ashwath Raj`);
    enhanceNavigation();
    enhanceLocalIndex();
    enhanceProjectFilters();
    enhanceSkills();
    enhanceSourceSearch();
    enhanceArchiveSearch();
    enhanceImageViewer();
    // Only locally-authored project-card / architecture images receive a local SVG fallback.
    // A failed repository screenshot is hidden instead of being replaced with a misleading diagram.
    $$("img").forEach(image=>image.addEventListener("error",()=>{
      if (image.dataset.fallbackTried) return;
      image.dataset.fallbackTried = "true";
      if (image.dataset.fallback) {
        image.src = image.dataset.fallback;
        return;
      }
      if (image.closest(".project-gallery")) {
        image.hidden = true;
        image.closest("figure")?.classList.add("media-unavailable");
        return;
      }
      if (image.classList.contains("project-art") || image.closest(".architecture-visual")) {
        const altText = image.alt.toLowerCase();
        const project = DATA.projects.find(p=>altText.includes(p.name.toLowerCase()));
        if (project) image.src = project.art;
        else image.hidden = true;
        return;
      }
      image.hidden = true;
    },{once:true}));
  }

  // Expose renderers to the small build-time prerender script; the browser uses them only as a fallback.
  window.PORTFOLIO_RENDERERS = { pages: renderers, renderHeader, renderFooter };

  document.addEventListener("DOMContentLoaded", main);
})();
