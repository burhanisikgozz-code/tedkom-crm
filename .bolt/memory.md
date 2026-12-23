# Project memory

## Product intent & audience

- User wants to download/import a GitHub project into the workspace (Turkish-speaking user).
- Workspace currently contains a small Python project (`main.py`, `requirements.txt`, `render.yaml`), suggesting a Python service likely deployed on Render.

## Brand personality & voice

- Assistant communicates in Turkish (matching the user's language).

## Visual design & UX direction

- None inferred yet.

## Decisions, constraints & rationale

- GitHub repo URL is required before cloning/downloading; assistant asked for it rather than guessing.
- Flagged potential file overwrites when importing into the non-empty workspace; awaiting user confirmation on handling conflicts.

## Open questions & assumptions

- Which GitHub repo does the user want, and what is its URL?
- Is the existing Python/Render project the same as the GitHub project, or separate?
- Should existing workspace files be overwritten or preserved during import?