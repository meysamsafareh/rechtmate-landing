# RechtMate

RechtMate is a React and Vite legal case-management application.

## Stack

- React 18 and Vite
- Supabase Auth and Postgres
- Supabase Edge Functions
- Supabase private Storage bucket: `case-documents`
- Local PDF and DOCX text extraction (scanned PDFs still require OCR or pasted text)
- Tailwind CSS

## Local configuration

Copy `.env.example` to `.env.local` and set:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY`)

Use the public/publishable client key only. Never expose a Supabase service-role or secret key in a browser environment.

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The application uses the existing RechtMate Supabase project. Database administration credentials and privileged operations remain server-side in Supabase Edge Functions.
