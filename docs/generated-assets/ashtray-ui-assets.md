# Ashtray UI Generated Assets

Generated: 2026-08-05
Method: built-in ImageGen (one prompt per asset); chroma-key removal for transparent assets with `remove_chroma_key.py`.

All release assets below are original artwork, contain no reference source image, logo, brand mark, protected character, or readable text. Green-screen source images remain outside the repository and are not part of the release package.

## Release files

| File | Dimensions | Format / alpha | Intended use |
| --- | ---: | --- | --- |
| `app/public/generated/ui/wall-grime.webp` | 1254 x 1254 | WebP / opaque | General wall background texture |
| `app/public/generated/ui/paper-crumple.webp` | 1024 x 1536 | WebP / opaque | Old-paper panel texture |
| `app/public/generated/ui/decor-home.png` | 1254 x 1254 | PNG / alpha | Home-screen lower-right ash and butt cluster |
| `app/public/generated/ui/decor-quiz.png` | 1024 x 1536 | PNG / alpha | Quiz-screen left-side butt, ash, scorch, and paper scraps |
| `app/public/generated/ui/decor-result.png` | 1536 x 1024 | PNG / alpha | Result-screen bottom ashtray cluster |
| `app/public/generated/ui/share-frame-standard.webp` | 1080 x 1440 | WebP / opaque | 3:4 share-card frame |
| `app/public/generated/ui/share-frame-story.webp` | 1080 x 1920 | WebP / opaque | 9:16 story share-card frame |

## Prompt record

### `wall-grime.webp`

Use case: `stylized-concept`. Original front-facing aged apartment plaster wall texture for a UI background; gritty screen-print and risograph grain, old-paper fibres, nicotine yellow, faded mint ash-green abrasion, charcoal ash smudges, and sparse rusty-red distress. No text, logo, character, packaging, watermark, or perspective.

### `paper-crumple.webp`

Use case: `stylized-concept`. Original flat-lay crumpled old notice-paper texture for a UI background; coarse risograph dots, worn pulp fibre, tobacco-yellow staining, faded mint ash-green ghosting, charcoal ash flecks, and rust-red misregistration. No objects, labels, lines, text, logo, character, packaging, or watermark.

### `decor-home.png`

Use case: `stylized-concept`. Original lower-right cluster of three extinguished generic cigarette butts, gray ash, a rust-red heat stain, and a torn off-white paper corner; gritty flat risograph style. Generated on a uniform `#00ff00` chroma-key background with no shadows or reflections, then removed locally.

### `decor-quiz.png`

Use case: `stylized-concept`. Original compact left-side cluster of one crushed generic cigarette butt, crescent ash, three scorched-paper rings, and ripped receipt-paper scraps; gritty flat risograph style. Generated on a uniform `#00ff00` chroma-key background with no shadows or reflections, then removed locally.

### `decor-result.png`

Use case: `stylized-concept`. Original bottom-center shallow dented metal ashtray with two extinguished generic cigarette butts, ash, and a rust-red scorched circular stain on old paper; gritty flat risograph style. Generated on a uniform `#00ff00` chroma-key background with no shadows or reflections, then removed locally.

### `share-frame-standard.webp`

Use case: `stylized-concept`. Original 3:4 old-paper share-card frame, with ash dots, torn paper, mint screen-print patches, unlettered tobacco-yellow warning-tape fragments, rust-red burn rings, and charcoal halftone marks restricted to the outer edges. Center and lower quarter are calm old-paper text-safe zones. No text, logo, character, packaging, or watermark.

### `share-frame-story.webp`

Use case: `stylized-concept`. Original 9:16 old-paper story frame using the same original edge-only decoration vocabulary. Center and lower 30% are calm old-paper text-safe zones; no horizontal panel seam, text, logo, character, packaging, or watermark.

## Verification

- Every release file was inspected after final conversion with `view_image`.
- All three PNGs are RGBA with alpha=0 in all four corners; transparent-area coverage is 78.20% (`home`), 90.16% (`quiz`), and 63.77% (`result`).
- Green-leak scan found zero visibly nontransparent green-dominant pixels in all three final PNGs.
- Share-frame dimensions are exactly 1080 x 1440 and 1080 x 1920. Decorative content is restricted to outer edges with visible central and bottom safe areas.
- No key-source PNG or `reference/` source was copied into `app/public/generated/ui/`.
