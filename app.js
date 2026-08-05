/**
 * AI Code Reviewer - Main Application Controller
 */

document.addEventListener("DOMContentLoaded", () => {
  // UI Elements
  const codeEditor = document.getElementById("codeEditor");
  const lineNumbers = document.getElementById("lineNumbers");
  const languageSelect = document.getElementById("languageSelect");
  const presetSelect = document.getElementById("presetSelect");
  const analyzeBtn = document.getElementById("analyzeBtn");
  const applyFixBtn = document.getElementById("applyFixBtn");
  const exportReportBtn = document.getElementById("exportReportBtn");
  const fileUpload = document.getElementById("fileUpload");

  // Filter Buttons
  const filterAllBtn = document.getElementById("filterAllBtn");
  const filterCriticalBtn = document.getElementById("filterCriticalBtn");
  const filterSecurityBtn = document.getElementById("filterSecurityBtn");

  // Tab View Controls
  const tabEditorBtn = document.getElementById("tabEditorBtn");
  const tabDiffBtn = document.getElementById("tabDiffBtn");
  const tabSecurityBtn = document.getElementById("tabSecurityBtn");
  const tabUnitTestBtn = document.getElementById("tabUnitTestBtn");
  
  const editorView = document.getElementById("editorView");
  const diffView = document.getElementById("diffView");
  const securityView = document.getElementById("securityView");
  const unitTestView = document.getElementById("unitTestView");

  // Output Elements
  const qualityScoreValue = document.getElementById("qualityScoreValue");
  const scoreRingCircle = document.getElementById("scoreRingCircle");
  const securityGradeBadge = document.getElementById("securityGradeBadge");
  const complexityVal = document.getElementById("complexityVal");
  const readabilityVal = document.getElementById("readabilityVal");
  const maintainabilityVal = document.getElementById("maintainabilityVal");
  const performanceVal = document.getElementById("performanceVal");
  const reviewSummaryText = document.getElementById("reviewSummaryText");
  const issuesList = document.getElementById("issuesList");
  const diffContainer = document.getElementById("diffContainer");
  const securityReportContainer = document.getElementById("securityReportContainer");
  const unitTestCodeArea = document.getElementById("unitTestCodeArea");

  // Settings Modal Elements
  const settingsModal = document.getElementById("settingsModal");
  const openSettingsBtn = document.getElementById("openSettingsBtn");
  const closeSettingsBtn = document.getElementById("closeSettingsBtn");
  const apiKeyInput = document.getElementById("apiKeyInput");
  const saveApiKeyBtn = document.getElementById("saveApiKeyBtn");

  // Chat Assistant Elements
  const chatInput = document.getElementById("chatInput");
  const sendChatBtn = document.getElementById("sendChatBtn");
  const chatMessages = document.getElementById("chatMessages");

  // State
  let currentAnalysis = null;
  let activeFilter = "all";

  // Safely initialize API Key input
  if (apiKeyInput && window.codeAnalyzer) {
    apiKeyInput.value = window.codeAnalyzer.getApiKey() || "";
  }

  // Populate Presets Dropdown
  function populatePresets() {
    if (typeof CODE_PRESETS === "undefined" || !presetSelect) return;
    presetSelect.innerHTML = '<option value="" disabled selected>-- Select Vulnerable Code Sample --</option>';
    for (const [key, preset] of Object.entries(CODE_PRESETS)) {
      const opt = document.createElement("option");
      opt.value = key;
      opt.textContent = preset.name;
      presetSelect.appendChild(opt);
    }
  }

  populatePresets();

  // Sync Line Numbers with Code Editor
  function updateLineNumbers() {
    if (!codeEditor || !lineNumbers) return;
    const lines = codeEditor.value.split("\n").length;
    let lineNumsHtml = "";
    for (let i = 1; i <= lines; i++) {
      let badge = "";
      if (currentAnalysis && currentAnalysis.issues) {
        const issue = currentAnalysis.issues.find(iss => iss.line === i);
        if (issue) {
          const badgeClass = issue.type === "critical" ? "badge-critical" : issue.type === "high" ? "badge-high" : "badge-warning";
          badge = `<span class="line-badge ${badgeClass}" title="${issue.title}">!</span>`;
        }
      }
      lineNumsHtml += `<div class="line-num-item" data-line="${i}">${i}${badge}</div>`;
    }
    lineNumbers.innerHTML = lineNumsHtml;
  }

  if (codeEditor) {
    codeEditor.addEventListener("input", updateLineNumbers);
    codeEditor.addEventListener("scroll", () => {
      if (lineNumbers) lineNumbers.scrollTop = codeEditor.scrollTop;
    });
  }

  // Preset Selection Event
  if (presetSelect) {
    presetSelect.addEventListener("change", (e) => {
      const key = e.target.value;
      if (key && typeof CODE_PRESETS !== "undefined" && CODE_PRESETS[key]) {
        const preset = CODE_PRESETS[key];
        codeEditor.value = preset.code;
        languageSelect.value = preset.language;
        updateLineNumbers();
        triggerAnalysis();
      }
    });
  }

  // Language Select Event
  if (languageSelect) {
    languageSelect.addEventListener("change", () => {
      updateLineNumbers();
    });
  }

  // File Upload Event
  if (fileUpload) {
    fileUpload.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          codeEditor.value = event.target.result;
          updateLineNumbers();
          triggerAnalysis();
        };
        reader.readAsText(file);
      }
    });
  }

  // Run Analysis Button Event
  if (analyzeBtn) {
    analyzeBtn.addEventListener("click", triggerAnalysis);
  }

  async function triggerAnalysis() {
    if (!codeEditor) return;
    const code = codeEditor.value;
    const language = languageSelect ? languageSelect.value : "python";

    if (!code || code.trim() === "") {
      alert("Please enter code or select a preset snippet.");
      return;
    }

    // UI Loading state
    if (analyzeBtn) {
      analyzeBtn.disabled = true;
      analyzeBtn.innerHTML = `<span class="spinner"></span> Analyzing...`;
    }

    try {
      // Try backend analyze endpoint first
      try {
        const resp = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, language })
        });

        if (!resp.ok) throw new Error(`Server responded ${resp.status}`);
        const data = await resp.json();
        if (data && !data.error) {
          currentAnalysis = data;
        } else {
          throw new Error(data && data.error ? data.error : 'Empty response from server');
        }
      } catch (backendErr) {
        // Fallback to client-side analyzer if backend is unavailable
        console.warn('Backend analyze failed, falling back to client analyzer', backendErr);
        if (window.codeAnalyzer && typeof window.codeAnalyzer.analyze === 'function') {
          currentAnalysis = await window.codeAnalyzer.analyze(code, language);
        } else {
          throw backendErr;
        }
      }

      renderResults(currentAnalysis);
      updateLineNumbers();
    } catch (err) {
      console.error('Analysis Error:', err);
      alert('Error analyzing code: ' + (err.message || err));
    } finally {
      if (analyzeBtn) {
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/><path d="M12 8v4l3 3"/></svg> Analyze Code`;
      }
    }
    } finally {
      if (analyzeBtn) {
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/><path d="M12 8v4l3 3"/></svg> Analyze Code`;
      }
    }
  }

  function renderResults(res) {
    if (!res) return;

    // 1. Update Scorecard
    if (qualityScoreValue) qualityScoreValue.textContent = res.qualityScore;
    
    // Update Score Circle Progress (Circumference ~239 for r=38)
    if (scoreRingCircle) {
      const circumference = 239;
      const offset = circumference - (circumference * res.qualityScore) / 100;
      scoreRingCircle.style.strokeDashoffset = offset;
      
      if (res.qualityScore >= 80) {
        scoreRingCircle.style.stroke = "#10b981"; // Emerald
      } else if (res.qualityScore >= 60) {
        scoreRingCircle.style.stroke = "#f59e0b"; // Amber
      try {
        // Try backend analyze endpoint first
        try {
          const resp = await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code, language })
          });

          if (!resp.ok) throw new Error(`Server responded ${resp.status}`);
          const data = await resp.json();
          if (data && !data.error) {
            currentAnalysis = data;
          } else {
            throw new Error(data && data.error ? data.error : 'Empty response from server');
          }
        } catch (backendErr) {
          // Fallback to client-side analyzer if backend is unavailable
          console.warn('Backend analyze failed, falling back to client analyzer', backendErr);
          if (window.codeAnalyzer && typeof window.codeAnalyzer.analyze === 'function') {
            currentAnalysis = await window.codeAnalyzer.analyze(code, language);
          } else {
            throw backendErr;
          }
        }

        renderResults(currentAnalysis);
        updateLineNumbers();
      } catch (err) {
        console.error('Analysis Error:', err);
        alert('Error analyzing code: ' + (err.message || err));
      } finally {
        if (analyzeBtn) {
          analyzeBtn.disabled = false;
          analyzeBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/><path d="M12 8v4l3 3"/></svg> Analyze Code`;
        }
      }
    if (readabilityVal) readabilityVal.textContent = `${res.readabilityScore}%`;
    if (maintainabilityVal) maintainabilityVal.textContent = `${res.maintainabilityIndex}%`;
    if (performanceVal) performanceVal.textContent = `${res.performanceScore}%`;

    if (reviewSummaryText) reviewSummaryText.textContent = res.summary;

    // 2. Render Filtered Line-by-Line Issues List
    renderIssuesList(res.issues || []);

    // 3. Render Visual Diff
    if (diffContainer && window.CodeDiffViewer) {
      const diffResult = window.CodeDiffViewer.computeDiff(codeEditor.value, res.refactoredCode);
      diffContainer.innerHTML = window.CodeDiffViewer.renderSideBySideHTML(diffResult);
    }

    // 4. Render Security Audit Details
    renderSecurityReport(res);

    // 5. Render Unit Tests
    if (unitTestCodeArea && res.unitTests) {
      unitTestCodeArea.value = res.unitTests;
    }
  }

  function renderIssuesList(issues) {
    if (!issuesList) return;

    let filtered = issues;
    if (activeFilter === "critical") {
      filtered = issues.filter(i => i.type === "critical");
    } else if (activeFilter === "security") {
      filtered = issues.filter(i => i.category.toLowerCase().includes("security"));
    }

    if (filtered.length === 0) {
      issuesList.innerHTML = `
        <div class="empty-issues">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          <h4>No Issues Found</h4>
          <p>Your code passed all checks for this severity filter.</p>
        </div>
      `;
      return;
    }

    issuesList.innerHTML = filtered.map(iss => `
      <div class="issue-card issue-${iss.type}" onclick="scrollToLine(${iss.line})">
        <div class="issue-header">
          <span class="issue-line">Line ${iss.line}</span>
          <span class="issue-badge badge-${iss.type}">${iss.type.toUpperCase()}</span>
          <span class="issue-category">${iss.category}</span>
        </div>
        <h4 class="issue-title">${iss.title}</h4>
        <p class="issue-desc">${iss.description}</p>
        <div class="issue-fix">
          <strong>Fix Recommendation:</strong> ${iss.recommendation}
        </div>
      </div>
    `).join("");
  }

  window.scrollToLine = function(lineNum) {
    switchTab("editor");
    if (!codeEditor) return;
    const lineHeight = 24;
    codeEditor.scrollTop = (lineNum - 1) * lineHeight;
    
    const lineEl = lineNumbers ? lineNumbers.querySelector(`[data-line="${lineNum}"]`) : null;
    if (lineEl) {
      lineEl.style.backgroundColor = "rgba(99, 102, 241, 0.4)";
      setTimeout(() => lineEl.style.backgroundColor = "transparent", 2000);
    }
  };

  // Severity Filter Listeners
  if (filterAllBtn) filterAllBtn.addEventListener("click", () => setFilter("all"));
  if (filterCriticalBtn) filterCriticalBtn.addEventListener("click", () => setFilter("critical"));
  if (filterSecurityBtn) filterSecurityBtn.addEventListener("click", () => setFilter("security"));

  function setFilter(filter) {
    activeFilter = filter;
    [filterAllBtn, filterCriticalBtn, filterSecurityBtn].forEach(btn => {
      if (btn) btn.classList.remove("active");
    });
    if (filter === "all" && filterAllBtn) filterAllBtn.classList.add("active");
    if (filter === "critical" && filterCriticalBtn) filterCriticalBtn.classList.add("active");
    if (filter === "security" && filterSecurityBtn) filterSecurityBtn.classList.add("active");

    if (currentAnalysis) renderIssuesList(currentAnalysis.issues || []);
  }

  function renderSecurityReport(res) {
    if (!securityReportContainer) return;
    const securityIssues = (res.issues || []).filter(i => i.category.toLowerCase().includes("security") || i.type === "critical");
    
    if (securityIssues.length === 0) {
      securityReportContainer.innerHTML = `
        <div class="sec-pass">
          <h3 style="color:#10b981; margin-bottom:0.5rem;">🛡️ OWASP Security Audit Passed</h3>
          <p style="color:var(--text-muted); font-size:0.9rem;">No injection vulnerabilities, hardcoded secrets, weak cryptographic hashes, or unhandled exceptions were detected.</p>
        </div>
      `;
      return;
    }

    securityReportContainer.innerHTML = `
      <div class="sec-summary">
        <h3 style="color:#ef4444; margin-bottom:0.5rem;">🛡️ Security Vulnerabilities (${securityIssues.length})</h3>
        <p style="color:var(--text-muted); font-size:0.85rem;">Review remediations below to eliminate high-risk exposure.</p>
      </div>
      <div class="sec-vulnerabilities" style="display:flex; flex-direction:column; gap:1rem; margin-top:1rem;">
        ${securityIssues.map(sec => `
          <div class="sec-card sec-${sec.type}">
            <div class="sec-title-row">
              <span class="issue-badge badge-${sec.type}">${sec.type.toUpperCase()}</span>
              <h4>${sec.title} (Line ${sec.line})</h4>
            </div>
            <p style="font-size:0.85rem; color:var(--text-muted); margin:0.4rem 0;">${sec.description}</p>
            <div class="sec-remediation" style="background:rgba(239, 68, 68, 0.1); padding:0.6rem; border-radius:6px; font-size:0.8rem; color:#fca5a5;">
              <strong>Remediation Strategy:</strong> ${sec.recommendation}
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  // Apply Refactored Code Button
  if (applyFixBtn) {
    applyFixBtn.addEventListener("click", () => {
      if (currentAnalysis && currentAnalysis.refactoredCode) {
        codeEditor.value = currentAnalysis.refactoredCode;
        updateLineNumbers();
        triggerAnalysis();
        switchTab("editor");
        alert("✨ Refactored code applied successfully!");
      }
    });
  }

  // Export Report Button
  if (exportReportBtn) {
    exportReportBtn.addEventListener("click", () => {
      if (!currentAnalysis) {
        alert("Please run an analysis before exporting a report.");
        return;
      }

      const reportMarkdown = `# AI Code Review Report
Language: ${languageSelect ? languageSelect.value.toUpperCase() : "CODE"}
Generated At: ${new Date().toLocaleString()}

## Executive Summary
- Quality Score: ${currentAnalysis.qualityScore} / 100
- Security Grade: ${currentAnalysis.securityGrade}
- Cyclomatic Complexity: ${currentAnalysis.cyclomaticComplexity}
- Maintainability Index: ${currentAnalysis.maintainabilityIndex}%
- Readability Score: ${currentAnalysis.readabilityScore}%
- Performance Score: ${currentAnalysis.performanceScore}%

Overview: ${currentAnalysis.summary}

## Detailed Issues (${currentAnalysis.issues.length})
${currentAnalysis.issues.map(iss => `
### Line ${iss.line}: ${iss.title} [${iss.type.toUpperCase()}]
- Category: ${iss.category}
- Description: ${iss.description}
- Recommendation: ${iss.recommendation}
`).join("\n")}

## Original Code
\`\`\`${languageSelect ? languageSelect.value : ""}
${codeEditor ? codeEditor.value : ""}
\`\`\`

## Refactored Code
\`\`\`${languageSelect ? languageSelect.value : ""}
${currentAnalysis.refactoredCode}
\`\`\`
`;

      const blob = new Blob([reportMarkdown], { type: "text/markdown" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `code_review_report_${Date.now()}.md`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  // Tab View Switcher
  if (tabEditorBtn) tabEditorBtn.addEventListener("click", () => switchTab("editor"));
  if (tabDiffBtn) tabDiffBtn.addEventListener("click", () => switchTab("diff"));
  if (tabSecurityBtn) tabSecurityBtn.addEventListener("click", () => switchTab("security"));
  if (tabUnitTestBtn) tabUnitTestBtn.addEventListener("click", () => switchTab("unitTest"));

  function switchTab(tab) {
    if (tabEditorBtn) tabEditorBtn.classList.toggle("active", tab === "editor");
    if (tabDiffBtn) tabDiffBtn.classList.toggle("active", tab === "diff");
    if (tabSecurityBtn) tabSecurityBtn.classList.toggle("active", tab === "security");
    if (tabUnitTestBtn) tabUnitTestBtn.classList.toggle("active", tab === "unitTest");

    if (editorView) editorView.style.display = tab === "editor" ? "flex" : "none";
    if (diffView) diffView.style.display = tab === "diff" ? "flex" : "none";
    if (securityView) securityView.style.display = tab === "security" ? "flex" : "none";
    if (unitTestView) unitTestView.style.display = tab === "unitTest" ? "flex" : "none";
  }

  // Settings Modal Controls
  if (openSettingsBtn && settingsModal) openSettingsBtn.addEventListener("click", () => settingsModal.style.display = "flex");
  if (closeSettingsBtn && settingsModal) closeSettingsBtn.addEventListener("click", () => settingsModal.style.display = "none");
  if (saveApiKeyBtn && settingsModal) {
    saveApiKeyBtn.addEventListener("click", () => {
      const key = apiKeyInput ? apiKeyInput.value.trim() : "";
      if (window.codeAnalyzer) window.codeAnalyzer.setApiKey(key);
      settingsModal.style.display = "none";
      alert(key ? "Gemini API Key saved successfully!" : "Gemini API key cleared. Using local smart engine.");
    });
  }

  // Chat Assistant Interaction
  if (sendChatBtn) sendChatBtn.addEventListener("click", handleChatSend);
  if (chatInput) {
    chatInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") handleChatSend();
    });
  }

  function handleChatSend() {
    if (!chatInput) return;
    const text = chatInput.value.trim();
    if (!text) return;

    appendChatMessage("user", text);
    chatInput.value = "";

    setTimeout(() => {
      let aiReply = "I have reviewed your request regarding the current code.";
      const queryLower = text.toLowerCase();
      
      if (queryLower.includes("unit test") || queryLower.includes("pytest") || queryLower.includes("jest")) {
        aiReply = `You can click the **"Generated Unit Tests"** tab above to view and copy auto-generated test assertions for your code!`;
      } else if (queryLower.includes("security") || queryLower.includes("sql") || queryLower.includes("xss")) {
        aiReply = `Security Tip: Parameterize database inputs, sanitize user strings before rendering into the DOM, and avoid raw pointers or unclosed streams.`;
      } else if (queryLower.includes("refactor") || queryLower.includes("fix")) {
        aiReply = `Click **"✨ Apply Refactored Fix"** at the top left to instantly update your code editor with the clean production-ready version!`;
      } else {
        aiReply = `Current Cyclomatic Complexity is ${currentAnalysis ? currentAnalysis.cyclomaticComplexity : "N/A"}. I recommend modularizing long functions to keep maintainability above 80%.`;
      }

      appendChatMessage("assistant", aiReply);
    }, 500);
  }

  function appendChatMessage(sender, text) {
    if (!chatMessages) return;
    const msgDiv = document.createElement("div");
    msgDiv.className = `chat-msg msg-${sender}`;
    msgDiv.innerHTML = `
      <div class="msg-author">${sender === "user" ? "You" : "AI Reviewer"}</div>
      <div class="msg-body">${text.replace(/\n/g, "<br>")}</div>
    `;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  // Load Initial Default Preset
  if (presetSelect && presetSelect.options.length > 1) {
    presetSelect.selectedIndex = 1;
    presetSelect.dispatchEvent(new Event("change"));
  }
});
