import test from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex, buildIndiaCollection, filterArticles, relatedArticles } from '../src/lib/library.mjs';
const article = { publish: true, draft: false, slug: 'tcp', title: 'TCP Handshake', description: 'Reliable transport', tags: ['packets'], body: '## Connection\n\nUse tcpdump to inspect packets.', date: '2026-11-17' };
const index = buildIndex([article, { ...article, slug: 'linux', title: 'Linux Tools', tags: ['shell'], body: 'Use systemctl', description: 'Admin commands' }]);
test('research folders follow published collection links and exclude unrelated posts', () => {
  const research = { ...article, category: 'India Research' };
  const root = { ...research, slug: 'india-anatomy-of-dysfunction', body: '[Environment](/posts/india-collection-02) [Missing](/posts/india-collection-03)' };
  const theme = { ...research, slug: 'india-collection-02', body: '[Index](/posts/india-anatomy-of-dysfunction) [Air](/posts/india-air#data) [Air again](/posts/india-air) [External](/posts/tcp) [Draft](/posts/india-draft)' };
  const collection = buildIndiaCollection(buildIndex([root, theme, article,
    { ...research, slug: 'india-air' }, { ...research, slug: 'india-methodology' }, { ...research, slug: 'india-draft', draft: true }]));
  assert.deepEqual(collection.folders.map(folder => folder.posts.map(post => post.slug)), [['india-air']]);
  assert.deepEqual(collection.documents.map(post => post.slug), ['india-methodology']);
  assert.equal(collection.folderByPost.get('india-air'), theme.slug);
  assert.equal(collection.members.has(article.slug), false);
  assert.equal(collection.members.has('india-draft'), false);
  assert.equal(buildIndiaCollection(index), null);
});
test('search matches title, description, tags and content without case sensitivity', () => {
  for (const query of ['TCP', 'Reliable', 'PACKETS', 'tcpdump']) assert.deepEqual(filterArticles(index, query).map(a => a.slug), ['tcp']);
});
test('multiple search terms intersect and empty query returns all', () => {
  assert.equal(filterArticles(index, 'tcp packets').length, 1);
  assert.equal(filterArticles(index, 'tcp systemctl').length, 0);
  assert.equal(filterArticles(index, '  ').length, 2);
  assert.equal(filterArticles(index, '[.*]').length, 0);
});
test('private, draft and ambiguous approval flags never enter the index', () => {
  for (const flags of [{ publish: false }, { draft: true }, { draft: 'true' }, { publish: undefined }, { publish: 'true' }]) {
    assert.equal(buildIndex([{ ...article, ...flags }]).length, 0);
  }
});
test('search uses note content rather than legacy category values', () => {
  const withLegacy = buildIndex([{ ...article, category: 'CategoryOnlyUnique', body: 'text' }]);
  assert.equal(filterArticles(withLegacy, 'CategoryOnlyUnique').length, 0);
  assert.equal(filterArticles(withLegacy, 'text').length, 1);
});
test('TOC preserves duplicate heading IDs, formatted text, and excludes fenced headings', () => {
  const [entry] = buildIndex([{ ...article, body: '## **Hello** world\n\n## Hello world\n\n```bash\n# Not a heading\n```' }]);
  assert.deepEqual(entry.headings.map(h => h.id), ['hello-world', 'hello-world-1']);
  assert.equal(entry.readingMinutes, 1);
});
test('reading time rounds up and related articles rank shared tags only', () => {
  const entries = buildIndex([article, { ...article, slug: 'category', tags: [], category:'Networking' }, { ...article, slug: 'tag', category: 'Linux' }, { ...article, slug: 'unrelated', category: 'Other', tags: [] }]);
  assert.deepEqual(relatedArticles(entries, entries[0]).map(a => a.slug), ['tag']);
  assert.equal(buildIndex([{ ...article, body: 'word '.repeat(401) }])[0].readingMinutes, 3);
});
