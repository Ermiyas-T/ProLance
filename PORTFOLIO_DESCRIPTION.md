# ProLance — Freelancer Marketplace Backend

## Overview
ProLance is a production-oriented **FastAPI backend** for a freelancer marketplace platform. It implements the full client-freelancer workflow from project posting to contract completion, review, and dispute resolution. Built as a modular monolith with clean separation of concerns, it demonstrates modern Python/FastAPI patterns, idiomatic SQLAlchemy 2.x usage, and database-first design decisions.

## Core Features

### User & Authentication
- **Role-based system** with CLIENT, FREELANCER, and ADMIN roles
- **JWT-based authentication** with secure password hashing (bcrypt)
- **Cookie-based token transport** with configurable security settings
- Passwords never stored in plaintext — only bcrypt hashes

### Project Lifecycle
- **Project creation** with title, description, budget (fixed-precision Decimal), currency, and deadline
- **Status machine**: DRAFT → OPEN → IN_PROGRESS → COMPLETED/CANCELLED
- **Skill tagging** for project discovery and filtering
- Ownership enforced at the database level (each project belongs to a user)

### Proposal & Contract Workflow
- **Freelancers submit proposals** with quoted price, delivery estimate, and cover letter
- **Proposal lifecycle**: PENDING → ACCEPTED/REJECTED/WITHDRAWN
- **One contract per project** — enforced by unique constraint
- **Contract lifecycle**: ACTIVE → DELIVERED → COMPLETED/CANCELLED
- **Agreed price** stored as fixed-precision Decimal (no floating-point money)

### Delivery & Revision System
- **Deliverables** submitted within contracts with version tracking
- **Status machine**: SUBMITTED → APPROVED/REVISION_REQUESTED
- **Revision notes** captured when clients request changes
- **File URLs** hosted via Cloudinary (optional, API can start without external storage)

### Tasks & Milestones
- **Tasks** scoped to contracts with TODO → IN_PROGRESS → DONE lifecycle
- Help break work into manageable pieces within ongoing contracts

### Reviews & Ratings
- **Post-contract reviews** from both clients and freelancers
- **Overall rating** (1-5) plus sub-scores for communication, quality, and timeliness
- **One review per user per contract** — prevented by database constraint
- Aggregated feedback visible on freelancer profiles

### Dispute Resolution
- **Admin-moderated disputes** on completed contracts
- **Status machine**: OPEN → UNDER_REVIEW → RESOLVED
- **Admin notes** and accountability tracking
- Protects both parties in contentious situations

## Technical Decisions

| Concern | Decision | Rationale |
|---|---|---|
| **Money** | `NUMERIC(10,2)` fixed-point | Avoids floating-point precision issues; per project spec |
| **Timestamps** | Timezone-aware `datetime` with DB `func.now()` | Consistent across all rows; explicit policy |
| **Auth** | JWT + bcrypt + HTTP-only cookies | Industry standard; separates identity from transport |
| **Pydantic** | Separate `Create`, `Update`, and `Out` schemas | Keeps API contracts explicit; avoids over-exposure |
| **SQLAlchemy** | 2.x style: `DeclarativeBase`, `Mapped`, `mapped_column` | Modern API; typed relationships; explicit constructs |
| **State transitions** | Validated in service layer, never direct request input | Prevents invalid state; business rules enforced centrally |
| **Cloudinary** | Optional — API starts without credentials | Lowers setup barrier; real storage can be added later |
| **Pagination** | Collection endpoints support pagination | Prevents N+1; consistent across all list endpoints |

## API Design

Resource-oriented URLs following the product lifecycle:

```
GET/POST    /projects              — list or create projects
GET/POST    /projects/{id}         — project details/updates
GET         /projects/{id}/proposals — list proposals on a project
POST        /proposals/{id}/accept   — accept a proposal (creates contract)
GET         /contracts/{id}        — contract details
GET         /contracts/{id}/deliverables — list deliverables
POST        /deliverables/{id}/approve   — approve deliverable
GET         /contracts/{id}/tasks    — list tasks
POST        /tasks                 — create task
POST        /contracts/{id}/reviews  — submit review
POST        /disputes            — raise dispute (participants)
POST        /disputes            — resolve dispute (admin)
```

All endpoints include **authentication** and **authorization** checks — a user can only act on resources they own or participate in.

## Architecture

The codebase follows the project's recommended architecture:

```
app/
├── main.py                  — FastAPI app composition, routers, middleware
├── core/                    — config.py (settings), security.py (auth primitives)
├── db/                      — session.py (engine/factory), base.py (DeclarativeBase)
├── models/                  — SQLAlchemy 2.x models with relationships
├── schemas/                 — Pydantic v2 request/response models
├── services/                — business logic (project, proposal, contract, etc.)
├── routers/                 — thin HTTP layer → service → database
├── dependencies/            — reusable request-scoped dependencies
└── utils/                   — helper functions
```

Key principles applied:
- **Routers are thin** — they delegate to services for business rules
- **Services contain application behavior** — state transitions, authorization, workflow
- **Dependencies handle cross-cutting concerns** — DB sessions, current user, role requirements
- **Separation of auth vs authorization** — `get_current_user()` vs `require_client`/`require_freelancer`/`require_admin`

## Testing

The project includes tests for core business rules, particularly around:
- Proposal acceptance workflow (correct user, wrong role, closed project, already accepted, competitor rejection, contract creation, project state change)
- Authentication and authorization failures
- Invalid state transitions
- Boundary conditions and database integrity

## Portfolio Value

This project demonstrates:
1. **Modern FastAPI backend development** — async/sync choices, dependency injection, middleware
2. **SQLAlchemy 2.x migration** from legacy patterns to modern `Mapped`/`mapped_column`
3. **Database design** with constraints, enums, indexes, and check constraints
4. **Pydantic v2 schema design** — separate models for create/update/output
5. **State machine implementation** — explicit transition validation
6. **Authorization at multiple levels** — object ownership, role-based, resource-level
7. **Production-ready concerns** — Decimal for money, timezone-aware timestamps, check constraints
8. **Modular monolith architecture** — clean layer boundaries without over-engineering

## Cloudinary Integration

The API optionally integrates with Cloudinary for image storage:
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` in `.env`
- `cloudinary_configured` property checks if all three are present
- Avatar URLs for users and freelancer profiles stored as secure server-generated URLs
- Public IDs tracked so assets can be cleanly replaced

## Getting Started

The project is ready to run with a PostgreSQL database and optional Cloudinary credentials. See the existing `.env.example` for required environment variables, and the `alembic.ini` for migration management.

---
*Generated from codebase analysis on 2026-12-10*