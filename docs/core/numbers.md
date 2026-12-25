# Numbers and Units

Many classes end with a number. Written with a unit, it means what it says: `w-20px` is `20px`, `top-2rem` is `2rem`. A bare number, without a unit, takes the unit that suits the property.

## Bare Numbers

| Bare number | Classes | Example |
| --- | --- | --- |
| Steps of `0.25rem` | Spacing `p-` `m-` `gap-`, sizes `w-` `h-` `min-w-` `max-w-` `min-h-` `max-h-`, corners `r-`, text size `fs-` | `p-4` => `1rem` |
| Percentage | Offsets `top-` `right-` `bottom-` `left-` `inset-` | `top-4` => `4%` |
| Pixels | Borders `b-`, outlines `ol-`, underlines `td-w-` `td-y-`, translation `mv-`, `fb-`, `grid-fit-` `grid-fill-`, `blur-`, patterns `pw-` `pp-` | `b-2` => `2px` |
| Hundredths of an `em` | Letter spacing `ls-` | `ls-5` => `0.05em` |
| Degrees | `rot-`, `hue-rotate-`, pattern angle `pa-` | `rot-45` => `45deg` |
| Milliseconds | `tr-*`, `anim-dur-` | `anim-dur-200` => `200ms` |
| The number itself | `lh-` `z-` `order-` `grow-` `shrink-` `fw-` `ar-` | `lh-1.5` => `1.5` |

The side variants follow the same rule: `mt-4` counts like `m-4`, `bt-2` like `b-2`, `rt-2` like `r-2`.

> Three classes with the same number can give three sizes: `w-4` is `1rem`, `mv-x-4` is `4px` and `top-4` is `4%`. When in doubt, write the unit.

## Fractions

| A fraction means | Classes | Example |
| --- | --- | --- |
| A percentage | Sizes, offsets, `r-`, `mv-`, `fb-`, `pw-`, `pp-` | `w-1/2` => `50%` |
| A part of a step | `p-` `m-` `gap-` `fs-` | `p-1/2` => `0.125rem` |
| A part of a turn | `rot-`, `pa-` | `rot-1/4` => `0.25turn` |

With a unit, a fraction is a plain number: `w-1/2rem` is `0.5rem`.

## Factors and Percentages

Scale, opacity and filters accept both a factor (`0.5`) and a percentage (`50`). The size of the number decides which one it is:

| Classes | Factor | Percentage |
| --- | --- | --- |
| `sc-` | Whole numbers up to `10`, all decimals: `sc-2` => `2`, `sc-1.5` => `1.5` | Whole numbers from `11`: `sc-110` => `1.1` |
| `brightness-` `contrast-` `saturate-` | Up to `3`: `brightness-1.5` => `1.5` | Above `3`: `brightness-150` => `1.5` |
| `opacity-` `grayscale-` `invert-` `sepia-` | Up to `1`: `opacity-0.5` => `0.5` | Above `1`: `opacity-50` => `0.5` |

Watch the limits: `sc-10` is ten times larger, while `sc-11` is `0.11`. Likewise, `opacity-1` is fully opaque and `opacity-2` is almost invisible. For a small percentage, write the factor: `opacity-0.01`.
