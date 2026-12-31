# Report Box News

A responsive news portal powered by HTML, CSS, JavaScript, Supabase and Netlify.

## Features

- News homepage
- News categories
- Breaking news section
- Featured news
- Article details page
- Admin login and dashboard
- Create, edit and delete news
- Custom article buttons
- Advertisement placements
- Responsive mobile design
- Dynamic XML sitemap

## Project Structure

text
ReportBoxNews/
├── public/
│   ├── index.html
│   ├── article.html
│   ├── admin.html
│   ├── config.js
│   ├── robots.txt
│   └── assets/
│       ├── css/
│       ├── js/
│       └── images/
├── supabase/
│   ├── schema.sql
│   ├── categories.sql
│   ├── advertisements.sql
│   └── buttons.sql
├── netlify/
│   └── functions/
│       └── sitemap.js
└── netlify.toml


## Requirements

- GitHub account
- Netlify account
- Supabase project

## Supabase Setup

1. Open your Supabase project.
2. Open SQL Editor.
3. Run the required SQL files.
4. Configure the existing admin account.
5. Check database permissions and Row Level Security policies.

## Netlify Setup

1. Connect this GitHub repository to Netlify.
2. Set the publish directory to public.
3. Set the functions directory to netlify/functions.
4. Configure the environment variables:

text
SUPABASE_URL
SUPABASE_ANON_KEY
SITE_URL


5. Deploy the website.

## Important

Never expose the Supabase service_role key in public frontend files.

Configure Row Level Security before publishing the website.

## Project

Report Box News
