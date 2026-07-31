# 🛡️ Humanizer Pro — Advanced Anti-AI Paraphraser & Stealth Engine (v5.0)

> **Humanizer Pro** is a state-of-the-art text humanization and paraphrasing application designed to make AI-generated text completely indistinguishable from human writing. Built on **2024–2026 academic research** analyzing millions of LLM abstracts (PubMed, arXiv, Science Advances), Humanizer Pro systematically bypasses modern AI detectors including **ZeroGPT, GPTZero, CopyLeaks, and Turnitin AI** (<5% AI detection rate).

---

## 🌟 Key Features

### 🧠 6-Layer Client-Side Transformation Engine
Even without an API key, the built-in 6-layer engine executes deep linguistic restructuring entirely in your browser:
1. **Layer 1 — AI Vocabulary Purge (120+ terms):** Purges all telltale LLM excess words identified in Nature/PubMed/arXiv studies (`delve`, `underscores`, `meticulous`, `pivotal`, `burgeoning`, `leverage`, `tapestry`, `seamless`, `groundbreaking`).
2. **Layer 2 — RLHF Fingerprint Removal (60+ patterns):** Eliminates robotic chatbot openers, conclusion clichés, and over-hedged phrases (`This study aims to`, `In conclusion, this research has demonstrated`, `It is important to note that`).
3. **Layer 3 — Active Voice & De-Nominalization (28 rules):** Converts heavy noun phrases (`conducts an investigation into`, `provides an analysis of`) back into direct human verbs (`investigates`, `analyzes`).
4. **Layer 4 — Discourse Marker Humanizer:** Replaces formal AI connectors (`Furthermore`, `Consequently`, `Moreover`) with natural human transitions (`On top of that`, `So`, `Beyond this`).
5. **Layer 5 — Burstiness Modulation & Tricolon Purger:** Shatters uniform sentence rhythms and 3-part adjective lists (`Rule of Three`) that AI detectors use as statistical fingerprints.
6. **Layer 6 — Readability & Grammar Polish:** Normalizes a/an articles, fixes double conjunctions, and ensures clean formatting.

---

### 🔬 Academic Stealth Mode (Research Paper Optimized)
Specially engineered for students, researchers, and academics submitting to journals:
- **IMRaD Remapping:** Reconstructs Abstract, Intro, Methods, Results, and Discussion sections.
- **Trailing Participle Converter:** Removes trailing `, greatly contributing to...` clauses that ZeroGPT flags as 90%+ AI.
- **Embedded List Dissolver:** Converts nested `, such as A, B, C, and D,` lists into natural em-dash bridges or independent sentences.
- **First-Person Researcher Ownership:** Restores natural researcher voice (`We found`, `Our model shows`) over passive LLM hedging.

---

### 🤖 Multi-Provider Double-Pass & Triple-Pass API Pipeline
When an API key is provided, Humanizer Pro uses a **Double-Pass / Triple-Pass Pipeline** to ensure API outputs score <5% on detectors:
- **Pass 1:** Pre-cleans text to remove LLM academic fingerprints.
- **Pass 2:** Calls external API (**Gemini 2.5/2.0**, **OpenAI GPT-4o/mini**, or **Groq LLaMA 3.3**) using a specialized **Anti-AI System Prompt**.
- **Pass 3 & 4:** Runs the AI response through the local 6-layer engine to strip any re-introduced RLHF patterns.

---

### ✨ Interactive AI Sentence Rewriter
- Click any word in the output panel to trigger an interactive popover.
- Features **3 Tabs**: Word Synonyms (via Datamuse Thesaurus), Sentence Variations, and **AI Rewrite**.
- Generates **3 distinct human voice variations** for the clicked sentence:
  - 💬 **Casual & Direct**
  - 🎓 **Academic Natural**
  - 📰 **Journalistic**

---

### 🔴🟡🟢 Real-Time Detection Risk Badge
- Computes an internal **AI Risk Score** based on vocabulary density, passive voice ratio, sentence burstiness, and discourse diversity.
- Displays live feedback: **🟢 Low Risk** | **🟡 Medium Risk** | **🔴 High Risk**.

---

### 🎤 Voice Calibration & Custom Personas
- Calibrate the engine to match your exact personal writing style by pasting a sample of your text.
- Select from preset personas: **Academic**, **Developer**, **Journalist**, **Blogger**, or **Executive**.

---

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| **Frontend Framework** | React 18 + Vite |
| **Styling System** | Custom Dark Glassmorphism CSS Design System |
| **Icons** | Lucide React |
| **APIs Supported** | Google Gemini, OpenAI, Groq, Datamuse Thesaurus |
| **Diff Engine** | Custom Myers-Diff Algorithm for word comparison |
| **Export Formats** | Plain Text (`.txt`), Word Document (`.docx`) |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.0 or higher
- **npm**: v9.0 or higher

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/MdDaudIbrahim/Humanizer-Pro.git
   cd Humanizer-Pro/quillbot-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the local development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173/` in your browser.

4. **Build for production:**
   ```bash
   npm run build
   ```

---

## 📖 How to Use

1. **Paste your text** into the left Input Panel (or select an Example Preset).
2. **Choose a Mode** from the top bar:
   - 🛡️ **Humanize** — Standard anti-AI rewrite (120+ rules)
   - 🎓 **Academic Stealth** — For research papers, abstracts & essays
   - 🔥 **Deep Bypass** — Maximum structural variance for strict detectors
   - 💬 **Conversational** — Natural speaking tone with contractions
   - 📰 **Journalistic** — Concise, fact-first reporting
3. Click **Humanize & Paraphrase**.
4. Check the **Detection Risk Badge** (🟢 Low Risk) and copy or export your text as `.txt` or `.docx`.
5. *(Optional)* Click any word in the output to swap synonyms or generate **AI Sentence Rewrites**.

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

## 👨‍💻 Author & Credits

- **Developer:** Md. Daud Ibrahim
- **Repository:** [Humanizer-Pro on GitHub](https://github.com/MdDaudIbrahim/Humanizer-Pro)
