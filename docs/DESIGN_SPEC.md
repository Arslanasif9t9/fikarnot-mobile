# FikarNot Mobile — Design System: "Sabz (سبز)"

> Current spec, 2026-07-20. Supersedes "Mitti", the terracotta-on-ivory system shipped in M1–M7: the owner asked for the real FikarNot brand, a white canvas, and light mode only. The structural half of Mitti — four blocks per screen, per-script type, pill buttons, r20 cards, hairline-plus-whisper elevation — is unchanged and still binding; only the palette and the branding moved.
>
> The web design remains rejected: **nothing here may resemble it** (no royal blue #1C46C6, no gold #F0B429, no Plus Jakarta Sans, no Nastaliq UI text, no navy sidebar).

## Philosophy

Sabz means green. The canvas is plain white — the same white the logo is drawn on — and exactly one action color carries the whole app: the green of the tick in the FikarNot mark. Everything else is restraint: hairline borders, a whisper of shadow, and **never more than four content blocks per screen**. The green says *done, settled, fikar not*; it is the only saturated color a user meets on a normal screen. Nastaliq is permitted in exactly one place: the فکر ناٹ logo wordmark.

## Palette

Only **light** ships today. The dark ramp is maintained in `theme/tokens.ts` so the switcher can be released later without a redesign, but `THEME_SWITCHING_ENABLED` is `false` and `app.json` pins `userInterfaceStyle: "light"`.

| Token | Light | Dark (built, not shipped) |
|---|---|---|
| bg | `#FFFFFF` | `#0E1512` |
| surface | `#FFFFFF` | `#16211C` |
| surfaceAlt | `#F1F7F4` | `#1E2C25` |
| textPrimary | `#12211A` | `#E8F1EC` |
| textSecondary | `#5C6B63` | `#A3B3AA` |
| primary | `#0E7A46` | `#4ECB86` |
| onPrimary | `#FFFFFF` | `#06301C` |
| primarySoft | `#E4F3EA` | `#153427` |
| accent (logo gold) | `#C98A00` | `#E0B457` |
| success | `#0E7A46` | `#4ECB86` |
| warning | `#8A5A00` | `#E0B457` |
| danger | `#C0392B` | `#F08A80` |
| border | `#E3EBE7` | `#26332C` |
| pressed primary | `#0A5F36` | `#3DB673` |
| disabled bg / text | `#EDF1EF` / `#9AA8A1` | `#1E2C25` / `#6E7C74` |

All text pairs ≥ 4.5:1. bg and surface are both pure white, so cards separate on the 1px border plus the Level-1 shadow — never on a fill.

The accent gold is lifted from the logo's swoosh and is for marks only (trust strip icon, rating stars, badges). **Gold is never a surface, a button, or a text color on white.**

## Branding

The logo (`assets/branding/logo-fikarnot.png`, byte-identical to the web app's) is the single source for every icon: `npm run icons` derives the launcher icon, the Android adaptive layers, the splash image, the favicon and the small in-app mark. Never hand-edit anything in `assets/images/`.

The artwork is white-backed, so the in-app `BrandMark` always renders it inside an explicit white chip with a hairline border. The wordmark stays Latin "FikarNot" in both languages — it is the registered name, not a translatable string.

## Typography

- **Latin:** Nunito Sans (`@expo-google-fonts/nunito-sans`)
- **Urdu:** Noto Naskh Arabic (`@expo-google-fonts/noto-naskh-arabic`) — clean upright Naskh, full Urdu glyphs (ٹ ڈ ڑ ں ھ ہ ے), crisp at 13–16px where Nastaliq collapses. **Nastaliq ONLY in the logo wordmark.**
- Per-script variants are baked into the `AppText` component — never share one token across scripts:

| Variant | Latin | Urdu (Naskh) |
|---|---|---|
| display | 28 w800, lh 34 | 28 w700, lh 46 |
| title | 22 w700, lh 28 | 22 w700, lh 38 |
| subtitle | 17 w700, lh 24 | 17 w600, lh 30 |
| body | 15 w400, lh 22 | 16 w400, lh 28 |
| caption | 13 w600, lh 18 | 13 w500, lh 24 |
| micro | 11 w700, lh 14, ls +0.5 | 13 w600, lh 20 |

Rules: **13px is the absolute Urdu floor** (incl. tab labels). Urdu drops one weight step vs Latin at ≤17px (Naskh renders optically heavier). Letter-spacing always 0 on Urdu. Numerals: Latin digits only, always Nunito Sans, LTR inside RTL text; money/digit columns get `fontVariant: ['tabular-nums','lining-nums']`.

## Shape & Space

- Radius: sm 10 (chips/thumbnails), md 14 (inputs, icon tiles, OTP boxes), lg 20 (cards/tiles), xl 28 (bottom sheets), pill 999 (buttons, status chips, tab pill).
- Spacing: 4px base — 4/8/12/16/20/24/32/40. Screen gutter 20. Card padding 16. Card gap 12. Section gap 28. **Touch targets ≥ 48×48 everywhere.**
- Elevation "border-plus-whisper" (light): every card = 1px border + Level-1 shadow (#4A2E1C, opacity 0.06, y2, blur 10, elevation 1). `lift` (#4A2E1C, 0.10, y6, blur 16, elevation 4) reserved for: active-order hero card, bottom sheets, sticky CTA bar. Dark theme: zero shadows — elevation via surface lightness steps + 1px borders.

## Components

- **Button**: pill, h52 full-width in flows; primary bg `primary`/label `onPrimary` (Latin 16 w700 / Urdu 17 w700); pressed `#8F3F23`/`#D77A52`; **exactly ONE primary button per screen, always bottom-most**. Secondary: primarySoft bg, text `#8A3A1F` / `#F0B79E`. Ghost: text-only primary, h48. Destructive: danger bg, white text. Small h40. Loading: spinner, label hidden.
- **Card**: surface, r20, p16, border + Level-1 shadow (flat in dark). Hero card: + `lift` + 3px primary rule on leading edge (right in RTL). Never nest cards. Pressed: surfaceAlt. **Trust strip** variant: surfaceAlt, no shadow, shield-check icon in accent + "پہلے قیمت، پھر کام — تخمینہ بالکل مفت" 14 Naskh.
- **Tab bar**: 4 tabs (گھر، آرڈرز، اطلاعات، پروفائل), h64+safe-area, surface bg, 1px top border. Active: icon+label primary with 56×32 primarySoft pill behind icon. Labels always visible: Urdu 13 w600 / Latin 11 w700. RTL mirrors order. Unread: 8px danger dot / count pill.
- **Input**: h52, r14, surface bg, 1.5px border; focus 2px primary, no glow; text 16; label above 13 w600; error: danger border + 13 helper + icon. Phone: '+92' prefix chip, digits LTR. OTP: 6 boxes 44×52 r14, forced LTR, Latin 22 w700, active 2px primary. Textarea minH 112. Search: h44 pill surfaceAlt, no border.
- **StatusChip**: pill h28 pad-h 12, 13px text, optional 6px dot; **never white text on saturated fills**. Light (fg on bg): pending `#7A5010`/`#F9EBD3`, quote `#8A3A1F`/`#F6E3D7`, in-progress `#4C5A2B`/`#E8EDDA`, completed `#24603C`/`#DFF0E2`, cancelled `#6E5F52`/`#EFE9E1`. Dark: `#F0CE8A`/`#4A3A1C`, `#F0B79E`/`#45291C`, `#CBD79A`/`#38402A`, `#A5D8B2`/`#27402E`, `#C3B5A6`/`#3E332A`.
- **ListItem**: minH 64, pad-h 20, leading 44×44 icon tile r14 with muted category tint (plumbing `#F6E3D7`/`#A84B2A`, electric `#F9EBD3`/`#8A5A00`, cleaning `#E8EDDA`/`#5F6F3A`, carpentry `#EFE4D6`/`#7A5230`, errands `#EAE6F2`/`#5A4E7A`, paint `#FBE7E3`/`#B23B2E`); title 16 w600, subtitle 13 secondary; trailing chevron auto-mirrors; divider inset to text start. Order rows: trailing PKR 15 w700 tabular. Unread: 6px primary dot + w700 title — never tinted rows.

## Home screen (canonical 4-block layout, RTL)

1. **Header** — greeting title 22 Naskh + city caption; left: 44px circular bell button with unread dot.
2. **Hero slot** — active order? hero card (lift + terracotta edge rule, chip + time, tinted icon tile + service title, worker row w/ call pill, 4-dot mini timeline). No active order? trust strip instead.
3. **Services** — "خدمات" + "سب دیکھیں"; 3×2 grid of tiles (surface r20, 48px tinted icon, Urdu label 14 w600).
4. **Re-order** — one recent-order listItem with secondary "دوبارہ" pill.

No banners, no carousels, no search bar on Home. Nothing else.

## Why this can't be mistaken for the old design

Terracotta (hue ~18°, warm) vs royal blue (hue ~225°, cool) as the ONLY action color; no gold, no emerald anywhere; warm ivory canvas vs white-on-navy; dark theme is warm brown-black, never navy; bottom tabs, no sidebar; Nunito Sans vs Plus Jakarta Sans; upright Naskh vs Nastaliq. Zero shared genes.
