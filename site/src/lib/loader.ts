import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import type { Loader } from 'astro/loaders';
import { files } from './links';
import { introduction, leftOut, menu } from './menu';
import { address, fit, label, link, opening, split, summary } from './readme';

export function readme(): Loader {
  return {
    name: 'readme',
    async load({ config, logger, parseData, renderMarkdown, store, watcher }) {
      const root = new URL('../', config.root);
      const guide = new URL('docs/guide.md', root);
      const source = fileURLToPath(guide);

      const file = (href: string) => {
        const target = new URL(href, guide);
        if (!existsSync(fileURLToPath(target)) || !target.href.startsWith(root.href)) throw new Error(`docs/guide.md links to ${href}, which isn't in the repository.`);
        const path = target.href.slice(root.href.length);
        return path === 'llms.txt' ? '/llms.txt' : `${files}/${path}`;
      };

      const sync = async () => {
        const parts = split(await readFile(source, 'utf8'));
        const start = parts.sections.find(({ title }) => title === 'Quick Start');
        if (!start) throw new Error('docs/guide.md has no Quick Start section to open the docs with.');
        const { top, background } = opening(parts.introduction);
        const sections = [
          { title: introduction, body: `${top}\n\n## ${start.title}\n\n${start.body}\n\n${background}` },
          ...parts.sections.filter(({ title }) => title !== start.title && !leftOut.includes(title)),
        ];
        const listed = menu.flatMap(({ group, pages }) => Object.entries(pages).map(([title, description]) => ({ group, title, description })));
        const order = (title: string) => {
          const place = listed.findIndex((page) => page.title === title);
          return place < 0 ? listed.length : place;
        };
        sections.sort((a, b) => order(a.title) - order(b.title));

        const rendered = await Promise.all(
          sections.map(async ({ title, body }) => {
            const { html, metadata } = await renderMarkdown(`# ${title}\n\n${body}`);
            const headings = metadata?.headings ?? [];
            return {
              title,
              path: title === introduction ? '/docs' : `/docs/${address(title)}`,
              html: fit(label(html.replace(/^\s*<h1[\s\S]*?<\/h1>\s*/, ''))),
              anchors: headings.map(({ slug }) => slug),
              parts: headings.filter(({ depth }) => depth === 2).map(({ slug, text }) => ({ slug, text })),
            };
          }),
        );
        const linked = link(rendered, file);

        store.clear();
        for (const [place, { title, path, parts: headings }] of rendered.entries()) {
          const known = listed.find((page) => page.title === title);
          const { html } = linked[place];
          const data = await parseData({
            id: path,
            data: { title, path, place, parts: headings, group: known?.group ?? 'More', description: known?.description ?? summary(html) },
          });
          store.set({ id: path, data, rendered: { html } });
        }
        logger.info(`${rendered.length} pages from docs/guide.md`);
      };

      await sync();
      watcher?.add(source);
      watcher?.on('change', async (changed) => {
        if (changed === source) await sync();
      });
    },
  };
}
