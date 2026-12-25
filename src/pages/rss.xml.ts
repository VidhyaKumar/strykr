import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts } from '../posts';

export async function GET({ site }: APIContext) {
  return rss({
    title: 'strykr.dev',
    description: 'Exploring software development and agentic AI, by VK.',
    site: site!,
    items: (await getPosts()).map(({ id, data }) => ({
      title: data.title,
      description: data.description,
      pubDate: data.date,
      link: `/notes/${id}/`,
    })),
  });
}
