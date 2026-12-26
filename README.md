# Anwar's MERN portfolio

MongoDB + Express + React (Vite) + Node.

## Run it
1. `npm run install:all`
2. Copy `server/.env.example` to `server/.env` and set your own JWT_SECRET, ADMIN_PASSWORD and MONGO_URI (local MongoDB or a free MongoDB Atlas link).
3. Terminal 1: `npm run dev:server`   Terminal 2: `npm run dev:client`
4. Open http://localhost:5173 for the site and http://localhost:5173/admin to log in and add projects.

## Features
- Public site: hero, projects, about and education, skills, contact form, light/dark by system setting
- Admin (/admin): JWT login, add, edit and delete projects with screenshot upload, read contact messages
- Rate limits on login and contact form

## Before you deploy
- Uploaded screenshots are saved on the server disk; hosts like Render or Vercel wipe that disk. Move uploads to Cloudinary or similar when you go live.
- Edit your details in `client/src/profile.js`.
