# Departures — Job Application Tracker

A React app that tracks job applications as an airport departures board. Each
application is a "flight": **Applied → Interviewing → Offer / Rejected**,
shown as flip-board style status chips.

## Features

- Add, edit, and delete applications (company, role, status, date, location, link, notes)
- Status summary tiles you can click to filter the list
- Search by company, role, or location
- Click a status chip to cycle it to the next stage
- Days-since-applied counter per row
- Data is saved to your browser's local storage, so it persists between visits
- Responsive layout down to mobile

## Getting started

Requires [Node.js](https://nodejs.org) 18+.

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually `http://localhost:5173`).

To build a production version:

```bash
npm run build
npm run preview
```

## Project structure

```
job-tracker/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx     # React entry point
    ├── App.jsx      # All app logic and UI
    └── App.css      # Styling (departures-board theme)
```

## Notes

- No backend — everything lives in `localStorage` under the key
  `job-tracker-applications`. Clearing your browser storage clears the board.
- To reset to a blank board, delete that key from dev tools, or clear the
  seeded sample applications from the UI.
