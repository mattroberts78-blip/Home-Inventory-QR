# Home Inventory

A beginner-friendly home inventory app for tracking storage locations, numbered
bins, and the items inside them. Printed QR labels will open a bin directly in a
phone browser.

We are building this project one verified milestone at a time. The README will
grow with the application so it remains both the project manual and a learning
guide.

## Current status

Milestones 1 through 10 are complete. Milestone 11 deployment is documented below:

- the Sites-compatible Next.js foundation is installed;
- React, TypeScript, and Tailwind are configured;
- Git is initialized on the `main` branch;
- development, build, test, and lint commands are available;
- the local starter runs successfully.
- Sites D1 persistence is enabled;
- locations, bins, items, tags, and item-tag relationships are modeled;
- database constraints protect unique location names and bin numbers;
- the generated database migration is saved with the project.
- the inventory is protected by one shared household password;
- passwords are compared as hashes instead of stored as readable text;
- signed, secure browser sessions expire after seven days;
- login, logout, tamper protection, and safe redirects are tested.
- storage locations can be created, listed, edited, and deleted;
- names and descriptions are normalized and validated on the server;
- duplicate names are blocked regardless of capitalization;
- locations containing bins cannot be deleted accidentally.
- bins receive sequential numbers within each storage location;
- atomic D1 batches prevent duplicate numbers during simultaneous requests;
- deleted bin numbers are intentionally never reused;
- permanent bin IDs provide stable destinations for future QR codes;
- empty bins can be edited or deleted, while bins containing items are protected.
- items include a name, description, quantity, and reusable tags;
- item fields and tag limits are validated on the server;
- tags are normalized and shared rather than duplicated;
- items can be edited, moved between bins, and deleted safely;
- atomic database batches keep items and their tag relationships consistent.
- search covers item names, descriptions, tags, bin numbers, and locations;
- searches are case-insensitive and support friendly terms such as `Bin 002`;
- SQLite wildcard characters are escaped instead of being interpreted as SQL;
- results link directly to the matching item, bin, and location.
- every bin page displays a package-generated QR code;
- QR codes use permanent bin IDs instead of editable names or numbers;
- QR destinations are derived from the current site host for local and hosted use;
- login preserves the scanned bin destination for signed-out visitors.
- one bin or every bin in a location can be prepared for browser printing;
- labels use a 4 Ã— 2 inch layout with 10 labels per US Letter sheet;
- print-only CSS removes navigation and preserves QR contrast;
- labels include location, bin number, description, and permanent QR code.
- destructive actions require confirmation and relational rules protect data;
- repeated failed logins are limited to five per 15-minute window;
- accessible focus styles, a skip link, reduced-motion support, and friendly
  error pages improve keyboard and assistive-technology use;
- security headers reduce framing, content-sniffing, and browser-permission risk;
- `/api/health` verifies that the application can reach its database;
- a social preview image is included for links shared with family members.

## Printing labels

The print preview includes these Avery-compatible presets:

- 5160/8160: 1 Ã— 2â… inches, 30 per sheet;
- 5163/8163: 2 Ã— 4 inches, 10 per sheet (recommended for most bins);
- 5164/8164: 3â…“ Ã— 4 inches, 6 per sheet;
- 5168/8168: 3Â½ Ã— 5 inches, 4 per sheet.

Open a bin to print one label, or open a location to print all its labels. Pick
the matching Avery size in the preview before opening the browser print dialog.
The compact 5160 format has a smaller QR code, so test it with your phone before
printing a full sheet. In the browser print dialog:

1. choose US Letter paper;
2. set scale to 100% or Actual size;
3. disable browser headers and footers;
4. print a plain-paper test before loading adhesive labels.

## Architecture

```text
Phone or computer
        |
        v
Next.js application (React + TypeScript + Tailwind)
        |
        v
Drizzle database toolkit
        |
        v
Sites D1 (SQLite)
```

Each QR code contains a stable web address for one bin. Scanning it opens that
bin after the household password is entered.

## Prerequisite

- Node.js 22.13 or newer

Check your version:

```bash
node --version
```

## Local development

Install the project packages once:

```bash
npm install
```

Start the local site:

```bash
npm run dev
```

Then open the address printed in the terminal, normally
`http://localhost:3000`.

Stop the site with `Ctrl+C` in the terminal.

## Quality checks

```bash
npm run build
npm run lint
npm test
```

These commands compile the production site, check code quality, and run the
automated tests. We will run the relevant checks at the end of every milestone.

## Shared-password settings

Authentication uses two server-only environment variables:

- `SHARED_PASSWORD_HASH` is a salted PBKDF2 hash of the household password.
- `SESSION_SECRET` signs login cookies and must be a long random value.

The committed `.env.example` documents both names. Real values belong in the
ignored `.env.local` file during development and in Sites environment settings
after deployment. Never commit the real password or session secret.

The temporary local learning password is `inventory-demo`. Replace it before
publishing the finished app.

To generate a password hash without storing the readable password in the
database, run:

```bash
node --experimental-strip-types lib/auth/generate-hash.ts "your password"
```

## Production checklist

1. Run `npm run lint`, `npm test`, and `npm run build`.
2. Configure `SHARED_PASSWORD_HASH` and `SESSION_SECRET` as server-only Sites
   environment values.
3. Apply the checked-in Drizzle migrations to the hosted D1 database.
4. Deploy privately first and confirm `/api/health` returns `{"status":"ok"}`.
5. Print one plain-paper label at Actual size and scan its QR code.

Do not commit `.env.local`, production secrets, or local database files.

## Planned milestones

1. Foundation
2. Sites D1 and Drizzle database
3. Shared-password authentication
4. Storage locations
5. Sequentially numbered bins
6. Items and tags
7. Search
8. QR codes
9. Printable address labels
10. Production hardening
11. GitHub and deployment

## Hosting decision

This project uses Sites hosting. That replaces the original Vercel, Neon, and
Prisma plan with Sites D1 and Drizzle. D1 is a serverless SQLite database owned
and wired up by Sites. The product behavior and relational design remain the
same, while deployment has fewer moving pieces.

Photo storage is deliberately not enabled. A future photo milestone can add an
R2 bucket without changing the inventory tables.

