# Admin guide for the shop owner

Open `https://<your-site>/admin` and sign in with your email and password.
The panel works on a phone and a computer, in Uzbek or Russian (UZ / RU
switch at the bottom of the menu). **Chiqish** signs you out.

Everything you change appears on the website within a few seconds.

> **Prices and availability are currently switched off on the website.** You can
> still enter them in the admin panel; visitors do not see them. A developer
> turns them back on in `src/lib/features.ts`.

## Menu

| Menu item | What it is for |
| --- | --- |
| **Bosh panel** | Overview: counts, latest products, storage meter, quick actions |
| **Mahsulotlar** | Add, edit, hide, copy and delete products |
| **Bo'limlar** | Departments and their subcategories |
| **Bosh sahifa** | Which products appear on the homepage and in what order |
| **Do'kon suratlari** | Real photos of the shop (gallery), shown on the homepage and in the gallery |
| **Videolar** | Shop and product videos |
| **Aksiyalar** | Promotion banners with start and end dates |
| **Sayt sozlamalari** | Phone, Telegram, Instagram, address, map link, hours, texts, logo |

## Add a product

1. **Mahsulotlar → Yangi mahsulot**.
2. Fill in the name in Uzbek and Russian. Choose the department or
   subcategory (**Bo'lim yoki turkum**).
3. Optional: description, price, availability, video. Only write what is true.
   With no price, the website shows "Narxini so'rang" (ask for price).
4. Press **Saqlash va suratlar qo'shish**. The product is saved and the photo
   area opens.
5. Add photos: drag them in or tap to choose several at once. They are
   resized and compressed automatically without stretching.
6. Turn on **E'lon qilingan** when it is ready to be seen, and press **Saqlash**.

Switches under **Saytda ko'rinishi**:

- **E'lon qilingan** — visible on the website. Off = draft, only you see it.
- **Yangi kelgan** — shows in "New arrivals" with a "New" badge.
- **Tavsiya etilgan** — shows in "Featured products" with a badge.
- **Bo'lim qatorida bosh sahifada** — shows in its department's row on the homepage (up to 5).

**Mavjudligi** (availability) is set by hand: *Mavjud* (available),
*Tugagan* (out of stock) or *Ko'rsatilmasin* (show no label). There is no
stock counting.

Other buttons on a product page: **Ko'rib chiqish** (see it exactly as on the
website, even as a draft), **Nusxa olish** (copy as a new draft, with photos),
**O'chirish** (delete forever, photos included).

## Photos

- The **first photo is the main photo** (shown on cards). Use **Asosiy qilish**
  on another photo to make it the main one, or the arrows to change the order.
- The swap icon replaces a photo with a new file; the bin icon deletes it.
- Only upload real photos of your goods.

## Departments and subcategories

**Bo'limlar** lists the departments. You can rename them, change the
order with the arrows, add a photo, or turn one off (**Nofaol** hides it from
the website).

**Turkum qo'shish** adds a subcategory inside a department (for example
"Erkaklar aksessuarlari" inside "Erkaklar uchun mahsulotlar"). Subcategories
appear as filters on the department page.

**Bo'lim telefoni** (optional, departments only) gives a department its own
phone number, for example a separate number for "Qurilish mollari". The
product pages in that department then show this number instead of the main
phone from **Sozlamalar**, and the contact page lists it as an extra row.
Leave it empty to use the main phone.

Deleting a department never deletes products: you choose where its products
move first. A department that still has subcategories cannot be deleted until
those are deleted or moved.

## Homepage

**Bosh sahifa** controls the product rows on the homepage:

- **Yangi kelgan mahsulotlar** — products marked "Yangi kelgan" (up to 8).
- **Bo'limlar qatorlari** — one row per department (up to 5 products). If you
  pick fewer than 5, that department's newest products fill the row.
  A department with no products is not shown.
- **Tavsiya etilgan mahsulotlar** — up to 8.

Add with **Mahsulot qo'shish**, reorder with the arrows, remove with
**Olib tashlash** (this only removes it from the row, not from the site).

The title and text at the top of the homepage are in **Sayt sozlamalari**, with
an optional background photo (also selectable in **Do'kon suratlari**).

### Where each photo and video appears

| Place on the homepage | Where it comes from |
| --- | --- |
| The two shopfront photos at the very top | **Sayt sozlamalari → 1-do'kon surati / 2-do'kon surati**. Until you choose others, the prepared photos are shown |
| Large department photos below them | The department's own photo (**Bo'limlar**). Without one: the first product you put in that department's homepage row |
| Large product in each department row | The first of the five products in that row (**Bosh sahifa**) |
| Photo beside the address | Your first horizontal photo in **Do'kon suratlari**. Until you add one, a default shop photo is shown |
| Video, right under the two shopfronts | The first published video in **Videolar**. Upright phone videos keep their shape |
| Background behind the main title (optional) | **Sayt sozlamalari → Bosh sahifa surati** |
| Logo | **Sayt sozlamalari** |

Gallery photos and the promotion appear in the middle of the page as soon as
you publish one.

## Videos

The shop film "Do'kon bo'ylab sayr" is stored with the website, not in your
photo/video storage, so it uses none of the 1 GB. To hide it, switch it off in
**Videolar**. To replace it, open it, upload your own file and save; the
department list beside the film belongs to this film only and disappears. The
shop's name and phone number are part of the picture: if they change, the film
has to be made again.

1. **Videolar → Yangi video**. Enter the title in both languages.
2. Upload an MP4 or WebM file (up to 50 MB; a progress bar shows the upload),
   and optionally a poster image (the picture shown before playing).
3. Turn on publishing and save. Videos never start by themselves with sound —
   the visitor presses play.

To show a video on a product's page, open the product and choose it under
**Mahsulot videosi**.

Phone videos are large. Keep clips short (15–30 seconds). A 1-minute video is
often over 50 MB and will be refused.

## Promotions

**Aksiyalar → add**: title, text, optional image and dates. The list shows
whether each one is a draft, scheduled, live or expired.

## Storage

The dashboard shows how much space photos and videos use. The free plan has
**1 GB in total**, and each file can be up to **50 MB**. A yellow banner
appears at 80%, a red one at 95%. When it is full, new uploads are refused but
everything on the site keeps working. Delete unneeded files, or ask your
developer to upgrade the plan. Deleting a file frees space immediately.

## Changing the password

Open **Sozlamalar**, scroll to the bottom to **Parolni o'zgartirish**, type the current
password, then the new one twice. Use at least 8 characters.
