import { getCollection } from 'astro:content';

export async function docs() {
  return (await getCollection('docs')).sort((a, b) => a.data.place - b.data.place);
}
