# ProLance Interview Preparation

> This guide is based only on code that exists and is wired to the backend. Marketing/landing-page copy is intentionally ignored. UI-only placeholders are called out so they are not presented as working features.

## 1. What the System Actually Does (Plain-English Overview)

### 45–60 second spoken explanation

“ProLance is a freelancer marketplace where clients publish projects, freelancers submit proposals, and the client chooses one freelancer to create a contract. The contract workspace lets both parties manage tasks, submit deliverables, request revisions, and complete the work. When a contract is completed, either participant can leave a review, and client reviews update the freelancer’s public rating and completed-project count. If there is a disagreement, either contract participant can open a dispute, and an administrator moves it through review and resolution. The app has three real roles—client, freelancer, and administrator—and the backend checks permissions and ownership, not just the frontend. It does not yet include payments, messaging, notifications, or full administrator user management.”

### Tech stack and why it fits

| Area | Technology | Practical reason |
|---|---|---|
| Frontend | Next.js 16, React 19, TypeScript, TanStack Query | The app needs server-rendered/routed pages, typed API calls, and cache/invalidation for lists and mutations. |
| Backend | FastAPI, Pydantic v2 | FastAPI gives typed HTTP routes and automatic validation; Pydantic validates request bodies before service logic runs. |
| Database | PostgreSQL through SQLAlchemy 2.x and Alembic | The domain has strict relationships—users, projects, proposals, contracts, tasks, reviews—and PostgreSQL constraints protect those relationships. |
| Authentication | bcrypt, signed JWTs, HttpOnly cookies, rotating refresh sessions | Passwords are hashed; short-lived access cookies are paired with a server-revocable refresh session. |
| File/media | Cloudinary for profile avatars | Avatar uploads need safe server-side storage and generated public IDs; the app does not store avatar bytes in PostgreSQL. |
| Deployment shape | Next.js frontend, FastAPI backend, PostgreSQL | The frontend can proxy `/api/*` to the backend, keeping browser requests same-origin while the services remain separate. |

Key implementation files:

- Frontend entry and provider: [web/src/app/providers.tsx](web/src/app/providers.tsx)
- Backend composition: [app/main.py](app/main.py)
- Database session: [app/db/session.py](app/db/session.py)
- Authentication dependencies: [app/dependencies/auth.py](app/dependencies/auth.py)
- Models: [app/models/](app/models/)

---

## 2. Complete User Cycles (End-to-End Walkthroughs)

### A. Register, log in, and establish a session

**User actions**

1. Open `/register`.
2. Choose **Client** or **Freelancer**.
3. Enter full name, email, and a password of at least eight characters.
4. Submit; the app automatically logs the account in.
5. On later visits, use `/login`.

**Background**

- `POST /auth/register` validates the role as public `CLIENT` or `FREELANCER` only.
- The service normalizes the email and name, hashes the password with bcrypt, and inserts a `User`.
- The database unique constraint on email protects against concurrent duplicate registration.
- `POST /auth/login` verifies the password and creates a server-side `AuthSession`.
- It sets `prolance_access` and `prolance_refresh` as HttpOnly cookies.
- `GET /auth/me` resolves the user from the access cookie or Bearer token and confirms the account is active.
- When the access cookie expires, `apiFetch` calls `POST /auth/refresh`; the refresh secret is rotated and the old one becomes unusable.

**Database changes**

- Creates one `users` row.
- Creates one `auth_sessions` row on login.
- Updates/replaces the refresh secret hash on refresh.
- Marks the current session revoked on logout.

**What the user sees**

- Successful registration immediately redirects to `/dashboard`.
- Failed login shows `Incorrect email or password`.
- Duplicate email shows `Email already registered`.
- Expired sessions redirect to `/login`.

**Flow**

```text
Register/Login form
  -> POST /auth/register or /auth/login
  -> Pydantic validation + bcrypt/JWT/session logic
  -> users/auth_sessions write
  -> HttpOnly cookies
  -> GET /auth/me
  -> /dashboard
```

Files:

- [web/src/app/(public)/register/page.tsx](web/src/app/(public)/register/page.tsx)
- [web/src/app/(public)/login/page.tsx](web/src/app/(public)/login/page.tsx)
- [app/routers/auth.py](app/routers/auth.py)
- [app/services/user_service.py](app/services/user_service.py)
- [app/services/auth_session_service.py](app/services/auth_session_service.py)
- [app/models/user.py](app/models/user.py)
- [app/models/auth_session.py](app/models/auth_session.py)

### B. Create and maintain a role-specific profile

**User actions**

1. Go to `/profile`.
2. A client enters display name, bio, and location.
3. A freelancer enters professional title, bio, hourly rate, skills, and portfolio items.
4. After saving, either role can upload a profile photo.

**Background**

- `POST /profiles/client` or `POST /profiles/freelancer` requires the matching role.
- The server derives `user_id` from the authenticated account.
- Freelancer skill names are normalized and reused through the `skills` table.
- Avatar uploads are checked on the frontend and again by the backend for MIME type, signature, and 5 MB size.
- The avatar is uploaded to Cloudinary only after the profile exists.
- The database profile reference is committed before deleting the old Cloudinary asset.

**Database changes**

- Creates `client_profiles` or `freelancer_profiles`.
- Creates or links `skills`.
- Creates `portfolio_items`.
- Updates avatar URL/public ID on the role-specific profile.

**What the user sees**

- Existing profile fields are loaded and can be updated.
- Avatar upload is disabled until the profile exists.
- Invalid image type/size and missing Cloudinary configuration produce safe messages.

**Flow**

```text
/profile form
  -> POST or PUT /profiles/client or /profiles/freelancer
  -> role guard + Pydantic validation
  -> profile/skills/portfolio write
  -> optional POST /profiles/me/avatar
  -> Cloudinary upload + profile avatar update
  -> React Query cache refresh
  -> updated profile on screen
```

Files:

- [web/src/app/(app)/profile/page.tsx](web/src/app/(app)/profile/page.tsx)
- [app/routers/profiles.py](app/routers/profiles.py)
- [app/services/profile_service.py](app/services/profile_service.py)
- [app/services/avatar_storage.py](app/services/avatar_storage.py)
- [app/models/profile.py](app/models/profile.py)

### C. Client posts a project and publishes it

**User actions**

1. As a client, open `/projects/new`.
2. Enter title, description, positive budget, currency, future deadline, and optional skills.
3. Choose **Save Draft** or **Publish Now**.

**Background**

- The route is available to authenticated clients through navigation, and the backend requires `UserRole.CLIENT`.
- `POST /projects` creates a `DRAFT` and binds `owner_id` to the authenticated user.
- Skill IDs are checked against existing rows.
- `POST /projects/{id}/publish` changes only `DRAFT` → `OPEN`.
- The project status is not accepted from the request body.
- Public marketplace endpoints expose only `OPEN` projects.

**Database changes**

- Creates a `projects` row.
- Creates `project_skills` links.
- Changes status to `OPEN` when publishing.

**What the user sees**

- A draft or published project detail page.
- Invalid/blank fields show an inline error.
- A project becomes visible in `/marketplace` only after publication.

**Flow**

```text
/projects/new
  -> client-side validation
  -> POST /projects
  -> create DRAFT owned by authenticated client
  -> optional POST /projects/{id}/publish
  -> DRAFT -> OPEN
  -> redirect to /projects/{id}
```

Files:

- [web/src/app/(app)/projects/new/page.tsx](web/src/app/(app)/projects/new/page.tsx)
- [app/routers/projects.py](app/routers/projects.py)
- [app/services/project_service.py](app/services/project_service.py)
- [app/schemas/project.py](app/schemas/project.py)
- [app/models/project.py](app/models/project.py)

### D. Freelancer discovers a project and submits a proposal

**User actions**

1. Open `/marketplace`.
2. Filter/search open projects.
3. Open a project detail page.
4. Enter proposed price, delivery days, and cover letter.
5. Submit the proposal.

**Background**

- `GET /projects` is public and returns only open projects with pagination and filters.
- `POST /proposals` requires a freelancer.
- The server checks that the project exists and is open.
- It prevents self-bidding.
- It checks that the expected completion date is before the project deadline.
- It blocks a second pending proposal by the same freelancer for the same project.
- The proposal starts in `PENDING`.

**Database changes**

- Creates one `proposals` row.
- The partial unique index prevents two pending proposals for the same project/freelancer pair.

**What the user sees**

- The proposal form is shown only to freelancers.
- On success, the screen confirms submission and links to `/proposals`.
- Duplicate, self-bid, closed-project, and deadline violations produce specific conflict messages.

**Flow**

```text
/marketplace
  -> GET /projects?filters
  -> open /marketplace/{projectId}
  -> freelancer fills proposal form
  -> POST /proposals
  -> project/state/deadline/duplicate checks
  -> create PENDING proposal
  -> proposal list/cache refresh
  -> success screen
```

Files:

- [web/src/app/(app)/marketplace/page.tsx](web/src/app/(app)/marketplace/page.tsx)
- [web/src/app/(app)/marketplace/[projectId]/page.tsx](web/src/app/(app)/marketplace/[projectId]/page.tsx)
- [app/routers/proposals.py](app/routers/proposals.py)
- [app/services/proposal_service.py](app/services/proposal_service.py)
- [app/models/proposal.py](app/models/proposal.py)

### E. Client compares proposals and accepts one

**User actions**

1. Open `/projects/{projectId}`.
2. Compare proposal price, delivery, and cover letter.
3. Select a proposal and confirm acceptance.

**Background**

- `GET /projects/{id}/proposals` requires the project owner.
- `POST /proposals/{id}/accept` requires a client and verifies project ownership.
- The service checks that the proposal is pending and that no contract already exists for the project.
- In one transaction it:
  - marks the selected proposal `ACCEPTED`;
  - marks other pending proposals `REJECTED`;
  - creates a contract;
  - changes the project to `IN_PROGRESS`.

**Database changes**

- Updates one proposal to `ACCEPTED`.
- Updates competing pending proposals to `REJECTED`.
- Creates one `contracts` row.
- Updates `projects.status` to `IN_PROGRESS`.

**What the user sees**

- The client is redirected to `/contracts`.
- The chosen freelancer gets a contract in their contracts list.
- The project is no longer open for proposals.

**Flow**

```text
/projects/{id}
  -> GET /projects/{id}/proposals
  -> choose proposal
  -> POST /proposals/{proposalId}/accept
  -> transaction:
     accept winner
     reject competitors
     create contract
     set project IN_PROGRESS
  -> commit
  -> redirect /contracts
```

Files:

- [web/src/app/(app)/projects/[projectId]/page.tsx](web/src/app/(app)/projects/[projectId]/page.tsx)
- [app/routers/proposals.py](app/routers/proposals.py)
- [app/services/contract_service.py](app/services/contract_service.py)
- [app/models/contract.py](app/models/contract.py)

### F. Manage contract tasks

**User actions**

1. Open `/contracts/{contractId}?tab=tasks`.
2. Add a task while the contract is active.
3. Move it through the Kanban columns.
4. Delete a task if still active.

**Background**

- Task endpoints require an authenticated contract participant.
- `POST /contracts/{id}/tasks` and delete are allowed only while the contract is `ACTIVE`.
- Task status transitions are enforced by the service:
  - `TODO` → `IN_PROGRESS`
  - `IN_PROGRESS` → `DONE`
- Both contract participants can create/update/delete tasks.

**Database changes**

- Creates, updates, or deletes `tasks`.
- Updates task status only through the allowed transitions.

**What the user sees**

- A three-column task board.
- The UI provides “Move Back” and “Reopen” controls, but the backend rejects those reverse transitions; the optimistic UI rolls back after the API failure.
- The task controls disappear after the contract is no longer active.

**Flow**

```text
/contracts/{id}?tab=tasks
  -> GET /contracts/{id}/tasks
  -> create/update/delete
  -> participant + active-contract checks
  -> task state write
  -> React Query refresh
  -> updated Kanban board
```

Files:

- [web/src/app/(app)/contracts/[contractId]/page.tsx](web/src/app/(app)/contracts/[contractId]/page.tsx)
- [app/routers/tasks.py](app/routers/tasks.py)
- [app/services/task_service.py](app/services/task_service.py)
- [app/models/task.py](app/models/task.py)

### G. Submit, review, and revise deliverables

**User actions**

1. The freelancer opens the contract’s **Deliverables** tab.
2. Enters a message and optionally a file URL.
3. Submits a deliverable.
4. The client approves it or requests revision with feedback.
5. The freelancer submits another version after revision.

**Background**

- Only the contract freelancer can submit.
- Only an active contract accepts a submission.
- The service creates the next version number and changes the contract to `DELIVERED`.
- Only the client can approve or request revision.
- Approval changes deliverable `SUBMITTED` → `APPROVED`, contract `DELIVERED` → `COMPLETED`, and project `IN_PROGRESS` → `COMPLETED`.
- Revision changes deliverable `SUBMITTED` → `REVISION_REQUESTED` and contract back to `ACTIVE`.
- The three-state delivery cascade is transaction-protected.

**Database changes**

- Creates a `deliverables` row with an incremented version.
- Updates `contracts.status`.
- On approval, updates `projects.status`.
- Stores revision notes on the deliverable.

**What the user sees**

- A version history with status badges.
- Client approve/revision controls only for a submitted deliverable.
- Freelancer submission controls reopen after a revision.
- An approved deliverable completes the contract and project.

**Flow**

```text
Freelancer submits
  -> POST /contracts/{id}/deliverables
  -> create version N
  -> contract ACTIVE -> DELIVERED
  -> client approves or requests revision
  -> APPROVED: deliverable + contract + project -> completed
  -> REVISION: deliverable revision notes + contract -> active
  -> freelancer submits version N+1
```

Files:

- [web/src/app/(app)/contracts/[contractId]/page.tsx](web/src/app/(app)/contracts/[contractId]/page.tsx)
- [app/routers/deliverables.py](app/routers/deliverables.py)
- [app/services/deliverable_service.py](app/services/deliverable_service.py)
- [app/models/deliverable.py](app/models/deliverable.py)

### H. Complete a contract and leave a review

**User actions**

1. Open a contract.
2. Use the contract action to complete it.
3. Complete the review modal with a 1–5 overall rating and optional sub-ratings/comment.

**Background**

- `POST /contracts/{id}/complete` permits either participant and allows `ACTIVE` or `DELIVERED`.
- It does not require tasks to be done or a deliverable to be approved.
- `POST /reviews` requires the contract to be completed and the caller to be a participant.
- The reviewee and review type are derived from the contract roles.
- Each participant may review a contract only once.
- Client-to-freelancer reviews recompute the freelancer’s average rating and completed-project count.

**Database changes**

- Updates contract status to `COMPLETED`.
- Updates project status to `COMPLETED`.
- Creates a `reviews` row.
- Updates `freelancer_profiles.avg_rating` and `completed_projects_count` for client reviews.

**What the user sees**

- A review modal appears after completing from the contract UI.
- The review is saved once; duplicate or early reviews produce conflict errors.
- Public reviews can be viewed on freelancer profiles.

**Flow**

```text
/contracts/{id}
  -> POST /contracts/{id}/complete
  -> contract/project COMPLETED
  -> review modal
  -> POST /reviews
  -> participant/completed/duplicate checks
  -> create review
  -> refresh freelancer metrics
  -> public reputation update
```

Files:

- [web/src/app/(app)/contracts/[contractId]/page.tsx](web/src/app/(app)/contracts/[contractId]/page.tsx)
- [app/routers/contracts.py](app/routers/contracts.py)
- [app/routers/reviews.py](app/routers/reviews.py)
- [app/services/review_service.py](app/services/review_service.py)
- [app/models/review.py](app/models/review.py)

### I. Open and resolve a dispute

**User actions**

1. From a contract, choose **Open dispute**.
2. Enter title and description.
3. An administrator opens `/admin/disputes`.
4. The admin starts review and enters a resolution.
5. The contract participants can see the result on `/disputes/{id}`.

**Background**

- `POST /disputes` allows only either contract participant.
- The dispute starts `OPEN`.
- `GET /disputes` and review/resolution endpoints require admin role.
- `OPEN` → `UNDER_REVIEW` → `RESOLVED`.
- The admin who resolves it is stored in `resolved_by`.

**Database changes**

- Creates a `disputes` row.
- Updates status to `UNDER_REVIEW`.
- Adds resolution text and `resolved_by`.
- Updates status to `RESOLVED`.

**What the user sees**

- Participants see their dispute status and resolution.
- Admins see a live moderation queue and can resolve it.
- Invalid workflow order returns a conflict.

**Flow**

```text
Contract participant
  -> POST /disputes
  -> OPEN
  -> admin queue
  -> POST /disputes/{id}/start-review
  -> UNDER_REVIEW
  -> POST /disputes/{id}/resolve
  -> RESOLVED + resolution + resolver ID
  -> participant detail page
```

Files:

- [web/src/app/(app)/contracts/[contractId]/page.tsx](web/src/app/(app)/contracts/[contractId]/page.tsx)
- [web/src/app/(app)/admin/disputes/page.tsx](web/src/app/(app)/admin/disputes/page.tsx)
- [web/src/app/(app)/admin/disputes/[disputeId]/page.tsx](web/src/app/(app)/admin/disputes/[disputeId]/page.tsx)
- [app/routers/disputes.py](app/routers/disputes.py)
- [app/services/dispute_service.py](app/services/dispute_service.py)
- [app/models/dispute.py](app/models/dispute.py)

### J. Change password, log out, or deactivate account

**User actions**

1. Open `/settings`.
2. Change password or deactivate the account.
3. Log out.

**Background**

- Password change verifies the current password and revokes all sessions in the same transaction.
- Deactivation verifies the password, sets `is_active = false`, and revokes all sessions.
- Logout revokes only the current refresh session and clears both cookies.

**Database changes**

- Updates the password hash.
- Updates `users.is_active`.
- Sets `revoked_at` on auth sessions.

**What the user sees**

- Password success/error messages.
- Deactivation redirects to `/login`.
- Logout redirects to `/login`.

Files:

- [web/src/app/(app)/settings/page.tsx](web/src/app/(app)/settings/page.tsx)
- [app/routers/auth.py](app/routers/auth.py)
- [app/services/user_service.py](app/services/user_service.py)

---

## 3. User Roles & Permissions Matrix (Who Can Do What)

### Roles in the code

| Role | How it is created | Main purpose |
|---|---|---|
| Guest | No account/session | Browse public open projects, register, and log in |
| Client | Public registration with `CLIENT` role | Publish projects, review proposals, hire, approve work, review freelancers |
| Freelancer | Public registration with `FREELANCER` role | Build a profile, submit proposals, execute work, submit deliverables, review clients |
| Admin | Not publicly registrable; must be provisioned in the database/system | Moderate disputes and view the dispute operations dashboard |

The role enum is in [app/models/user.py](app/models/user.py). Public registration only allows client/freelancer in [app/schemas/user.py](app/schemas/user.py).

### Role vs. action table

| Action | Guest | Client | Freelancer | Admin |
|---|---:|---:|---:|---:|
| Browse open projects | Yes | Yes | Yes | Yes |
| View public freelancer profile/reviews | Yes | Yes | Yes | Yes |
| Register/login | Yes | Yes | Yes | Yes |
| Create own client profile | No | Yes | No | No |
| Create own freelancer profile | No | No | Yes | No |
| Create/edit/delete own projects | No | Yes, owner only | No | No |
| Publish/cancel own project | No | Yes, owner only | No | No |
| Submit/withdraw own proposal | No | No | Yes, owner only | No |
| View proposal | No | Project owner only | Proposal owner only | No |
| Accept proposal/create contract | No | Project owner only | No | No |
| View contract | No | Participant only | Participant only | No |
| Cancel contract | No | Participant only | Participant only | No |
| Complete contract | No | Participant only | Participant only | No |
| Create/update/delete tasks | No | Participant only | Participant only | No |
| Submit deliverables | No | No | Contract freelancer only | No |
| Approve/request revision | No | Contract client only | No | No |
| Leave a review | No | Completed-contract participant | Completed-contract participant | No |
| Open dispute | No | Contract participant | Contract participant | No |
| View dispute | No | Own-contract participant | Own-contract participant | Yes |
| List/start/resolve disputes | No | No | No | Yes |
| Manage users/suspend accounts | No | No | No | **Not implemented** |
| View audit logs | No | No | No | **Not implemented** |

### Unauthorized access scenarios

#### Frontend protection

- [web/src/middleware.ts](web/src/middleware.ts) checks for the access cookie and redirects unauthenticated users away from protected route prefixes.
- [web/src/app/(app)/layout.tsx](web/src/app/(app)/layout.tsx) calls `/auth/me` and redirects to `/login` if the session is not valid.
- [web/src/app/(app)/admin/layout.tsx](web/src/app/(app)/admin/layout.tsx) redirects non-admin users to `/dashboard`.
- Role-aware navigation hides client/freelancer/admin-only links in [web/src/components/shared/sidebar/index.tsx](web/src/components/shared/sidebar/index.tsx).
- Forms also hide role-inappropriate actions, for example proposal submission is rendered only for freelancers.

Frontend checks are UX only. They do not grant access.

#### Backend protection

- `get_current_user()` validates the JWT, live session, user existence, and active status in [app/dependencies/auth.py](app/dependencies/auth.py).
- `require_role(...)` returns `403 Insufficient permissions` for the wrong role.
- Object-level checks return:
  - `403 Not the project owner`
  - `403 Not the proposal owner`
  - `403 Not a participant in this contract`
  - `403 Only the contract freelancer can submit deliverables`
  - `403 Only the contract client can review deliverables`
- Missing authentication normally returns `401 Could not validate credentials`.
- Missing records return `404`.

Examples:

- A freelancer calling `POST /projects` receives `403` from `require_role(CLIENT)`.
- A client calling `POST /proposals` receives `403` from `require_role(FREELANCER)`.
- A client trying to accept another client’s proposal receives `403 Not the project owner`.
- A user trying to read another participant’s contract receives `403 Not a participant in this contract`.
- A non-admin calling `/disputes` receives `403 Insufficient permissions`.
- A person with no valid cookie calling a protected endpoint receives `401`.

---

## 4. “What If...?” Edge Cases & Scenarios

### Handled scenarios

| Scenario | How the code handles it | User-visible behavior |
|---|---|---|
| Duplicate email | Pre-check plus database unique constraint; integrity error translated to domain conflict | `409 Email already registered` |
| Empty/invalid request fields | Pydantic schemas reject missing/blank/wrong-format values; FastAPI returns validation errors | Inline API error or standard `422` validation response |
| Negative/zero money | Pydantic and database constraints reject non-positive values | `422` or database-backed service failure |
| Invalid UUID in frontend route | Frontend checks UUID shape and redirects | Back to the relevant list page |
| Missing project/proposal/contract | Explicit service errors mapped to `404` | “Not found” screen or API message |
| Wrong role | Role dependency returns `403` | UI hides the action; direct API call fails |
| Wrong owner or contract participant | Object-level service/router checks | `403` with specific ownership/participation message |
| Duplicate pending proposal | Application check plus partial unique database index | `409 You already have a pending proposal on this project` |
| Proposal delivery after project deadline | Deadline calculation in proposal service | `409 Delivery time must fit within the project's deadline` |
| Invalid project/proposal/task/delivery state | Explicit state guards | `409` conflict |
| Proposal acceptance race | Transaction plus unique contract constraints; duplicate review is also protected by a unique constraint | Normally conflict; concurrent acceptance may still surface a generic server error because the accept service does not translate `IntegrityError` specifically |
| Duplicate review | Pre-check plus unique `(contract_id, reviewer_id)` constraint | `409 You have already reviewed this contract` |
| Expired access token | Frontend performs one refresh attempt and retries the request | User remains signed in when refresh succeeds |
| Invalid/expired refresh session | Refresh clears cookies and raises `401` | Redirect to `/login` |
| Logout while offline | Frontend clears local query cache even if server revoke fails | Redirect to login, although server session may remain until expiry |
| Account deactivation | Password check plus session revocation in one transaction | Redirect to login; account becomes inactive |
| Avatar wrong type/signature | Backend validates both declared MIME type and file signature | `415 The uploaded file is not a valid image` |
| Avatar over 5 MB | Frontend and backend enforce the limit | `413 Profile images must be 5 MB or smaller` |
| Cloudinary unavailable/not configured | Typed storage errors mapped to `503` or `502` | Safe storage error message |
| Failed avatar database commit | New Cloudinary asset is deleted after rollback | Old avatar remains available |
| Failed delivery/acceptance transaction | Service calls rollback on exception | No partial contract/proposal/project update |
| Failed review transaction | Review and metrics update roll back together | No partial review/metric state |
| Inactive account | Authentication rejects inactive users | `401 Could not validate credentials` |
| Missing/disallowed public project status | Marketplace only allows `OPEN` | `403` for non-open public query or `404` for direct non-open detail |

### Unhandled or partial scenarios

| Scenario | Honest answer | How I would address it |
|---|---|---|
| Payment or escrow | Not implemented | Add a payment-provider integration, payment records, and explicit funded/released/refunded states before claiming marketplace payments |
| Notifications | UI bell is a visual placeholder; no notification API exists | Add persisted notifications plus an endpoint and delivery mechanism |
| Real-time messaging | Not implemented | Add conversation/message models and a scoped API; add WebSockets/SSE only if real-time delivery is required |
| File upload for deliverables | Only a URL is accepted; no file storage or file validation | Add secure object storage, MIME/size checks, server-generated keys, and malware scanning where appropriate |
| File URL safety | `file_url` is length-limited but not validated as an allowed HTTPS URL or downloaded | Validate URL scheme/domain policy and consider signed upload/download URLs |
| Task reverse transitions | UI offers Move Back/Reopen, backend rejects those transitions | Change UI to show only legal forward actions or deliberately implement reversible states in the backend |
| Publish Now failure | The project is created as a draft, but the frontend catches a publish failure and silently navigates to the project page | Show the publish error and keep the user on a clear “draft created, publish failed” state, with a retry action |
| Deliverable “latest” selection | The backend returns versions ascending, but the frontend treats `deliverables[0]` as the latest and labels it latest | Sort descending in the frontend or change the API to return newest-first, then use the first item consistently |
| Contract completion without work validation | `complete` allows `ACTIVE` and `DELIVERED` without checking tasks/delivery | Require approved deliverable and/or explicit business policy before completion |
| Project deadline passes while still open | No scheduled worker changes expired open projects | Add a scheduled job or an on-read status rule, with clear user behavior |
| Dispute duplicate/open conflict | No database uniqueness or service rule prevents multiple open disputes for one contract | Define one-active-dispute policy and enforce it with a partial unique index |
| Concurrent proposal acceptance | Unique constraints protect data, but `IntegrityError` is not translated by the accept endpoint | Catch and map the race to a stable `409` response |
| Concurrent proposal submission | Partial unique index protects pending duplicates, but the service only has a pre-check | Translate the database conflict to `409` in the proposal endpoint |
| No rate limiting | Login, registration, and other mutations have no throttling | Add rate limits per IP/account and stronger controls for authentication endpoints |
| No automated audit trail | Dispute resolver ID is stored, but there is no general audit log | Add an append-only audit-event table/API for sensitive mutations |
| Admin user management | UI is a Stage 11 notice; no backend endpoint exists | Add admin-only user search, suspension/restoration, and audit endpoints |
| Admin audit log page | UI is a blueprint/notice only | Build an audit event model and endpoint before presenting it as working |
| Forgot-password/reset | Not implemented | Add verified email reset tokens with expiry and one-time use |
| Email verification | Registration does not verify email ownership | Add verification token flow if the product requires trusted email |
| Network drop mid-mutation | The API may have committed while the browser shows a failure | Use idempotency keys for critical actions or make the UI re-fetch and reconcile |
| No frontend automated tests | The frontend has lint/build only, no test script | Add React/component/integration tests for auth, role guards, and core flows |
| No task tests | Backend tests cover projects, proposals, contracts, deliverables, reviews, disputes, profiles, auth, but no `test_task_*` file | Add task service/router tests, especially reverse/invalid transitions |
| Pagination consistency | Contracts list is fetched fully and paginated in Python; dashboard counts are from a single 100-item batch | Move contract pagination to SQL and label/count all records accurately |
| Project deletion with linked records | Delete is restricted to draft/cancelled, but database foreign-key behavior can still fail if linked rows exist | Add explicit dependency checks or documented cascade policy |
| No request-level idempotency | Repeated critical requests may create duplicate side effects where no unique constraint exists | Add idempotency keys for high-risk actions |
| Toast system | `toast()` is a no-op placeholder | Add a real notification component or rely on explicit inline success/error states |

---

## 5. Demo Walkthrough Script (Show & Tell)

### Recommended account setup

Use three accounts:

1. **Client** — create/publish a project and accept a proposal.
2. **Freelancer** — submit a proposal, manage tasks, and submit/revise deliverables.
3. **Admin** — review and resolve disputes.

Create the admin account through the database/system because public registration intentionally does not allow admin.

### Demo order

1. **Register/login**
   - Show client and freelancer role selection.
   - Say: “The role is validated by the backend, and authentication uses HttpOnly cookies plus a revocable server session.”

2. **Client profile**
   - Create the client profile.
   - Show avatar validation/upload.
   - Say: “The server verifies the image and stores it in Cloudinary, not in the database.”

3. **Create/publish project**
   - Create a project in `/projects/new`.
   - Save a draft, then publish.
   - Show it appear in `/marketplace`.
   - Say: “The status is server-controlled; the client cannot send an arbitrary status.”

4. **Freelancer profile and proposal**
   - Log in as freelancer.
   - Add skills and portfolio.
   - Open the project and submit a proposal.
   - Say: “The backend checks the project is open, prevents self-bidding, verifies the deadline, and blocks duplicate pending proposals.”

5. **Client proposal review**
   - Return as client.
   - Open the project proposal list.
   - Accept one proposal.
   - Say: “Acceptance is one transaction: selected proposal accepted, competitors rejected, contract created, project moved to in progress.”

6. **Contract tasks**
   - Open the contract as either participant.
   - Create tasks and move them forward.
   - Say: “Both participants can manage tasks, but only while the contract is active.”

7. **Deliverable/revision**
   - Submit a deliverable as freelancer.
   - Request revision as client.
   - Submit version 2.
   - Approve it.
   - Say: “The deliverable version trail and completion cascade are transactional.”

8. **Review**
   - Open the review modal after approval.
   - Submit one review.
   - Show the freelancer profile rating update.
   - Say: “The reviewee is derived from contract roles and duplicate reviews are constrained in the database.”

9. **Dispute**
   - Open a dispute from a contract.
   - Log in as admin.
   - Start review and resolve it.
   - Return to the participant dispute page and show the resolution.

### Do Not Click / Stubbed UI warnings

Do not claim these work:

- **Notification bell** — visual-only placeholder in [web/src/components/shared/app-header/index.tsx](web/src/components/shared/app-header/index.tsx).
- **Admin Users** — Stage 11 notice, not user management, in [web/src/app/(app)/admin/users/page.tsx](web/src/app/(app)/admin/users/page.tsx).
- **Admin User Detail** — displays a placeholder ID and notice, not real account data, in [web/src/app/(app)/admin/users/[userId]/page.tsx](web/src/app/(app)/admin/users/[userId]/page.tsx).
- **Audit Logs** — blueprint notice only, not a log viewer, in [web/src/app/(app)/admin/audit-logs/page.tsx](web/src/app/(app)/admin/audit-logs/page.tsx).
- **Toast helper** — no-op placeholder in [web/src/components/ui/use-toast.ts](web/src/components/ui/use-toast.ts).
- **Landing-page feature claims** — ignored for this guide; verify every claim against working routes before mentioning it.
- **Payments, notifications, messaging, and real file uploads** — not implemented.
- **Task Move Back/Reopen** — UI appears, but backend rejects it.

---

## 6. Realistic Interview Q&A Bank (Tailored to This Exact App)

### 1. “Walk me through the complete flow from a client posting a project to a contract.”

**Answer:** The client creates a draft at `/projects/new`, and `POST /projects` binds the authenticated user as owner. The client publishes it with `POST /projects/{id}/publish`, which changes `DRAFT` to `OPEN`. Freelancers submit proposals through `POST /proposals`. The client reviews them on `/projects/{id}` and accepts one. The accept service runs one transaction that accepts the selected proposal, rejects competitors, creates the contract, and changes the project to `IN_PROGRESS`. The key files are [app/services/project_service.py](app/services/project_service.py), [app/services/proposal_service.py](app/services/proposal_service.py), and [app/services/contract_service.py](app/services/contract_service.py).

### 2. “What are the roles, and what happens if a freelancer tries to use a client endpoint?”

**Answer:** The code has Guest, Client, Freelancer, and Admin. Public registration only allows Client or Freelancer. `require_role(UserRole.CLIENT)` is used on client-only endpoints; a freelancer receives `403 Insufficient permissions`. The frontend hides the action, but the backend remains the real enforcement point. See [app/dependencies/auth.py](app/dependencies/auth.py) and [app/routers/projects.py](app/routers/projects.py).

### 3. “How does the app prevent one user from editing another user’s project?”

**Answer:** The project owner ID comes from the authenticated user, never the request body. `_get_owned_project()` loads the project and compares `project.owner_id` to `current_user.id`; mismatch returns `ProjectOwnershipError`, mapped to `403 Not the project owner`. This is in [app/services/project_service.py](app/services/project_service.py).

### 4. “Why did you use PostgreSQL and SQLAlchemy?”

**Answer:** The data is strongly relational: a project has an owner, proposals belong to projects and freelancers, contracts belong to a project/proposal pair, and tasks and deliverables belong to contracts. PostgreSQL constraints enforce uniqueness and required relationships, while SQLAlchemy 2.x gives typed models and explicit queries. The important constraints are in [app/models/project.py](app/models/project.py), [app/models/proposal.py](app/models/proposal.py), and [app/models/contract.py](app/models/contract.py).

### 5. “How does authentication work?”

**Answer:** Passwords are bcrypt hashes. Login creates an access JWT and a refresh session. The access and refresh values are stored in HttpOnly cookies. The access token is short-lived; the refresh token is opaque, hashed in the database, and rotated on use. `get_current_user()` verifies signature, expiry, live session, user existence, and active status. See [app/core/security.py](app/core/security.py), [app/routers/auth.py](app/routers/auth.py), and [app/services/auth_session_service.py](app/services/auth_session_service.py).

### 6. “Why is proposal acceptance a transaction?”

**Answer:** Accepting one proposal changes several records that must succeed together. The transaction accepts the winner, rejects competitors, creates the contract, and moves the project to `IN_PROGRESS`. If anything fails, the service rolls back. This prevents a contract from being created without updating the proposals/project or leaving competing proposals pending. See [app/services/contract_service.py](app/services/contract_service.py).

### 7. “What happens if a freelancer submits the same proposal twice?”

**Answer:** The service checks for an existing pending proposal, and the database has a partial unique index for `(project_id, freelancer_id)` when status is `PENDING`. The normal application path returns `409 You already have a pending proposal on this project`. A simultaneous request is protected by the database, although the endpoint could improve translation of that race into the same friendly conflict.

### 8. “How do deliverables and revisions work?”

**Answer:** The freelancer submits a message and optional URL; the service creates version 1 and moves the contract from `ACTIVE` to `DELIVERED`. The client can approve or request revision. Approval completes the deliverable, contract, and project. Revision stores notes and moves the contract back to `ACTIVE`, allowing version 2. This is in [app/services/deliverable_service.py](app/services/deliverable_service.py).

### 9. “Can a client submit work or a freelancer approve it?”

**Answer:** No. Submission checks `contract.freelancer_id == current_user.id`. Approval/revision checks `contract.client_id == current_user.id`. The router maps violations to specific `403` messages. See [app/routers/deliverables.py](app/routers/deliverables.py).

### 10. “How are reviews protected from duplicates and invalid users?”

**Answer:** The contract must be completed, and the reviewer must be the client or freelancer on that contract. The reviewee and review type are derived from the contract. A unique database constraint prevents the same reviewer from reviewing the same contract twice. Client reviews also recompute the freelancer’s aggregate rating and completed-project count. See [app/services/review_service.py](app/services/review_service.py) and [app/models/review.py](app/models/review.py).

### 11. “What happens if a user submits empty or invalid data?”

**Answer:** Pydantic validates request bodies before the route runs. Required text is stripped and checked, money is positive with fixed decimal precision, dates must be timezone-aware and future, and unexpected fields are rejected. FastAPI returns `422` validation errors, while domain conflicts are mapped to `409` and authorization failures to `403`.

### 12. “What happens if the internet drops in the middle of an action?”

**Answer:** The frontend currently does not have a full retry/idempotency system. If a request reaches the backend and commits but the response is lost, the UI may show a failure even though the database changed. Critical actions are transaction-safe, but I would add idempotency keys and reconciliation/refetch behavior to make repeated retries safe.

### 13. “How does the dispute workflow work?”

**Answer:** Either contract participant opens a dispute. It starts `OPEN`. Only admins can list it, move it to `UNDER_REVIEW`, and resolve it. The resolver ID is stored with the resolution. Participants can view disputes on their own contracts, while admins can view every dispute. See [app/services/dispute_service.py](app/services/dispute_service.py).

### 14. “What features are not actually implemented yet?”

**Answer:** Payments, messaging, notifications, real deliverable file storage, forgot-password, email verification, admin user suspension/restoration, and audit-log endpoints are not implemented. The notification bell and admin user/audit pages are placeholders. The deliverable feature currently stores a URL, not an uploaded file.

### 15. “What would you improve first?”

**Answer:** I would first align task UI transitions with backend transitions, require an approved deliverable before contract completion, add task tests and frontend tests, and add explicit conflict handling for concurrent proposal acceptance. Next I would add rate limiting and a real audit trail. Those changes address the most important correctness and security gaps without expanding the product into unnecessary architecture.

---

## 7. Quick-Reference File Cheat Sheet

| Feature / check | Frontend page or hook | Backend route / service / model |
|---|---|---|
| Registration/login/session | [web/src/app/(public)/register/page.tsx](web/src/app/(public)/register/page.tsx), [web/src/app/(public)/login/page.tsx](web/src/app/(public)/login/page.tsx), [web/src/app/providers.tsx](web/src/app/providers.tsx) | [app/routers/auth.py](app/routers/auth.py), [app/services/auth_session_service.py](app/services/auth_session_service.py), [app/models/auth_session.py](app/models/auth_session.py) |
| Auth route protection | [web/src/middleware.ts](web/src/middleware.ts), [web/src/app/(app)/layout.tsx](web/src/app/(app)/layout.tsx) | [app/dependencies/auth.py](app/dependencies/auth.py) |
| Role-aware navigation | [web/src/components/shared/sidebar/index.tsx](web/src/components/shared/sidebar/index.tsx) | [app/models/user.py](app/models/user.py), [app/dependencies/auth.py](app/dependencies/auth.py) |
| Client/freelancer profiles | [web/src/app/(app)/profile/page.tsx](web/src/app/(app)/profile/page.tsx) | [app/routers/profiles.py](app/routers/profiles.py), [app/services/profile_service.py](app/services/profile_service.py), [app/models/profile.py](app/models/profile.py) |
| Avatar upload | [web/src/app/(app)/profile/page.tsx](web/src/app/(app)/profile/page.tsx) | [app/routers/profiles.py](app/routers/profiles.py), [app/services/avatar_storage.py](app/services/avatar_storage.py) |
| Create/edit/publish/cancel project | [web/src/app/(app)/projects/new/page.tsx](web/src/app/(app)/projects/new/page.tsx), [web/src/app/(app)/projects/[projectId]/edit/page.tsx](web/src/app/(app)/projects/[projectId]/edit/page.tsx), [web/src/app/(app)/projects/[projectId]/page.tsx](web/src/app/(app)/projects/[projectId]/page.tsx) | [app/routers/projects.py](app/routers/projects.py), [app/services/project_service.py](app/services/project_service.py), [app/models/project.py](app/models/project.py) |
| Public marketplace | [web/src/app/(app)/marketplace/page.tsx](web/src/app/(app)/marketplace/page.tsx), [web/src/app/(app)/marketplace/[projectId]/page.tsx](web/src/app/(app)/marketplace/[projectId]/page.tsx) | `GET /projects`, [app/routers/projects.py](app/routers/projects.py) |
| Submit/withdraw proposal | [web/src/app/(app)/marketplace/[projectId]/page.tsx](web/src/app/(app)/marketplace/[projectId]/page.tsx), [web/src/app/(app)/proposals/page.tsx](web/src/app/(app)/proposals/page.tsx) | [app/routers/proposals.py](app/routers/proposals.py), [app/services/proposal_service.py](app/services/proposal_service.py), [app/models/proposal.py](app/models/proposal.py) |
| Compare and accept proposals | [web/src/app/(app)/projects/[projectId]/page.tsx](web/src/app/(app)/projects/[projectId]/page.tsx) | [app/services/contract_service.py](app/services/contract_service.py), [app/models/contract.py](app/models/contract.py) |
| Contract list/detail | [web/src/app/(app)/contracts/page.tsx](web/src/app/(app)/contracts/page.tsx), [web/src/app/(app)/contracts/[contractId]/page.tsx](web/src/app/(app)/contracts/[contractId]/page.tsx) | [app/routers/contracts.py](app/routers/contracts.py), [app/services/contract_service.py](app/services/contract_service.py) |
| Tasks | [web/src/app/(app)/contracts/[contractId]/page.tsx](web/src/app/(app)/contracts/[contractId]/page.tsx) | [app/routers/tasks.py](app/routers/tasks.py), [app/services/task_service.py](app/services/task_service.py), [app/models/task.py](app/models/task.py) |
| Deliverables/revisions | [web/src/app/(app)/contracts/[contractId]/page.tsx](web/src/app/(app)/contracts/[contractId]/page.tsx) | [app/routers/deliverables.py](app/routers/deliverables.py), [app/services/deliverable_service.py](app/services/deliverable_service.py), [app/models/deliverable.py](app/models/deliverable.py) |
| Reviews/rating | [web/src/app/(app)/contracts/[contractId]/page.tsx](web/src/app/(app)/contracts/[contractId]/page.tsx), [web/src/app/(app)/freelancers/[userId]/page.tsx](web/src/app/(app)/freelancers/[userId]/page.tsx) | [app/routers/reviews.py](app/routers/reviews.py), [app/services/review_service.py](app/services/review_service.py), [app/models/review.py](app/models/review.py) |
| Open/view dispute | [web/src/app/(app)/contracts/[contractId]/page.tsx](web/src/app/(app)/contracts/[contractId]/page.tsx), [web/src/app/(app)/disputes/[disputeId]/page.tsx](web/src/app/(app)/disputes/[disputeId]/page.tsx) | [app/routers/disputes.py](app/routers/disputes.py), [app/services/dispute_service.py](app/services/dispute_service.py), [app/models/dispute.py](app/models/dispute.py) |
| Admin dispute queue | [web/src/app/(app)/admin/disputes/page.tsx](web/src/app/(app)/admin/disputes/page.tsx), [web/src/app/(app)/admin/disputes/[disputeId]/page.tsx](web/src/app/(app)/admin/disputes/[disputeId]/page.tsx) | [app/routers/disputes.py](app/routers/disputes.py), [app/services/dispute_service.py](app/services/dispute_service.py) |
| Admin route guard | [web/src/app/(app)/admin/layout.tsx](web/src/app/(app)/admin/layout.tsx) | `require_role(UserRole.ADMIN)` in [app/routers/disputes.py](app/routers/disputes.py) |
| Password/security settings | [web/src/app/(app)/settings/page.tsx](web/src/app/(app)/settings/page.tsx) | [app/routers/auth.py](app/routers/auth.py), [app/services/user_service.py](app/services/user_service.py) |
| API proxy and session cookies | [web/next.config.ts](web/next.config.ts), [web/src/lib/api-client.ts](web/src/lib/api-client.ts) | [app/main.py](app/main.py), [app/core/config.py](app/core/config.py) |
| Database migration history | [alembic/versions/](alembic/versions/) | [app/db/base.py](app/db/base.py), [alembic/env.py](alembic/env.py) |
| Backend tests | [tests/](tests/) | Core service/router/schema tests; no task test files |
