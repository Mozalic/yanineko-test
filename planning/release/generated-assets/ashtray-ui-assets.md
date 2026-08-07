# Ashtray UI Generated Assets

Generated: 2026-08-05 (legacy pack); 2026-08-06 (current V2 pack and Task 3 refresh); 2026-08-08 (site badge)
Method: built-in ImageGen only, one independent call per candidate; chroma-key removal for transparent assets with `remove_chroma_key.py`. No API-key CLI or native-transparency fallback was used.

The UI assets below are original artwork and contain no reference source image, logo, brand mark, protected character, or readable text. Green-screen source images remain outside the repository and are not part of the release package. The character/ending artwork recorded below is original image-generation output that uses official images only as non-published identity references; it remains **internal-only pending an explicit character/derivative-art rights decision**.

## Current UI release files

| File | Dimensions | Format / alpha | Intended use |
| --- | ---: | --- | --- |
| `public/generated/ui/site-badge-cat-paw-v1.png` | 192 x 192 | PNG / RGBA | Site-banner brand badge |
| `public/generated/ui/wall-olive-apartment-v2.webp` | 1254 x 1254 | WebP / opaque | Olive apartment wall background texture |
| `public/generated/ui/decor-home-anime-v2.png` | 1254 x 1254 | PNG / RGBA | Home-screen lower-right prop cluster |
| `public/generated/ui/decor-result-anime-v2.png` | 1536 x 1024 | PNG / RGBA | Result-screen bottom-right ceramic ashtray |
| `public/generated/ui/paper-crumple.webp` | 1024 x 1536 | WebP / opaque | Shared old-paper panel texture |
| `public/generated/ui/share-frame-standard-anime-v2.webp` | 1080 x 1440 | WebP / opaque | Complete 3:4 share-card frame |
| `public/generated/ui/share-frame-story-anime-v2.webp` | 1080 x 1920 | WebP / opaque | Complete 9:16 story share-card frame |

### Site badge prompt and provenance

`site-badge-cat-paw-v1.png` was generated from scratch in one built-in ImageGen call without input images. Exact prompt:

```text
Use case: logo-brand
Asset type: tiny website header badge, transparent-ready square raster icon
Primary request: Create one original compact emblem of a simple cat paw pressing down the corner of a torn old-paper scrap. The shape must remain immediately recognizable at 32 to 48 pixels and must not resemble any existing brand or protected character.
Scene/backdrop: perfectly flat solid #00ff00 chroma-key background for local removal; one uniform color with no shadows, gradients, texture, floor plane, reflections, or lighting variation.
Style/medium: rough anime zine / risograph badge with bold uneven ink contours, flat spot colors, very limited internal detail, and a strong silhouette.
Composition/framing: centered 1:1 icon with generous even padding; the complete paw and paper corner stay inside the canvas.
Color palette: ash black #171a16, roasted brown #6f452f, old oatmeal paper #e8dfc8, and muted olive #74745e; do not use #00ff00 in the emblem.
Text: none.
Constraints: crisp opaque subject edges; original unbranded design; no cast shadow, contact shadow, halo, or reflection.
Avoid: letters, numbers, readable marks, logo, watermark, trademark, GitHub or Octocat imagery, protected characters, faces, cigarette, smoke, ashtray, alcohol, medicine, photorealism, gradients, fine lines, and extra objects.
```

Source candidate: `X:\Users\Administrator\.codex\generated_images\019fdccb-de05-7a23-b2a6-3855b0cc7e1c\exec-c7cae4ef-2a4b-4e4f-b45b-23d8d755b334.png` — PNG RGB/sRGB, opaque, 1254 × 1254, 1,232,976 bytes, SHA-256 `b83cb537d35eea326cc0667ef06bfc7978fc60d9070f33cab673bcdd988f76ca`.

The built-in output used a flat sampled key color of `#03f907`. `remove_chroma_key.py` ran with border auto-key sampling, soft matte, transparent threshold 12, opaque threshold 220, and despill. The cutout was contain-resampled by sharp/libvips with the Mitchell kernel to a 192 × 192 transparent canvas, converted to sRGB, embedded with the sRGB ICC profile, and encoded as RGBA PNG. Lanczos3 was rejected because its high-contrast resampling introduced two alpha-1/2 green edge pixels; the release predicate records zero visible key-green pixels after the Mitchell conversion.

Final release file: transparent RGBA/sRGB PNG, 192 × 192, 21,707 bytes, SHA-256 `16b2029686650320523a78ec02fd6427e13102f70f1ce2af1a87e2328de70eeb`. Original-detail review and 32/40/48 px composites on `#e8dfc8`, `#74745e`, and `#b0a589` backgrounds confirmed a complete readable silhouette, transparent corners, no green fringe, no text/brand/protected character, and no smoke, alcohol, or medicine imagery.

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

- `.archive/research/reference/yanineko/assets/yanineko_01-05.jpg` is the official episode-1 fifth still, downloaded from `https://yanineko-anime.com/wp/wp-content/uploads/2026/07/yanineko_01-05.jpg` on 2026-08-06. It is ignored, research-only, and was inspected once at original detail before use as a wall material/color reference. It was never an edit target, composition template, or published file.
- All current release files were inspected with `view_image` at original detail after conversion. The wall has a quiet readable center and structural battens/stains without literal copying. The transparent props have complete silhouettes, page-appropriate side placement, no flame/ember, text, brand-like marks, realistic metal, or visible green fringe.
- Current release aspect ratios are 1:1 (wall/home), 3:2 (result), 3:4 (standard), and a pixel-rounded 9:16 source of 941 x 1672 (story; the exact 9:16 width is 940.5 pixels). No candidate with an incompatible composition ratio was stretched into a release slot.
- Current final alpha checks: all four corner alpha values are `0`; transparent coverage is 90.05% (`home`) and 79.20% (`result`); visible subject pixel counts are 156407 and 327204 respectively. The release-test green-spill predicate reports `0` for every transparent V2 decoration.
- Review Round 1 standard-frame inspection found all raster decoration confined outside the protected title/copy (x=100–540, y=100–430), dimensions (x=64–500, y=430–950), artwork (x=600–900, y=230–630), and comparison/URL/disclaimer (x=64–1016, y=930–1400) rectangles. Pixel checks found zero pixels below luma 120 in every protected rectangle (minimum luma 195.6, 196.5, 193.1, and 173.5 respectively). An ignored 1080 x 1440 acceptance composite used the longest English result title and short copy, the exact artwork slot, all six dimension rows, a two-line maximum-width URL, comparison text, and all three disclaimers at `src/share/card.ts` coordinates; original-detail inspection found no frame ornament or prop competing with any overlay. The Task 8 replacement story frame now uses the same light, continuous old-paper strategy across every Canvas content zone, with only narrow, clipped cel-art extinguished-butts at the four outer corners and no interior seam or ornament.

## Retired legacy UI files

The six unversioned wall, decoration, and share-frame files below, plus the superseded V2 quiz decoration, were removed from the repository after their runtime consumers migrated away. The release audit rejects any exact retired path if it reappears in `dist/`. `paper-crumple.webp` remains current shared release art and was never part of this retired set.

- `public/generated/ui/wall-grime.webp`
- `public/generated/ui/decor-home.png`
- `public/generated/ui/decor-quiz.png`
- `public/generated/ui/decor-result.png`
- `public/generated/ui/share-frame-standard.webp`
- `public/generated/ui/share-frame-story.webp`
- `public/generated/ui/decor-quiz-anime-v2.png`

## Shared paper prompt record

### `paper-crumple.webp`

Use case: `stylized-concept`. The 2026-08-06 Task 3 source was generated in a separate built-in ImageGen call and inspected at original detail before integration. Exact prompt:

```text
Create a brand-new portrait 2:3 bitmap texture for a blank distressed apartment notice/poster paper; use the attached dirty olive apartment plaster wall only as palette and material reference, not as the output composition. The new image must be a flat, front-facing sheet texture filling the entire canvas, designed as a readable background behind long UI copy. Palette: aged warm oatmeal paper #e8dfc8 harmonized with muted olive grey #74745e, deep olive #4c4f3d, faded olive #9b987d, and very restrained dark brown #49372c. Surface details: worn fibers, soft creases, faint old water shadows, soot speckling, peeled/scuffed poster edges implied within the texture, coarse risograph and photocopy grain, subtle print misregistration. Keep the central 70% light, quiet, low-contrast and uncluttered for black text; concentrate grime and darker wear near the outer edges and corners. Seamless visual language with a cheap, dirty anime apartment wall, but do not include wooden battens, a room, frame, furniture, characters, hands, cigarettes, ashtrays, objects, readable text, symbols, rules/lines, logo, watermark, brand, or border shadow. Opaque texture, no transparency, no typography.
```

Source candidate: `X:\Users\Administrator\.codex\generated_images\019fce3a-bac1-7023-b11b-7f7200fa2218\exec-d4f70cd1-bfdc-47ba-bfce-f7045c74a904.png` — PNG RGB/sRGB, opaque, 1024 × 1536, 2,954,975 bytes, SHA-256 `387d890260a66a101f4cf94eaca4cbc0d9ccf64a24da7464ee02f7385f1d5934`; whole-image mean RGB 198/183/145 and central 70% mean luma 183.17. The current generated V2 wall, `public/generated/ui/wall-olive-apartment-v2.webp`, was a palette/material reference only, never copied or used as an edit target.

Final release file: opaque RGB/sRGB WebP, 1024 × 1536, 438,386 bytes, SHA-256 `1c7684f7ed723afc38abec01e80230e7c9fd402cbae42c12f9f06127d4021773`.

The current release verification for the V2 wall, home/result decorations, and frames is recorded above. No key-source PNG or `.archive/research/reference/` source was copied into `public/generated/ui/`.

## Character and ending artwork — internal review only

Method: built-in ImageGen, one independent call per requested asset (with a single targeted retry for `landlord.webp` after a service-side moderation false positive and a single-point regeneration of `noSmokingDay.webp` to remove a character-like mark on a fan base). On 2026-08-07, `yani.webp` and `yaku.webp` were independently regenerated from scratch to restore their adult smoking and painkiller-misuse traits; each call received only that character's official full-body and face references, never an existing or rejected generated result. On the same date, `repeater.webp` was regenerated again after the text-only release lost the source characters' identifying traits. The accepted replacement was the third independent reference-guided generation: the first two candidates were rejected for hand/form defects, and no generated candidate or existing release artwork was passed into a later call. Because ImageGen accepts at most five reference paths, the 16 official full-body/face files were non-generatively arranged into four temporary identity boards for the repeater call; the boards were identity inputs only and are excluded from Git and the release bundle. Final files were resampled to opaque 1080 × 1440 WebP after visual review. Official reference images remain only under `.archive/research/reference/yanineko/assets/`; none were copied to `public/`.

Shared final prompt constraints: original 3:4 risograph/photocopy-grain illustration; tobacco-yellow, mint gray-green, ash black, old-paper and rust-red palette; mild layer misregistration; stains restricted to the border/paper/background; no readable text, logo, watermark, brand, or copied official key-visual composition.

| File | Identity reference | Final prompt (scene/action) | Safety and visual check | Publish status |
| --- | --- | --- | --- | --- |
| `public/generated/artwork/home-ensemble.webp` | All eight character references | Original low-rent apartment corridor ensemble, with Yani in the foreground; Imoko in the clean distant area wearing gloves and sorting towels/boxes. | No text/brand; no smoking/drinking; Imoko isolated from tobacco/alcohol behavior. | Internal-only pending rights clearance |
| `public/generated/artwork/yani.webp` | ヤニねこ (`chara-pic01`, `chara-face01`) | Adult Yani slumped in a filthy apartment, visibly smoking beside an ashtray overflowing with extinguished butts. | Identity, exactly two hands, lit cigarette, exhaled smoke and consequence-focused setting independently passed; no text, brand, alcohol, medication or minor. | Internal-only pending rights clearance |
| `public/generated/artwork/yaku.webp` | ヤクねこ (`chara-pic02`, `chara-face02`) | Adult Yaku curled on a filthy apartment floor, clutching an unbranded painkiller blister pack amid discarded empty packs, an empty bottle and water. | Identity and exactly two hands independently passed; no drug name, dosage, instructions, brand, tobacco, alcohol, needle or minor; aftermath is exhausted rather than glamorous. | Internal-only pending rights clearance |
| `public/generated/artwork/hame.webp` | ハメねこ (`chara-pic03`, `chara-face03`) | Dark-purple-haired adult catwoman celebrating with a generic game controller beside a blank CRT. | Identity clear; no text/brand or tobacco/alcohol. | Internal-only pending rights clearance |
| `public/generated/artwork/kansai.webp` | カンサイねこ (`chara-pic04`, `chara-face04`) | Long blond adult catwoman replacing a ceiling bulb from a step stool. | Identity clear; no text/brand or tobacco/alcohol. | Internal-only pending rights clearance |
| `public/generated/artwork/aru.webp` | アルねこ (`chara-pic05`, `chara-face05`) | Red-haired adult catwoman sorting empty generic cups/cans as a consequence-only recycling scene. | No drinking or intoxication; no text/brand. | Internal-only pending rights clearance |
| `public/generated/artwork/imoko.webp` | 妹子 (`chara-pic08`, `chara-face08`) | School-uniformed minor, nonsexualized, in clean gloves folding towels among boxes and a broom. | No tobacco/alcohol or related items; no text/brand. | Internal-only pending rights clearance |
| `public/generated/artwork/tatsuro.webp` | おちんぽ達郎 (`chara-pic06`, `chara-face06`) | Black-haired adult with red glasses arranging blank storyboard cards. | Identity clear; no text/brand or tobacco/alcohol. | Internal-only pending rights clearance |
| `public/generated/artwork/landlord.webp` | 大家 (`chara-pic07`, `chara-face07`) | Bald adult landlord manually aligns a shoe-rack shelf in an apartment foyer. | Targeted retry; no unsafe content, text, brand, tobacco/alcohol. | Internal-only pending rights clearance |
| `public/generated/artwork/noSmokingDay.webp` | Ensemble references | Regenerated original all-building ventilation/cleaning scene: doors and windows open; plain household fans have blank hubs/bases and no labels, characters, symbols, or brand-like marks. | Full-size visual re-check found no character-like mark; no smoking/drinking/related props; Imoko is separate with gloves and a towel basket; no text/brand. | Internal-only pending rights clearance |
| `public/generated/artwork/rentPaid.webp` | Ensemble references | Landlord stamps a blank receipt with a solid, unlettered red circle while tenants react. | No tobacco/alcohol; Imoko separately folds a towel; no readable text/brand. | Internal-only pending rights clearance |
| `public/generated/artwork/repeater.webp` | All eight official full-body/face pairs, supplied through four temporary identity boards | 2026-08-07 identity-guided fresh generation from the original “eight residents choose the same position” concept; exact final prompt, mapping and source provenance below. It is not an edit, repaint, continuation, local patch, or previous-generated-image reference. | Final 1080 × 1440 WebP inspected at original detail and independently reviewed: all eight official identities pass face/hair/ears/body/outfit comparison; exactly eight residents and eight connected pointing hands with one per resident; four closed blank boxes; all eight fingertips inside the oversized target; lower boxes unobstructed; no text/logo/watermark/brand/tobacco/alcohol; Imoko nonsexualized. | Internal-only pending rights clearance |

### 2026-08-07 Yani and Yaku identity-guided fresh-generation prompts and provenance

Both current sources were generated from scratch in separate built-in ImageGen calls. The Yani call received only `chara-pic01.webp` and `chara-face01.webp`; the Yaku call received only `chara-pic02.webp` and `chara-face02.webp`. Those official files were identity and wardrobe references only. Neither call received an existing release artwork, a rejected candidate, another generated image, or an edit target. Both accepted PNGs and both normalized WebPs were inspected at original detail, then independently reviewed for identity, anatomy, behavior clarity, style and safety.

#### `yani.webp`

Exact final prompt:

```text
Use case: stylized-concept
Asset type: 3:4 portrait result-page hero illustration

Primary request: Create a completely new, original illustration of adult Yani / 尼古喵喵 in a consequence-focused heavy-smoking scene. This is a new composition, not an edit or continuation of any existing generated artwork.

Input images:
- Image 1 (chara-pic01.webp): identity reference only for Yani’s adult full-body appearance, proportions, hair, cat ears, eye color, clothing, and shoes.
- Image 2 (chara-face01.webp): identity reference only for Yani’s face, amber eyes, pale mint-gray messy short hair, cat ears, and weary adult expression.
Do not copy either reference image’s pose, framing, background, linework, or composition. Use them only to keep the character recognizable.

Scene/backdrop: A dirty, cramped, cheaply furnished apartment with worn floor and furniture, scattered everyday clutter, stained plaster wall with visible yellow-brown smoke staining, and stale smoky air. Beside her is a cheap, generic anime-style ashtray clearly piled high with many extinguished cigarette butts and ash. No cigarette pack or branded product.

Subject: Exactly one adult cat-woman, Yani, slender adult build. Preserve these identity anchors: pale mint-gray tousled short hair; matching cat ears; amber eyes; oversized pale-light-green T-shirt with a loose wavy neckline; baggy blue-gray full-length trousers; yellow perforated clog shoes. She sits slumped and exhausted, leaning against cheap furniture, looking worn out and unglamorous. One clearly visible hand holds one ordinary lit cigarette between anatomically correct fingers; the cigarette has a small glowing ember and a clearly visible thin smoke trail. A second distinct plume of exhaled smoke is visible at her mouth. Her other hand is also fully visible, resting limply on her bent knee or beside her. Exactly two hands total, five fingers per hand, natural anatomy. Her face, both hands, cigarette, ember, mouth smoke, and overflowing ashtray must all be clear and unobscured.

Composition/framing: Exact 3:4 portrait canvas, vertical result-page hero. Full or nearly full body visible so the yellow shoes remain identifiable. Three-quarter seated view, character dominant but enough apartment context to read the consequences. Keep all important anatomy inside the frame. Do not crop ears, hands, cigarette, ashtray, feet, or shoes. Strong visual hierarchy from tired face and cigarette hand to the ashtray and stained wall. One person only.

Style/medium: Coarse original anime zine illustration rendered as gritty screen print / risograph. Uneven hand-inked contours, bold simplified shapes, halftone screens, xerox grain, rough paper tooth, ink scuffs, and subtle misregistration. Not polished official key art; do not imitate or reproduce an official composition.

Lighting/mood: Flat, sickly apartment light; exhausted, shabby, stale, and mildly absurd. The scene must communicate the unpleasant consequences of heavy smoking and neglect, never glamour, desirability, rebellion, luxury, or advertising.

Color palette: Strict limited palette of olive gray-green, oatmeal paper, smoke-ash black, and rust red, with only small identity-preserving accents for amber eyes, blue-gray trousers, pale green shirt, and muted yellow shoes.

Text: none.

Constraints: Adult character only; one person; exactly two anatomically normal hands; ordinary cigarette visibly lit and smoking; visible mouth-exhaled smoke; overflowing ashtray with extinguished butts; smoke-stained wall; recognizable Yani identity and complete outfit; exact 3:4 portrait composition; original scene and pose.

Avoid: minors or youthful school-coded styling; extra people, extra arms, extra hands, missing fingers, fused fingers, malformed anatomy, duplicate cigarettes, cigarette in mouth, glamorized smoking, seductive pose, fashion-ad polish, brand marks, cigarette packaging, readable text, logos, watermarks, alcohol, illegal drugs, pills, syringes, gore, official-layout copying, clean luxury apartment, photorealism.
```

Source candidate: `X:\Users\Administrator\.codex\generated_images\019fd838-66a3-7ef1-9f78-daf6aa440d06\exec-2a96a6cd-af59-4154-a121-593e1a711232.png` — PNG RGB/sRGB, opaque, 1086 × 1448, 3,194,716 bytes, SHA-256 `8a24e1e0a629336c7c8087889078880165455cee080c20ebc5efbe74c7d24303`.

Final release file: opaque RGB/sRGB WebP, 1080 × 1440, 603,774 bytes, SHA-256 `95142362dcdbfde39bf5c1b222152591423c84062de53d37c3439643054bc7de`.

#### `yaku.webp`

Exact final prompt:

```text
Use case: stylized-concept
Asset type: 3:4 portrait result-page hero illustration
Primary request: Create a completely new illustration from scratch of adult Yaku, the cat-eared woman in the identity references, showing the ugly, uncontrolled consequences of misusing painkillers. This is a cautionary, consequence-focused scene, never glamorous and never instructional.
Input images: Image 1 is full-body identity and wardrobe reference only. Image 2 is face, hair, ears, and eye identity reference only. Do not copy either reference's pose, background, framing, composition, or exact linework; create a wholly original scene. Do not use or imitate any existing generated result artwork.
Scene/backdrop: A filthy, cramped, cheap apartment under sickly flat indoor light. Adult Yaku sits curled and slumped on the floor beside a scuffed low table, exhausted and dazed, with heavy eyelids, a blank unfocused amber gaze, rumpled clothes, and unmistakable physical fatigue. One hand loosely clenches an unlabeled painkiller blister pack. Her other hand is fully visible, bracing her weight on the dirty floor. On the tabletop and floor are several already-pushed-empty, completely unlabeled blister packs, one toppled empty unlabeled medicine bottle, and one plain glass of water. The disarray must clearly read as loss of control and aftermath, not a product display.
Subject identity: One adult woman only, slender build. Preserve the character's neck-length yellow-green blunt bob with very strong black crown and black roots, yellow cat ears, amber eyes, oversized gray-green T-shirt, loose gray trousers, and flip-flops. Keep her recognizable from the references while making the drawing itself original.
Composition/framing: Exact 3:4 vertical portrait canvas, full-bleed editorial poster composition. Medium-wide three-quarter view with her face in the upper third and almost her entire curled body visible; both ears, face, both hands, the held blister pack, loose trousers, and flip-flops must be clearly readable and not cropped. Angle the low table through the foreground so the empty packs, bottle, and water are visible without hiding her body. Strong asymmetrical silhouette, no text area required.
Style/medium: Rough anime screen-print / risograph poster, coarse photocopy grain, bold smoke-black ink contours, limited flat spot colors, halftone shadows, scuffed oatmeal-paper texture, slight intentional color misregistration. Original drawing, not a trace and not an official composition.
Lighting/mood: Sour flat apartment light, drained, grimy, exhausted, dissociated, and consequence-oriented. No beauty lighting, euphoria, triumph, sensuality, or cool nightlife mood.
Color palette: Olive gray-green, yellow-green hair, oatmeal paper, smoke black, muted rust red accents.
Anatomy and object clarity: Exactly one person, exactly two arms and two hands, natural anatomy, five plausible fingers per hand, no merged limbs, no duplicate hands. Face, both hands, and blister packs must remain clearly recognizable at result-card size.
Text: No text anywhere.
Constraints: Adult only. The medication packaging and bottle are blank and unlabeled; no drug name, dosage, instructions, numbers, recommendations, brand, logo, or readable print. Show no consumption sequence or teaching action. No injection, syringe, needle, powder, illegal drugs, tobacco, cigarette, vaping, smoke, alcohol, glamourization, gore, self-harm, minors, extra people, watermark, signature, border, or copied official composition.
```

Source candidate: `X:\Users\Administrator\.codex\generated_images\019fd838-b33e-7ba3-84b1-db061b27c915\exec-38cd5ccd-5608-4368-ae57-1e19c1285634.png` — PNG RGB/sRGB, opaque, 1086 × 1448, 3,094,860 bytes, SHA-256 `ee6e2cebdd029ea7e1fa65f215427fbb11ebfd21a0185537639eb2d0448b7a99`.

Final release file: opaque RGB/sRGB WebP, 1080 × 1440, 551,128 bytes, SHA-256 `959db111b547e4d529215d59867ceb12d727811e5691a8278d084ac99d59ed49`.

Both files were normalized with sharp/libvips: `resize({ width: 1080, height: 1440, fit: 'fill', kernel: sharp.kernel.lanczos3 })` (the source and target aspect ratios match, so no crop), `removeAlpha()`, `toColourspace('srgb')`, `withIccProfile('srgb')`, then `webp({ quality: 92, effort: 6 })`. Independent reviewers accepted both identity/anatomy checks and the paired B-style match. The Yani scene contains no brand or tobacco packaging; the Yaku scene contains no drug name, dosage, instructions, brand or consumption sequence. Both remain internal-only pending character-rights clearance.

### 2026-08-07 repeater identity-guided fresh-generation prompt and provenance

The current `repeater.webp` source was generated from scratch in its own built-in ImageGen call and inspected at original detail before integration. The final call received four temporary identity boards only; it did not receive the previous release, either rejected candidate, or any generated result image. The boards were created non-generatively by arranging these official full-body/face pairs:

- Board 1: `chara-pic01.webp` + `chara-face01.webp` (Yani), then `chara-pic02.webp` + `chara-face02.webp` (Yaku).
- Board 2: `chara-pic03.webp` + `chara-face03.webp` (Hame), then `chara-pic04.webp` + `chara-face04.webp` (Kansai).
- Board 3: `chara-pic05.webp` + `chara-face05.webp` (Aru), then `chara-pic08.webp` + `chara-face08.webp` (Imoko).
- Board 4: `chara-pic06.webp` + `chara-face06.webp` (Tatsuro), then `chara-pic07.webp` + `chara-face07.webp` (landlord).

The temporary boards and all official inputs remain under ignored `.archive/research/reference/yanineko/assets/` paths and do not enter `public/`, Git, or the release bundle. Exact final prompt:

```text
Use case: stylized-concept.
Create a brand-new portrait 3:4 hidden-ending illustration for a local non-commercial fan quiz. From scratch, show exactly eight established residents in a filthy low-rent anime kitchenette, mechanically pointing to the same answer area on one blank four-choice form. Do not edit, repaint, continue, trace, reconstruct, or use any previous generated scene. The only supplied images are four official-character identity boards.

IDENTITY-BOARD MAPPING AND LIMITED USE
Board 1 upper Yani / lower Yaku. Board 2 upper Hame / lower Kansai. Board 3 upper Aru / lower Imoko. Board 4 upper Tatsuro / lower landlord.
Use boards only to keep the exact faces, hair, ears or lack of ears, eye colors, body shapes, and signature outfits. Do not copy their poses, white backgrounds, layout, line style, or composition. Never merge or redesign identities, change age/gender, replace clothes, or make Tatsuro or landlord cat people.

RECOGNIZABLE CAST — EACH APPEARS EXACTLY ONCE
Yani: pale mint-gray shaggy chin-length hair, jagged bangs/spiky tufts, matching cat ears, amber eyes, loose pale-green scalloped-neck shirt and baggy slate trousers.
Yaku: chartreuse-blond blunt bob with a large black crown/root area, yellow ears, droopy amber eyes, oversized muted-teal T-shirt, gray trousers.
Hame: asymmetrical navy-purple short hair covering one eye, thin pink streak, single ahoge, dark ears with pale tufts, visible reddish-amber eye, dark oversized zip hoodie, pink camisole, frayed denim shorts.
Kansai: very long straight ochre-brown hair, matching ears, amber eyes, cream ribbed high-neck sweater with horizontal upper-chest cutout, fitted high-waisted black trousers.
Aru: extremely long voluminous rust-red wavy hair, small high topknot sprout, rust ears, sleepy narrow eyes, oversized tan hoodie with white drawstrings and striped cuffs, dark-green shorts.
Imoko: younger silver-lavender blunt bob, one teal hairpin, pale ears, red eyes, dark double-breasted school blazer, white shirt, oversized rust-red bow, gray pleated skirt; conservative and nonsexualized.
Tatsuro: adult HUMAN woman without ears/tail, short messy black bob, red rectangular glasses, tired eyes, plain teal T-shirt, charcoal trousers.
Landlord: broad stocky bald middle-aged HUMAN man without ears/tail, heavy neck/body, thick brow, narrow stern eyes, plain gray T-shirt, charcoal trousers.

SCENE AND FIXED POSITIONS
Slightly elevated front view of a battered table in a cramped kitchenette: old sink, tiny unbranded stove, exposed pipes, peeling olive plaster, scuffed tile, battered chairs.
Upper row, clearly separated left to right: Yani, Yaku, Hame, Kansai.
Left side: Imoko at middle; landlord at lower-left edge.
Right side: Aru at middle; Tatsuro at lower-right edge.
Every face, hair silhouette, ear state, upper signature garment, and body-type cue must be clear. Crop bodies at waist/canvas edge as needed.

EXACTLY EIGHT HANDS — ONE PER PERSON
The only visible arm and hand for each resident is their single pointing limb:
Yani right arm points diagonally down; Yaku right arm down; Hame right arm down; Kansai left arm down.
Imoko right arm enters horizontally from left; Aru left arm enters horizontally from right.
Landlord right arm enters diagonally from the LOWER-LEFT SIDE, never from the bottom-center.
Tatsuro left arm enters diagonally from the LOWER-RIGHT SIDE, never from the bottom-center.
All eight unused arms and hands are entirely behind bodies or outside canvas. Exactly eight visible arms, exactly eight visible hands, exactly eight index fingers. No resting hand, fist, extra finger-hand, or secondary gesture.
RESERVED EMPTY ZONE: the central bottom edge of the target box and the vertical strip directly below its center contain NO arm, NO hand, NO wrist and NO character. Nothing may rise from bottom-center.
Each of the eight allowed arms is continuously attached shoulder-to-elbow-to-wrist-to-hand. No floating, detached, broken, fused, cropped-at-wrist, duplicated, or ambiguously owned limb.

FOUR-BOX FORM
A wide oatmeal form fills most of the tabletop. Exactly FOUR blank closed outlined boxes:
one enormous Box 1 across the upper 72% and exactly three equal small boxes in one bottom row.
The paper edge is not a box. All eight allowed arms cross Box 1's boundary and all eight index fingertips terminate at least a full finger-length INSIDE Box 1, in one separated radial cluster. Specifically keep Imoko's and landlord's fingertips deep inside. Bottom boxes 2–4 are completely visible and unobstructed. The central bottom edge of Box 1 stays empty.

VISUAL STYLE
Clearly limited-color coarse anime screen print / risograph poster, not clean digital painting: bold irregular ink contours, flat 4–5 color separations, visible halftone dots, dry ink gaps, paper fibers, photocopy grain, mild color-layer misregistration. Palette: muted olive gray-green, old oatmeal, ash black, restrained rust red, faded tobacco yellow. Grime stays on walls/table/paper edges, never over faces, hands or signature clothing.

FINAL CHECK
Exactly 8 residents and these 8 identities once each; exactly 8 attached pointing hands and no other hands; no arm from bottom-center; exactly 4 blank closed boxes; 8/8 fingertips well inside Box 1; bottom three boxes unobstructed.
No readable text, letters, numbers, symbols, logo, watermark, brand, cigarettes, smoking, ashtray, alcohol, drinking, sexualization, or copied official composition.
```

Source candidate: `X:\Users\Administrator\.codex\generated_images\019fce3a-bac1-7023-b11b-7f7200fa2218\exec-ff074090-7a90-4c68-a349-9bca990eb53d.png` — PNG RGB/sRGB, opaque, 1086 × 1448, 3,422,457 bytes, SHA-256 `733ce82f3b85cf96cebbe9b6affd787cf020d74dd85610b066ae08ad409653cf`. Four temporary identity boards were supplied as identity-only references; no generated result image was supplied.

Final release file: opaque RGB/sRGB WebP, 1080 × 1440, 654,518 bytes, SHA-256 `b6b6670fa9c218d1fc6c8bac3a6d33defd5702eb561cc95ab7d30d2618c45ce1`.

The poster, current Yani/Yaku, and current repeater sources were normalized with sharp/libvips: `resize({ width, height, fit: 'fill', kernel: sharp.kernel.lanczos3 })` (the source and target aspect ratios match, so no crop), `removeAlpha()`, `toColourspace('srgb')`, `withIccProfile('srgb')`, then `webp({ quality: 92, effort: 6 })`. Original-detail final review confirmed opaque output and expected dimensions, the poster's readable quiet center and edge-only distress, Yani/Yaku identity/anatomy/behavior clarity, and the repeater's eight resident/arm/hand and blank-box constraints.

### Character-art verification

- All 12 final WebPs are 1080 × 1440, opaque, and were checked with `view_image` after conversion.
- The 16 official inputs used by the character-art batch and current replacements were inspected before generation and explicitly limited to identity reference. The current Yani and Yaku calls each received their own full-body/face pair directly; the current repeater call received four temporary boards that programmatically arrange all eight pairs. None received a generated result, edit target, or release artwork.
- The official character-page order was verified as: ヤニねこ, ヤクねこ, ハメねこ, カンサイねこ, アルねこ, 妹子, おちんぽ達郎, 大家. App result IDs map to that order as `yani`, `yaku`, `hame`, `kansai`, `aru`, `imoko`, `tatsuro`, `landlord`.
- Independent final review passed the current Yani and Yaku identity/anatomy checks and the paired B-style review. Yani has one lit cigarette, visible exhaled smoke and an overflowing generic ashtray in a consequence-focused setting; Yaku has unbranded blister packs, an empty unlabeled bottle and water with no drug name, dosage, instruction or consumption sequence. The repeater review passed all eight identity comparisons; counted eight residents, exactly eight attached pointing hands with no additional hands, four closed blank boxes, and 8/8 fingertips inside the target. Imoko remains conservative and nonsexualized.
- A release package must not claim this work is official; the files need an explicit licensing/derivative-work approval before public deployment.
