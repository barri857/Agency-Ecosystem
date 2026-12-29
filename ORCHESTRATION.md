# Local worker contract

Run the server first. The same AGENCY_PORT applies to the bridge, which uses loopback only.

Commands:

- `node bridge.js ready` shows eligible queued tasks; `node bridge.js queue` includes blocking reasons.
- `node bridge.js task ID` returns the exact updatedAt used for optimistic concurrency.
- `node bridge.js token` generates a random UUID. Retain tokens and worker packet JSON only in a local private temporary directory.

Claim JSON (then `node bridge.js claim /path/to/claim.json`):

```json
{"taskId":"actual ID","expectedUpdatedAt":"exact timestamp from task read","worker":"authorized worker label","claimToken":"generated UUID","leaseMinutes":60}
```

A claim is accepted only on eligible queued tasks. Dependency acceptance and task-specific owner approval gate claims. Claim responses include the new timestamp and lease expiry, but never expose the token. Use the returned exact timestamp for subsequent requests.

Progress:

```json
{"taskId":"actual ID","expectedUpdatedAt":"fresh timestamp","worker":"same authorized label","claimToken":"same token","note":"actual verified progress"}
```

`node bridge.js progress /path/to/progress.json`.

Result:

```json
{"taskId":"actual ID","expectedUpdatedAt":"fresh timestamp","worker":"same authorized label","claimToken":"same token","packetId":"new unique UUID","status":"Review","result":"Actual deliverable, evidence, verification, limitations"}
```

`node bridge.js result /path/to/result.json`. Use Review or Blocked only. A repeated unchanged packet ID is idempotent; a reused ID with different content is rejected. Review requires separate owner acceptance in the work queue. A stale timestamp or expired lease requires reconciliation by the owner; never bypass or silently requeue. Worker authorization for specific scope and relevant permissions must also exist outside this local application.

The local bridge and UI coordinate actual records, not telemetry. No computer or agent runs merely because work appears on a map.
