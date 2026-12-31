# Report Box News Portal

A responsive Bengali news portal starter using GitHub, Supabase and Netlify.

## Features
- Responsive Bengali news homepage
- Breaking-news ticker, categories, search and article detail pages
- Supabase-backed news data
- Admin sign-in and dashboard for publishing, editing and deleting stories
- Row Level Security policies in `supabase/schema.sql`
- Netlify deployment configuration

## 1. Create Supabase project
1. Create a project at https://supabase.com.
2. Open SQL Editor and run `supabase/schema.sql`.
3. In Project Settings → API, copy the Project URL and anon/public key.

## 2. Configure the website
Edit `public/config.js`:
```js
window.APP_CONFIG = {
  SUPABASE_URL: "https://YOUR_PROJECT.supabase.co",
  SUPABASE_ANON_KEY: "YOUR_SUPABASE_ANON_KEY"
};
```
The anon key is intended to be public. Never put a Supabase service-role key in browser code.

## 3. Create an admin
1. In Supabase → Authentication → Users, create an account for the site administrator.
2. In SQL Editor, replace the email below and run:
```sql
insert into public.admins (user_id)
select id from auth.users where email = 'YOUR_ADMIN_EMAIL';
```
Only users listed in `public.admins` can create, edit or delete news.

## 4. Run locally
This is a static site. Open `public/index.html` through a local static server (for example VS Code Live Server). Do not use `file://` if your browser blocks module imports.

## 5. Deploy with Netlify
1. Upload this project to a GitHub repository.
2. In Netlify, choose Add new site → Import an existing project.
3. Connect GitHub and select the repository.
4. Build command: leave blank. Publish directory: `public`.
5. Deploy. Netlify reads `netlify.toml` automatically.

## Notes
- Add your own logo, contact details, editorial policy and privacy policy before launch.
- Configure Supabase Storage separately if you want image uploads. This starter accepts image URLs.
- Set up a custom domain in Netlify when ready.
