# DevMate — AI Code Reviewer

Paste your code and get an instant review: bugs, security problems and bad practices, each with a severity level, an explanation and a fixed version of your code.

**Live demo:** https://devmate-gamma.vercel.app

![DevMate reviewing Python code with a SQL injection bug](docs/devmate-screenshot.png)

---

## Features

- **Finds real problems:** bugs, security holes (such as SQL injection or hardcoded passwords), performance issues and readability problems
- **Severity levels:** 🔴 High (bugs, crashes, security), 🟡 Medium (performance, bad practice), 🟢 Low (style)
- **Improved code:** a corrected version of your code, ready to copy with one click
- **Side-by-side view:** original and improved code next to each other, with a list of what changed
- **11 languages plus auto-detect:** Python, JavaScript, TypeScript, Java, C++, C#, Go, Rust, PHP, Ruby, SQL
- **Review history:** saves your last 15 reviews in the browser, so you can reopen or delete them
- **Export:** download any review as a Markdown (`.md`) file
- **Editor with line numbers** and syntax-highlighted results

## How it works

1. You paste code in the browser and click **Review Code**.
2. The page sends the code to a Next.js API route (`/api/review`) on the server.
3. The server sends the code to Claude (Haiku 4.5) with a prompt that asks for a review in a fixed JSON shape (`language`, `summary`, `issues[]`, `improvedCode`).
4. The page shows the summary, the issues and the improved code.

The API key stays on the server and is never sent to the browser.

## Tech stack

| Part | Technology |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| AI | Claude Haiku 4.5 via the Anthropic SDK |
| Code display | react-syntax-highlighter |
| Storage | Browser localStorage (review history) |
| Hosting | Vercel |

## Run it locally

You need Node.js 20+ and an Anthropic API key from [console.anthropic.com](https://console.anthropic.com).

```bash
git clone https://github.com/merajularsh/devmate.git
cd devmate
npm install
```

Create a file called `.env.local` in the project folder:

```env
ANTHROPIC_API_KEY=your-key-here
```

Start the app and open http://localhost:3000:

```bash
npm run dev
```

## Project structureapp/
├── page.tsx # The whole UI: editor, results, history, export
├── api/review/route.ts # Server route that sends code to Claude and returns JSON
├── layout.tsx
└── globals.css
## What I learned

- **Prompt engineering for structured output:** getting an LLM to return consistent JSON that a UI can rely on, and cleaning the response before parsing it
- **Keeping secrets on the server:** calling the AI from a Next.js API route, so the API key never reaches the browser
- **Handling failures:** validating input, catching API errors and showing a clear message to the user
- **Deploying to production:** environment variables on Vercel and debugging differences between local and live
- **Using Git to recover:** I tried adding Stripe payments, decided to drop them, and used Git history to restore the last working version cleanly

## Privacy

Your code is sent to the Anthropic API to be reviewed. Reviews are saved only in your own browser. Don't paste passwords, API keys or other secrets.

## Author

**Merajul Arsh**: fresher building AI-powered developer tools

- GitHub: [@merajularsh](https://github.com/merajularsh)
- Live project: https://devmate-gamma.vercel.app
