import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { articleIndex, indiaCollection, indiaLibraryUrl } from '../library';
import { filterArticles } from '../lib/library.mjs';

const standalone = articleIndex.filter(article => !indiaCollection?.members.has(article.slug));
const researchNotes = [...(indiaCollection?.members.values() ?? [])];
export default function Library() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const [input, setInput] = useState(query);
  useEffect(() => setInput(query), [query]);
  useEffect(() => {
    if (input === query) return;
    const timer = window.setTimeout(() => setParams(previous => {
      const next = new URLSearchParams(previous);
      if (input.trim()) next.set('q', input.trim()); else next.delete('q');
      next.delete('topic'); // Drop obsolete category-filter URLs.
      return next;
    }, { replace: true }), 250);
    return () => clearTimeout(timer);
  }, [input, query, setParams]);
  const results = useMemo(() => filterArticles(standalone, query), [query]);
  const folder = useMemo(() => filterArticles(researchNotes, query).length ? indiaCollection : null, [query]);
  const total = results.length + Number(folder !== null);
  function clear() { setInput(''); setParams({}); }
  return <main className="library-page" id="main">
    <header className="library-heading"><p className="eyebrow">FRAGMENTS FROM A RESTLESS MIND</p><h1>THOUGHTS, LEFT UNFINISHED.</h1><p>Some thoughts become answers. Others simply become questions worth keeping.</p></header>
    <section className="library-tools" aria-label="Find articles">
      <label htmlFor="article-search">SEARCH POSTS AND FOLDERS</label>
      <div className="search-row"><input id="article-search" type="search" value={input} onChange={event => setInput(event.target.value)} placeholder="Search notes, commands or text…" aria-controls="article-results" autoComplete="off" /><button type="button" onClick={clear} disabled={!input && !query}>Reset search</button></div>
    </section>
    <p className="results-count" role="status" aria-live="polite">{input.trim() !== query ? 'Searching…' : `${total} ${total === 1 ? 'result' : 'results'}${query ? ` matching “${query}”` : ''}`}</p>
    <section id="article-results" className="library-results" aria-label="Article results">
      {folder && <article className="library-card">
        <div className="post-meta">Folder · {folder.folders.length} collections</div>
        <h2><Link to={{ pathname: indiaLibraryUrl, search: query ? new URLSearchParams({ q: query }).toString() : '' }}>{folder.root.title}<span aria-hidden="true"> ↗</span></Link></h2>
        <p>{folder.root.description}</p>
      </article>}
      {results.map(article => <article className="library-card" key={article.slug}>
        <div className="post-meta"><time dateTime={article.date}>{article.date}</time></div>
        <h2><Link to={`/posts/${article.slug}`}>{article.title}<span aria-hidden="true"> ↗</span></Link></h2><p>{article.description}</p>
        <ul className="tags" aria-label="Tags">{article.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
      </article>)}
      {!total && <div className="library-empty"><h2>No matching field notes.</h2><p>Try a broader search or clear the current term.</p><button type="button" onClick={clear}>Browse all notes</button></div>}
    </section>
  </main>;
}
