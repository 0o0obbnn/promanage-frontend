# Domain Docs

## Layout

Single-context repository:

```
/
├── CONTEXT.md          # Domain glossary, shared language
├── docs/
│   └── adr/            # Architecture Decision Records
│       ├── 0001-record-architecture-decisions.md
│       └── TEMPLATE.md
└── src/
```

## Consumer Rules

When exploring codebase:
1. Read `CONTEXT.md` first to understand domain vocabulary
2. Check `docs/adr/` for decisions in area you're touching
3. Use `CONTEXT.md` terms exactly in code, tests, and documentation
4. When introducing new terms: add to `CONTEXT.md`
5. When making load-bearing architectural decisions: offer ADR

## ADR Criteria

Create ADR only when all three true:
1. Hard to reverse
2. Surprising without context
3. Result of genuine trade-off

## Format

See `docs/adr/TEMPLATE.md`
