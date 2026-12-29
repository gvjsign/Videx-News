# Security Specification for Videx News (Firestore)

## Access Model & Roles
- **Public (`unauthenticated`)**: Read-only access to public broadcast catalog (`channels`, `videos`, `shorts`, `playlists`, `comments`, `ads`, `tickerItems`, `trending`, `newsArchive`, `notifications`, `search_queries`) and single-doc read of `video_reactions`. No public writes anywhere.
- **Authenticated User (`isSignedIn()`)**:
  - Full CRUD on their own `/users/{userId}` profile (cannot set or modify `role` beyond `'user'`), `/users/{userId}/readLater/{articleId}`, `/loopHistory/{historyId}`, and `/notes/{noteId}` (strictly scoped by `userId == request.auth.uid`).
  - Create-only on `/reports/{reportId}`, `/search_logs/{logId}`, and `/ad_clicks/{clickId}` with server-side validation and owner binding.
  - Controlled updates on `/video_reactions/{videoId}`, `/comments/{commentId}`, `/trending/{topicId}`, `/search_queries/{queryId}`, and single-field `viewsCount` increment (+1) on `/videos/{videoId}`.
- **Admin (`isAdmin()`)**: Verified bootstrapped admin email (`gvksign@gmail.com` with `email_verified == true`) or trusted admin document whose `role` is `'admin'` or `'chief_admin'`. Manages catalog content, ads, ticker items, news archives, notifications, regional search analytics, projects, reports, and user lists.

## Data Invariants
1. Default-deny catch-all (`match /{document=**} { allow read, write: if false; }`) rejects all unmatched paths.
2. Document IDs created by clients must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
3. No collection permits unauthenticated writes (`allow write: if true` or `allow create: if true`).
4. Users cannot self-assign or escalate `role` to `'admin'` or `'chief_admin'`.
5. Reports require `reporterId == request.auth.uid`, an allowlisted `reason`, `itemType` in `['video', 'comment']`, and `createdAt == request.time`.
6. Owner fields (`userId`, `reporterId`) are immutable after creation on user-owned collections.
7. Sensitive logs (`search_logs`, `ad_clicks`, `reports`, `regional_search_analytics`, `users` list) are readable only by admins (or the document owner for their own user profile).
8. Public strings, URLs, and maps are strictly bounded in size and type to prevent payload abuse.

## The "Dirty Dozen" Adversarial Payloads
1. Unauthenticated write to `/newsArchive/{date}` or `/search_queries/{id}` → **DENY**.
2. Authenticated non-admin creating `/users/{uid}` with `role: "chief_admin"` → **DENY**.
3. Authenticated non-admin updating `/users/{uid}` to change `role: "user"` → `"admin"` → **DENY**.
4. Reading another user's `/users/{otherUid}` or listing `/users` as non-admin → **DENY**.
5. Non-admin reading `/search_logs`, `/ad_clicks`, `/reports`, or `/regional_search_analytics` → **DENY**.
6. Creating a `/reports/{id}` with forged `reporterId != request.auth.uid` or forged `createdAt != request.time` → **DENY**.
7. Updating `/videos/{id}` as non-admin to alter `title`, `videoUrl`, or jump `viewsCount` by +1000 → **DENY**.
8. Creating `/ads/{id}` with invalid `type` or oversized `title`/`videoUrl` → **DENY**.
9. Modifying another user's `/loopHistory/{id}` or `/notes/{id}` or reassigning `userId` → **DENY**.
10. Deleting `/channels/{id}`, `/videos/{id}`, `/notifications/{id}`, or `/tickerItems/{id}` as non-admin → **DENY**.
11. Creating `/video_reactions/{id}` with negative counts or non-map `userReactions` → **DENY**.
12. Updating or deleting immutable append-only records in `/search_logs` or `/ad_clicks` → **DENY**.
