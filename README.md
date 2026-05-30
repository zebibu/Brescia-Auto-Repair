# Brescia-Auto-Repair

This repository is split into a frontend Expo app and a backend Supabase project so it is easier to push to GitHub and deploy each side independently.

## Folders

- `frontend/` React Native Expo application
- `backend/` Supabase schema, edge function, and backend env template

## Frontend

```bash
cd frontend
npm install
npm start
```

Typecheck:

```bash
cd frontend
npm run typecheck
```

## Backend

```bash
cd backend
supabase link --project-ref <project-ref>
supabase db push
supabase functions deploy create-payment-intent
```

## GitHub

Commit the whole repository so GitHub contains both deployment targets in one repo.
