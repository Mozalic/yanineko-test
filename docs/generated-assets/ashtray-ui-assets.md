# Ashtray UI Generated Assets

Generated: 2026-08-05 (legacy pack); 2026-08-06 (current V2 pack)
Method: built-in ImageGen only, one independent call per candidate; chroma-key removal for transparent assets with `remove_chroma_key.py`. No API-key CLI or native-transparency fallback was used.

The UI assets below are original artwork and contain no reference source image, logo, brand mark, protected character, or readable text. Green-screen source images remain outside the repository and are not part of the release package. The character/ending artwork recorded below is original image-generation output that uses official images only as non-published identity references; it remains **internal-only pending an explicit character/derivative-art rights decision**.

## Current V2 release files

| File | Dimensions | Format / alpha | Intended use |
| --- | ---: | --- | --- |
| `app/public/generated/ui/wall-olive-apartment-v2.webp` | 1254 x 1254 | WebP / opaque | Olive apartment wall background texture |
| `app/public/generated/ui/decor-home-anime-v2.png` | 1254 x 1254 | PNG / RGBA | Home-screen lower-right prop cluster |
| `app/public/generated/ui/decor-quiz-anime-v2.png` | 1024 x 1536 | PNG / RGBA | Quiz-screen tall left-side prop cluster |
| `app/public/generated/ui/decor-result-anime-v2.png` | 1536 x 1024 | PNG / RGBA | Result-screen bottom-right ceramic ashtray |
| `app/public/generated/ui/share-frame-standard-anime-v2.webp` | 1080 x 1440 | WebP / opaque | Complete 3:4 share-card frame |
| `app/public/generated/ui/share-frame-story-anime-v2.webp` | 1080 x 1920 | WebP / opaque | Complete 9:16 story share-card frame |

### V2 final prompt record

The prompts below are the exact built-in prompts that produced the selected sources. The three decoration prompts include the single aspect-ratio correction needed before `ImageOps.fit`; the story prompt includes the safe-zone correction that replaced a rejected first candidate. The wall and standard-frame prompts are the approved prompts without added creative requirements.

#### `wall-olive-apartment-v2.webp`

```text
Use case: stylized-concept
Asset type: seamless website apartment-wall texture
Input image: official episode still, material and color reference only
Create an original front-facing seamless anime apartment wall texture, not a copy of the reference composition. Dirty olive plaster #74745e, deep olive water and nicotine shadows #4c4f3d, sparse faded highlights #9b987d, dark brown wooden battens #49372c, water streaks, scraped repairs, soot smears, low-frequency quiet center, thick hand-painted anime background shapes, subtle risograph grain and slight print misregistration. No characters, furniture, cigarette objects, text, logo, brand, watermark, camera perspective, or recognizable copied marks.
```

#### `decor-home-anime-v2.png`

```text
Use case: stylized-concept
Asset type: transparent-ready home-page anime prop overlay on an exact square 1:1 canvas
HOME ASPECT-RATIO REGENERATION: Original lower-right anime prop cluster: three extinguished generic cigarette butts, cool gray ash, a faded cup-bottom ring, a torn old-paper corner, thick black outlines, simplified cel-shaded geometry, dirty olive #74745e, roasted brown #6f452f, old paper #e8dfc8, slight risograph grain and color misregistration. Keep the complete compact cluster in the lower-right with generous padding on the exact square 1:1 canvas. Completely flat #00ff00 background. No characters, hands, brands, readable text, flame, ember, realism, photography, metal reflections, or ground shadow.
```

#### `decor-quiz-anime-v2.png`

```text
Use case: stylized-concept
Asset type: transparent-ready quiz-page anime prop overlay on an exact tall 2:3 canvas
QUIZ ASPECT-RATIO REGENERATION: Original tall left-side anime prop cluster: one crushed extinguished generic cigarette butt, crescent ash, two simple scorch rings and torn blank receipt scraps, thick black outlines, simplified cel-shaded geometry, dirty olive #74745e, roasted brown #6f452f, old paper #e8dfc8, slight risograph grain and color misregistration. Keep the complete narrow cluster along the left side with generous padding on the exact tall 2:3 canvas. Completely flat #00ff00 background. No characters, hands, brands, readable text, flame, ember, realism, photography, reflections, or ground shadow.
```

#### `decor-result-anime-v2.png`

```text
Use case: stylized-concept
Asset type: transparent-ready result-page anime ashtray overlay on an exact wide 3:2 canvas
RESULT ASPECT-RATIO REGENERATION: Original compact bottom-right exaggerated cheap ceramic anime ashtray, chunky asymmetrical silhouette, two extinguished generic cigarette butts and cool ash, one flat cup stain, thick black outlines, simplified cel shading and deliberately non-realistic highlights, dirty olive #74745e, roasted brown #6f452f, old paper #e8dfc8, slight risograph grain and color misregistration. Anchor the complete prop cluster in the lower-right portion with broad empty green space across the upper-left and generous padding on the exact wide 3:2 canvas. Completely flat #00ff00 background. No characters, hands, brands, readable text, flame, ember, metal realism, photography, reflections, or ground shadow.
```

#### `share-frame-standard-anime-v2.webp`

```text
Use case: precise-object-edit
Asset type: complete 3:4 share-card raster frame with strict content-safe interior
Input images: Image 1: latest thin-border candidate, edit target
Primary request: change only the border thickness. Shrink all olive plaster and dark wood decoration into the outermost 32 to 40 pixels. Expand the calm uninterrupted old-paper sheet so it fully covers at least x=48-1032 and y=48-1408 on a logical 1080x1440 canvas. There must be no dark edge, border texture, stain focal point, line, panel, stamp, ring, ash, or prop at any x from 48 through 1032 or y from 48 through 1408.
Protected rectangles remain absolute: title/copy x=100-540,y=100-430; dimensions x=64-500,y=430-950; artwork x=600-900,y=230-630; comparison/URL/disclaimers x=64-1016,y=930-1400. Do not relax these rectangles.
Style and invariants: preserve opaque 3:4 format, dirty olive #74745e and dark wood #49372c only in the extreme outer border, calm old paper #e8dfc8 throughout the interior, anime cel-art treatment, subtle risograph grain and slight print misregistration. No props, readable text, logo, brand, watermark, flame, ember, realism, photography, copied official composition, interior boxes, or horizontal seam.
```

Review Round 1 provenance: the committed V2 frame was first inspected at original detail and used as an edit target in built-in ImageGen. A first thin-border candidate was rejected because its estimated inner edge at approximately x=70/1010 could still enter the conservative content rectangles. The exact prompt above produced the selected second built-in candidate (1086 x 1448, exact 3:4), which was normalized to an opaque 1080 x 1440 RGB WebP. No API-key CLI, native-transparency path, or non-built-in generator was used.

#### `share-frame-story-anime-v2.webp`

```text
Use case: stylized-concept
Asset type: complete 9:16 story share-card raster frame
STORY 9:16 TARGETED REGENERATION: Original complete 1080x1920 anime story share-card frame using dirty olive apartment plaster, dark wood, old paper, roasted-brown unlettered stamps, thick-outline cel-art extinguished butts, ash, cup rings and one tiny exaggerated ceramic ashtray restricted strictly to the outermost edge. Keep the central 65 percent calm and empty. Keep the entire bottom 30 percent as one continuous calm old-paper field for localized text and disclaimers: no props, wood, stamps, borders, panels, texture breaks, lines, or seams may enter that bottom zone. No horizontal seam anywhere. Risograph grain and slight misregistration. No characters, readable text, logo, brand, watermark, burning cigarette, photo realism, or copied official composition.
```

### V2 research reference and verification

- `reference/yanineko/assets/yanineko_01-05.jpg` is the official episode-1 fifth still, downloaded from `https://yanineko-anime.com/wp/wp-content/uploads/2026/07/yanineko_01-05.jpg` on 2026-08-06. It is ignored, research-only, and was inspected once at original detail before use as a wall material/color reference. It was never an edit target, composition template, or published file.
- All six final files were inspected with `view_image` at original detail after conversion. The wall has a quiet readable center and structural battens/stains without literal copying. The transparent props have complete silhouettes, page-appropriate side placement, no flame/ember, text, brand-like marks, realistic metal, or visible green fringe.
- Raw selected aspect ratios were 1:1 (wall/home), 2:3 (quiz), 3:2 (result), 3:4 (standard), and a pixel-rounded 9:16 source of 941 x 1672 (story; the exact 9:16 width is 940.5 pixels). No candidate with an incompatible composition ratio was stretched into a final slot.
- Final alpha checks: all four corner alpha values are `0`; transparent coverage is 90.05% (`home`), 89.77% (`quiz`), and 79.20% (`result`); visible subject pixel counts are 156407, 160894, and 327204 respectively. The release-test green-spill predicate reports `0` for every transparent V2 decoration.
- Review Round 1 standard-frame inspection found all raster decoration confined outside the protected title/copy (x=100–540, y=100–430), dimensions (x=64–500, y=430–950), artwork (x=600–900, y=230–630), and comparison/URL/disclaimer (x=64–1016, y=930–1400) rectangles. Pixel checks found zero pixels below luma 120 in every protected rectangle (minimum luma 195.6, 196.5, 193.1, and 173.5 respectively). An ignored 1080 x 1440 acceptance composite used the longest English result title and short copy, the exact artwork slot, all six dimension rows, a two-line maximum-width URL, comparison text, and all three disclaimers at `app/src/share/card.ts` coordinates; original-detail inspection found no frame ornament or prop competing with any overlay. Story-frame inspection found the central 65% and bottom 30% available for localized content; decoration remains at the upper/side outer edges, and the transition into the bottom old-paper field is soft rather than a structural horizontal seam.

## Legacy UI release files (superseded pending removal in Tasks 5–7)

The six unversioned wall/decor/share-frame files below remain in the repository until their consumers migrate in Tasks 5–7. `paper-crumple.webp` is unchanged shared release art and is not superseded by this pack.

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
