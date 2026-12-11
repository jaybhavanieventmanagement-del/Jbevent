# JB Event — Event Equipment & Stage Solutions

A responsive public catalogue for JB Event. Visitors can browse equipment categories, view photos, watch demonstration videos and contact the business through WhatsApp. Product prices are not displayed.

## Public and admin pages
- Public catalogue: `/`
- Private admin page: `/admin` (requires the `ADMIN_KEY`)
- The public navigation does not display an admin link.
- The admin page shows its management tools only after the admin key is verified.
- Upload and delete API routes independently verify the admin key.

## Features
- Responsive catalogue with search and category/media filters.
- Admin uploads for photos and videos using signed Cloudinary uploads.
- MongoDB stores catalogue metadata.
- Individual item pages with photo/video viewing.
- WhatsApp enquiry links with item name, category and item URL.
- No product price field or price display.

## Requirements
- Node.js 20+
- MongoDB Atlas database
- Cloudinary account
- Vercel account

## Run locally
1. Open this folder (the folder containing `package.json`) in VS Code.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Fill in MongoDB, Cloudinary, admin key and WhatsApp number.
5. Run `npm run dev`.
6. Open `http://localhost:3000`.

## Environment variables
- `MONGODB_URI`: MongoDB Atlas connection string.
- `MONGODB_DB`: database name (default `mediahub`).
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Cloudinary credentials.
- `ADMIN_KEY`: long random secret; never expose it as a `NEXT_PUBLIC_` variable or commit it to GitHub.
- `NEXT_PUBLIC_WHATSAPP_NUMBER`: digits only, including country code (India example: `91XXXXXXXXXX`).
- `NEXT_PUBLIC_SITE_URL`: deployed public URL without trailing slash.

## Deploy to Vercel
1. Import the GitHub repository or connect the existing project.
2. Set the Root Directory to the folder containing this `package.json` (in the provided archive, `mediahub-project`).
3. Framework Preset: Next.js.
4. Build Command: `npm run build`.
5. Output Directory: leave as the Next.js default.
6. Add all required environment variables in Vercel Project Settings → Environment Variables.
7. Deploy and check `/` and `/admin`.

## Security notes
The `/admin` page is a separate private management route. API endpoints also check `ADMIN_KEY`; hiding the admin link alone is not treated as security. The current admin key is kept in the browser session storage after successful verification and sent only in requests to this site's protected API. Use HTTPS and a strong random key, and rotate it if it has ever been shared. For higher-security production use, replace the shared-key flow with a proper identity-provider session and add rate limiting/audit logging.

Cloudinary and hosting plans have upload, storage and bandwidth limits. Only upload media you have permission to publish.
