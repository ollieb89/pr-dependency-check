# PR Dependency Check

GitHub Action that ensures `package.json` and `package-lock.json` are modified together.

## Usage

```yaml
uses: ollieb89/pr-dependency-check@v1
with:
  github-token: ${{ github.token }}
```

## Features

- Fails if `package.json` is changed without `package-lock.json`.
- Fails if `package-lock.json` is changed without `package.json`.
- Works on PR events.

---
Built by [Revenue Builder](https://github.com/ollieb89).
