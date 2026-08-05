# 🤖 Universal AI Code Reviewer

An intelligent, web-based **AI Code Reviewer** and **Security Auditor** supporting 15+ programming languages. It provides automated line-by-line security scanning, code quality health scorecards, visual refactoring diffs, automated unit test generation, and optional Gemini API integration.

![AI Code Reviewer Banner](https://img.shields.io/badge/AI--Powered-Code%20Reviewer-indigo?style=for-the-badge&logo=openai)
![License](https://img.shields.io/badge/License-MIT-emerald?style=for-the-badge)
![Languages](https://img.shields.io/badge/Languages-15%2B%20Supported-cyan?style=for-the-badge)

---

## ✨ Features

- 🛡️ **OWASP Top 10 Security Scanner**: Automatically detects SQL Injection, Cross-Site Scripting (XSS), arbitrary code execution via `eval()`, hardcoded API secrets, weak cryptographic hashes (`MD5`/`SHA1`), and remote file inclusions.
- ⚡ **Visual Refactoring Diff Viewer**: Side-by-side split diff highlighting additions (`+`) and deletions (`-`) with one-click **"Apply Refactored Fix"**.
- 🧪 **Automated Unit Test Generator**: Generates unit test suites for Python (*PyTest*), JavaScript (*Jest*), C++, Java, PHP, Ruby, and C#.
- 📊 **Code Health Scorecard**: Interactive circular SVG meter calculating Quality Index (0-100), Security Grade (A-F), Cyclomatic Complexity, Readability, Maintainability Index, and Performance.
- 🎯 **Line-by-Line Annotations & Jump Navigation**: Click any issue card to jump directly to and highlight the exact line in the editor.
- 🔌 **Dual AI Engine**: Offline Heuristic Rule Parser + Optional Live Gemini API Key Integration.
- 📥 **Export Reports**: One-click download of complete code review reports in Markdown (`.md`).

---

## 🌍 Supported Programming Languages

- 🐍 **Python**
- 🟨 **JavaScript / Node.js**
- 🔷 **TypeScript**
- ⚙️ **C++ / C**
- ☕ **Java**
- 🐹 **Go**
- 🦀 **Rust**
- 🟣 **C# (.NET)**
- 🐘 **PHP**
- 💎 **Ruby**
- 🍎 **Swift**
- 🎯 **Kotlin**
- 🗄️ **SQL**
- 🐚 **Shell / Bash**
- 🌐 **HTML / CSS**

---

## 🚀 Quick Start

1. Clone or download this repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/ai-code-reviewer.git
   cd ai-code-reviewer
   ```
2. Open `index.html` directly in your browser:
   ```bash
   # On macOS
   open index.html
   
   # On Windows
   start index.html
   
   # On Linux
   xdg-open index.html
   ```
3. *(Optional)* Run a local HTTP server:
   ```bash
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000`.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

## 🔧 Python Backend (Optional)

This repository includes a small Flask backend that exposes an `/api/analyze` endpoint and can serve the static frontend.

Run the backend (requires Python 3.8+):

```bash
python -m venv .venv
source .venv/bin/activate   # or `.venv\Scripts\activate` on Windows
pip install -r requirements.txt
python backend/app.py
```

Then open http://localhost:8000 in your browser. The frontend will call `/api/analyze` for heuristic analysis, with a client-side fallback if the backend is not reachable.

