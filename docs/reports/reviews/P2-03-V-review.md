# P2-03-V review of the Control Room review queue

| Field | Value |
| --- | --- |
| Verifier | Codex (GPT-6) |
| Date | 2026-12-15 (Africa/Kigali) |
| Reviewed source | `f7329ed682849605af3598d88bbf48f2bc7c0640` on `task/P2-01-C1` |
| Verdict | **Verified with findings** |

## Acceptance criteria

| Criterion | Result | Evidence |
| --- | --- | --- |
| Request authentication | Verified | The server action passes the request headers to `publishFromQueue`. It calls `payload.auth` and returns before querying the queue if there is no user. The integration test covers missing and invalid credentials through that function. [Server action](../../../apps/web/src/admin/review-actions.ts#L17) · [Authentication](../../../apps/web/src/admin/review.ts#L154) · [Integration test](../../../apps/web/tests/integration/review.int.test.ts#L80) |
| Only current queue entries and approved slugs | Verified | The function rebuilds the queue as the user and obtains each mutation target from the resulting map. The queue is limited to the eight content collections and six content globals. A supplied key by itself cannot select a mutation target. [Allowlist](../../../apps/web/src/admin/review.ts#L12) · [Queue membership](../../../apps/web/src/admin/review.ts#L168) |
| Reads and writes under the user's access | Verified | Queue collection and global reads, and both mutation calls, pass the authenticated user and `overrideAccess: false`. The review view checks for a user with admin access before calling the queue. [Reads](../../../apps/web/src/admin/review.ts#L94) · [Writes](../../../apps/web/src/admin/review.ts#L169) · [View gate](../../../apps/web/src/admin/components/ReviewView.tsx#L16) |
| No Users, Media or Inquiries mutation | Verified | None are in the queue allowlists. The test includes rejected keys for all three, a published project, an unknown project ID and an unknown global. [Allowlist](../../../apps/web/src/admin/review.ts#L12) · [Integration test](../../../apps/web/tests/integration/review.int.test.ts#L95) |
| Two modes and visibility | Finding R1 | The code admits `publish` and `publish-public`. Globals refuse `publish-public`. Plain Publish can carry a changed draft visibility into the published version. [Modes](../../../apps/web/src/admin/review.ts#L73) · [Writes](../../../apps/web/src/admin/review.ts#L180) |
| Per-item outcomes | Verified | Each selected key gets a success or failure. An absent key, a global in public mode and an update that throws are handled within the item loop. The mixed-selection test covers successful and refused keys in one call. [Item loop](../../../apps/web/src/admin/review.ts#L173) · [Integration test](../../../apps/web/tests/integration/review.int.test.ts#L142) |

## Finding R1 · Medium · Plain Publish can change live visibility

The ordinary Publish branch sets `_status: 'published'` and leaves `visibility` to the document Payload publishes. In the installed Payload 3.95.0 source, `updateByIDOperation` loads the latest collection version via `getLatestCollectionVersion` and passes it to `updateDocument` as the base for the update. For an existing published record with a different visibility on its latest draft, the saved version can therefore take the draft visibility. For example, a private live record with a public draft can become public via plain Publish. The test that publishes a newer draft updates its title and keeps the same visibility in both versions, so it does not exercise the divergence. This finding is from inspection. [Write branch](../../../apps/web/src/admin/review.ts#L187) · [Existing test](../../../apps/web/tests/integration/review.int.test.ts#L122)

For ordinary Publish of an already-published record, read the live visibility as the authenticated user with `overrideAccess: false` and preserve it explicitly, or refuse the item if the draft and live visibilities differ. Bind the decision to the publication operation so a concurrent update cannot invalidate the check. Keep the existing draft visibility for first publication and reserve explicit public promotion for `publish-public`. Add coverage with differing live and draft visibility.

## Verification and limits

From the P2-01-C1 worktree root, `pnpm.cmd --filter web test:int tests/integration/review.int.test.ts` exited 0 with all 9 tests passing in 251.05 seconds. The file ran by itself against a throwaway Neon dev schema. Free physical memory was 2,237,972,480 bytes at launch. A check during the run recorded 689,905,664 bytes and the file completed through its teardown.

The integration tests call the authenticated function directly. Live HTTP dispatch, browser form behavior, publication with divergent draft visibility and concurrency are **Unverified** at runtime. Part B changed only this report.
