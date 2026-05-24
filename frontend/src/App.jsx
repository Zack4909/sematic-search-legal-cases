import { useState, useEffect, useRef, useCallback } from "react";

// ── Styles ────────────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
html{scroll-behavior:smooth;}
body{background:#f0ece4;color:#1a1814;font-family:'DM Mono',monospace;}
::selection{background:#c8401a22;}
::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-track{background:#e8e4dc;}::-webkit-scrollbar-thumb{background:#c4b89a;}

.app{min-height:100vh;display:grid;grid-template-rows:auto 1fr;grid-template-columns:300px 1fr;}
.sidebar{grid-row:1/3;background:#1a1814;color:#c4b89a;border-right:1px solid #2a2420;display:flex;flex-direction:column;min-height:100vh;position:sticky;top:0;max-height:100vh;overflow:hidden;}
.topbar{grid-column:2;background:#f0ece4;border-bottom:1px solid #d8d0c4;padding:18px 28px;display:flex;align-items:center;gap:16px;}
.main{grid-column:2;padding:32px 28px;overflow-y:auto;}

.sidebar-header{padding:28px 24px 20px;border-bottom:1px solid #2a2420;}
.sidebar-title{font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:700;color:#e8e0d0;line-height:1.1;margin-bottom:4px;}
.sidebar-sub{font-size:9px;color:#4a4440;letter-spacing:.12em;text-transform:uppercase;}

.sidebar-section{padding:16px 24px;border-bottom:1px solid #1e1c18;}
.sidebar-label{font-size:9px;color:#3a3430;letter-spacing:.14em;text-transform:uppercase;margin-bottom:10px;}

.case-list{flex:1;overflow-y:auto;padding:8px 0;}
.case-item{padding:10px 24px;cursor:pointer;border-left:2px solid transparent;transition:all .15s;}
.case-item:hover{background:#1e1c18;border-left-color:#c8401a;}
.case-item.active{background:#1e1c18;border-left-color:#c8401a;}
.case-item-title{font-size:11px;color:#a09880;line-height:1.4;margin-bottom:2px;}
.case-item.active .case-item-title,.case-item:hover .case-item-title{color:#e8e0d0;}
.case-item-meta{font-size:9px;color:#3a3430;letter-spacing:.05em;}
.case-item.active .case-item-meta{color:#5a5040;}
.case-item-score{font-size:10px;color:#c8401a;margin-top:3px;font-variant-numeric:tabular-nums;}

.tag{display:inline-block;padding:2px 7px;border:1px solid #2a2420;border-radius:2px;font-size:9px;color:#4a4440;letter-spacing:.06em;margin:2px;}
.tag.active{border-color:#c8401a44;color:#c8401a;background:#c8401a08;}

.search-wrap{flex:1;position:relative;}
.search-input{width:100%;background:#e8e4dc;border:1px solid #d0c8bc;border-radius:3px;padding:10px 40px 10px 14px;font-family:'DM Mono',monospace;font-size:12px;color:#1a1814;outline:none;transition:border-color .2s;}
.search-input:focus{border-color:#c8401a;background:#ece8e0;}
.search-input::placeholder{color:#a09880;}
.search-btn{position:absolute;right:10px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:#a09880;font-size:16px;padding:2px;}
.search-btn:hover{color:#c8401a;}

.results-header{display:flex;align-items:baseline;gap:12px;margin-bottom:24px;}
.results-count{font-size:11px;color:#8a8070;}

.result-card{background:#fff;border:1px solid #ddd8d0;border-radius:4px;margin-bottom:14px;overflow:hidden;transition:border-color .2s,box-shadow .2s;cursor:pointer;}
.result-card:hover{border-color:#c8401a44;box-shadow:0 2px 12px #c8401a08;}
.result-card.expanded{border-color:#c8401a44;}
.result-card-header{padding:18px 20px 14px;}
.result-title{font-family:'Cormorant Garamond',serif;font-size:17px;font-weight:600;color:#1a1814;margin-bottom:4px;line-height:1.25;}
.result-meta{display:flex;align-items:center;gap:12px;margin-bottom:10px;}
.result-id{font-size:9px;color:#a09880;letter-spacing:.08em;}
.result-year{font-size:9px;color:#a09880;}
.score-wrap{display:flex;align-items:center;gap:8px;margin-top:8px;}
.score-bar-bg{flex:1;height:3px;background:#f0ece4;border-radius:2px;overflow:hidden;}
.score-bar{height:100%;background:linear-gradient(90deg,#c8401a,#e06040);border-radius:2px;transition:width .6s cubic-bezier(.16,1,.3,1);}
.score-val{font-size:10px;color:#c8401a;font-variant-numeric:tabular-nums;min-width:30px;}
.result-excerpt{font-size:11px;color:#6a6258;line-height:1.7;padding:0 20px 14px;}

.result-body{padding:0 20px 20px;border-top:1px solid #f0ece4;}
.result-body-inner{padding-top:16px;}
.full-text-label{font-size:9px;color:#a09880;letter-spacing:.1em;text-transform:uppercase;margin-bottom:8px;}
.full-text{font-size:11px;color:#4a4440;line-height:1.8;max-height:200px;overflow-y:auto;padding-right:8px;}
.summary-box{margin-top:16px;background:#faf8f4;border:1px solid #e8e0d0;border-radius:3px;padding:14px 16px;}
.summary-label{font-size:9px;color:#a09880;letter-spacing:.1em;text-transform:uppercase;margin-bottom:8px;display:flex;align-items:center;gap:8px;}
.summary-text{font-size:11px;color:#3a3430;line-height:1.75;font-style:italic;}
.summary-btn{background:none;border:1px solid #d0c8bc;border-radius:2px;padding:5px 12px;font-family:'DM Mono',monospace;font-size:10px;color:#6a6258;cursor:pointer;transition:all .2s;margin-top:12px;}
.summary-btn:hover{border-color:#c8401a;color:#c8401a;}
.summary-btn:disabled{opacity:.4;cursor:default;}

.upload-zone{border:1px dashed #c4b89a;border-radius:4px;padding:20px;text-align:center;cursor:pointer;transition:all .2s;background:#faf8f4;}
.upload-zone:hover,.upload-zone.drag{border-color:#c8401a;background:#fff8f6;}
.upload-zone input{display:none;}
.upload-text{font-size:11px;color:#8a8070;}
.upload-text span{color:#c8401a;}

.spinner{display:inline-block;width:12px;height:12px;border:1.5px solid #d0c8bc;border-top-color:#c8401a;border-radius:50%;animation:spin .7s linear infinite;vertical-align:middle;}
@keyframes spin{to{transform:rotate(360deg);}}
.pulse{animation:pulse 1.5s ease-in-out infinite;}
@keyframes pulse{0%,100%{opacity:.4}50%{opacity:1}}

.empty-state{text-align:center;padding:80px 20px;color:#a09880;}
.empty-icon{font-size:32px;margin-bottom:16px;opacity:.3;}
.empty-title{font-family:'Cormorant Garamond',serif;font-size:20px;color:#6a6258;margin-bottom:8px;}
.empty-sub{font-size:11px;line-height:1.7;}

.status-bar{padding:6px 24px;font-size:9px;color:#3a3430;letter-spacing:.08em;border-top:1px solid #1e1c18;margin-top:auto;}
.status-dot{display:inline-block;width:5px;height:5px;border-radius:50%;background:#4a8a5a;margin-right:6px;vertical-align:middle;}
.status-dot.busy{background:#c8401a;animation:pulse 1s infinite;}

.chip{display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:2px;font-size:9px;border:1px solid #d0c8bc;color:#6a6258;margin:2px;}
.chip.remove{cursor:pointer;}.chip.remove:hover{border-color:#c8401a;color:#c8401a;}

.indexed-count{font-size:10px;color:#5a5040;margin-top:6px;}

.filter-row{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:16px;}
.filter-tag{padding:3px 9px;border:1px solid #d8d0c4;border-radius:2px;font-size:9px;color:#8a8070;cursor:pointer;transition:all .15s;background:#fff;}
.filter-tag:hover{border-color:#c8401a44;color:#c8401a;}
.filter-tag.on{border-color:#c8401a;color:#c8401a;background:#c8401a08;}

@media(max-width:700px){
  .app{grid-template-columns:1fr;grid-template-rows:auto auto 1fr;}
  .sidebar{grid-row:auto;min-height:auto;max-height:none;position:static;flex-direction:row;flex-wrap:wrap;overflow:visible;}
  .case-list{display:none;}
  .topbar,.main{grid-column:1;}
}
`;

// ── Sample corpus ──────────────────────────────────────────────────────────────
const SAMPLE_CASES = [
  {
    id: "1932-HL-100", year: 1932, title: "Donoghue v Stevenson",
    domain: "Tort", tags: ["negligence", "duty of care", "manufacturer liability"],
    text: `Mrs Donoghue consumed ginger beer from an opaque bottle purchased by a friend. She discovered the decomposed remains of a snail and suffered gastroenteritis. The House of Lords held that the manufacturer owed a duty of care to the ultimate consumer, even without a direct contractual relationship. Lord Atkin's 'neighbour principle' established that one must take reasonable care to avoid acts or omissions which one can reasonably foresee would be likely to injure a neighbour — that is, any person so closely and directly affected by one's act that one ought reasonably to have them in contemplation when directing one's mind to the acts or omissions in question. This case forms the foundation of modern negligence law in common law jurisdictions.`,
  },
  {
    id: "1963-HL-47", year: 1963, title: "Hedley Byrne & Co Ltd v Heller & Partners Ltd",
    domain: "Tort", tags: ["negligent misstatement", "economic loss", "duty of care"],
    text: `The House of Lords held that a duty of care could arise in respect of negligent misstatements causing pure economic loss, where there is a special relationship between the parties. Heller provided a favourable credit reference for a client without adequately disclosing limitations, and Hedley Byrne relied on this reference to their detriment. The court established that where a party with special skill or knowledge makes a statement knowing that another will rely on it for a serious purpose, liability for negligent misstatement may arise. The case extended negligence liability significantly beyond physical damage to include financial loss resulting from careless advice.`,
  },
  {
    id: "1861-QB-19", year: 1861, title: "Carlill v Carbolic Smoke Ball Co",
    domain: "Contract", tags: ["offer", "acceptance", "consideration", "unilateral contract"],
    text: `The Carbolic Smoke Ball Company advertised that it would pay £100 to any person who contracted influenza after using its smoke ball product as directed. Mrs Carlill purchased and used the product and contracted influenza. The Court of Appeal held that the advertisement constituted a binding unilateral offer capable of acceptance by performance, that Mrs Carlill had accepted by performing the required acts, and that the deposit of £1,000 in a bank demonstrated the company's intention to be legally bound. This case is seminal in the law of contract for establishing that advertisements can constitute offers and that conduct can constitute acceptance of a unilateral offer.`,
  },
  {
    id: "1854-EX-18", year: 1854, title: "Hadley v Baxendale",
    domain: "Contract", tags: ["remoteness", "damages", "breach of contract", "foreseeability"],
    text: `Hadley's mill was stopped due to a broken crankshaft. Baxendale's carrier service delayed delivery of the crankshaft to the engineers, causing prolonged loss of profits. The court held that damages for breach of contract should be limited to those which were within the reasonable contemplation of both parties at the time the contract was made. The two-limb rule established: first, general damages naturally flowing from the breach; second, special damages where both parties had actual knowledge of the special circumstances. Because Baxendale did not know the mill was stopped, the lost profits were too remote. This rule remains the foundational principle of remoteness in contract damages.`,
  },
  {
    id: "1974-AC-22", year: 1974, title: "R v Cunningham",
    domain: "Criminal", tags: ["recklessness", "mens rea", "malicious", "subjective test"],
    text: `The defendant tore a gas meter from the wall of an unoccupied house to steal money from it, causing gas to seep into an adjoining house, partially asphyxiating a woman. The Court of Criminal Appeal held that 'maliciously' in criminal statutes requires either actual intention to do the particular kind of harm, or recklessness as to whether such harm might occur — meaning the defendant must actually foresee the risk of harm and nonetheless take it. This subjective test for recklessness became the standard in English criminal law for malice-based offences, distinguishing it from the broader objective test. The case is critical to understanding the mental element required for criminal liability.`,
  },
  {
    id: "1985-AC-65", year: 1985, title: "R v Moloney",
    domain: "Criminal", tags: ["intention", "mens rea", "murder", "foresight"],
    text: `Moloney shot and killed his stepfather during a drunken contest over who could load and fire a gun faster. He claimed no intention to harm. The House of Lords held that in murder, intention requires the defendant to have intended death or grievous bodily harm. Foresight of consequences is merely evidence from which the jury may infer intention; it is not synonymous with intention. The golden rule is that the jury should simply be asked whether the defendant intended to kill or cause grievous bodily harm. Lord Bridge's guidelines on inferring intention from foresight of 'natural consequences' were subsequently refined in R v Hancock and Shankland.`,
  },
  {
    id: "2000-AC-360", year: 2000, title: "R (Daly) v Secretary of State for the Home Department",
    domain: "Public Law", tags: ["judicial review", "proportionality", "human rights", "prison policy"],
    text: `A blanket prison policy requiring prisoners to be absent while their legally privileged correspondence was examined was challenged. The House of Lords held the policy unlawful as it interfered with the common law right of access to courts and the right to legal professional privilege. The court applied the principle of proportionality as developed through common law and the Human Rights Act 1998, holding that the policy went further than was necessary to meet the legitimate security aim. Lord Steyn distinguished proportionality review from traditional Wednesbury unreasonableness, noting that proportionality requires closer scrutiny of the balance struck between rights and policy aims.`,
  },
  {
    id: "2004-UKHL-30", year: 2004, title: "A v Secretary of State for the Home Department",
    domain: "Public Law", tags: ["detention", "terrorism", "human rights", "derogation", "Article 5"],
    text: `Following the September 11 attacks, the UK government detained foreign nationals indefinitely without trial under the Anti-Terrorism Crime and Security Act 2001. The House of Lords held, by an eight to one majority, that indefinite detention without trial was incompatible with Article 5 ECHR (right to liberty). The court found that the derogation from Article 5 was disproportionate because the measures discriminated against foreign nationals while British nationals suspected of similar involvement faced no equivalent restriction. Lord Hoffmann controversially argued the real threat to the UK was not terrorism itself but laws of this kind. This case is a landmark in UK constitutional and human rights law.`,
  },
  {
    id: "1977-AC-105", year: 1977, title: "DPP v Morgan",
    domain: "Criminal", tags: ["rape", "consent", "honest belief", "mens rea", "sexual offences"],
    text: `Morgan invited colleagues to have sex with his wife, claiming she would pretend to resist but actually consented. The House of Lords held that if a defendant honestly believed the complainant consented, he could not be convicted of rape, even if that belief was unreasonable — because the defendant lacked the necessary mens rea. The reasonableness of the belief was relevant only as evidence of whether it was genuinely held. This controversial decision was subsequently reversed by the Sexual Offences Act 2003, which introduced a reformed consent framework requiring reasonable grounds for belief in consent, but the case remains significant in the jurisprudence of mens rea.`,
  },
  {
    id: "2001-UKHL-23", year: 2001, title: "Fairchild v Glenhaven Funeral Services Ltd",
    domain: "Tort", tags: ["causation", "mesothelioma", "asbestos", "material contribution", "multiple defendants"],
    text: `Claimants who had worked for multiple employers and been exposed to asbestos by each could not establish which employer's breach had caused their mesothelioma because of the scientific impossibility of proving which fibre triggered the disease. The House of Lords held that where multiple defendants each materially increased the risk of harm, and the claimant cannot prove which caused their injury due to limits of scientific knowledge, each defendant could be held jointly and severally liable. This represents a significant and justified departure from the traditional but-for test of causation in cases where policy demands a remedy and the breach materially contributed to the risk.`,
  },
  {
    id: "1990-AC-831", year: 1990, title: "Caparo Industries plc v Dickman",
    domain: "Tort", tags: ["duty of care", "auditors", "negligent misstatement", "three-stage test"],
    text: `Caparo acquired a company in reliance on audited accounts which proved inaccurate. The House of Lords held that auditors owed no duty of care to investors who relied on published accounts for investment decisions. The court established a three-stage test for determining when a duty of care arises: foreseeability of harm; a relationship of proximity between claimant and defendant; and whether it is fair, just and reasonable to impose a duty. The court emphasised that the test is an incremental process by analogy with established categories rather than a single general principle. Caparo remains the leading authority on the duty of care in English tort law.`,
  },
  {
    id: "2003-UKHL-17", year: 2003, title: "Lister v Hesley Hall Ltd",
    domain: "Tort", tags: ["vicarious liability", "employment", "sexual abuse", "close connection"],
    text: `A warden at a school boarding house sexually abused boys in his care. The House of Lords held the employer vicariously liable, overruling the close connection test previously applied. Their Lordships held that vicarious liability would be established where the torts were so closely connected with the employment that it would be fair and just to hold the employer liable. The fact that the warden was placed in charge of the boys and his abuse was inextricably interwoven with the carrying out of his duties was sufficient. The case significantly broadened the doctrine of vicarious liability and reshaped how courts approach employer liability for intentional wrongdoing by employees.`,
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────
function cosineSimilarity(a, b) {
  if (!a || !b || a.length !== b.length) return 0;
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-10);
}

// Route all Anthropic calls through our FastAPI proxy so the API key
// stays server-side. In dev this hits localhost:8000; in production it
// hits whatever VITE_API_URL is set to in your .env file.
const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

async function callAPI(body) {
  const res = await fetch(`${API_BASE}/api/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`);
  return res.json();
}

async function getEmbedding(text) {
  const data = await callAPI({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1000,
    system: `You are a semantic embedding engine. Given any text, output ONLY a JSON array of exactly 64 floating-point numbers between -1 and 1 that represent the semantic meaning of the text. The numbers must be deterministic for the same input and encode meaning such that similar texts produce similar vectors (high cosine similarity) and dissimilar texts produce different vectors.

Rules:
- Output ONLY the raw JSON array. No explanation, no markdown, no backticks.
- Exactly 64 numbers.
- Legal domain awareness: encode concepts like negligence, contract, criminal intent, duty of care, causation, proportionality distinctly.
- Example output format: [0.12, -0.34, 0.78, ...]`,
    messages: [{ role: "user", content: `Embed this text:\n\n${text.slice(0, 1200)}` }],
  });
  const raw = data.content?.[0]?.text || "[]";
  try { return JSON.parse(raw.replace(/```json?|```/g, "").trim()); }
  catch { return null; }
}

async function generateSummary(caseItem, query) {
  const data = await callAPI({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1000,
    system: "You are a precise legal analyst. Write concise, accurate case summaries for legal researchers. Be factual, specific, and avoid padding.",
    messages: [{
      role: "user",
      content: `Case: ${caseItem.title} (${caseItem.year})\n\nFull text:\n${caseItem.text}\n\nUser searched for: "${query}"\n\nWrite a 3-sentence summary of this case highlighting: (1) the core legal question, (2) the court's holding, (3) why it is relevant to the search query. Be precise and concise.`,
    }],
  });
  return data.content?.[0]?.text || "Summary unavailable.";
}

// ── Score bar ─────────────────────────────────────────────────────────────────
function ScoreBar({ score }) {
  const [w, setW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setW(score * 100), 80); return () => clearTimeout(t); }, [score]);
  return (
    <div className="score-wrap">
      <div className="score-bar-bg"><div className="score-bar" style={{ width: `${w}%` }} /></div>
      <span className="score-val">{score.toFixed(3)}</span>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [corpus, setCorpus] = useState([]); // {case, embedding}
  const [indexing, setIndexing] = useState(false);
  const [indexProgress, setIndexProgress] = useState(0);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState(null); // null = not searched yet
  const [queryEmbedding, setQueryEmbedding] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [summaries, setSummaries] = useState({});
  const [summaryLoading, setSummaryLoading] = useState({});
  const [status, setStatus] = useState("Indexing sample corpus…");
  const [busy, setBusy] = useState(true);
  const [activeFilters, setActiveFilters] = useState([]);
  const [uploadedCases, setUploadedCases] = useState([]);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();
  const searchRef = useRef();

  // Index sample cases on mount
  useEffect(() => {
    (async () => {
      setIndexing(true);
      const indexed = [];
      for (let i = 0; i < SAMPLE_CASES.length; i++) {
        const c = SAMPLE_CASES[i];
        setStatus(`Embedding ${i + 1}/${SAMPLE_CASES.length}: ${c.title}…`);
        setIndexProgress(Math.round((i / SAMPLE_CASES.length) * 100));
        const emb = await getEmbedding(c.title + " " + c.tags.join(" ") + " " + c.text);
        indexed.push({ case: c, embedding: emb });
      }
      setCorpus(indexed);
      setIndexing(false);
      setBusy(false);
      setIndexProgress(100);
      setStatus(`${SAMPLE_CASES.length} cases indexed — ready`);
    })();
  }, []);

  const allDomains = [...new Set([...SAMPLE_CASES, ...uploadedCases].map(c => c.domain))];

  async function handleSearch(e) {
    e?.preventDefault();
    if (!query.trim() || searching || busy) return;
    setSearching(true);
    setBusy(true);
    setStatus("Embedding query…");
    setResults(null);
    setExpanded(null);

    const qEmb = await getEmbedding(query);
    setQueryEmbedding(qEmb);
    setStatus("Computing similarity across corpus…");

    const allCorpus = [...corpus, ...uploadedCases.map(c => {
      const found = corpus.find(x => x.case.id === c.id);
      return found || { case: c, embedding: null };
    })];

    const scored = allCorpus
      .filter(item => item.embedding)
      .map(item => ({ ...item, score: cosineSimilarity(qEmb, item.embedding) }))
      .filter(item => activeFilters.length === 0 || activeFilters.includes(item.case.domain))
      .sort((a, b) => b.score - a.score);

    setResults(scored);
    setSearching(false);
    setBusy(false);
    setStatus(`${scored.length} results for "${query}"`);
  }

  async function handleSummarise(caseItem, caseId) {
    if (summaries[caseId] || summaryLoading[caseId]) return;
    setSummaryLoading(s => ({ ...s, [caseId]: true }));
    const sum = await generateSummary(caseItem, query);
    setSummaries(s => ({ ...s, [caseId]: sum }));
    setSummaryLoading(s => ({ ...s, [caseId]: false }));
  }

  async function handleFileUpload(files) {
    if (!files?.length) return;
    setBusy(true);
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("text/") && !file.name.endsWith(".txt")) continue;
      const text = await file.text();
      const lines = text.split("\n").filter(Boolean);
      const title = lines[0]?.trim() || file.name.replace(/\.[^/.]+$/, "");
      const body = lines.slice(1).join(" ").trim() || text;
      const newCase = {
        id: `USR-${Date.now()}`, year: new Date().getFullYear(),
        title, domain: "Uploaded", tags: ["user-uploaded"],
        text: body,
      };
      setStatus(`Embedding uploaded: ${title}…`);
      const emb = await getEmbedding(title + " " + body);
      setCorpus(prev => [...prev, { case: newCase, embedding: emb }]);
      setUploadedCases(prev => [...prev, newCase]);
    }
    setBusy(false);
    setStatus(`Corpus updated — ${corpus.length + 1} cases indexed`);
  }

  function toggleFilter(domain) {
    setActiveFilters(prev => prev.includes(domain) ? prev.filter(d => d !== domain) : [...prev, domain]);
  }

  const displayedResults = results
    ? (activeFilters.length > 0 ? results.filter(r => activeFilters.includes(r.case.domain)) : results)
    : null;

  return (
    <>
      <style>{CSS}</style>
      <div className="app">
        {/* ── Sidebar ── */}
        <aside className="sidebar">
          <div className="sidebar-header">
            <div className="sidebar-title">Lex<br />Semantica</div>
            <div className="sidebar-sub">Semantic Case Retrieval</div>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-label">Corpus</div>
            <div className="indexed-count">
              <span style={{ color: "#c4b89a" }}>{corpus.length}</span> cases indexed
              {indexing && <span className="spinner" style={{ marginLeft: 8 }} />}
            </div>
            {indexing && (
              <div style={{ marginTop: 8 }}>
                <div style={{ height: 2, background: "#2a2420", borderRadius: 1, overflow: "hidden", marginBottom: 4 }}>
                  <div style={{ height: "100%", width: `${indexProgress}%`, background: "#c8401a", transition: "width .3s" }} />
                </div>
                <div style={{ fontSize: 9, color: "#3a3430" }}>{status}</div>
              </div>
            )}
          </div>

          <div className="sidebar-section">
            <div className="sidebar-label">Filter by Domain</div>
            {allDomains.map(d => (
              <span key={d} className={`tag${activeFilters.includes(d) ? " active" : ""}`}
                style={{ cursor: "pointer" }} onClick={() => toggleFilter(d)}>{d}</span>
            ))}
          </div>

          <div className="sidebar-section" style={{ flex: 1, overflowY: "auto" }}>
            <div className="sidebar-label">
              {displayedResults ? `Results (${displayedResults.length})` : "Recent Cases"}
            </div>
            <div className="case-list" style={{ maxHeight: 320, overflowY: "auto" }}>
              {(displayedResults || corpus.slice(0, 8)).map((item, i) => {
                const c = item.case || item;
                const score = item.score;
                return (
                  <div key={c.id} className={`case-item${expanded === c.id ? " active" : ""}`}
                    onClick={() => setExpanded(expanded === c.id ? null : c.id)}>
                    <div className="case-item-title">{c.title}</div>
                    <div className="case-item-meta">{c.id} · {c.domain}</div>
                    {score !== undefined && (
                      <div className="case-item-score">{score.toFixed(3)}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="status-bar">
            <span className={`status-dot${busy ? " busy" : ""}`} />
            {status}
          </div>
        </aside>

        {/* ── Top bar ── */}
        <header className="topbar">
          <form className="search-wrap" onSubmit={handleSearch}>
            <input
              ref={searchRef}
              className="search-input"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search by meaning — e.g. 'employer liability for employee misconduct'"
              disabled={busy && !searching}
            />
            <button className="search-btn" type="submit" disabled={busy || !query.trim()} title="Search">
              {searching ? <span className="spinner" /> : "⌕"}
            </button>
          </form>
          <div
            style={{ fontSize: 10, color: "#a09880", whiteSpace: "nowrap", cursor: "pointer", border: "1px solid #d0c8bc", padding: "8px 12px", borderRadius: 3, transition: "all .2s" }}
            onClick={() => fileRef.current?.click()}
            title="Upload .txt case files"
          >
            + Upload
          </div>
          <input ref={fileRef} type="file" accept=".txt,text/*" multiple style={{ display: "none" }}
            onChange={e => handleFileUpload(e.target.files)} />
        </header>

        {/* ── Main content ── */}
        <main className="main">
          {/* Drag/drop zone */}
          <div
            className={`upload-zone${dragging ? " drag" : ""}`}
            style={{ marginBottom: 24, display: uploadedCases.length > 0 || dragging ? "block" : "none" }}
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={e => { e.preventDefault(); setDragging(false); handleFileUpload(e.dataTransfer.files); }}
          >
            <div className="upload-text">
              {uploadedCases.length > 0
                ? <>{uploadedCases.map(c => <span key={c.id} className="chip remove">📄 {c.title.slice(0, 30)}</span>)}</>
                : <><span>Drop .txt case files here</span> or click Upload above</>
              }
            </div>
          </div>

          {/* Drop hint when no results yet */}
          {!displayedResults && !indexing && (
            <div
              className={`upload-zone${dragging ? " drag" : ""}`}
              style={{ marginBottom: 24 }}
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={e => { e.preventDefault(); setDragging(false); handleFileUpload(e.dataTransfer.files); }}
              onClick={() => fileRef.current?.click()}
            >
              <div className="upload-text">
                Drop <span>.txt</span> case files to add to corpus, or <span>click to browse</span>
              </div>
            </div>
          )}

          {/* Active filters */}
          {activeFilters.length > 0 && (
            <div className="filter-row" style={{ marginBottom: 16 }}>
              <span style={{ fontSize: 10, color: "#a09880", marginRight: 6, alignSelf: "center" }}>Filtered:</span>
              {activeFilters.map(f => (
                <span key={f} className="filter-tag on" onClick={() => toggleFilter(f)}>{f} ×</span>
              ))}
              <span className="filter-tag" onClick={() => setActiveFilters([])} style={{ color: "#c8401a" }}>Clear all</span>
            </div>
          )}

          {/* Empty state */}
          {!displayedResults && !indexing && (
            <div className="empty-state">
              <div className="empty-icon">⚖</div>
              <div className="empty-title">Search by meaning</div>
              <div className="empty-sub">
                Type a legal concept, scenario, or question above.<br />
                The engine embeds your query and retrieves cases by semantic similarity — not keywords.
              </div>
              <div style={{ marginTop: 24, display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
                {["employer liability for employee wrongdoing", "foreseeability of harm", "intention to kill", "reliance on negligent advice"].map(s => (
                  <span key={s} style={{ fontSize: 10, color: "#a09880", border: "1px solid #ddd8d0", padding: "5px 10px", borderRadius: 2, cursor: "pointer", background: "#fff" }}
                    onClick={() => { setQuery(s); setTimeout(() => searchRef.current?.dispatchEvent(new Event("submit", { bubbles: true })), 50); }}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Indexing state */}
          {indexing && (
            <div className="empty-state">
              <div style={{ fontSize: 11, color: "#a09880" }} className="pulse">{status}</div>
            </div>
          )}

          {/* Results */}
          {displayedResults && (
            <>
              <div className="results-header">
                <span style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 20, fontWeight: 600 }}>
                  {displayedResults.length} results
                </span>
                <span className="results-count">for "{query}"</span>
              </div>

              {displayedResults.map((item, i) => {
                const c = item.case;
                const isExp = expanded === c.id;
                return (
                  <div key={c.id} className={`result-card${isExp ? " expanded" : ""}`}
                    style={{ animationDelay: `${i * 0.04}s` }}>
                    <div className="result-card-header" onClick={() => setExpanded(isExp ? null : c.id)}>
                      <div className="result-meta">
                        <span className="result-id">{c.id}</span>
                        <span className="result-year">{c.year}</span>
                        <span className="tag" style={{ marginLeft: "auto" }}>{c.domain}</span>
                      </div>
                      <div className="result-title">{c.title}</div>
                      <div style={{ marginTop: 6, display: "flex", flexWrap: "wrap", gap: 3 }}>
                        {c.tags.map(t => <span key={t} className="tag">{t}</span>)}
                      </div>
                      <ScoreBar score={item.score} />
                    </div>
                    <div className="result-excerpt">{c.text.slice(0, 180)}…</div>

                    {isExp && (
                      <div className="result-body">
                        <div className="result-body-inner">
                          <div className="full-text-label">Full case note</div>
                          <div className="full-text">{c.text}</div>

                          <div className="summary-box">
                            <div className="summary-label">
                              AI Summary
                              {summaryLoading[c.id] && <span className="spinner" />}
                            </div>
                            {summaries[c.id]
                              ? <div className="summary-text">{summaries[c.id]}</div>
                              : <div style={{ fontSize: 10, color: "#a09880" }}>
                                Generate a contextual summary relevant to your search query.
                              </div>
                            }
                            {!summaries[c.id] && (
                              <button className="summary-btn"
                                disabled={summaryLoading[c.id]}
                                onClick={() => handleSummarise(c, c.id)}>
                                {summaryLoading[c.id] ? "Generating…" : "Generate summary"}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </main>
      </div>
    </>
  );
}
