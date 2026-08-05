import re
from typing import List, Dict, Any


def analyze_local(code: str, language: str = "javascript") -> Dict[str, Any]:
    lines = code.split("\n")
    issues: List[Dict[str, Any]] = []
    refactored = list(lines)

    for idx, raw in enumerate(lines):
        line_num = idx + 1
        line = raw.strip()

        # SQL injection heuristics
        if (re.search(r"\bSELECT\b|\bINSERT\b|\bUPDATE\b|\bDELETE\b|mysqli_query", line, re.I)
                and re.search(r"\+|f\"|f'|\{\#|\" \+|\'\.|\$", line)):
            issues.append({
                "line": line_num,
                "type": "critical",
                "category": "Security (SQL Injection)",
                "title": "Critical SQL Injection Vulnerability",
                "description": "Unsanitized dynamic string interpolation detected inside SQL query string.",
                "recommendation": "Use parameterized queries or prepared statements with placeholders."
            })
            # simple refactor hint
            refactored[idx] = "    // Parameterized SQL query placeholder"

        # eval / exec
        if re.search(r"\beval\s*\(|\bexec\s*\(|\bSystem\.exec\b", line):
            issues.append({
                "line": line_num,
                "type": "critical",
                "category": "Security Risk",
                "title": "Arbitrary Code Execution via eval/exec",
                "description": "Use of eval/exec enables execution of attacker-controlled input.",
                "recommendation": "Avoid eval/exec; parse data with a safe parser or explicit API."
            })
            refactored[idx] = re.sub(r"\beval\((.*?)\)", r"JSON.parse(\1)", raw)

        # innerHTML / document.write
        if re.search(r"\.innerHTML\s*=|document\.write\s*\(", line):
            issues.append({
                "line": line_num,
                "type": "critical",
                "category": "Security (XSS)",
                "title": "Cross-Site Scripting (XSS) Hazard",
                "description": "Direct DOM insertion without sanitization.",
                "recommendation": "Use textContent or a sanitizer library like DOMPurify."
            })
            refactored[idx] = re.sub(r"\.innerHTML\s*=\s*(.*);?", ".textContent = \1;", raw)

        # hardcoded secrets
        if re.search(r"(api[_-]?key|secret|password|auth[_-]?token)\s*=\s*['\"]([A-Za-z0-9_\-]{8,})['\"]", line, re.I):
            issues.append({
                "line": line_num,
                "type": "high",
                "category": "Security Risk",
                "title": "Hardcoded Secret / Password",
                "description": "Credential hardcoded directly into source code.",
                "recommendation": "Load credentials from environment variables or a secrets manager."
            })

        # weak hashing
        if re.search(r"\b(md5|sha1)\b", line, re.I):
            issues.append({
                "line": line_num,
                "type": "warning",
                "category": "Cryptography Security",
                "title": "Weak Hashing Algorithm",
                "description": "MD5/SHA1 are cryptographically broken.",
                "recommendation": "Use bcrypt, Argon2, or SHA256/SHA512 with proper salts."
            })

        # command execution patterns
        if re.search(r"\bsubprocess\.|\bsystem\(|`.+`|shell_exec\(|popen\(|ProcessBuilder", line):
            issues.append({
                "line": line_num,
                "type": "critical",
                "category": "Security (Command Injection)",
                "title": "OS Command Injection Risk",
                "description": "Calling shell commands with untrusted input may allow arbitrary command execution.",
                "recommendation": "Use explicit argument lists and avoid shell=True / backticks."
            })

        # insecure deserialization
        if re.search(r"\bpickle\.loads\b|BinaryFormatter|ObjectInputStream", line):
            issues.append({
                "line": line_num,
                "type": "critical",
                "category": "Security (Deserialization)",
                "title": "Insecure Object Deserialization",
                "description": "Deserializing untrusted data can lead to RCE.",
                "recommendation": "Use safe formats (JSON) and avoid native binary deserializers for untrusted input."
            })

        # shell variable unquoted
        if language in ("bash", "shell") and re.search(r"\$[A-Za-z0-9_]+", line) and '"$' not in line:
            issues.append({
                "line": line_num,
                "type": "high",
                "category": "Shell Injection / Word Splitting",
                "title": "Unquoted Shell Variable Expansion",
                "description": "Unquoted variables may lead to word splitting and globbing.",
                "recommendation": "Double-quote variables: \"$VAR\"."
            })
            refactored[idx] = re.sub(r"\$([A-Za-z0-9_]+)", r'"\1"', raw)

    # basic metrics
    cyclomatic = max(1, len(re.findall(r"\b(if|else|while|for|switch|case|catch|&&|\|\||elif|elseif)\b", code)) + 1)
    total_lines = len(lines)
    critical_count = len([i for i in issues if i["type"] == "critical"]) if issues else 0
    warning_count = len([i for i in issues if i["type"] in ("warning", "high")]) if issues else 0

    quality = max(15, 100 - (critical_count * 25) - (warning_count * 10) - max(0, cyclomatic - 5) * 3)
    quality = min(100, round(quality))

    security_grade = "A"
    if critical_count > 0:
        security_grade = "F"
    elif warning_count > 2:
        security_grade = "C"
    elif warning_count > 0:
        security_grade = "B"

    summary = generate_summary(issues, quality, security_grade, cyclomatic)
    unit_tests = generate_unit_tests(code, language)

    return {
        "qualityScore": quality,
        "securityGrade": security_grade,
        "cyclomaticComplexity": cyclomatic,
        "readabilityScore": min(98, max(40, round(100 - total_lines * 0.4 - cyclomatic * 1.8))),
        "maintainabilityIndex": round(max(20, 100 - (cyclomatic * 3.5 + (len(issues) if issues else 0) * 4.5))),
        "performanceScore": round(max(30, 95 - (len(issues) if issues else 0) * 7)),
        "issues": issues,
        "summary": summary,
        "refactoredCode": "\n".join(refactored),
        "unitTests": unit_tests,
    }


def generate_summary(issues: List[Dict[str, Any]], score: int, security_grade: str, complexity: int) -> str:
    if not issues:
        return f"The code passed all security and quality checks with a high Quality Score of {score}/100. Cyclomatic complexity is optimal ({complexity})."
    criticals = len([i for i in issues if i["type"] == "critical"]) if issues else 0
    warnings = len([i for i in issues if i["type"] in ("warning", "high")]) if issues else 0
    return f"Analysis completed with Quality Score {score}/100 (Security Grade: {security_grade}). Identified {criticals} critical security vulnerabilities and {warnings} warnings/anti-patterns. Cyclomatic complexity is {complexity}."


def generate_unit_tests(code: str, language: str) -> str:
    lang = (language or "").lower()
    if lang == "python":
        return "import pytest\n\ndef test_placeholder():\n    assert True"
    if lang in ("javascript", "typescript"):
        return "describe(\"Automated Unit Tests\", () => {\n  test(\"placeholder\", () => { expect(true).toBe(true); });\n});"
    return f"// Automated Unit Test Suite for {language.upper()}\n// Placeholder tests - replace with real assertions."


if __name__ == "__main__":
    # quick local test
    sample = """def f(x):\n    return eval(x)"""
    print(analyze_local(sample, "python"))
