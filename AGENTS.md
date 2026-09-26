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

## Architecture rules
- Roles live in `user_roles`; users self-select farmer/buyer once via `choose_role` RPC (admin never self-assignable) — prevents privilege escalation.
- Signed-in pages live under `src/routes/_authenticated/`; post-login destination comes from `homeFor()` in `src/lib/account.ts` — single source for onboarding/dashboard routing.
- Farm `verification_status` is guarded by a DB trigger (users can only move unverified→pending) — trust signals must not be self-granted.
