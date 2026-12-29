import { getCollection } from 'astro:content';

export async function getPublishedProjects() {
  const projects = await getCollection('projects', ({ data }) => !data.draft);
  return projects.sort((a, b) => {
    const newestFirst = (b.data.year ?? 0) - (a.data.year ?? 0);
    return newestFirst || a.id.localeCompare(b.id, 'en');
  });
}
