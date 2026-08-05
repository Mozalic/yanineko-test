# Ashtray UI Generated Assets

Generated: 2026-08-05
Method: built-in ImageGen (one prompt per asset); chroma-key removal for transparent assets with `remove_chroma_key.py`.

The UI assets below are original artwork and contain no reference source image, logo, brand mark, protected character, or readable text. Green-screen source images remain outside the repository and are not part of the release package. The character/ending artwork recorded below is original image-generation output that uses official images only as non-published identity references; it remains **internal-only pending an explicit character/derivative-art rights decision**.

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

## Character and ending artwork — internal review only

Method: built-in ImageGen, one independent call per requested asset (with a single targeted retry for `landlord.webp` after a service-side moderation false positive, one targeted compositional retry for `repeater.webp`, and a single-point regeneration of `noSmokingDay.webp` to remove a character-like mark on a fan base). Final files were resampled to opaque 1080 × 1440 WebP after visual review. Official reference images remain only under `reference/yanineko/assets/`; none were copied to `app/public`.

Shared final prompt constraints: original 3:4 risograph/photocopy-grain illustration; tobacco-yellow, mint gray-green, ash black, old-paper and rust-red palette; mild layer misregistration; stains restricted to the border/paper/background; no readable text, logo, watermark, brand, or copied official key-visual composition.

| File | Identity reference | Final prompt (scene/action) | Safety and visual check | Publish status |
| --- | --- | --- | --- | --- |
| `app/public/generated/artwork/home-ensemble.webp` | All eight character references | Original low-rent apartment corridor ensemble, with Yani in the foreground; Imoko in the clean distant area wearing gloves and sorting towels/boxes. | No text/brand; no smoking/drinking; Imoko isolated from tobacco/alcohol behavior. | Internal-only pending rights clearance |
| `app/public/generated/artwork/yani.webp` | ヤニねこ (`chara-pic01`, `chara-face01`) | Mint-haired adult catwoman sorting unopened mail from a folding chair. | Identity clear; no text/brand or tobacco/alcohol. | Internal-only pending rights clearance |
| `app/public/generated/artwork/yaku.webp` | ヤクねこ (`chara-pic02`, `chara-face02`) | Blond adult catwoman calmly untangling charging cables in a laundry nook. | Identity clear; no text/brand or tobacco/alcohol. | Internal-only pending rights clearance |
| `app/public/generated/artwork/hame.webp` | ハメねこ (`chara-pic03`, `chara-face03`) | Dark-purple-haired adult catwoman celebrating with a generic game controller beside a blank CRT. | Identity clear; no text/brand or tobacco/alcohol. | Internal-only pending rights clearance |
| `app/public/generated/artwork/kansai.webp` | カンサイねこ (`chara-pic04`, `chara-face04`) | Long blond adult catwoman replacing a ceiling bulb from a step stool. | Identity clear; no text/brand or tobacco/alcohol. | Internal-only pending rights clearance |
| `app/public/generated/artwork/aru.webp` | アルねこ (`chara-pic05`, `chara-face05`) | Red-haired adult catwoman sorting empty generic cups/cans as a consequence-only recycling scene. | No drinking or intoxication; no text/brand. | Internal-only pending rights clearance |
| `app/public/generated/artwork/imoko.webp` | 妹子 (`chara-pic08`, `chara-face08`) | School-uniformed minor, nonsexualized, in clean gloves folding towels among boxes and a broom. | No tobacco/alcohol or related items; no text/brand. | Internal-only pending rights clearance |
| `app/public/generated/artwork/tatsuro.webp` | おちんぽ達郎 (`chara-pic06`, `chara-face06`) | Black-haired adult with red glasses arranging blank storyboard cards. | Identity clear; no text/brand or tobacco/alcohol. | Internal-only pending rights clearance |
| `app/public/generated/artwork/landlord.webp` | 大家 (`chara-pic07`, `chara-face07`) | Bald adult landlord manually aligns a shoe-rack shelf in an apartment foyer. | Targeted retry; no unsafe content, text, brand, tobacco/alcohol. | Internal-only pending rights clearance |
| `app/public/generated/artwork/noSmokingDay.webp` | Ensemble references | Regenerated original all-building ventilation/cleaning scene: doors and windows open; plain household fans have blank hubs/bases and no labels, characters, symbols, or brand-like marks. | Full-size visual re-check found no character-like mark; no smoking/drinking/related props; Imoko is separate with gloves and a towel basket; no text/brand. | Internal-only pending rights clearance |
| `app/public/generated/artwork/rentPaid.webp` | Ensemble references | Landlord stamps a blank receipt with a solid, unlettered red circle while tenants react. | No tobacco/alcohol; Imoko separately folds a towel; no readable text/brand. | Internal-only pending rights clearance |
| `app/public/generated/artwork/repeater.webp` | Ensemble references | Built-in ImageGen precise-object edit, final iteration 4: preserve all eight residents, hands, identities, setting, gritty risograph/photocopy style, and four blank choices; change only the top-row outline by moving its divider right of the red-glasses resident's fingertip so the oversized top-left block surrounds all eight fingertip endpoints. | Final 1080 x 1440 WebP inspected at original detail with `view_image`: exactly eight residents and four closed blank blocks; 8/8 pointing fingertips land visibly inside the same top-left block, with none touching or indicating a divider or another block; no readable text/logo/watermark/brand/tobacco/alcohol; Imoko nonsexualized. | Internal-only pending rights clearance |

### Character-art verification

- All 12 final WebPs are 1080 × 1440, opaque, and were checked with `view_image` after conversion.
- The 16 official inputs were inspected before generation and were explicitly described in prompts as identity/style references only, never edit targets or release materials.
- The official character-page order was verified as: ヤニねこ, ヤクねこ, ハメねこ, カンサイねこ, アルねこ, 妹子, おちんぽ達郎, 大家. App result IDs map to that order as `yani`, `yaku`, `hame`, `kansai`, `aru`, `imoko`, `tatsuro`, `landlord`.
- A release package must not claim this work is official; the files need an explicit licensing/derivative-work approval before public deployment.
