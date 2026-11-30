# Contact page

## User-facing changes
- Add a public `/contact` page inviting family members and visitors to share information that can help develop the JIMADA family tree.
- Provide email and WhatsApp actions with the supplied contact details, assembled in the browser so they are not exposed as plain text in the initial page source.
- Add Contact navigation links to the family tree and gallery menus.
- Give the page its own descriptive title and social metadata, matching the existing JIMADA FAMILY theme.

## Technical details
- Add a leaf route at `src/routes/contact.tsx` and use the existing TanStack Router, semantic theme tokens, and navigation patterns.
- Build the email address and WhatsApp destination from fragments at runtime; do not add a form or store visitor submissions.
