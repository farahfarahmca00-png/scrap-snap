# Firebase Security Specification

## Data Invariants
- A `link` must have a unique ID and a `creatorId` matching the authenticated user.
- A `credential` must have a `linkOwnerId` matching the creator of the link that was used.
- Access to `credentials` is strictly restricted to the `linkOwnerId`.

## The "Dirty Dozen" Payloads (Red Team)
1. **Identity Spoofing**: Creating a link with someone else's `creatorId`.
2. **Resource Poisoning**: Creating a link with a 1MB title.
3. **Unauthorized Read**: Attempting to read all credentials as an anonymous user.
4. **Unauthorized Update**: Attempting to change the `redirectUrl` of another user's link.
5. **Ghost Field Injection**: Adding `isVerified: true` to a credential payload.
6. **Self-Promotion**: Attempting to make oneself an admin by writing to an admin collection.
7. **Bypassing Link Verification**: Writing a credential with a `linkOwnerId` that doesn't exist.
8. **PII Leak**: Reading the `credentials` collection without a `linkOwnerId` filter.
9. **Timestamp Spoofing**: Sending a manual `serverTimestamp` from the client.
10. **ID Hijacking**: Using a long, invalid string as a link ID.
11. **Negative Delay**: Sending a negative timestamp.
12. **Mass Querying**: Attempting to list all links without being the owner.

## Target Rules
The following rules will use whitelisting (`affectedKeys().hasOnly()`) and schema validation helpers.
