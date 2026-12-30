import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import rehypeExternalLinks from 'rehype-external-links';
import { visit } from 'unist-util-visit';
import { bundledThemes } from 'shiki';

/*
  Shiki's own `pre` already scrolls horizontally (@tailwindcss/typography's
  base styles put `overflow-x: auto` on `.prose pre`), but a scrollable
  region needs to be reachable by keyboard too — same reasoning as the
  `.doc-scroll` code blocks on the Spatie cheat sheet (tabindex="0" there is
  deliberate, not a stray attribute).
*/
function rehypeCodeBlockTabindex() {
  return (tree) => {
    visit(tree, 'element', (node) => {
      if (node.tagName === 'pre') {
        node.properties.tabIndex = 0;
      }
    });
  };
}

/*
  github-light-default's comment grey (#6e7781) is 4.22:1 on the pale code
  surface (--color-code-bg, #f4f7f9), under the 4.5:1 AA floor, and axe flagged
  it on every post with a commented code block. #57606a is the same theme's own
  darker secondary grey (about 5.9:1), so only that one colour moves.
*/
const githubLight = JSON.parse(
  JSON.stringify((await bundledThemes['github-light-default']()).default).replace(/#6e7781/gi, '#57606a'),
);
githubLight.name = 'github-light-default-contrast';

export default defineConfig({
  site: 'https://albertoarena.it',
  // Astro 7 defaults to 'jsx' whitespace handling, which glues words where an
  // inline element starts on a new source line. Keep the HTML-aware behaviour.
  compressHTML: true,
  integrations: [
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname;
        if (path.startsWith('/category/')) return false;
        if (path.startsWith('/categories')) return false;
        if (path.startsWith('/tag/')) return false;
        if (path.startsWith('/tags')) return false;
        if (/^\/page\/\d+\/$/.test(path)) return false;
        return true;
      }
    }),
    mdx()
  ],
  markdown: {
    // Astro 7's default Markdown processor ignores rehype plugins, so the
    // unified pipeline is chosen explicitly.
    processor: unified({
      rehypePlugins: [
        [rehypeExternalLinks, { target: '_blank', rel: ['noopener', 'noreferrer'] }],
        rehypeCodeBlockTabindex
      ]
    }),
    /*
      Two themes, switched in CSS (src/styles/global.css, `.prose pre.astro-code`):
      with defaultColor off, Shiki writes --shiki-light / --shiki-dark custom
      properties on every token instead of a fixed colour. Light mode uses a
      pale code surface so a code block sits closer to the text around it.
    */
    shikiConfig: {
      themes: { light: githubLight, dark: 'github-dark-default' },
      defaultColor: false
    }
  },
  vite: {
    plugins: [tailwindcss()],
    build: {
      cssMinify: true,
      // Vite 8 minifies CSS with Lightning CSS and drops vendor prefixes for
      // an esnext target. These are Vite's own default browser targets, so
      // prefixes such as -webkit-backdrop-filter stay in the built CSS.
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4']
    }
  }
});
