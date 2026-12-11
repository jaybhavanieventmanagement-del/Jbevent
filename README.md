# MediaHub — Event Equipment Catalog

A starter catalog website for event-management equipment such as DJ fog machines, low-lying fog machines, haze machines and stage effects.

## Included
- Responsive catalog with search, category filters and media-type filters.
- Admin upload page with Cloudinary signed uploads.
- MongoDB metadata storage.
- Video playback, image viewing and download link.
- WhatsApp enquiry link with item name, category and public item URL.
- Per-item Open Graph metadata so WhatsApp can attempt to show a link preview.
- No product price field or price display.

## Important limits
This is a starter project, not unlimited free hosting. Vercel Hobby, MongoDB Atlas and Cloudinary have plan limits and acceptable-use rules. Large collections and frequent video streaming may require a paid storage/transfer plan. A normal Cloudinary video URL may play progressively; reliable adaptive HLS streaming and broad codec/quality support may require additional configuration or a streaming service. Do not promise instant playback on every network.

## Requirements
- Node.js 20+
- MongoDB Atlas database
- Cloudinary account
- Vercel account (for deployment)

## Run locally
1. Extract the ZIP.
2. Open the folder in VS Code.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local`.
5. Fill in MongoDB, Cloudinary, admin key and WhatsApp number.
6. Run `npm run dev`.
7. Open `http://localhost:3000`.

## Environment variables
See `.env.example`. `ADMIN_KEY` is a secret. Never put it in a `NEXT_PUBLIC_` variable, GitHub repository, or share it with visitors.

`NEXT_PUBLIC_WHATSAPP_NUMBER` must be digits only, including country code, e.g. `91XXXXXXXXXX`.
Set `NEXT_PUBLIC_SITE_URL` to your deployed public URL (without trailing slash) before using WhatsApp links and previews.

## Cloudinary notes
The admin page uploads files directly from the browser using a short-lived server-generated signature, so the Cloudinary API secret is never sent to the browser. Cloudinary's upload plan/file-size limits still apply. The starter currently handles photos and videos. The document option is shown as a placeholder and needs a raw-file upload implementation before use.

## Deploy to Vercel
1. Push this project to a private GitHub repository.
2. Import it into Vercel.
3. Add every variable from `.env.example` in Vercel Project Settings → Environment Variables.
4. Set `NEXT_PUBLIC_SITE_URL` to your Vercel URL or custom domain.
5. Deploy.
6. Open `/admin`, enter the `ADMIN_KEY`, and upload your first media item.

## Security before public launch
- Use a long random `ADMIN_KEY`.
- Keep the MongoDB user restricted to the required database.
- Restrict Cloudinary upload presets/settings and set upload size limits.
- Add rate limiting, admin sessions, audit logs and stronger role-based authentication before using this for sensitive/private media.
- This starter is a public catalog: uploaded items are visible to visitors. Do not upload private or copyrighted content unless you have permission.


## JB Event category and album gallery

The admin dashboard now supports creating event categories (for example Birthday, Wedding, Engagement) and uploading each photo/video into a named album within a category. The public homepage displays category cards, album filtering, and photo/video filters. Category records are stored in the MongoDB `categories` collection; media records are stored in `media` with `category` and `album` fields. Existing media records without an album are shown under `General`.


## UI update
- Homepage now uses visual celebration thumbnails instead of a text-heavy category list.
- Clicking Birthday, Wedding, etc. opens a dedicated celebration album page.
- Album media is presented as horizontal photo/video rows grouped by album.
- Every media card has a WhatsApp enquiry icon that links to that exact item URL. The item page includes Open Graph metadata so WhatsApp-compatible link previews can show the item preview.
- The interface uses a warm celebration palette, floral details, subtle fireworks/sparkles, rounded editorial cards and responsive mobile layouts.


## Admin bulk upload and category management
- Open `/admin` and authenticate with `ADMIN_KEY`.
- Select multiple photos/videos at once, or use the folder picker in supported desktop browsers.
- All selected files are uploaded sequentially into the chosen category and album; each file is titled from its filename (optionally prefixed by the entered media title).
- Deleting a category requires confirmation and removes its media records and attempts to delete each associated Cloudinary image/video. The dashboard reports any Cloudinary cleanup failures.
