# Architecture rules

- Manual punch creation uses the shared insert-only conflict handler; existing punches are changed only by the explicit adjustment action, preserving original records when completing missing punches.
- Absence photos use private tenant-prefixed storage paths in document_url and on-demand signed URLs; batch absences share one upload, so deleting a row must not delete the shared file.