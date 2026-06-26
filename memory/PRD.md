# FastTrack — Fastener Manufacturing Tracking App

## Overview
A real-time raw-material → finished-goods tracking app for fastener manufacturing. Workers update batch production stages from the factory floor; the admin dashboard reflects all changes live via WebSocket.

## Tech Stack
- Backend: FastAPI + MongoDB (Motor async) + JWT (PyJWT/jose) + WebSocket
- Frontend: Expo SDK 54, React Native, expo-router (file-based), react-native-reanimated
- Design: Brutalist industrial light theme (zero radius, thick borders, mono numerics, industrial orange #EA580C accent)

## Roles
- **Worker**: View all batches, create new batches, update batch stages
- **Admin**: Real-time dashboard (counters, by-stage breakdown, live activity feed), view all batches, view detail

## Production Stages (8)
Raw Material → Wire Drawing → Heading → Threading → Heat Treatment → Plating → QC → Finished Goods

## Key Backend Endpoints (`/api`)
- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- `GET /stages` — list of stages with labels
- `GET /batches` (optional `?stage=`), `POST /batches`
- `GET /batches/{id}`, `POST /batches/{id}/update-stage`
- `GET /dashboard/stats` — totals, in-progress, finished, qty done, by-stage counts, recent activity
- `WS /api/ws/dashboard?token=…` — broadcasts `batch_created` and `stage_updated` events to all clients

## Frontend Routes
- `/login` — branded login with quick-fill demo buttons
- `/worker/batches` — list with horizontal stage chips, live WS refresh
- `/worker/create` — create batch (lot, material, grade, size, quantity, notes)
- `/worker/profile` — sign out
- `/admin/dashboard` — 2×2 metric grid, by-stage breakdown bars, live feed with pulsing dot
- `/admin/batches`, `/admin/profile` — reuse worker views
- `/batch/[id]` — full timeline, history log, bottom-sheet stage update modal

## Seeded Demo Accounts
- admin@fasttrack.com / admin123
- worker@fasttrack.com / worker123

## Notable Features
- WebSocket-driven real-time updates on both worker and admin screens
- Per-batch immutable history log (who, when, what stage, notes)
- Stage-coloured badges (raw=neutral, in-progress=industrial orange, QC=yellow, finished=green)
- Brutalist UI: 8-step progress bars, monospace lot numbers and quantities, sharp borders
- Haptic feedback on login, stage update, and create-batch success
