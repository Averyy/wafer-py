import assert from 'node:assert/strict';
import { test } from 'node:test';
import { link, split } from '../src/lib/readme.ts';

const file = (path: string) => `https://files.example/${path}`;

test('a heading inside a code block is not a section', () => {
  const { introduction, sections } = split(
    ['# wafer', '', 'What it is.', '', '## Install', '', '```bash', '# first', '## second', '```', '', '### Extras', '', '## Use'].join('\n'),
  );
  assert.equal(introduction, 'What it is.');
  assert.deepEqual(sections, [
    { title: 'Install', body: '```bash\n# first\n## second\n```\n\n## Extras' },
    { title: 'Use', body: '' },
  ]);
});

test('README links lead to the docs page that has the heading, and to files', () => {
  const pages = link(
    [
      { path: '/docs/browser', anchors: ['browser-solving', 'proxies'], html: '<a href="#proxies">1</a><a href="#retry-and-rotation">2</a><a href="#ladder">3</a>' },
      { path: '/docs/retry', anchors: ['retry-and-rotation', 'ladder'], html: '<a href="docs/ref-ebay.md">4</a><a href="https://example.com/">5</a>' },
    ],
    file,
  );
  assert.equal(pages[0].html, '<a href="#proxies">1</a><a href="/docs/retry">2</a><a href="/docs/retry#ladder">3</a>');
  assert.equal(pages[1].html, '<a href="https://files.example/docs/ref-ebay.md">4</a><a href="https://example.com/">5</a>');
});

test('a README link to a heading no page has stops the build', () => {
  assert.throws(() => link([{ path: '/docs', anchors: ['introduction'], html: '<a href="#gone">x</a>' }], file), /#gone/);
});
