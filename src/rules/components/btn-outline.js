import { colors, getBtnDeclarations } from './button.js';

// Text and border colour of the outlined button. Defaults live in
// src/base/theme-defaults.css (a theme can override them); the fallback keeps
// compileCSS() output usable without the static CSS. Not "-outline": that name
// is already taken by the focus ring (--su-btn-primary-outline-focus-visible).
const outlined = (key) => `var(--su-btn-${key}-outlined, var(--su-btn-${key}-bg))`;

const getOutlineDeclarations = (key, state = '') => {
  // Disabled: the same colour at half opacity (-bg-disabled is too faint for secondary)
  const color = state === '-disabled'
    ? `color-mix(in oklab, ${outlined(key)}, transparent 50%)`
    : outlined(key);
  return [
    { 'background-color': 'transparent' },
    { 'border-color': color },
    { 'color': color },
    { 'outline': `var(--su-btn-${key}-outline${state})` },
  ];
};

// btn-<color>-outline: transparent at rest, filled like btn-<color> on hover,
// active and selected.
export const patterns = [
  {
    test: new RegExp(`^btn-(${colors.join('|')})-outline$`),
    parse: ([selector, key]) => ({
      rules: [
        { selector, declarations: getOutlineDeclarations(key) },
        {
          selector,
          suffix: ':hover',
          declarations: [...getBtnDeclarations(key, '-hover'), { cursor: 'pointer' }],
        },
        { selector, suffix: ':focus', declarations: getOutlineDeclarations(key, '-focus') },
        { selector, suffix: ':focus-visible', declarations: getOutlineDeclarations(key, '-focus-visible') },
        { selector, suffix: ':active', declarations: getBtnDeclarations(key, '-active') },
        { selector, suffix: '.selected', declarations: getBtnDeclarations(key, '-selected') },
        {
          selector,
          suffix: ':is(:disabled, [aria-disabled="true"])',
          declarations: [...getOutlineDeclarations(key, '-disabled'), { cursor: 'not-allowed' }],
        },
      ],
    }),
  },
];
