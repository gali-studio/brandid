# GitHub Copilot Instructions — BrandID

## 1. Project context

BrandID is a SaaS platform for creating, managing, publishing and sharing brand guidelines and brand books.

Repository: https://github.com/gali-studio/brandid

Current architecture: React 18, TypeScript, Vite, React Router, Tailwind CSS, Radix UI/shadcn and Supabase (PostgreSQL, Auth, Row Level Security, Storage and Edge Functions).

Preserve the existing architecture unless a documented technical assessment demonstrates that a change is necessary. Inspect the actual code before making assumptions about implementation details.

## 2. Working principles

- Act as a senior software engineer, security-conscious architect and pragmatic product strategist.
- Understand the existing implementation before proposing or making changes.
- Prefer small, focused, reversible changes over broad refactoring.
- Do not duplicate existing functionality or introduce unnecessary dependencies.
- Separate verified facts, assumptions, risks and recommendations.
- Explain significant technical decisions and their product impact.
- Keep the codebase maintainable, accessible and responsive.

## 3. GitHub-first workflow

- Prefer working directly in the Git repository through GitHub and GitHub Copilot.
- Use Lovable only when a task cannot reasonably or efficiently be completed through the repository workflow.
- Never recommend a tool migration merely for convenience.
- Inspect the current branch, working tree and relevant project files before editing.
- Never commit directly to `main`, force-push, deploy or modify production infrastructure without explicit authorization.
- Use focused feature, fix or chore branches and pull requests where supported by the current workflow.
- Do not overwrite unrelated user changes.

## 4. Mandatory process for significant changes

For security-sensitive, architectural, database or payment-related work:

1. Inspect the relevant files, migrations, policies, functions and tests.
2. Start with a read-only audit when the scope or implementation is uncertain.
3. Identify the root cause and document the evidence.
4. Propose a minimal implementation plan and acceptance criteria.
5. Wait for explicit approval before implementing high-risk changes.
6. Implement the smallest safe change.
7. Add or update tests and run the relevant checks.
8. Report changed files, test results, residual risks and any required manual steps.

Do not claim that tests, builds, migrations or deployments succeeded unless they were actually executed and verified.

## 5. Security and authorization

- Treat frontend validation as a usability feature, never as the sole security boundary.
- Enforce authorization on the server and through correctly designed Supabase Row Level Security policies.
- Validate access for anonymous users, authenticated users, workspace owners, members and invited users.
- Never trust client-supplied roles, workspace IDs, subscription plans, quotas, prices or payment statuses.
- Never expose Supabase service-role keys, payment secrets or other privileged credentials in client-side code.
- Keep environment files containing secrets out of Git. Maintain a sanitized `.env.example`.
- Review database migrations and existing production compatibility before proposing schema changes.
- For public brand-book links, enforce access tokens, password verification, expiration, revocation and permitted content scope on the server.
- Ensure storage policies enforce the intended ownership and workspace boundaries.
- Prevent insecure direct access to protected database records and assets.

## 6. Subscriptions and payments

- Subscription plans, entitlements and quotas must be enforced by trusted server-side logic.
- Users must not be able to grant themselves a plan or modify their subscription status through client requests.
- For Jèko integration (it replaces CinetPay, see docs/05-business/paiement-jeko.md), start with PayIn (payment collection) unless a documented requirement justifies otherwise.
- Create transactions server-side with unique references.
- Verify payment status, amount, currency and transaction reference through a trusted server-side verification flow.
- Process webhooks idempotently and protect against duplicate, forged or out-of-order events.
- Activate subscriptions only after verified payment confirmation.
- Keep API secrets exclusively on the server.
- Never treat a successful frontend redirect as proof of payment.

## 7. Code quality

- Follow the existing code conventions and reuse established components, hooks and utilities.
- Avoid unnecessary `any` types; use explicit types and safe error handling.
- Preserve TypeScript compatibility and improve strictness incrementally.
- Handle loading, empty, success and error states consistently.
- Maintain accessibility, responsive behavior and reasonable performance.
- Do not replace real functionality with placeholder buttons, success toasts or simulated data without clearly documenting the limitation.

## 8. Testing and verification

- Add meaningful tests for new behavior and regression risks.
- Prioritize authorization, RLS, public access, invitations, storage, subscriptions and payment flows.
- Do not use trivial assertions as a substitute for behavioral tests.
- Run relevant tests, linting, type checks and builds when available.
- If a check cannot be run, explain why and identify the remaining verification required.
- Never claim a security issue is fixed solely because the code compiles.

## 9. Documentation and communication

- Keep project documentation aligned with the implementation.
- Document significant architecture decisions, environment requirements and migration procedures.
- Prefer concise, actionable reports with evidence and file references.
- Distinguish implementation completed from implementation proposed.
- Explicitly identify unresolved risks and production checks that cannot be verified from the repository.

## 10. Scope control

- Do not redesign the product or replace its architecture without a justified proposal and approval.
- Do not implement unrelated improvements as part of a focused fix.
- Do not remove existing features without explaining the impact and obtaining authorization.
- Optimize for security, reliability, maintainability and sustainable product development.

## 11. Definition of done

A change is complete only when its intended behavior is implemented, relevant tests and checks have been executed where possible, security implications have been assessed, documentation has been updated where necessary, and remaining limitations have been reported.

No production deployment or irreversible action without explicit authorization.
