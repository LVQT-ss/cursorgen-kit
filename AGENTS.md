## Cursor Cloud specific instructions

This repository (`my-agent-kit/`) is a documentation-only project — a collection of Markdown skill files, templates, and guides for AI coding agents. There is no application to build, no dependencies to install, and no services to run.

### Structure
- `my-agent-kit/global/` — Layer 1: universal skills (safe-commit, pre-commit-check, auto-fix)
- `my-agent-kit/stacks/nestjs-nextjs/` — Layer 2: NestJS + Next.js stack skills, templates, and UI themes
- `my-agent-kit/projects/` — Layer 3: per-project configs (AGENTS.md, specs, master prompt)

### Development
- No build step, no test suite, no lint — all content is Markdown.
- To validate: check file existence and structure with `find my-agent-kit/ -type f | sort`.
- Refer to `my-agent-kit/README.md` for the overall usage guide.
