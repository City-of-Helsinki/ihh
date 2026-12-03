import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import sortMediaQueries from 'postcss-sort-media-queries';

const root = import.meta.dirname;
const assets = path.join(root, 'resources/assets');
const outDir = path.join(root, 'dist');

/**
 * Sage 9 compatibility (replaces webpack's CopyGlobs + assets manifest plugins):
 * - copy every file in resources/assets/images into the build, hashed, because Blade
 *   templates use them via @asset('images/...') without any CSS/JS referencing them;
 * - write assets.json in Sage's format ({"styles/main.css": "styles/main_<hash>.css"}),
 *   which app/helpers.php asset_path() reads. PHP stays unchanged.
 * Each environment (styles, main, customizer) adds its entries to the same assets.json.
 */
function sageAssets() {
  return {
    name: 'ihh:sage-assets',
    buildStart() {
      if (this.environment.name !== 'styles') return; // copy images once
      for (const file of fs.globSync('images/**/*', { cwd: assets })) {
        const abs = path.join(assets, file);
        if (path.basename(file).startsWith('.') || !fs.statSync(abs).isFile()) continue; // e.g. .gitkeep
        this.emitFile({ type: 'asset', name: path.basename(file), originalFileName: file, source: fs.readFileSync(abs) });
      }
    },
    // writeBundle runs after every plugin's generateBundle, so the bundle is final here
    // (Vite removes the empty JS chunk of a CSS-only entry in its own generateBundle).
    writeBundle(options, bundle) {
      const file = path.join(options.dir, 'assets.json');
      const manifest = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
      for (const out of Object.values(bundle)) {
        if (out.type === 'chunk') {
          if (out.isEntry) manifest[`scripts/${out.name}.js`] = out.fileName;
        } else if (out.fileName.startsWith('styles/')) {
          manifest[`styles/${out.names[0]}`] = out.fileName;
        } else {
          for (const src of out.originalFileNames) manifest[src] = out.fileName;
        }
      }
      const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
      fs.writeFileSync(file, `${JSON.stringify(sorted, null, 2)}\n`);
    },
  };
}

// Same layout as the webpack build: styles/, scripts/, images/<subdir>/.
function assetFileNames(info) {
  const src = info.originalFileNames?.[0] ?? '';
  if (src.startsWith('images/')) return `${path.dirname(src)}/[name]_[hash][extname]`;
  if (info.names?.[0]?.endsWith('.css')) return 'styles/[name]_[hash][extname]';
  return 'assets/[name]_[hash][extname]';
}

/**
 * One build per script: WordPress enqueues them as classic <script>s, so they are IIFEs,
 * and Rolldown can only build one IIFE entry at a time (no code splitting).
 * jQuery comes from WordPress via the wp-jquery.cjs shim (see resolve.alias).
 */
function scriptEnvironment(name) {
  return {
    consumer: 'client',
    build: {
      outDir,
      emptyOutDir: false,
      rolldownOptions: {
        input: { [name]: path.join(assets, `scripts/${name}.js`) },
        output: {
          format: 'iife',
          entryFileNames: 'scripts/[name]_[hash].js',
          assetFileNames,
          minify: { compress: { dropConsole: true } }, // webpack's uglify drop_console
        },
      },
    },
  };
}

// `npm run build` → production build (mode "production").
// `npm start` → `vite build --watch --mode development`: rebuilds on change.
export default defineConfig(({ mode }) => ({
  root: assets,
  // Same public URL the webpack build used (config.json publicPath + /dist/).
  base: '/wp-content/themes/ihh/dist/',
  publicDir: false,
  plugins: [sageAssets()],
  resolve: {
    // Webpack-style "~package/..." imports in SCSS → plain "package/...".
    alias: [
      { find: /^~(.*)$/, replacement: '$1' },
      { find: /^jquery$/, replacement: path.join(assets, 'scripts/util/wp-jquery.cjs') },
    ],
  },
  css: {
    // Like webpack's css-mqpacker: move all @media blocks to the end, mobile-first.
    // The theme's CSS relies on media queries coming after the base rules.
    postcss: { plugins: [sortMediaQueries({ sort: 'mobile-first' })] },
    preprocessorOptions: {
      scss: {
        // Bootstrap 4 and our SCSS use @import and global functions, which Dart Sass
        // deprecates. Silenced for now so real errors stay visible; the Sass module
        // migration is separate work.
        quietDeps: true,
        silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'slash-div'],
      },
    },
  },
  environments: {
    // The stylesheet is built on its own, in the default (ES) format: in an IIFE build
    // Vite would inline the CSS into JavaScript instead of writing styles/main.css.
    styles: {
      consumer: 'client',
      build: {
        outDir,
        // The first build cleans the folder — except in watch mode, where every stylesheet
        // rebuild would otherwise delete the scripts the other two builds wrote.
        emptyOutDir: mode !== 'development',
        rolldownOptions: {
          input: { main: path.join(assets, 'styles/main.scss') },
          output: { assetFileNames },
        },
      },
    },
    main: scriptEnvironment('main'),
    customizer: scriptEnvironment('customizer'),
  },
  builder: {
    async buildApp(builder) {
      for (const name of ['styles', 'main', 'customizer']) {
        await builder.build(builder.environments[name]);
      }
    },
  },
}));
