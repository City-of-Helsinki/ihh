export default {
  extends: ['stylelint-config-standard-scss'],
  rules: {
    // Kept from the old config
    'selector-pseudo-element-colon-notation': 'double',
    'no-descending-specificity': null,
    'no-empty-source': null,
    'no-duplicate-selectors': null,

    // Class/id names are referenced from Blade, PHP and JS: renaming is not a lint fix.
    'selector-class-pattern': null,
    'selector-id-pattern': null,

    // These "fixes" change the compiled CSS. Off until done as separate, visually verified work.
    'property-no-vendor-prefix': null,
    'scss/at-extend-no-missing-placeholder': null,
    'color-function-notation': null,
    'color-function-alias-notation': null,
    'alpha-value-notation': null,
    'media-feature-range-notation': null, // postcss-sort-media-queries relies on min-width syntax
    'import-notation': null,
    'property-no-deprecated': null,
    'declaration-property-value-keyword-no-deprecated': null,

    // Part of the Sass module migration (see silenceDeprecations in vite.config.mjs).
    'scss/no-global-function-names': null,
  },
};
