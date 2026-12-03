// WordPress loads jQuery itself (as the 'jquery' script dependency, noConflict mode).
// Hand out that global instead of bundling a second copy. CommonJS on purpose, so both
// `import $ from 'jquery'` and Bootstrap 4's internal `require('jquery')` resolve to it.
// Replaces webpack's `externals: { jquery: 'jQuery' }` + ProvidePlugin.
module.exports = window.jQuery;
