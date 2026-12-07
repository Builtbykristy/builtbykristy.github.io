# Built by Kristy — demo sites

This repo is Kristy's agency site, published with GitHub Pages at builtbykristy.com.
The `demos/` folder holds **sample websites built for real local businesses** that she cold-calls.
They are pitch samples, not the businesses' real sites.

Kristy is learning as she builds. After each build, explain in 3–5 short bullets **what** you did and **why** (hosting, database, security), in plain language.

## Files

- `demos/leads.csv` — the leads, numbered by `lead_no` (1–9 = picks, 10–14 = backups). One row per business.
- `demos/_reference/` — Kristy's earlier Demo 1 (HVAC). Use it as the design reference. Never deploy or link to it.
- `demos/_templates/home-services/` — base template for HVAC and plumbing (build this first).
- `demos/_templates/clinic/` — base template for dentist, chiropractor and med spa.
- `demos/<slug>/` — one finished demo per lead, using the `slug` column.

## How a request works

When Kristy says **"build the demo for #N"**:

1. Read row N of `demos/leads.csv`.
2. Copy the base template named in `base_template` into `demos/<slug>/`.
3. Put every business detail (name, phone, address or service areas, hours, rating, review count, licence #, reviews) in **one file**: `demos/<slug>/site.config.js`. Pages read from it. No business details hard-coded anywhere else, so a detail swap takes 5 minutes.
4. Fill the content (see rules below), then show her a summary of what still needs her input (e.g. licence #, service areas, real reviews).
5. Do not deploy until she says so and the security checklist passes.

If the base template for that lead doesn't exist yet, stop and offer to build the template first.

## Design rules

- Font: Geist. Follow the design rules in the reference demo (mobile menu, problem section, benefits, privacy, terms and 404 pages).
- Mobile first: most visitors call from a phone. The phone number is a tap-to-call button, visible at the top on every page.
- Photos: free stock photos only (Unsplash, Pexels). Never copy photos from the business's Google profile.
- Each demo in a niche gets its own colour palette and hero, so the 3 demos don't look identical.

## Copy and proof rules

- Show the real Google rating and review count from the CSV.
- Reviews: use the text in `real_reviews` if filled in, quoted exactly, with the reviewer's first name only. If empty, write 2–3 short quotes clearly labelled **"Sample review"**. Never present invented reviews as real.
- Services: build from `google_categories` plus standard services for the niche. No prices unless Kristy gives them.
- Licence #: show `licence_no` if filled; otherwise leave a visible placeholder "Licence # [to confirm]".
- `service_area_only = yes`: no street address; show a service-areas section instead (placeholder towns, marked to confirm).
- Voice: friendly local.

### Intake answers

- **HVAC (and plumbing until Kristy gives her own):** main action = book a service call; offers = same-day repair (hero) + free estimate on new installs + tune-up special; objections = will they come today, cost, trust, upsell; voice = friendly local; proof = real Google rating + sample quotes labelled as sample.
- **Plumbing, dentist, chiropractor, med spa:** before building the first demo of that niche, ask Kristy the intake questions (main action, offers, audience, top 3 objections, proof, voice) and add her answers here.

## Sample-site rules (every demo)

- A slim banner at the top of every page: "Sample design prepared for <business_name> by Built by Kristy."
- `<meta name="robots" content="noindex, nofollow">` on every page, so Google never lists it as the business's site.
- Footer credit: "Demo by Built by Kristy" linking to builtbykristy.com.

## Booking form and database

- Booking form saves to Firebase Firestore.
- Kristy decides per demo whether to use a shared demo Firebase project or its own — ask if not stated. At client handover the client gets their own project.
- Firestore rules: production mode, create-only for the public, only expected fields with length limits, no public reads. Honeypot field for spam.
- Firebase API key restricted to builtbykristy.com.
- **Clinic forms (dentist, chiro, med spa): collect only name, phone, email and preferred time.** No symptoms, treatments, insurance or other health questions (US health privacy law).

## Security checklist — mandatory before every deploy

- [ ] No API secrets in front-end code or in the repo.
- [ ] Firestore not in test mode; rules locked as above.
- [ ] Rules validate form fields and lengths.
- [ ] Only the owner can read bookings (login).
- [ ] Spam protection (honeypot or App Check).
- [ ] Firebase API key restricted to the site's domain.
- [ ] GitHub Pages "Enforce HTTPS" on.
- [ ] Logged-out / other-user test passes: a visitor can submit a booking but not read any.
- [ ] noindex tag and sample banner present on every page.

Run through the list and report each item as pass/fail before Kristy deploys.
