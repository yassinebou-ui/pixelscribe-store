# Project memory

## Product intent & audience

- **PixelScribe** — digital PNG-only design store (explicitly no SVG; watermarks must never be removable).
- Core features: watermarked preview cards, search + niche filtering (Dentistry, Medical, Fitness, Real Estate, Food & Drink, custom niches), product modal, cart with PayPal placeholder checkout, orders/downloads lookup by email, admin upload/delete view.
- Audience: buyers of niche professional designs (dental/medical practices etc.); admin is the seller.
- Persistence via Supabase (schema + RLS + grants set up; seed catalog of ~20 designs).

## Brand personality & voice

- Creative marketplace feel; clean, professional, production-quality presentation.
- Checkout copy clearly discloses the PayPal button is a placeholder (no real payment processed).

## Visual design & UX direction

- Watermark: diagonal "PREVIEW" overlay on all preview surfaces (cards, product view, cart thumbnails); only purchased downloads are clean.
- Shop: card grid with filter pills showing live per-niche counts; search covers titles, descriptions, tags.
- Product details open in a modal (large preview, description, tags, license info, add-to-cart).
- Cart: slide-out drawer with quantity controls and yellow PayPal-style button.
- Orders view: email-based retrieval with per-item download buttons.
- Admin: form for niche (select or custom text, e.g. Veterinary), price, PNG upload; list to remove designs.

## Decisions, constraints & rationale

- PNG-only catalog — avoid any SVG asset handling for products.
- Watermark enforced as permanent overlay, not removable state.
- Admin view currently has **no authentication** — flagged to user; a simple admin sign-in was offered as next step. If auth is added, keep credentials in secure storage only.
- Stock preview images used to seed the catalog.

## Open questions & assumptions

- Add admin authentication? (offered, awaiting user decision)
- Real PayPal integration eventually replacing the placeholder?
- License terms are described in the modal — exact license text/limits not yet specified by user.