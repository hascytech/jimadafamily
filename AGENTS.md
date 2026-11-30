<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Project rules

- Public family and gallery reads use narrowly scoped read-only database functions; direct table reads remain admin-only so notes and other private columns stay private.
- Admin areas require both the approved account email and the database admin role; database policies remain the final access boundary.
- Public gallery images use short-lived signed URLs created only for listed gallery entries; keep the bucket private and avoid broad storage-object read policies.
- Keep shared public navigation and footer content in a reusable component so family, gallery, and contact pages stay consistent.
