# Phase 9.5 · Media Library

## Access and boundaries

Use /en/admin/media, /fr/admin/media or /de/admin/media. A confirmed, active owner or administrator must sign in. The public catalog remains anonymous. The application uses the existing HTTP-only session and Supabase publishable key. Server calls forward the user's bearer token to Storage and PostgREST after checking Auth and the profile. Never set an operator secret in application or Vercel variables.

The development project qusdzolrzfbudwzenasy already has migration 20261228105247_media_library applied. It adds media translation fields, private file details, a removal queue and transactional administrator functions. Existing Storage policies and the six shared catalog photos were preserved. Do not replay migrations on this project. The two buckets retain their 50 MiB cap.

## Working with media

1. Select files or drop them into the upload area. The queue handles one transfer at a time. Cancel while waiting or transferring. Retry a failed or cancelled file, or dismiss it. Keep the page open during processing.
   - **Success** — Each completed item appears as a private draft with a thumbnail.
   - **Failure** — Check file format, codec, size and session. Reload the library before retrying an ambiguous network failure to avoid a duplicate. Final processing cannot be cancelled. A browser refresh loses the in-memory queue.
2. Select a thumbnail. Preview the image or play the clip, inspect dimensions, size, duration and audio information, and optionally enter a folder name. A folder is an organizational label. Search includes file names, IDs, folders and localized text. Filter by type, folder or status. Sort by newest, name or original size.
   - **Success** — A saved folder appears in the filter. Select All to clear a filter. Legacy shared placements have no upload timestamp or source size.
   - **Failure** — If an edit conflicts with another session, close and reload before reapplying the changes. A closed dialog discards unsaved edits.
3. Switch between EN, FR and DE to edit title, description, alternative text and optional timed video captions. Provide alt text in every language you edit. Publishing requires all three. Captions accept WebVTT text starting with WEBVTT and containing timed cues. Check timing manually. Captions are not generated automatically.
   - **Success** — Saving Published creates a public derivative on a new path and exposes the published metadata. A video and its poster change state together. Publication alone does not assign a file to a product, category or gallery.
   - **Failure** — Review the missing translations or WebVTT structure. If a browser cannot decode the source, export a compatible format before uploading. The service remuxes video without transcoding.
4. Archive or return a managed, unused publication to draft before deleting it. Confirm permanent deletion only after checking the filename and preview. Existing references, shared seed placements and generated posters prevent unsafe operations.
   - **Success** — The item disappears after confirmation. The removal queue is empty. Cancellation leaves the item intact.
   - **Failure** — If a file is referenced, leave it in place until the owning module can safely remove the reference. If cleanup is pending, reload and use Retry cleanup. If it persists, verify the current user's role and bucket access before retrying. Never delete Storage rows directly. Public caches may outlive archival.

## Validation and delivery

| Input | Default limit | Processing |
|---|---:|---|
| JPEG, PNG, WebP | 12 MiB | One image up to 40 megapixels. Decode, auto-orient, strip metadata and encode WebP up to 4096 pixels per side. |
| MP4 | 50 MiB | H.264, optionally AAC |
| WebM | 50 MiB | VP8 or VP9, optionally Opus or Vorbis |

Videos support one video track and at most one audio track, up to 9 megapixels and 10 minutes. A duration of 30 seconds or less is classified as a clip. The browser decodes a frame for the poster. Sharp validates the poster and generates WebP derivatives. Mediabunny checks container, track structure, duration and codecs and remuxes without copying descriptive tags. Input, poster and thumbnail are separate objects. The server does not decode every frame or perform malware scanning. Use trusted admin sources.

The optional server settings MEDIA_IMAGE_MB and MEDIA_VIDEO_MB accept whole MiB values from 1 through 50. The defaults need no extra configuration. After approval, set any overrides on the development project, restart locally or redeploy, then verify the upload area shows the expected values. If an invalid configuration is reported, restore the defaults. Never increase client limits beyond the bucket cap.

The server authorizes a signed upload for one random private path under assets/incoming. The browser sends bytes directly to Storage, then submits metadata and a bounded poster to the application. Treat signed URLs as temporary credentials. A previously issued URL can remain usable for its scoped path until expiry. Finalization, previews, state changes and deletion recheck the session. Private originals stay under assets/library. Public delivery uses versioned paths in catalog. The normal application never exposes a secret or a user token to client JavaScript.

Database and Storage operations cannot share a transaction. The database atomically updates the parent, poster, translations and private record, and queues old objects for removal on withdrawal or deletion. The application compensates for known upload failures. An interrupted or indeterminate upload can leave staged or unreferenced objects. Review the exact prefix against both media tables and any pending removals before requesting approval for manual cleanup. Do not remove broadly by folder or age.

## Validation and release

- From application/web on Node 24, run npm run check:media with FFmpeg on PATH, npm run check:supabase, npm run check:i18n, node scripts/check-content.mjs, npm run lint, npm run build and npx tsc --noEmit --incremental false. FFmpeg is a local test dependency only. Run node scripts/check-admin.mjs 3000 and node scripts/check-routes.mjs 3000 against the local server. The original check-live.mjs compares the initial seed exactly and is appropriate only before later catalog edits.
- The [SQL policy test](../supabase/tests/media-library.sql) uses a dedicated development owner transaction and rolls back. Confirm authorization before running remote tests. Live fixture tests need explicit approval for temporary public uploads and deletion. Never test destructive operations on real catalog records.
- Live development testing passed for six synthetic uploads, including a 5,713,369-byte MP4. Chromium exercised file selection, drag-and-drop, queued cancellation, retry, malformed input, localized editing, folder and text filters, video playback, publication, archival and deletion confirmation. Silent and sound-enabled WebM played with the expected audio decode behavior. MP4 downloads decoded with FFmpeg. Public poster and video ranges returned 206. Anonymous and cross-origin requests were denied, a stale revision was rejected and revocation immediately blocked the page and API. A referenced test asset could not be archived or deleted.
- Chromium and axe checks covered the library and editor at 1366, 768, 375 and 320 CSS pixels. No automated violations or horizontal overflow were observed. Local Webpack production and isolated Turbopack Preview builds passed. Cleanup left 14 catalog media rows, six public photos, no private objects, no pending removal tasks and no temporary identities.
- Keep stephworld.ndeluma.com on develop in the development Vercel Production scope. After an approved push, use branch-scoped Preview variables for feature/admin-media-library. Verify signing, uploads above 4.5 MB, playback, private denial and cleanup under actual hosted limits with authorized fixtures. On failure check project pinning, HTTPS origin, signed upload transport, Storage limits and function duration. Avoid raising limits or broadening access without approval.
- SMTP and permanent onboarding remain deferred. The Supabase advisor flagged disabled leaked-password protection. Review it separately before onboarding. No Auth configuration was changed. Hosted authenticated Preview, physical mobile devices, assistive technologies and full 50 MiB load testing remain release checks.
