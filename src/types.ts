// The fields you can write between the --- lines of a project's Markdown file.
// A "?" means the field is optional: leave it out and nothing is shown for it.
export interface Project {
  title: string;
  headline?: string; // Optional article heading when the project list uses a shorter title.
  description: string; // Opening paragraph of the project page, also used by search engines
  tools: string[];
  summary?: string; // Short technical summary for the homepage (falls back to description)
  sourceUrl?: string; // Public repository, shown on both the homepage and the project page
  image?: string; // Path inside public/, for example /images/projects/name/photo.webp
  imageAlt?: string; // What the image shows, for people who cannot see it
  result?: string;
  year?: number;
  location?: string;
  highlight?: {
    src: string;
    poster: string;
    width: number;
    height: number;
    label: string;
  };
}
