import { getCollection, type CollectionEntry } from 'astro:content';

type Entry = CollectionEntry<'projects' | 'websites'>;

function newestFirst(a: Entry, b: Entry) {
  return (b.data.year ?? 0) - (a.data.year ?? 0) || a.id.localeCompare(b.id, 'en');
}

export async function getPublishedProjects() {
  const projects = await getCollection('projects', ({ data }) => !data.draft);
  return projects.sort(newestFirst);
}

export async function getPublishedWebsites() {
  const websites = await getCollection('websites', ({ data }) => !data.draft);
  return websites.sort(newestFirst);
}
