/**
 * Interactive Visual Diff Engine
 * Computes line-by-line diffs between original and AI refactored code
 */

class CodeDiffViewer {
  static computeDiff(originalText, refactoredText) {
    const origLines = originalText.split("\n");
    const refLines = refactoredText.split("\n");

    const diffResult = [];
    const maxLines = Math.max(origLines.length, refLines.length);

    for (let i = 0; i < maxLines; i++) {
      const orig = origLines[i];
      const ref = refLines[i];

      if (orig === ref) {
        diffResult.push({
          type: "unchanged",
          lineNumOrig: i + 1,
          lineNumRef: i + 1,
          origContent: orig,
          refContent: ref
        });
      } else if (orig !== undefined && ref !== undefined) {
        diffResult.push({
          type: "modified",
          lineNumOrig: i + 1,
          lineNumRef: i + 1,
          origContent: orig,
          refContent: ref
        });
      } else if (orig !== undefined && ref === undefined) {
        diffResult.push({
          type: "removed",
          lineNumOrig: i + 1,
          lineNumRef: null,
          origContent: orig,
          refContent: ""
        });
      } else if (orig === undefined && ref !== undefined) {
        diffResult.push({
          type: "added",
          lineNumOrig: null,
          lineNumRef: i + 1,
          origContent: "",
          refContent: ref
        });
      }
    }

    return diffResult;
  }

  static renderSideBySideHTML(diffResult) {
    let origHtml = '<div class="diff-pane orig-pane">';
    let refHtml = '<div class="diff-pane ref-pane">';

    diffResult.forEach(item => {
      if (item.type === "unchanged") {
        origHtml += `<div class="diff-line"><span class="line-num">${item.lineNumOrig}</span><span class="line-code">${this.escapeHtml(item.origContent)}</span></div>`;
        refHtml += `<div class="diff-line"><span class="line-num">${item.lineNumRef}</span><span class="line-code">${this.escapeHtml(item.refContent)}</span></div>`;
      } else if (item.type === "modified") {
        origHtml += `<div class="diff-line line-removed"><span class="line-num">${item.lineNumOrig}</span><span class="line-code">- ${this.escapeHtml(item.origContent)}</span></div>`;
        refHtml += `<div class="diff-line line-added"><span class="line-num">${item.lineNumRef}</span><span class="line-code">+ ${this.escapeHtml(item.refContent)}</span></div>`;
      } else if (item.type === "removed") {
        origHtml += `<div class="diff-line line-removed"><span class="line-num">${item.lineNumOrig}</span><span class="line-code">- ${this.escapeHtml(item.origContent)}</span></div>`;
        refHtml += `<div class="diff-line line-empty"><span class="line-num"></span><span class="line-code"></span></div>`;
      } else if (item.type === "added") {
        origHtml += `<div class="diff-line line-empty"><span class="line-num"></span><span class="line-code"></span></div>`;
        refHtml += `<div class="diff-line line-added"><span class="line-num">${item.lineNumRef}</span><span class="line-code">+ ${this.escapeHtml(item.refContent)}</span></div>`;
      }
    });

    origHtml += '</div>';
    refHtml += '</div>';

    return `<div class="diff-split-container">${origHtml}${refHtml}</div>`;
  }

  static escapeHtml(text) {
    if (!text) return "";
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
}

window.CodeDiffViewer = CodeDiffViewer;
