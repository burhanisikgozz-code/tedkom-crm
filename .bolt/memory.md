# Project memory

## Product intent & audience

- User (Turkish-speaking) is working on **TEDKOM CRM**, a small FastAPI (Python) app already in the workspace — a simple CRM with add-customer and add-quote forms.
- App currently stores data in memory only; data is lost on page reload or Render restart.
- Deploy target is Render (`render.yaml` present).
- No GitHub import needed — the project is already in the workspace.

## Brand personality & voice

- Communicate in Turkish, matching the user's language.

## Visual design & UX direction

- Assistant proposed modernizing the UI with customer/quote list views, delete and edit actions — not yet confirmed or built.

## Decisions, constraints & rationale

- Confirmed with user ("doğru") that the workspace project is the intended one; skipped repo download.
- In-memory storage is a known limitation; assistant recommended Supabase for persistence as the next logical step (proposal pending user decision).

## Open questions & assumptions

- Will the user approve the Supabase integration + UI modernization plan, or do they want something else?
- Assumption: Supabase is the preferred persistence option (not yet confirmed by user).
- Data model beyond customers/quotes may need clarification once persistence work starts.