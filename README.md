# <img src="public/logo.svg" width="44" height="44" alt="" align="absmiddle" /> You Build It

<p>
  <a href="https://youbuildit.vercel.app"><picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="brand/banner.png">
    <img src="brand/banner.webp" width="800" alt="You Build It. Less watching, more building. A menu of six features, Search, Choose, Read, Tick off, Continue and Compare, beside the site, which plays each one.">
  </picture></a>
</p>

<p>
  <a href="app"><img src="https://img.shields.io/badge/Next.js%2016-site-A5D6B9?style=flat-square&labelColor=26754E&logo=nextdotjs&logoColor=A5D6B9" alt="Built with Next.js 16"></a>
  <a href="components"><img src="https://img.shields.io/badge/React%2019-interface-A5D6B9?style=flat-square&labelColor=26754E&logo=react&logoColor=A5D6B9" alt="Interface in React 19"></a>
  <a href="tsconfig.json"><img src="https://img.shields.io/badge/TypeScript-strict-A5D6B9?style=flat-square&labelColor=26754E&logo=typescript&logoColor=A5D6B9" alt="Strict TypeScript"></a>
  <a href="prisma/schema.prisma"><img src="https://img.shields.io/badge/PostgreSQL-database-A5D6B9?style=flat-square&labelColor=26754E&logo=postgresql&logoColor=A5D6B9" alt="Challenges in PostgreSQL"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/Bun%201.3.11-tooling-A5D6B9?style=flat-square&labelColor=26754E&logo=bun&logoColor=A5D6B9" alt="Runs on Bun 1.3.11"></a>
  <a href=".flox/env/manifest.toml"><img src="https://img.shields.io/badge/Flox-dev%20env-A5D6B9?style=flat-square&labelColor=26754E" alt="Developed with Flox"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/PolyForm%20Shield-license-A5D6B9?style=flat-square&labelColor=26754E" alt="PolyForm Shield license"></a>
  <a href="https://github.com/youbuildit/youbuildit.dev/releases"><img src="https://img.shields.io/github/v/release/youbuildit/youbuildit.dev?style=flat-square&label=release&labelColor=26754E&color=A5D6B9" alt="Latest release"></a>
</p>

Learn by building real applications. Explore free coding challenges, implement them in your own language, and compare available reference solutions. No account required.

[Explore challenges](https://youbuildit.vercel.app/challenges) · [Documentation](docs/README.md) · [Contribute](docs/contributing.md)

## Run locally

```bash
flox activate
bun install --frozen-lockfile
cp .env.example .env.local
# Set a development PRISMA_DATABASE_URL in .env.local.
bun run dev --hostname 127.0.0.1 --port 4317
```

Next.js, React, and TypeScript power the interface; Prisma Accelerate connects challenge content to PostgreSQL. Documentation lives in `docs/` and also renders at `/docs`.

See [local development](docs/local-development.md) for configuration, [architecture](docs/architecture.md) for diagrams, and [the API reference](docs/api.md) for public endpoints.

## Quality and releases

`bun run check` runs formatting, lint, types, Markdown/Mermaid validation, the LOC budget, and tests. `bun run verify` also builds production. Git hooks run these checks and the browser journeys on your computer. No checks run on GitHub: before merging, a maintainer runs them with Bellows (`bellows verify --repository youbuildit/youbuildit.dev --base origin/main --profile local`).

Releases and deployments are run by hand: `scripts/release.sh` publishes the next patch release. See [contributing](docs/contributing.md) for the go-live steps.

Licensed under [PolyForm Shield](LICENSE).
