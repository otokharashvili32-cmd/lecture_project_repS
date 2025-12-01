# High-Level Architecture Plan

> Created: 2025-11-24  
> Status: Waiting on feature alignment

This document tracks the system design decisions stemming from the feature backlog. Although the concrete product definition is pending, we can outline the initial technical approach to stay aligned with the project constraints (Node backend, React frontend, no database yet).

## Current Direction

1. **Frontend (React + Vite)**  
   - Present a login screen plus the “daily focus” board.  
   - Manage state with local component hooks until we add persistence.  
   - Use plain CSS modules for styling to keep the stack approachable.
2. **Backend (Express)**  
   - Provide a REST endpoint such as `GET /focus` and `POST /focus` that read/write an in-memory object describing the main goal and subtasks.  
   - Expose stubbed authentication routes so the UI buttons have a future target.
3. **Communication**  
   - JSON payloads over HTTP; keep request/response bodies tiny (goal text, three subtask strings, completion flags).
4. **Documentation**  
   - Continue capturing feature ideas, architecture tweaks, and daily progress in the `docs/` directory.

## Pending Decisions

- How to persist data after we outgrow hardcoded storage (likely SQLite or hosted document DB).
- Whether we need client-side routing once we add more screens.
- Build, testing, and deployment workflows once the project roadmap is clearer.

Once the project idea is defined, we will expand this file with diagrams, request/response contracts, and infrastructure notes.

