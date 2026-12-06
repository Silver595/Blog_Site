import { articles } from './content';
import { buildIndex, buildIndiaCollection } from './lib/library.mjs';

export const articleIndex = buildIndex(articles);
export const indiaCollection = buildIndiaCollection(articleIndex);
export const indiaLibraryUrl = '/library/india-anatomy-of-dysfunction';
