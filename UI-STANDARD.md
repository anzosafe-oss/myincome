# MyApps UI — Settings icon

Use `settings.svg` as the canonical MyApps settings gear. It is an original, rotationally symmetric eight-tooth icon, centred at (12,12), with identical teeth repeated by an exact 45° rotation with a 24×24 viewBox. Outline: 1.7 units, round joins and caps, no fill, `currentColor` for theme and active state. Display at 21×21 CSS pixels in the mobile tab bar (24×24 if the application has larger tab icons). Inline the same SVG geometry in other applications; do not redraw or approximate the teeth. The standalone SVG retains its vector geometry at all sizes.

The app's icon map uses exactly the standalone SVG path and circle. This rule is specific to the Settings gear; no other icons or tab layouts are changed.


## Lists and grouped forms — MyIncome v1.1.8

- Keep the existing dark/light palette and glass navigation. Use 8 px within groups, 16 px between peer items and 32 px between settings sections.
- Put the titles of Adaugă, Istoric and Setări inside their panels. Separate lists by spacing, not bottom borders.
- Use visible labels, borderless theme surfaces, native select controls with a consistent chevron, minimum 44 px hit areas and visible keyboard focus.
- Keep transaction amounts right aligned and the edit/delete actions together; wrap actions below the transaction on narrow screens, without horizontal scrolling.
- History totals reflect exactly the selected year and category. Salariu includes Avans and Lichidare; those two also remain individually filterable.
- Keep category colors as small identification markers and highlight only the total. Group settings into Aspect, Securitate and Date și sincronizare.
