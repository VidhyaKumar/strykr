import type { InferGetStaticPropsType } from 'astro';
import { pages } from '../../metadata';
import { getPosts } from '../../posts';
import { renderCard } from '../../social-card';

export async function getStaticPaths() {
  return [
    ...Object.entries(pages).map(([slug, props]) => ({ params: { slug }, props })),
    ...(await getPosts()).map(({ id, data }) => ({ params: { slug: 'notes/' + id }, props: data })),
  ];
}

type Card = InferGetStaticPropsType<typeof getStaticPaths>;

export async function GET({ props }: { props: Card }) {
  const png = await renderCard(props);
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}
