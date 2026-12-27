import { comment } from '../styles/code-theme.mjs';

const longest = 30;

const text = (node) => node.value ?? node.children.map(text).join('');
const words = (value) => ({ type: 'text', value });
const element = (tagName, properties = {}, children = []) => ({ type: 'element', tagName, properties, children });
const gap = (width) => element('span', { class: 'align' }, [words(' '.repeat(width))]);

function breaks(row, notes) {
  const places = new Set();
  for (const { 0: run, index } of row.matchAll(/\S+/g)) {
    let start = index;
    for (const piece of index < notes ? run.split(/(?<=\()(?!\))/) : [run]) {
      if (start > index) places.add(start);
      if (piece.length > longest) for (const mark of piece.matchAll(/[=./@,](?=[^=./@,])/g)) places.add(start + mark.index + 1);
      start += piece.length;
    }
  }
  return places;
}

function cut(node, places, start = 0) {
  if (node.type === 'text') {
    const parts = [];
    let from = 0;
    for (let i = 0; i < node.value.length; i++) {
      if (!places.has(start + i)) continue;
      if (i > from) parts.push(words(node.value.slice(from, i)));
      parts.push(element('wbr'));
      from = i;
    }
    return [...parts, words(node.value.slice(from))];
  }
  let at = start;
  const children = node.children.flatMap((child) => {
    const parts = cut(child, places, at);
    at += text(child).length;
    return parts;
  });
  return [{ ...node, children }];
}

export const codeLayout = {
  name: 'code-layout',
  pre(pre) {
    delete pre.properties.style;
  },
  code(code) {
    let depth = 0;
    code.children = code.children.map((line) => {
      const row = text(line);
      const lead = row.search(/\S/);
      if (line.type !== 'element' || lead < 0) return line;

      let notes = 0;
      for (const part of line.children) {
        if (String(part.properties.style).toLowerCase().includes(comment)) {
          part.properties = { class: 'comment' };
          break;
        }
        notes += text(part).length;
      }

      let indent = lead;
      const [broken] = cut(line, breaks(row, notes));
      if (notes) {
        depth = lead;
      } else if (lead - depth > 6) {
        indent = depth + 2;
        const [, inner, rest] = row.match(/^ +#( *)(.*)$/);
        broken.children = [element('span', { class: 'comment' }, [words(' '.repeat(indent)), gap(lead - indent), words(inner ? '# ' : '#'), ...(inner.length > 1 ? [gap(inner.length - 1)] : []), words(rest)])];
      }
      if (indent) broken.properties.style = `--indent:${indent + 2}ch`;
      return broken;
    });
  },
};
