# Unboxed: design brief

Written before any code, following the Higgsfield website design method
(concept, then reference boards, then asset kit, then build to the boards).
Craft rules from Emil Kowalski's design engineering skills, Impeccable and
Taste Skill were applied during the build and the review.

## Design read

High school students, grades 9 to 12, who use AI daily and have never been
shown how it works. Judges are adults scoring against the TSA rating form.
Register: smart, direct, a little playful. Not childish, not corporate.

## Concept spine

People call AI a black box. The site opens the box and lays the parts out.
Every photograph shows a small world rising out of an open box at dusk. Progress
is a kit you fill: twelve enamel pins in a tray.

The name plays on unboxing videos, which the audience already knows.

## What was ruled out

- The category default: dark page, purple or cyan glow, glowing brains, robots,
  glass panels. This is what an AI site is expected to look like.
- The predictable opposite: beige page, serif type, quiet "thoughtful" tone.

## Locked palette (version 2)

Version 1 used a pencil-yellow field with flat-lay photographs. After review
it read as too young for the judges, so the palette was changed.

| Token | Hex | Use |
| --- | --- | --- |
| Paper | `#F7F7F4` | Page ground for reading |
| Ink | `#12152E` | Text, outlines, primary buttons on paper |
| Indigo | `#161C5E` | Brand field: header, hero, lesson bands, level panel |
| Coral | `#FF7A4D` | The one accent: buttons on indigo, progress, highlights, toasts |
| Indigo tint | `#E9EBFB` | Hover and selected states |
| Module hues | `#8FB0FF` `#FF9C7D` `#5FE0A8` | Module numerals on indigo only |

Indigo is the dusk sky in every photograph, and coral is the light coming out
of the box, so the interface and the images share one palette. Coral always
carries ink text (7:1). White on indigo is 14:1.

## Locked type

- Headings: Bricolage Grotesque, weight 800, condensed to 80 to 88 percent.
- Text: Atkinson Hyperlegible Next, designed by the Braille Institute so that
  similar letters are easy to tell apart.
- Code and data: Atkinson Hyperlegible Mono.

No serif. All three are self-hosted under the SIL Open Font License.

## Combinatorial pick

- Theme: light paper for reading, with indigo bands for the header, hero and lesson tops.
- Background: flat color fields. No gradients, grids or glow.
- Type character: expressive display grotesk over a plain reading face.
- Hero: statement on the left, photograph bleeding off the right edge.
- Sections: one layout family each (see below).
- Signature components: opening module panels, the pin tray, the lesson rail
  with its progress line, outlined activity panels.
- Narrative spine: artifact and collectible (a kit of parts).
- Second-read moment: the oversized module numerals.

## Section plan, home page

1. Hero: indigo field, headline, one sentence, one button, one link, the box scene.
2. What's in the box: three module panels in a row, the hovered one opens.
3. Try one right here: text beside a working next-word predictor.
4. Twelve pins to earn: live level panel beside the pin tray.
5. Use AI to learn more: statement beside three ruled rows.
6. Closing band: indigo, the empty box, the same button as the hero.

## Motion

- First open: an indigo lid with the logo lifts off the home page, once per
  browser session, then the headline, text and photograph arrive in order.
- Every page: content on screen arrives as a short wave, and sections further
  down rise into place as the reader reaches them. Lists arrive item by item.
- Home hero: the light in the box breathes, sparks drift up, and the picture
  leans a few pixels toward the pointer.
- Small things: the logo lid tips on hover, buttons step and press, links fill,
  module panels open, pins lift and tilt, rows nudge, numbers count up,
  progress bars fill, quiz answers pop or shake, each new card slides in.
- Rewards: a toast for XP, a dropped pin and a burst of confetti for a pin, a
  level or a finished lesson.
- Lesson pages: a reading-progress line under the header.

Everything is CSS or the Web Animations API, with no library, and all of it is
reduced or removed under `prefers-reduced-motion`.

Curves: `cubic-bezier(0.23, 1, 0.32, 1)` for entrances and
`cubic-bezier(0.77, 0, 0.175, 1)` for on-screen movement.

## Asset kit (generated with Higgsfield, GPT Image 2.6)

| Asset | Count | Notes |
| --- | --- | --- |
| Design boards | 4 | Home hero, modules, lesson page, progress page (version 1 palette) |
| Hero scene | 1 | The lid lifts and a mountain landscape at sunrise rises out of the box |
| Module scenes | 3 | A marble-and-block landscape, a workshop town of tools, a garden with a balance scale |
| Empty box | 1 | Closing band and the 404 page |
| Pin sheet | 1 | Twelve pins on white, sliced into separate files |

One style sentence was repeated in every scene prompt so the set matches:
"Cinematic studio macro photograph, an open matte black box, a miniature
diorama rising out of it, warm ember-orange glow from inside the box, seamless
deep indigo backdrop and floor, soft volumetric light, shallow depth of field,
photorealistic, no text, no logos, no watermark, no people."

The boards are published on the Sources page under Design process.
