# Security Specification — 감자도리 방명록

## 1. Data Invariants
1. **No Login / No PII**: This is a public, login-free guestbook explicitly requested by the user. Documents in `/guestbookEntries/{entryId}` contain only `author`, `message`, and `createdAt`. No emails, phone numbers, UIDs, or private user fields are permitted.
2. **Append-Only Immutability**: Visitors may read and create new entries only. Updates and deletions are strictly denied (`allow update, delete: if false;`) so no visitor can overwrite or erase another visitor's message.
3. **Strict Schema & Bounds**:
   - `keys()` must contain `['author', 'message', 'createdAt']` and nothing else (no shadow/ghost fields).
   - `author` must be a `string`, length `1..30`, matching `.*\\S.*` (non-whitespace).
   - `message` must be a `string`, length `1..200`, matching `.*\\S.*` (non-whitespace).
   - `createdAt` must equal `request.time` (server timestamp only).
4. **Path Variable Hardening**: Single-document operations (`get`, `create`) validate `isValidId(entryId)` (`^[a-zA-Z0-9_\\-]+$`, `size() <= 128`).
5. **Default Deny**: Any path outside `/guestbookEntries/{entryId}` is denied read and write access.

## 2. The "Dirty Dozen" Attack Payloads
1. **Shadow field on create**: `{ "author": "감자", "message": "안녕", "createdAt": "SERVER_TIME", "isAdmin": true }` → DENIED (`hasOnly`).
2. **Empty author**: `{ "author": "", "message": "안녕", "createdAt": "SERVER_TIME" }` → DENIED (`size() >= 1`).
3. **Whitespace-only author**: `{ "author": "   ", "message": "안녕", "createdAt": "SERVER_TIME" }` → DENIED (`matches('.*\\S.*')`).
4. **Oversized author (>30 chars)**: `{ "author": "가".repeat(31), "message": "안녕", "createdAt": "SERVER_TIME" }` → DENIED (`size() <= 30`).
5. **Empty message**: `{ "author": "감자", "message": "", "createdAt": "SERVER_TIME" }` → DENIED (`size() >= 1`).
6. **Whitespace-only message**: `{ "author": "감자", "message": "   \n  ", "createdAt": "SERVER_TIME" }` → DENIED (`matches('.*\\S.*')`).
7. **Oversized message (>200 chars)**: `{ "author": "감자", "message": "하".repeat(201), "createdAt": "SERVER_TIME" }` → DENIED (`size() <= 200`).
8. **Spoofed past/future timestamp**: `{ "author": "감자", "message": "안녕", "createdAt": "2020-01-01T00:00:00Z" }` → DENIED (`createdAt == request.time`).
9. **Wrong type for message**: `{ "author": "감자", "message": 12345, "createdAt": "SERVER_TIME" }` → DENIED (`is string`).
10. **Missing required field**: `{ "author": "감자", "createdAt": "SERVER_TIME" }` → DENIED (`hasAll`).
11. **Unauthorized update on existing entry**: `update({ "message": "변조" })` → DENIED (`allow update: if false`).
12. **Unauthorized delete / invalid ID / unknown collection**: `delete()` or write to `/admins/me` → DENIED.

## 3. Red Team Audit Summary
- **Identity Spoofing / PII Leak**: Not applicable — no auth tokens, roles, emails, or UIDs exist in the schema.
- **Shadow Update / Ghost Fields**: Blocked by `hasAll` + `hasOnly` on create and `allow update: if false`.
- **Resource Poisoning / Denial of Wallet**: Blocked by `isValidId(entryId)`, strict `.size()` caps on every string, and `limit(100)` bounded client query.
- **Temporal Spoofing**: Blocked by `incoming().createdAt == request.time`.
- **Note**: Because this app intentionally omits login per user request, anyone on the web can post public messages up to the validated length limits. Review and consider adding authentication, App Check, or rate limiting before high-traffic public deployment.
