# Ashtray UI Generated Assets

Generated: 2026-08-05 (legacy pack); 2026-08-06 (current V2 pack and Task 3 refresh)
Method: built-in ImageGen only, one independent call per candidate; chroma-key removal for transparent assets with `remove_chroma_key.py`. No API-key CLI or native-transparency fallback was used.

The UI assets below are original artwork and contain no reference source image, logo, brand mark, protected character, or readable text. Green-screen source images remain outside the repository and are not part of the release package. The character/ending artwork recorded below is original image-generation output that uses official images only as non-published identity references; it remains **internal-only pending an explicit character/derivative-art rights decision**.

## Current UI release files

| File | Dimensions | Format / alpha | Intended use |
| --- | ---: | --- | --- |
| `app/public/generated/ui/wall-olive-apartment-v2.webp` | 1254 x 1254 | WebP / opaque | Olive apartment wall background texture |
| `app/public/generated/ui/decor-home-anime-v2.png` | 1254 x 1254 | PNG / RGBA | Home-screen lower-right prop cluster |
| `app/public/generated/ui/decor-result-anime-v2.png` | 1536 x 1024 | PNG / RGBA | Result-screen bottom-right ceramic ashtray |
| `app/public/generated/ui/paper-crumple.webp` | 1024 x 1536 | WebP / opaque | Shared old-paper panel texture |
| `app/public/generated/ui/share-frame-standard-anime-v2.webp` | 1080 x 1440 | WebP / opaque | Complete 3:4 share-card frame |
| `app/public/generated/ui/share-frame-story-anime-v2.webp` | 1080 x 1920 | WebP / opaque | Complete 9:16 story share-card frame |

### V2 final prompt record

The prompts below are the exact built-in prompts that produced the selected release sources. The two decoration prompts include the single aspect-ratio correction needed before `ImageOps.fit`; the story prompt includes the safe-zone correction that replaced a rejected first candidate. The wall and standard-frame prompts are the approved prompts without added creative requirements.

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
Use case: precise-object-edit
Asset type: complete 9:16 story share-card raster frame with strict Canvas safe zones
Input image: Image 1 is the edit target and already has the correct pale old-paper interior.
Primary request: change only the edge decorations. Remove every stamp, paper scrap, ashtray, cigarette butt, ash fleck, ring, crack, dark stain, wood shape, and high-contrast edge that extends more than 32 pixels inward from any canvas edge. Shrink or clip any retained anime/cel decoration so it exists only inside the outermost 0-32 pixel perimeter.
Hard invariant: keep the entire rectangle x=40-1040 and y=40-1880 on a logical 1080x1920 canvas as the same uninterrupted, calm, pale old-paper field already present in the center. Nothing decorative may cross that rectangle. Preserve its light color and low contrast.
Style: retain only a very thin dirty-olive/dark-wood anime frame and, if space allows, tiny cropped clearly extinguished generic smoking-prop fragments within the outermost 32 pixels.
Avoid: any ornament beneath the title, readable text, letters, numbers, logo, watermark, brand, character, hand, flame, ember, glow, photorealism, horizontal seam.
Change only border confinement; do not darken or add texture focal points to the light old-paper interior.
```

Task 8 acceptance provenance: original-detail inspection of browser-downloaded `yani` and `rentPaid` story cards found the previous frame's dark olive wall beneath the title, summary, dimensions, and artwork, with top stamps competing with long English titles. A first built-in precise-edit candidate corrected the interior color but was rejected because paper scraps, stamps, an ashtray, and cigarette props still crossed the x=48 content boundary. The exact second prompt above produced the selected 941 x 1672 RGB source, which was normalized to an opaque 1080 x 1920 WebP. The released safe-zone contract samples the real WebP at the Canvas title/summary, dimension, artwork, and comparison/footer rectangles; all four selected-frame regions have mean luma 210–213, standard deviation 2.2–4.3, at most 0.0451% pixels below luma 150, and at most 0.0233% adjacent-pixel edges above a 30-level contrast delta.

### V2 research reference and verification

- `reference/yanineko/assets/yanineko_01-05.jpg` is the official episode-1 fifth still, downloaded from `https://yanineko-anime.com/wp/wp-content/uploads/2026/07/yanineko_01-05.jpg` on 2026-08-06. It is ignored, research-only, and was inspected once at original detail before use as a wall material/color reference. It was never an edit target, composition template, or published file.
- All current release files were inspected with `view_image` at original detail after conversion. The wall has a quiet readable center and structural battens/stains without literal copying. The transparent props have complete silhouettes, page-appropriate side placement, no flame/ember, text, brand-like marks, realistic metal, or visible green fringe.
- Current release aspect ratios are 1:1 (wall/home), 3:2 (result), 3:4 (standard), and a pixel-rounded 9:16 source of 941 x 1672 (story; the exact 9:16 width is 940.5 pixels). No candidate with an incompatible composition ratio was stretched into a release slot.
- Current final alpha checks: all four corner alpha values are `0`; transparent coverage is 90.05% (`home`) and 79.20% (`result`); visible subject pixel counts are 156407 and 327204 respectively. The release-test green-spill predicate reports `0` for every transparent V2 decoration.
- Review Round 1 standard-frame inspection found all raster decoration confined outside the protected title/copy (x=100–540, y=100–430), dimensions (x=64–500, y=430–950), artwork (x=600–900, y=230–630), and comparison/URL/disclaimer (x=64–1016, y=930–1400) rectangles. Pixel checks found zero pixels below luma 120 in every protected rectangle (minimum luma 195.6, 196.5, 193.1, and 173.5 respectively). An ignored 1080 x 1440 acceptance composite used the longest English result title and short copy, the exact artwork slot, all six dimension rows, a two-line maximum-width URL, comparison text, and all three disclaimers at `app/src/share/card.ts` coordinates; original-detail inspection found no frame ornament or prop competing with any overlay. The Task 8 replacement story frame now uses the same light, continuous old-paper strategy across every Canvas content zone, with only narrow, clipped cel-art extinguished-butts at the four outer corners and no interior seam or ornament.

## Retired legacy UI files

The six unversioned wall, decoration, and share-frame files below, plus the superseded V2 quiz decoration, were removed from the repository after their runtime consumers migrated away. The release audit rejects any exact retired path if it reappears in `dist/`. `paper-crumple.webp` remains current shared release art and was never part of this retired set.

- `app/public/generated/ui/wall-grime.webp`
- `app/public/generated/ui/decor-home.png`
- `app/public/generated/ui/decor-quiz.png`
- `app/public/generated/ui/decor-result.png`
- `app/public/generated/ui/share-frame-standard.webp`
- `app/public/generated/ui/share-frame-story.webp`
- `app/public/generated/ui/decor-quiz-anime-v2.png`

## Shared paper prompt record

### `paper-crumple.webp`

Use case: `stylized-concept`. The 2026-08-06 Task 3 source was generated in a separate built-in ImageGen call and inspected at original detail before integration. Exact prompt:

```text
Create a brand-new portrait 2:3 bitmap texture for a blank distressed apartment notice/poster paper; use the attached dirty olive apartment plaster wall only as palette and material reference, not as the output composition. The new image must be a flat, front-facing sheet texture filling the entire canvas, designed as a readable background behind long UI copy. Palette: aged warm oatmeal paper #e8dfc8 harmonized with muted olive grey #74745e, deep olive #4c4f3d, faded olive #9b987d, and very restrained dark brown #49372c. Surface details: worn fibers, soft creases, faint old water shadows, soot speckling, peeled/scuffed poster edges implied within the texture, coarse risograph and photocopy grain, subtle print misregistration. Keep the central 70% light, quiet, low-contrast and uncluttered for black text; concentrate grime and darker wear near the outer edges and corners. Seamless visual language with a cheap, dirty anime apartment wall, but do not include wooden battens, a room, frame, furniture, characters, hands, cigarettes, ashtrays, objects, readable text, symbols, rules/lines, logo, watermark, brand, or border shadow. Opaque texture, no transparency, no typography.
```

Source candidate: `X:\Users\Administrator\.codex\generated_images\019fce3a-bac1-7023-b11b-7f7200fa2218\exec-d4f70cd1-bfdc-47ba-bfce-f7045c74a904.png` — PNG RGB/sRGB, opaque, 1024 × 1536, 2,954,975 bytes, SHA-256 `387d890260a66a101f4cf94eaca4cbc0d9ccf64a24da7464ee02f7385f1d5934`; whole-image mean RGB 198/183/145 and central 70% mean luma 183.17. The current generated V2 wall, `app/public/generated/ui/wall-olive-apartment-v2.webp`, was a palette/material reference only, never copied or used as an edit target.

Final release file: opaque RGB/sRGB WebP, 1024 × 1536, 438,386 bytes, SHA-256 `1c7684f7ed723afc38abec01e80230e7c9fd402cbae42c12f9f06127d4021773`.

The current release verification for the V2 wall, home/result decorations, and frames is recorded above. No key-source PNG or `reference/` source was copied into `app/public/generated/ui/`.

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
| `app/public/generated/artwork/repeater.webp` | Ensemble references | 2026-08-06 Task 3 corrective redraw; exact prompt and source provenance below. It is a new generated composition, not a local patch or reference-image copy. | Final 1080 × 1440 WebP inspected at original detail with `view_image`: exactly eight residents, exactly eight connected pointing hands, and four closed blank answer boxes; all eight fingertips land inside the oversized top-left box; no readable text/logo/watermark/brand/tobacco/alcohol; Imoko nonsexualized. | Internal-only pending rights clearance |

### Task 3 repeater prompt and provenance

The 2026-08-06 `repeater.webp` source was generated in its own built-in ImageGen call and inspected at original detail before integration. Exact prompt:

```text
Regenerate this portrait ending illustration as a new clean anime/risograph composition while preserving the concept, palette, gritty photocopy grain, cheap dirty apartment table setting, four blank answer boxes, and the same eight distinct resident identities. This is a corrective redraw, not a local patch. Highest-priority anatomy constraint: show exactly eight residents and exactly eight pointing hands, one hand per resident; every visible hand must connect naturally and continuously to that resident's forearm and shoulder/body, with plausible wrist orientation and five coherent fingers where visible. No floating hand, orphaned wrist, detached arm, extra arm, extra hand, fused fingers, duplicated limb, cropped-off connection, or hand emerging from behind the paper without a visibly traceable sleeve/forearm. Arrange the residents evenly around the table so all eight arm-to-hand connections are easy to inspect. Each of the eight index fingertips must clearly land well inside the same oversized top-left answer box, separated from divider lines; the other three boxes remain empty. Make the pose readable rather than crowded. Keep all faces and key outfits unobscured. Coarse screen-print/risograph anime fan-art style, muted oatmeal paper, olive grey, ash black and restrained rust red; stains only in background, not over faces or hands. Portrait 3:4. Absolutely no readable text, letters, numbers, logo, watermark, brand, cigarettes, smoking, ashtray, alcohol, drinking, sexualization, or revealing treatment of the younger resident.
```

Source candidate: `X:\Users\Administrator\.codex\generated_images\019fce3a-bac1-7023-b11b-7f7200fa2218\exec-a6ae2908-9e93-4d54-b7b3-c9187e3df292.png` — PNG RGB/sRGB, opaque, 1086 × 1448, 3,239,430 bytes, SHA-256 `f5c2d00e071da8ae749dd387e07876b0825762c5c9d02ecb1658593dbb0df1e5`. The prior generated `repeater.webp` was the only edit/reference source; no official original was supplied or copied.

Final release file: opaque RGB/sRGB WebP, 1080 × 1440, 600,306 bytes, SHA-256 `736c6b2dfc4f45272f70ee2491f71f2e750ca1a236eed1490823bd37b533d4e3`.

Both Task 3 sources were normalized with sharp/libvips: `resize({ width, height, fit: 'fill', kernel: sharp.kernel.lanczos3 })` (the source and target aspect ratios match, so no crop), `removeAlpha()`, `toColourspace('srgb')`, `withIccProfile('srgb')`, then `webp({ quality: 92, effort: 6 })`. Original-detail final review confirmed opaque output, expected dimensions, the poster's readable quiet center and edge-only distress, and the repeater's eight resident/arm/hand and blank-box constraints.

### Character-art verification

- All 12 final WebPs are 1080 × 1440, opaque, and were checked with `view_image` after conversion.
- The 16 official inputs were inspected before generation and were explicitly described in prompts as identity/style references only, never edit targets or release materials.
- The official character-page order was verified as: ヤニねこ, ヤクねこ, ハメねこ, カンサイねこ, アルねこ, 妹子, おちんぽ達郎, 大家. App result IDs map to that order as `yani`, `yaku`, `hame`, `kansai`, `aru`, `imoko`, `tatsuro`, `landlord`.
- A release package must not claim this work is official; the files need an explicit licensing/derivative-work approval before public deployment.
