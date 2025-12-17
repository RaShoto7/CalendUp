# CalendUp

MVP Next.js (App Router) pour extraire des événements depuis un screenshot d'emploi du temps via Gemini Vision et les insérer directement dans Google Calendar.

## Stack
- Next.js + TypeScript + App Router
- Tailwind CSS + Framer Motion
- Auth.js/NextAuth (Google Provider)
- Gemini API (multimodal) et Google Calendar API

## Prérequis
- Node.js 18+
- Compte Google Cloud avec clé Gemini API
- Identifiants OAuth Google (client ID + secret) avec scopes Calendar

## Démarrage local
1. Dupliquer `.env.example` en `.env.local` et compléter :
```
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=une_valeur_random
GEMINI_API_KEY=...
```
2. Installer les dépendances :
```
npm install
```
3. Lancer le serveur de dev :
```
npm run dev
```
4. Ouvrir http://localhost:3000.

## Routes principales
- `/` : landing minimal + CTA de connexion
- `/import` : dropzone/upload, aperçu image, envoi vers `/api/extract`
- `/review` : édition rapide des événements détectés, bouton d'insertion Calendar
- `/done` : confirmation

## API
- `POST /api/extract` (multipart form-data `image`): envoie l'image à Gemini avec un schema strict, renvoie `{ timezone, events[] }`.
- `POST /api/calendar/insert` (JSON `{ events, timezone }`): utilise l'access_token de session pour insérer sur le calendrier principal avec déduplication via `extendedProperties.private.fingerprint`.

## Sécurité et stockage
- Aucune persistance serveur (pas de DB). Les événements intermédiaires sont stockés en `sessionStorage` côté client.
- Les fichiers uploadés ne sont pas sauvegardés et ne sont pas logués.

## Déploiement Vercel
- Config par défaut Next.js. Pensez à définir les variables d'environnement dans le dashboard Vercel.
