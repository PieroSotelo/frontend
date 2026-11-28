# Contributing Guidelines

## Commit Message Convention

This repository follows **Conventional Commits** in English:

```text
<type>(<scope>): <description>
```

### Rules
- `type`: lowercase (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `style`, `perf`, `build`, `ci`).
- `scope`: optional, lowercase noun describing the area (`frontend`, `sales`, `products`, `api`, `shared`).
- `description`: lowercase, imperative mood, no trailing period, with a single space after `:`.

### Valid Examples
- `feat(sales): add exact cents calculation for order totals`
- `fix(api): sanitize server error messages in getApiErrorMessage`
- `refactor(suppliers): normalize backend aliases in response parsers`
- `test(products): add unit tests for monetary rounding`
- `docs(readme): link api contract and contributing guide`

### Invalid Examples
- `feat(Sales): Add new feature` (uppercase scope and description)
- `feat(frontend):agregar analíticas` (missing space after colon and Spanish description)
- `fix(productos): corregir error.` (Spanish scope/description and trailing period)
