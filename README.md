# KTG Veda — Admin Panel

Store management and operations portal for **KTG Veda**, built with Next.js, React, Redux Toolkit, and Tailwind CSS.

## Requirements

- Node.js `>= 20.9`

## Tech Stack

- **Framework:** Next.js 16
- **State Management:** Redux Toolkit (`@reduxjs/toolkit`, `react-redux`)
- **Styling:** Tailwind CSS v4
- **Charts & Rich Text:** Recharts, Jodit React

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables:
   Create `.env.local` and set your backend API base URL (`NEXT_PUBLIC_API_URL`).

3. Run the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3001` in your browser.

## Available Scripts

- `npm run dev` — Start the local development server on port `3001`
- `npm run build` — Build for production
- `npm run start` — Start the production server on port `3001`
