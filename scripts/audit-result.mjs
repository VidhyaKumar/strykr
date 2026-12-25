export function failures(lhr, url) {
  if (lhr.runtimeError) return [lhr.runtimeError.message];
  if (lhr.finalDisplayedUrl !== url) return ['Unexpected destination: ' + lhr.finalDisplayedUrl];
  const categories = Object.entries(lhr.categories);
  if (!categories.length) return ['No Lighthouse scores'];
  return categories
    .filter(([, category]) => category.score !== 1)
    .map(
      ([id, { score }]) =>
        id + ' ' + (score == null ? 'unscored' : Number((score * 100).toFixed(2)) + '/100'),
    );
}
