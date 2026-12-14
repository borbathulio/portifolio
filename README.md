<div align="center">

# Thúlio Borba — Front-End Software Engineer

**A fast, accessible personal portfolio built with Next.js 15, React 19, TypeScript and Tailwind CSS,
backed by a typed API route and PostgreSQL, and fully containerized with Docker Compose.**

![Next.js](https://img.shields.io/badge/Next.js_15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker_Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)

[**LinkedIn**](https://www.linkedin.com/in/thulioborba) · [**GitHub**](https://github.com/borbathulio) · [**Email**](mailto:borbathulio@gmail.com)

<br/>

<img src="docs/demo.gif" alt="Animated demo: scrolling through the portfolio and switching from dark to light theme" width="880"/>

</div>

---

## 👋 About me

I'm a **Front-End Software Engineer** from Recife, Brazil, with **5 years of experience** building
production interfaces in agile teams (Scrum and Kanban). I currently work on a
**micro-frontend platform and a Web Components design system** at Frotcom International. Before that I
**led a front-end team** building a healthtech product, and shipped high-conversion landing pages
that helped generate **over BRL 170 million in a single Black Friday**.

| Area | What I work with |
| --- | --- |
| **Frameworks** | React, Next.js (App Router), Vue 3, Astro, Gatsby, Lit / Web Components |
| **Languages** | TypeScript, JavaScript (ES2023+), HTML5, CSS3 |
| **UI & styling** | Tailwind CSS, shadcn/ui, design systems, Storybook, responsive and accessible UI |
| **State & forms** | Valtio, React Hook Form, Zod |
| **Data viz** | Chart.js, dashboards, virtualized lists and grids |
| **Architecture** | Micro-frontends, monorepos (pnpm + Turborepo), feature flags (PostHog) |
| **Back end** | Node.js, REST APIs, PostgreSQL, MongoDB, MySQL, C#/.NET |
| **Quality & delivery** | Code review, XSS hardening and input sanitization, CI/CD, Docker, AWS |

---

## ✨ Highlights of this project

- **Modern React stack:** Next.js 15 App Router with React 19, strict TypeScript and Tailwind CSS.
- **Dark and light themes:** CSS custom properties with a persisted user preference (`useTheme` hook + `localStorage`).
- **Scroll animations:** reveal effects driven by `IntersectionObserver`, with no animation library and no layout thrashing.
- **Fast by default:** self-hosted fonts via `next/font`, a statically prerendered home page and roughly 109 kB first-load JS.
- **Full-stack contact form:** a typed `POST /api/contact` Route Handler validates input on the server, rejects HTML markup (XSS-safe) and stores messages in **PostgreSQL**.
- **UX states:** loading, success and error feedback on the form, with `aria-busy` and `role="alert"` for assistive tech.
- **Production-ready container:** a multi-stage Dockerfile using Next.js `standalone` output, run as a non-root user.
- **One-command setup:** `docker compose up` starts the app and the database, with a health check and automatic schema creation.

---

## 📸 Screenshots

| Dark theme | Light theme |
| :---: | :---: |
| <img src="docs/screenshots/hero-dark.png" alt="Hero section in dark theme" width="440"/> | <img src="docs/screenshots/hero-light.png" alt="Hero section in light theme" width="440"/> |
| **Selected work** | **Contact form (saved to PostgreSQL)** |
| <img src="docs/screenshots/projects-dark.png" alt="Projects section" width="440"/> | <img src="docs/screenshots/contact-sent.png" alt="Contact form success state" width="440"/> |

<details>
<summary><b>📱 Mobile view</b></summary>
<br/>
<img src="docs/screenshots/mobile.png" alt="Portfolio on an iPhone 13" width="300"/>
</details>

---

## 🏗️ Architecture

```mermaid
flowchart LR
    user(["👤 Visitor<br/>(browser)"])

    subgraph compose["🐳 docker compose"]
        direction LR
        subgraph app["app · Next.js 15 (Node 22)"]
            direction TB
            page["App Router UI<br/>React 19 · Tailwind<br/><i>statically prerendered</i>"]
            api["Route Handler<br/>POST /api/contact<br/><i>validation + sanitization</i>"]
            pool["pg connection pool<br/>app/lib/db.ts"]
            api --> pool
        end
        db[("PostgreSQL 16<br/>contact_messages")]
        vol[["pgdata volume"]]
        init["db/init.sql<br/><i>runs on first boot</i>"]
        pool -- "SQL (parameterized)" --> db
        init -. creates schema .-> db
        db --- vol
    end

    user -- "GET /" --> page
    user -- "fetch() JSON" --> api
```

**Request flow for the contact form**

```mermaid
sequenceDiagram
    participant B as Browser (Contact.tsx)
    participant A as /api/contact
    participant D as PostgreSQL
    B->>A: POST { name, email, message }
    A->>A: Validate length, email format and reject HTML
    alt invalid
        A-->>B: 422 { fields: [...] }
    else valid
        A->>D: INSERT ... RETURNING id
        D-->>A: id
        A-->>B: 201 { ok: true, id }
    end
    B->>B: Show success or error state
```

---

## 🚀 Running locally

### Option 1: Docker (recommended, one command)

**Requirements:** [Docker](https://docs.docker.com/get-docker/) with Compose v2.

```bash
git clone https://github.com/borbathulio/portifolio.git
```

```bash
cd portifolio
```

```bash
docker compose up
```

That's it. Open **http://localhost:3000**.

Compose will:
1. Start **PostgreSQL 16** and create the `contact_messages` table from `db/init.sql`.
2. Wait until the database is **healthy** (`pg_isready`).
3. Build the Next.js app in a multi-stage image and start it on port **3000**.

Useful commands:

```bash
docker compose up -d --build                     # run in background, rebuilding the app image
```

```bash
docker compose exec db psql -U portfolio -c "SELECT * FROM contact_messages;"   # see saved messages
```

```bash
docker compose down -v                           # stop everything and delete the database volume
```

> Want different credentials? Set `POSTGRES_USER`, `POSTGRES_PASSWORD` and `POSTGRES_DB` in your shell
> or in a `.env` file next to `docker-compose.yml`. Both services pick them up.

### Option 2: Node.js dev server (hot reload)

**Requirements:** Node.js 20+ and npm.

```bash
npm install
```

```bash
cp .env.example .env.local      # points DATABASE_URL at localhost:5432
```

```bash
docker compose up -d db         # start only the database
```

```bash
npm run dev
```

Open **http://localhost:3000**.

> The site also runs **without a database**. If `DATABASE_URL` isn't set, the contact API still accepts
> the message (HTTP `202`, `stored: false`), so static previews such as Vercel work out of the box.

### Available scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Create an optimized production build (`standalone` output) |
| `npm run start` | Serve the production build |

---

## 🔌 API

### `POST /api/contact`

```bash
curl -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@company.com","message":"Hi! Let us talk about a front-end role."}'
```

| Status | Meaning |
| --- | --- |
| `201` | Saved: `{ "ok": true, "stored": true, "id": 1 }` |
| `202` | Accepted without a DB configured: `{ "ok": true, "stored": false }` |
| `400` | Body is not valid JSON |
| `422` | Validation failed: `{ "fields": ["email", "html", ...] }` |
| `500` | Database error |

**Validation rules:** `name` is 2 to 120 chars, `email` must be a valid address, and `message` is 5 to 5000 chars.
HTML tags are rejected in `name` and `message`. All queries are parameterized to prevent SQL injection.

---

## 📁 Project structure

```
portifolio/
├── app/
│   ├── api/contact/route.ts   # Route Handler: validation + insert into Postgres
│   ├── components/            # Hero, About, Skills, Projects, Contact, ThemeToggle...
│   ├── hooks/useTheme.ts      # Dark/light theme with persisted preference
│   ├── lib/db.ts              # Shared pg Pool (safe across hot reloads)
│   ├── globals.css            # Design tokens (CSS variables) + animations
│   ├── layout.tsx             # Fonts (next/font) + metadata
│   └── page.tsx               # Page composition + IntersectionObserver reveals
├── db/init.sql                # Database schema (auto-applied by Postgres)
├── docs/                      # README screenshots and demo GIF
├── Dockerfile                 # Multi-stage build → minimal non-root runtime
├── docker-compose.yml         # app + PostgreSQL with health check and volume
└── next.config.ts             # output: 'standalone'
```

---

## 🤝 Let's connect

I'm open to **Front-End / Software Engineer** opportunities, remote or hybrid.

- 💼 LinkedIn: [linkedin.com/in/thulioborba](https://www.linkedin.com/in/thulioborba)
- 🐙 GitHub: [github.com/borbathulio](https://github.com/borbathulio)
- ✉️ Email: [borbathulio@gmail.com](mailto:borbathulio@gmail.com)

<div align="center">
<sub>Built with ☕ in Recife, Brazil · Next.js · React · TypeScript · Tailwind CSS · PostgreSQL · Docker</sub>
</div>
