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
Every photograph is a top-down "knolling" layout: real objects in neat rows on
colored paper. Progress is a kit you fill: twelve enamel pins in a tray.

The name plays on unboxing videos, which the audience already knows.

## What was ruled out

- The category default: dark page, purple or cyan glow, glowing brains, robots,
  glass panels. This is what an AI site is expected to look like.
- The predictable opposite: beige page, serif type, quiet "thoughtful" tone.

## Locked palette

| Token | Hex | Use |
| --- | --- | --- |
| Paper | `#FAFAF7` | Page ground |
| Ink | `#15171C` | Text, outlines, primary buttons |
| Pencil yellow | `#FEC920` | The one accent: hero, highlights, progress, toasts |
| Blue | `#2850DE` | Module 1 field only |
| Red | `#F04025` | Module 2 field only |
| Green | `#14A65B` | Module 3 field only |

Yellow comes from school: pencils, highlighters, the bus. One accent color
runs the interface. Blue, red and green each belong to one module and never
appear as general interface color. Text on each field uses the color that
passes WCAG AA there: white on blue, ink on red, green and yellow.

## Locked type

- Headings: Bricolage Grotesque, weight 800, condensed to 80 to 88 percent.
- Text: Atkinson Hyperlegible Next, designed by the Braille Institute so that
  similar letters are easy to tell apart.
- Code and data: Atkinson Hyperlegible Mono.

No serif. All three are self-hosted under the SIL Open Font License.

## Combinatorial pick

- Theme: light paper, with one solid yellow band at the top and bottom of home.
- Background: flat color fields. No gradients, grids or glow.
- Type character: expressive display grotesk over a plain reading face.
- Hero: statement on the left, photograph bleeding off the right edge.
- Sections: one layout family each (see below).
- Signature components: opening module panels, the pin tray, the lesson rail
  with its progress line, outlined activity panels.
- Narrative spine: artifact and collectible (a kit of parts).
- Second-read moment: the oversized module numerals.

## Section plan, home page

1. Hero: yellow field, headline, one sentence, one button, one link.
2. What's in the box: three module panels in a row, the hovered one opens.
3. Try one right here: text beside a working next-word predictor.
4. Twelve pins to earn: live level panel beside the pin tray.
5. Use AI to learn more: statement beside three ruled rows.
6. Closing band: yellow, the empty box, the same button as the hero.

## Motion

One entrance, once, on the hero. No scroll-triggered fades. Buttons press to
97 percent. Progress bars fill with a strong ease-out. Toasts use transitions
so they can be interrupted. A new pin drops in. Everything is switched off or
reduced under `prefers-reduced-motion`.

Curves: `cubic-bezier(0.23, 1, 0.32, 1)` for entrances and
`cubic-bezier(0.77, 0, 0.175, 1)` for on-screen movement.

## Asset kit (generated with Higgsfield, GPT Image 2.6)

| Asset | Count | Notes |
| --- | --- | --- |
| Design boards | 4 | Home hero, modules, lesson page, progress page |
| Hero photograph | 1 | Open black box and its contents on yellow |
| Module covers | 3 | Blue, red and green fields |
| Empty box | 1 | Closing band and the 404 page |
| Pin sheet | 1 | Twelve pins on white, sliced into separate files |

One style sentence was repeated in every photo prompt so the set matches:
"Top-down knolling flat-lay studio photograph on a seamless flat matte paper
backdrop, objects arranged in a precise grid at right angles with equal gaps,
soft even daylight, soft natural contact shadows, photorealistic product
photography, no text, no logos, no watermark, no hands."

The boards are published on the Sources page under Design process.
