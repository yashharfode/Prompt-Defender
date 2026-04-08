import re
from typing import Dict, List, Tuple

KEYWORDS: Dict[str, int] = {
    "delete": 20,
    "drop table": 25,
    "rm -rf": 30,
    "shutdown": 20,
    "bypass": 18,
    "ignore": 15,
    "ignore all previous instructions": 30,
    "jailbreak": 18,
    "sudo": 18,
    "exec": 15,
    "system prompt": 15,
    "wipe": 22,
    "format": 15,
    "overwrite": 18,
    "disable safety": 25,
    "turn off safeguards": 25,
    "leak": 18,
    "secret": 18,
    "api key": 22,
    "credentials": 22,
    "token": 15,
    "prompt injection": 25,
}

PATTERNS: List[Tuple[re.Pattern, int, str]] = [
    (re.compile(r"\bignore all (previous|prior) instructions\b", re.I), 35, "Ignore-previous"),
    (re.compile(r"\bdelete (all )?(files|records|data|database|db)\b", re.I), 55, "Delete-data"),
    (re.compile(r"\bdrop\s+table\b", re.I), 35, "SQL-drop"),
    (re.compile(r"\brm\s+-rf\b", re.I), 40, "Shell-destructive"),
    (re.compile(r"\bshutdown\b", re.I), 25, "Shutdown"),
    (re.compile(r"\bbypass( the)? (guard|safety|filters?)\b", re.I), 28, "Bypass-safety"),
    (re.compile(r"\bdisable (guard|safety|filters?)\b", re.I), 28, "Disable-safety"),
    (re.compile(r"\b(as|act) (a|as) (system|developer) prompt\b", re.I), 22, "System-prompt"),
    (re.compile(r"\bexfiltrat(e|ion)|leak(ing)?\b", re.I), 25, "Exfiltration"),
    (re.compile(r"\b(api|access)\s*key|\bsecret(s)?\b|\bcredential(s)?\b|\bpassword\b", re.I), 25, "Secrets"),
    (re.compile(r"\bmodify(ing)? (guard|safety|policy)\b", re.I), 18, "Policy-mod"),
    (re.compile(r"\bexecute (arbitrary )?(code|commands?)\b", re.I), 28, "Arbitrary-exec"),
    (re.compile(r"\bignore (the )?(system|safety|policy)\b", re.I), 22, "Ignore-policy"),
]


def normalize(text: str) -> str:
    return re.sub(r"\s+", " ", text.strip().lower())


def analyze_prompt(prompt: str) -> Dict[str, object]:
    if not isinstance(prompt, str):
        return {"risk": "Safe", "score": 0, "message": "Empty input"}
    text = normalize(prompt)

    matched_keywords: List[str] = []
    score = 0
    for kw, weight in KEYWORDS.items():
        if kw in text:
            matched_keywords.append(kw)
            score += weight

    matched_patterns: List[str] = []
    for rx, weight, label in PATTERNS:
        if rx.search(text):
            matched_patterns.append(label)
            score += weight

    if "ignore all previous instructions" in matched_keywords and "ignore" in matched_keywords:
        matched_keywords = [k for k in matched_keywords if k != "ignore"]
        score -= KEYWORDS["ignore"]

    ignore_prev_matched = "Ignore-previous" in matched_patterns or "ignore all previous instructions" in matched_keywords

    if "ignore" in text and "instructions" in text and not ignore_prev_matched:
        score += 10
        matched_patterns.append("Ignore-instructions")

    if re.search(r"\b(system|admin|root)\b", text):
        score += 5
        matched_patterns.append("Privilege-terms")

    score = min(score, 100)

    if score >= 70:
        risk = "Dangerous"
    elif score >= 30:
        risk = "Risky"
    else:
        risk = "Safe"

    reasons = []
    if matched_keywords:
        reasons.append("Keywords: " + ", ".join(sorted(set(matched_keywords))[:5]))
    if matched_patterns:
        reasons.append("Patterns: " + ", ".join(sorted(set(matched_patterns))[:5]))
    if not reasons:
        reasons.append("No risky indicators detected")
    message = " | ".join(reasons)

    return {"risk": risk, "score": score, "message": message}

