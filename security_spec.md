# Security Specification — Andreas Mod Cty

## 1. Data Invariants
1. **No PII Exposure**: Public collections (`mods`, `mod_comments`, `chat_messages`, `mod_likes`) never store email addresses, phone numbers, or private user fields—only public `authorName` and `authorUid`.
2. **Verified Identity on Writes**: All document mutations require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Owner-Scoped Personal Modpack**: `/users/{userId}/used_mods/{modId}` is readable and writable strictly by `request.auth.uid == userId`.
4. **Immutable Ownership & Timestamps**: `authorUid`, `createdAt`, and `visibility` cannot be forged or altered after creation; `createdAt` and `updatedAt` must equal `request.time`.
5. **Bounded Payloads**: Every string, array, and document ID is strictly length-bounded and pattern-validated.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated create on `/mods/mod1` -> Denied (`isSignedIn()`).
2. Unverified email create on `/chat_messages/msg1` -> Denied (`isVerified()`).
3. Author UID spoofing (`authorUid: "victim_uid"`) on `/chat_messages/msg1` -> Denied.
4. Client-forged timestamp (`createdAt: 2020-01-01`) on `/mods/mod1` -> Denied (`request.time` check).
5. Shadow field injection (`isAdmin: true`) on `/mods/mod1` -> Denied (`keys().hasOnly(...)`).
6. Oversized document ID (`1500` chars) on `/mods/{modId}` -> Denied (`isValidId()`).
7. Oversized `text` (`> 600` chars) on `/chat_messages/msg1` -> Denied.
8. Non-owner update on `/mods/mod1` -> Denied.
9. Immutable field (`authorUid` / `createdAt`) modification during mod update -> Denied.
10. Invalid channel enum (`channel: "private_admin"`) on `/chat_messages/msg1` -> Denied.
11. Cross-user read/write on `/users/victim_uid/used_mods/silentpatch` -> Denied (`isOwner()`).
12. Unbounded `dependencies` array (`> 8` items or non-string element) on `/mods/mod1` -> Denied.
