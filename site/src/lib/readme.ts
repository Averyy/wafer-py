export interface Section {
  title: string;
  body: string;
}

export interface Rendered {
  path: string;
  html: string;
  anchors: string[];
}

export function split(readme: string): { introduction: string; sections: Section[] } {
  const introduction: string[] = [];
  const sections: { title: string; lines: string[] }[] = [];
  let fence = '';
  for (const line of readme.split(/\r?\n/)) {
    const mark = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    const quoted = fence !== '';
    if (!fence && mark) fence = mark[1];
    else if (fence && mark && mark[1].startsWith(fence) && !mark[2].trim()) fence = '';
    const code = quoted || Boolean(mark);
    const title = code ? undefined : line.match(/^## +(.+?) *#*$/)?.[1];
    if (title) sections.push({ title, lines: [] });
    else (sections.at(-1)?.lines ?? introduction).push(code ? line : line.replace(/^#(#{2,} )/, '$1'));
  }
  return {
    introduction: introduction.join('\n').replace(/^\s*# .+\n/, '').trim(),
    sections: sections.map(({ title, lines }) => ({ title, body: lines.join('\n').trim() })),
  };
}

export function opening(introduction: string): { top: string; background: string } {
  const blocks: string[] = [];
  let open = false;
  for (const block of introduction.split(/\n{2,}/)) {
    if (open) blocks.push(`${blocks.pop()}\n\n${block}`);
    else blocks.push(block);
    if ((block.match(/^ {0,3}(`{3,}|~{3,})/gm) ?? []).length % 2) open = !open;
  }
  const background = blocks.filter((block, i) => i > 0 && /^[a-z]/i.test(block));
  return {
    top: blocks.filter((block) => !background.includes(block)).join('\n\n'),
    background: background.join('\n\n'),
  };
}

export function address(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function link(pages: Rendered[], file: (path: string) => string): Rendered[] {
  const homes = new Map(pages.flatMap(({ path, anchors }) => anchors.map((anchor, i) => [anchor, i === 0 ? path : `${path}#${anchor}`])));
  return pages.map((page) => ({
    ...page,
    html: page.html.replace(/(<a [^>]*?href=")([^"]+)(")/g, (_, before: string, href: string, after: string) => {
      if (/^([a-z][a-z0-9+.-]*:|\/)/i.test(href)) return before + href + after;
      const target = href.startsWith('#') ? homes.get(href.slice(1)) : file(href);
      if (!target) throw new Error(`docs/guide.md links to ${href}, and no docs page has that heading.`);
      return before + (target.startsWith(`${page.path}#`) ? target.slice(page.path.length) : target) + after;
    }),
  }));
}

export function label(html: string): string {
  return html.replace(/<table>[\s\S]*?<\/table>/g, (table) => {
    const names = [...table.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map(([, name]) => name.replace(/<[^>]+>/g, '').trim());
    const rows = table.replace(/<tr>([\s\S]*?)<\/tr>/g, (row) => {
      let column = 0;
      return row.replace(/<td([^>]*)>/g, (_, rest: string) => `<td data-label="${names[column++].replace(/"/g, '&quot;')}"${rest}>`);
    });
    const methods = rows.replace(/(<td data-label="Handled by"[^>]*>)(browser|inline|detect-only)\b/g, '$1<code class="method">$2</code>');
    return `<div class="table">${methods}</div>`;
  });
}

export function fit(html: string): string {
  return html.replace(/<code>([^<]*)<\/code>/g, (code, text: string) => {
    const { length } = text.replace(/&[#\w]+;/g, '-');
    return length > 34 ? code : `<code class="${length > 24 ? 'wide' : 'short'}">${text}</code>`;
  });
}

export function summary(html: string): string {
  const text = (html.match(/<p>([\s\S]*?)<\/p>/)?.[1] ?? '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return text.match(/^.{20,}?[.!?](?= |$)/)?.[0] ?? text;
}
