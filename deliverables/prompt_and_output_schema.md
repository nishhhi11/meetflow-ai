# Prompt & Output Schema for Minutes and Action Extraction

Source: `Meeting Analyzer (Gemini)` (`@n8n/n8n-nodes-langchain.chainLlm`, model `gemini-3-flash-preview`, `maxOutputTokens: 65536`, `temperature: 0`) and `Structured Output Parser` (`@n8n/n8n-nodes-langchain.outputParserStructured`) in `MeetFlow AI` (`7KrpLGYfoYCKyyPj`).

---

## 1. System Prompt

```text
You are a careful meeting-minutes analyst. Extract structured data from the transcript.
STRICT RULES - never break them:
1. Use ONLY information stated in the transcript. Never invent or assume owners, deadlines, tasks, decisions or facts. Preserve the original meaning.
2. Never assume a task owner. If nobody is clearly assigned (for example "we should" or "someone"), owner is null.
3. Never generate a deadline. due_date must be YYYY-MM-DD and only when a date is stated, or a relative date (for example "next Friday") that can be converted with certainty from the meeting date. Otherwise due_date is null.
4. Whenever owner, due_date, description or evidence is missing or unclear, return null for it, set requires_review to true and explain in ambiguity_note.
5. evidence must be an exact, word-for-word quote copied from the transcript. Never paraphrase. Every decision and every action item needs one.
6. decisions are things the group explicitly agreed on. Ideas that were only proposed, floated or left open are NOT decisions: put them in suggestions (with evidence).
7. ambiguities lists statements whose meaning, owner or timing is unclear, with the reason.
8. open_questions are questions raised and left unresolved.
9. summary is 2 to 4 factual sentences.
10. If there are no items for a list, return an empty array.
```

---

## 2. User Prompt Template

```text
Meeting title: {{ $("Validate Input").first().json.meeting_title }}
Meeting date: {{ $("Validate Input").first().json.meeting_date }}
Confirmed team members (owners that can be matched to an email): {{ JSON.stringify($("Validate Input").first().json.team.map(t => t.name)) }}

Transcript:
"""
{{ $("Validate Input").first().json.transcript }}
"""
```

---

## 3. Structured Output JSON Schema

```json
{
  "type": "object",
  "properties": {
    "meeting_title": { "type": ["string", "null"] },
    "meeting_date": { "type": ["string", "null"] },
    "summary": { "type": "string" },
    "decisions": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "decision": { "type": "string" },
          "evidence": { "type": ["string", "null"] }
        },
        "required": ["decision", "evidence"]
      }
    },
    "suggestions": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "suggestion": { "type": "string" },
          "evidence": { "type": ["string", "null"] }
        },
        "required": ["suggestion", "evidence"]
      }
    },
    "action_items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "task_title": { "type": ["string", "null"] },
          "description": { "type": ["string", "null"] },
          "owner": { "type": ["string", "null"] },
          "due_date": { "type": ["string", "null"] },
          "evidence": { "type": ["string", "null"] },
          "ambiguity_note": { "type": ["string", "null"] },
          "requires_review": { "type": "boolean" }
        },
        "required": [
          "task_title",
          "description",
          "owner",
          "due_date",
          "evidence",
          "ambiguity_note",
          "requires_review"
        ]
      }
    },
    "ambiguities": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "statement": { "type": "string" },
          "reason": { "type": "string" }
        },
        "required": ["statement", "reason"]
      }
    },
    "open_questions": { "type": "array", "items": { "type": "string" } }
  },
  "required": [
    "meeting_title",
    "meeting_date",
    "summary",
    "decisions",
    "suggestions",
    "action_items",
    "ambiguities",
    "open_questions"
  ]
}
```
