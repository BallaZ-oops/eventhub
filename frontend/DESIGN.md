---
name: EventHub
description: Bishkek city listing with electronic tickets, set in "Ala-Too at dusk".
colors:
  violet: "#5b47ff"
  violet-ink: "#4330e6"
  violet-soft: "#eeebff"
  magenta: "#e8488a"
  coral: "#ff7a45"
  amber: "#ffc24b"
  ink: "#0b1533"
  ink-2: "#3d4a68"
  ink-3: "#5a6680"
  line: "#e2e6ef"
  line-2: "#d3d9e6"
  ground: "#ffffff"
  ground-2: "#f4f6fb"
  night: "#090a24"
  night-2: "#12143a"
  ok: "#0b8a5f"
  ok-soft: "#e3f6ee"
  err: "#d93a40"
  err-soft: "#fdecec"
  warn: "#b25e09"
  warn-soft: "#fff3e0"
  cat-concert: "#e8488a"
  cat-meetup: "#5b47ff"
  cat-sport: "#0ea371"
  cat-workshop: "#f2702e"
  cat-party: "#a63cf2"
  cat-other: "#1f7ae0"
typography:
  display:
    fontFamily: "Onest Variable, Onest, system-ui, sans-serif"
    fontSize: "clamp(44px, 6.2vw, 84px)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Onest Variable, Onest, system-ui, sans-serif"
    fontSize: "clamp(36px, 4.6vw, 60px)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.04em"
  title-lg:
    fontFamily: "Onest Variable, Onest, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Onest Variable, Onest, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  title-sm:
    fontFamily: "Onest Variable, Onest, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Onest Variable, Onest, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "'ss01', 'cv11'"
  body-lg:
    fontFamily: "Onest Variable, Onest, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: "Onest Variable, Onest, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.4
  field-caption:
    fontFamily: "Onest Variable, Onest, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "0.05em"
  figure:
    fontFamily: "Onest Variable, Onest, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontFeature: "'tnum'"
  code:
    fontFamily: "ui-monospace, Cascadia Code, Consolas, monospace"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.5
rounded:
  sm: "12px"
  inset: "16px"
  md: "18px"
  lg: "24px"
  ticket: "26px"
  feature: "32px"
  pill: "99px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
  3xl: "64px"
  4xl: "96px"
components:
  button-primary:
    backgroundColor: "{colors.violet}"
    textColor: "{colors.ground}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "42px"
  button-primary-hover:
    backgroundColor: "{colors.violet-ink}"
  button-ghost:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "42px"
  button-light:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "42px"
  button-danger:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.err}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "42px"
  button-danger-hover:
    backgroundColor: "{colors.err}"
    textColor: "{colors.ground}"
  input:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "12px 16px"
    height: "48px"
  chip:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  chip-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  calendar-day-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.inset}"
  badge:
    backgroundColor: "{colors.ground-2}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
  badge-violet:
    backgroundColor: "{colors.violet-soft}"
    textColor: "{colors.violet-ink}"
  panel:
    backgroundColor: "{colors.ground}"
    rounded: "{rounded.lg}"
    padding: "32px"
  event-card-cover:
    backgroundColor: "{colors.night-2}"
    rounded: "{rounded.lg}"
  ticket:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.ticket}"
    width: "380px"
  featured-card:
    backgroundColor: "{colors.night}"
    textColor: "{colors.ground}"
    rounded: "{rounded.feature}"
    padding: "48px"
---

# Design System: EventHub

## Overview

**Creative North Star: "Ala-Too at dusk"**

EventHub is a city listing that opens like an evening in Bishkek. Every page begins in a dark band where a slow dusk gradient (indigo, violet, magenta, coral, amber, sky blue) drifts behind a mountain-ridge silhouette and fine grain, and the band ends on an angled cut. Below it the city turns to daylight: white and cool-grey grounds, deep night-indigo ink, real event photography. Content lifts up over the angled edge, so the dark sky and the white listing read as one scene, not two layouts.

The ticket is the hero object. It is drawn as a physical thing (photo head, three field labels, a dashed perforation with punched notches, a QR stub with the code) and tilts toward the pointer with a moving shine. It appears in the home hero, on the tickets page, beside the login and registration forms, and in miniature as the event page's sticky ticket panel. Depth is soft and layered: ink-tinted shadows, frosted glass over photos and dusk, and a shared-element morph from a card photo into the event hero.

Density is premium-consumer on the listing side (large photo cards, generous 64-96px section rhythm) and calmer, tabular and compact in the organizer and admin cabinets, which still open on the same dusk band.

**Key Characteristics:**
- Dark dusk band with ridge and grain at the top of every page, ending on an angled cut
- White and cool-grey daylight grounds with night-indigo ink
- Real photography in every cover; a category-coloured dusk with an icon when there is none
- Onest at 700-800 with tight negative tracking for every heading
- One violet for actions; six category colours for information
- Pill controls, softly rounded containers, a 26px ticket
- Layered, ink-tinted soft shadows; frosted glass only over photos and dusk

## Colors

A daylight interface of white and cool grey, inked in night indigo, with a saturated dusk spectrum reserved for dark bands and one violet doing all the acting.

### Primary
- **Dusk Violet** (violet): the only action colour. Primary buttons, text caret, selection highlight, focus ring (55% mix), input focus border, checkbox accent, loader arc, the "free" badge text.
- **Deep Violet Ink** (violet-ink): primary hover, links, panel icons, the active tab in the phone tab bar.
- **Violet Haze** (violet-soft): backgrounds of violet badges, panel icon tiles, the editing table row, the active phone tab.

### Secondary
- **Ala-Too Magenta** (magenta): the second dusk light. Logo and avatar gradients, weekend day names in the calendar, the coloured glow under the hero ticket.
- **Ember Coral** (coral): the warm end of the dusk. Appears in the logo gradient, in every category fallback cover, and as the tail of the capacity meter gradient.
- **Late Amber** (amber): only inside the dusk gradient, as the low glow above the ridge.

### Tertiary
- **Category colours** (cat-concert, cat-meetup, cat-sport, cat-workshop, cat-party, cat-other): each category carries one hue, passed as a `--cat` variable. It colours the chip icon, the fact-icon tile (12% tint), the calendar dots, the capacity meter, and the fallback cover. Categories are information, never actions.

### Neutral
- **Night Indigo Ink** (ink): all body text, headings, and every selected state: active chip, active calendar day, the big date block, numbered step circles, the dark badge.
- **Slate Ink** (ink-2): secondary text, long descriptions, inactive chip labels.
- **Mist Ink** (ink-3): meta lines, hints, table header text, field-caption labels, input icons.
- **Hairline** (line) and **Firm Hairline** (line-2): panel and table borders, dividers, and the stroke of ghost buttons, chips and inputs.
- **Daylight** (ground) and **Cool Paper** (ground-2): page ground, and the recessed ground for empty states, segmented control troughs, table heads, how-to tiles and the 2FA setup well.
- **Night** (night) and **Night Deep Violet** (night-2): the base of every dusk band, the featured card, the footer, and the background behind photos before they load.
- **Status** (ok / ok-soft, err / err-soft, warn / warn-soft): alerts, ticket status badges, check-in results, the danger zone. Always the soft fill with dark text, never a saturated block, except a danger button on hover.

### Named Rules
**The One Violet Rule.** Violet means "do this". Primary buttons, links and focus use it, and nothing decorative does. Category hues never fill a button.

**The Ink Selection Rule.** A selected filter, chosen day or date block is filled with night-indigo ink and white text, not violet. Violet is for acting; ink is for "this one".

**The Dusk Stays Dark Rule.** Magenta, coral, amber and the sky blue appear at full strength only inside dark bands, gradients and fallback covers. On white grounds the palette is ink, grey and violet; the one exception is magenta on weekend day names in the calendar strip.

## Typography

**Display Font:** Onest Variable (with Onest, system-ui, Segoe UI)
**Body Font:** Onest Variable, with stylistic sets `ss01` and `cv11` on
**Label/Mono Font:** ui-monospace / Cascadia Code / Consolas, only for ticket codes, TOTP secrets and the code input

**Character:** One grotesque across the whole product, heavy and tightly tracked at the top, relaxed and open at reading size. Headlines feel like a poster set at night; body text stays quiet.

### Hierarchy
- **Display** (800, clamp(44px, 6.2vw, 84px), 0.98, -0.04em): the home hero headline only. The event hero uses the same voice one step down (clamp(38px, 5.4vw, 72px), line-height 1, max 16ch).
- **Headline** (800, clamp(36px, 4.6vw, 60px), 1, -0.04em): page band titles across all app pages. Standalone page titles use clamp(34px, 4vw, 48px) at -0.035em.
- **Title Large** (800, 28px, -0.03em): section titles above card grids and tables.
- **Title** (700, 20px, -0.02em): panel titles, empty-state titles. The ticket title is 22px at 800 in white over the photo.
- **Title Small** (700, 19px, -0.02em): event card titles.
- **Body** (400, 16px, 1.6): default text. Hero and band sublines run 17-19px at 80-84% white; meta lines 14px in mist ink.
- **Body Large** (400, 18px, 1.7, max 68ch): event descriptions.
- **Label** (600, 14px): field labels, chips, stat labels; buttons are 600 at 15px.
- **Field Caption** (700, 12px, uppercase, 0.05em): table column heads, and on the ticket itself the Date, Time and Entry captions (600, 11px, 0.06em). These caption real fields; they never sit above a heading.
- **Figure** (800, 30px, -0.03em, tabular): stat values. Day numbers in calendar, cover dates and the big date block are 800 at 22-32px, tabular.

### Named Rules
**The Tabular Time Rule.** Every date, time, count and seat number uses tabular numerals, so columns of figures never jitter.

**The Heavy Head Rule.** Headings are 700 or 800 with negative tracking (-0.02em to -0.04em) and balanced wrapping. No light or regular-weight headings.

## Layout

Content sits in a centred column of min(1240px, 100% - 48px), narrowing to 820px for forms and to 100% - 32px on phones. Pages pad 48px top and 96px bottom; sections separate with 64px above section heads; panels pad 32px (22px on phones). Gaps step through 8, 12, 16, 24, 28, 32px.

Every page opens with a dark band: the home hero (152px top, clipped to 86% on the right) or the app page band (136px top, clipped to 78%). The next element lifts over the angled edge with a negative margin (-76px for the calendar strip, -84px for the event layout, -88px for app page content), on a higher layer, so the white surface overlaps the dusk.

The listing is an auto-fill grid with 280px minimum columns and 28px x 24px gaps; tickets use 320-400px columns. The event page is a 1fr + 400px split with a sticky ticket panel at 96px. Stats are a single bordered strip of four cells split by hairlines.

Breakpoints are 1024px (split layouts collapse to one column, stats become 2x2, the auth dusk panel hides, the hero ticket rests at -4deg and stops tilting) and 720px (forms and fact grids go single column, tables become stacked cards, and signed-in navigation becomes a floating glass tab bar 12px from the bottom edge).

## Elevation & Depth

A layered soft-shadow system tinted with night ink, never neutral black on light grounds. Three tiers do almost everything; the top tier adds a faint violet underglow so lifted objects feel lit by the dusk. Coloured glows sit under the primary button, logo mark, result icons and the hero ticket. Frosted glass (white at 12-28% with backdrop blur 14-20px) is a depth layer of its own, used only over photos and dusk: the header over the hero, the search bar, category and date chips on covers, the calendar strip, and the phone tab bar.

### Shadow Vocabulary
- **Rest** (`0 1px 2px rgba(11,21,51,.06), 0 2px 6px -2px rgba(11,21,51,.08)`): hover lift for ghost buttons and icon buttons, the active segment.
- **Surface** (`0 2px 4px rgba(11,21,51,.04), 0 12px 28px -10px rgba(11,21,51,.18)`): panels, tables, stats strip, fact grid, card covers at rest.
- **Lifted** (`0 4px 8px rgba(11,21,51,.04), 0 24px 48px -16px rgba(11,21,51,.28), 0 48px 80px -40px rgba(67,48,230,.35)`): the calendar strip, the ticket panel, tickets on the tickets page, the featured card, card covers on hover, the phone tab bar.
- **Violet glow** (`0 1px 2px rgba(67,48,230,.3), 0 8px 20px -8px rgba(91,71,255,.7)`): the primary button, deepening on hover.
- **Night ticket** (`0 2px 4px rgba(0,0,0,.1), 0 40px 80px -30px rgba(0,0,0,.7), 0 20px 60px -20px rgba(232,72,138,.45)`): the ticket floating over a dusk band.

### Named Rules
**The Lift On Hover Rule.** Interactive cards answer the pointer by rising (event card -6px, primary button -1px) and stepping up a shadow tier, with the photo slowly zooming (1.04-1.06) on a long out-expo ease.

**The Glass Over Light Rule.** Glass is only used where there is something behind it to blur: a photo or the dusk. On a white ground, use a solid surface.

## Shapes

Two families. Everything you press is a full pill (99px): buttons, chips, segmented control, badges, nav links, the hero search. Everything that holds content is a softly rounded rectangle: inputs and alerts 12px, inset tiles (calendar day, cover date, fact icon) 16px, skeletons and wells 18px, panels, tables, cards and covers 24px, the ticket 26px, and the large dark featured card and auth panel 32px. Avatars and step numbers are circles.

Two silhouettes are signatures of the world: the angled cut at the bottom of every dusk band, and the Ala-Too ridge line drawn across its lower third. The ticket adds a third: the dashed perforation with two round punched notches, whose fill matches whatever ground the ticket sits on.

## Components

### Buttons
Tactile pills that press down and lift up.
- **Shape:** full pill (99px), 42px tall (34px small, 54px large), 600 at 15px, 8px icon gap.
- **Primary:** violet fill, white text, violet glow; hover deepens to violet-ink, rises 1px and enlarges the glow.
- **Ghost:** white fill, ink text, firm hairline stroke; hover darkens the stroke and adds the rest shadow. Over a dusk band it becomes translucent white with a white stroke.
- **Light:** solid white with a dark soft shadow, used for actions placed on dark bands and the featured card.
- **Danger:** white with err text and a pink stroke; on hover fills err with white text.
- **Press / Disabled:** press nudges 1px down at 99% scale; disabled sits at 50% opacity.
- **Icon button:** 42px circle, white with firm hairline (34px inside ticket stubs).

### Chips
- **Style:** 40px pills, white with firm hairline, slate label at 600/14px, the category icon in its category colour.
- **State:** active fills with ink and turns the icon white, with a small ink shadow. The segmented control is a cool-paper trough in which the active segment becomes a white raised pill.
- **Glass chips:** on covers, the category chip and the date tile are frosted glass with white text.

### Cards / Containers
- **Event card:** a photo cover at 4:3 with 24px corners and the surface shadow, a dark gradient at top and bottom for legibility, the date as a glass tile top-left, category glass chip top-right, a white "few seats left" flag bottom-left. Below it, uncontained: title, time and place meta lines, a free badge and capacity, and a 6px capacity meter filled in the category colour fading to coral.
- **Panel:** white, hairline border, 24px corners, surface shadow, 32px padding, title row with a 40px violet-haze icon tile.
- **Featured card:** night fill, 32px corners, text on the left and photo bleeding right behind a night-to-transparent gradient.
- **Empty state:** cool-paper well with a white floating 64px icon tile.

### Inputs / Fields
- **Style:** 48px tall, white, firm hairline, 12px corners, 500 at 15px; label above at 600/14px, hint below at 13px mist ink; optional leading icon at 16px.
- **Focus:** violet border with a 4px violet ring at 15%.
- **Disabled:** cool-paper fill and mist ink text. Errors are reported in an err-soft alert above the form.

### Navigation
- **Desktop:** a 72px sticky header. Transparent with white text over the dusk hero, turning into frosted white glass with a hairline once scrolled or on light pages. Links are pills at 600/15px and 72% opacity; the active link gets a 10% current-colour tint.
- **Phone:** signed-in navigation becomes a floating glass tab bar (24px corners, lifted shadow) with icon-over-label tabs at 11px; the active tab is violet haze with violet-ink text.

### Ticket (signature)
A 380px white object with 26px corners: a 170px photo head with a dark gradient, a glass category chip and the title in white; a three-column row of Date, Time and Entry; a dashed perforation with punched notches; and a stub with a 96px QR code, status badge and the UUID broken into two monospace lines. It tilts up to 8-10 degrees toward the pointer with a soft-light shine that follows the cursor, springs back on leave, and is static under reduced motion and on narrow screens. Used tickets grey out their photo.

### Dusk band (signature)
Five blurred colour fields drifting over night for 18-26 seconds on alternate loops, a ridge silhouette over the lower third, a fine grain overlay, and an angled bottom cut. It is the background of the home hero, every app page band, the auth side panel and the organizer call to action.

## Do's and Don'ts

### Do:
- **Do** open every page with a dusk band and lift the first content surface over its angled edge with a negative margin.
- **Do** use violet only for actions, links and focus, and ink fills for selected states.
- **Do** pass the event's category colour as `--cat` and let icons, tints, dots, meters and fallback covers inherit it.
- **Do** show real photography in covers; when there is none, use the category-coloured dusk fallback with the category icon.
- **Do** set dates, times and counts in tabular numerals.
- **Do** keep pressable things as pills and containers as 12-32px rounded rectangles.
- **Do** use the out-expo ease (cubic-bezier(0.16, 1, 0.3, 1)) for lifts, reveals and view transitions, and turn off tilt and scroll reveals under reduced motion.

### Don't:
- **Don't** fall back to a flat grey card grid with one accent button; cards carry photos, glass chips and soft layered depth.
- **Don't** fill a button with a category colour, or use coral or amber as text or fill on white grounds; magenta on white is limited to weekend day names.
- **Don't** use glass on plain white; glass needs a photo or the dusk behind it.
- **Don't** use hard, offset or neutral-black drop shadows on light grounds; shadows are soft, negative-spread and tinted with ink.
- **Don't** set headings in light or regular weight, or with open tracking.
- **Don't** place a small uppercase label above a heading; uppercase captions are reserved for table column heads and ticket fields.
