# Storage and hosting limits

The site starts on free plans. This page explains the limits in plain terms.

## Supabase Free plan

| Limit | Amount | Meaning |
| --- | --- | --- |
| File size | 50 MB **per file** | Each single photo or video must be under 50 MB. It is not a daily limit. |
| File storage | 1 GB **in total** | All photos and videos together. It does **not** reset each month. |
| Database | 500 MB | Product names, descriptions, prices, settings. Text is tiny: thousands of products use a few MB. |
| Inactivity | paused after 7 days | Prevented by the GitHub keep-alive workflow (see SETUP.md). |

### What fits in 1 GB

- Photos are compressed automatically when uploaded: about 0.2–0.5 MB each.
  300 photos ≈ 60–150 MB.
- Videos are uploaded as they are. A 1-minute phone video is often 50–150 MB,
  which is above the 50 MB file limit. Short clips (15–30 s, 720p or 1080p)
  are usually 10–40 MB. 5–7 such clips ≈ 70–280 MB.

So 100–300 photos plus a handful of short videos fit comfortably.

### How the owner knows the limit is near

- The admin **dashboard** shows a storage meter (files and database, used / limit).
- From **80%** a yellow warning banner appears at the top of every admin page.
- From **95%** it turns red: new uploads may be refused.
- An upload larger than 50 MB is refused with an error message straight away.

### What happens when storage is full

Nothing already on the site breaks: all photos and videos keep showing. Only
**new uploads** are refused. Two ways out:

1. Delete photos/videos that are no longer needed (old products, unused videos), or
2. Upgrade the Supabase project to **Pro** ($25/month: 100 GB files, 8 GB
   database, much larger files allowed, no pausing), then set `STORAGE_LIMIT_MB=100000`
   and `DATABASE_LIMIT_MB=8000` on the host.

A video stored elsewhere can also be added by link on the Videos page, which
uses no Supabase storage. The link must point directly to an MP4 or WebM file;
a YouTube or Instagram page link will not play.

## Website hosting

The website itself (Netlify free) has generous limits for a shop showcase:
photos and videos are served by Supabase, not by the host. Bandwidth on the
Supabase Free plan is 5 GB of file downloads per month; if the site becomes
busy enough to exceed it, that is the time to move to Pro.
