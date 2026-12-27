# 365-Day Ipon Challenge

A local-only savings tracker built with Next.js, TypeScript, Tailwind CSS, and Lucide icons. Choose any of the numbers from 1 to 365 and save that amount in Philippine pesos. The total goal is **₱66,795**.

## Features

- Live dashboard and progress bar.
- Responsive, searchable grid of all 365 numbers, with filters and random number selection.
- Add, view, edit, and remove deposits with dates and optional notes.
- Require a reason to remove a deposit and keep a local removal history.
- Savings history sorted by latest deposit.
- Browser LocalStorage persistence, JSON backup/restore, and CSV export.
- Dark mode, motivational progress messages, completion celebration, and reset confirmation.
- A one-time welcome credit for S’Ranz, which can also be reopened from the footer.
- A guided tour that appears whenever the app is opened and can be skipped, replayed, or stepped through.
- Five selectable accent colors (Emerald, Blue, Violet, Rose, and Amber) that work with either light or dark mode.
- No account, backend, cloud service, or paid API required.

## Technologies

- Next.js App Router and React
- TypeScript
- Tailwind CSS
- Lucide React
- Browser LocalStorage

## Prerequisites

- Node.js 20.9 or later
- npm (included with Node.js)

## Install

Open PowerShell in this project folder:

```powershell
cd C:\xampp\htdocs\365-ipon-challenge
npm.cmd ci
```

In PowerShell, use `npm.cmd` if your execution policy blocks `npm.ps1`.

## Run locally

```powershell
npm.cmd run dev
```

Keep the terminal open and visit [http://localhost:3000](http://localhost:3000) in your browser. Press **Ctrl+C** in the terminal to stop the development server.

## Production build

```powershell
npm.cmd run build
npm.cmd start
```

The production server also opens at [http://localhost:3000](http://localhost:3000). Stop it with **Ctrl+C**.

## Your data

Challenge progress, appearance preferences, and onboarding dismissal are stored in browser LocalStorage. Data is specific to this browser and device and does not synchronize elsewhere. Use **Export backup** to save a JSON copy and **Restore backup** to import one; restoring replaces current challenge data.

## Offline use

The first dependency installation requires internet access to download packages. Once installed, the app runs locally without a backend, paid service, or cloud connection. Keep the project's `node_modules` directory if you need to run it without internet; `npm ci` downloads dependencies again.
