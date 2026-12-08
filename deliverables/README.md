# MeetFlow AI (Case Study 143) – Deliverables

This folder contains the complete Case Study 143 deliverables for **MeetFlow AI** (AI Meeting Minutes and Action Tracker).

| Deliverable | File(s) |
|---|---|
| 1. n8n workflow with transcript intake and task creation | [workflows/meetflow_main_workflow.json](workflows/meetflow_main_workflow.json), [workflows/meetflow_review_queue.json](workflows/meetflow_review_queue.json), [workflows/meetflow_minutes_approval.json](workflows/meetflow_minutes_approval.json), [workflows/meetflow_error_handler.json](workflows/meetflow_error_handler.json) |
| 2. Prompt and output schema for minutes and action extraction | [prompt_and_output_schema.md](prompt_and_output_schema.md) |
| 3. Sample minutes and resulting task list | [sample_minutes_and_tasks.md](sample_minutes_and_tasks.md) |
| 4. Validation checklist for hallucinations and missing information | [validation_checklist.md](validation_checklist.md) |

> All exported workflow JSONs have credentials stripped (`credentials` removed) so no secrets or API keys are included.
