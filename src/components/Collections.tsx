import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { articleIndex, indiaCollection, indiaLibraryUrl } from '../library';
import { buildLearningPaths, filterArticles, type IndexedArticle } from '../lib/library.mjs';

const readingSequences = buildLearningPaths(articleIndex);

function Entry({ note, to, detail }: { note: IndexedArticle; to?: string; detail?: string }) {
  return <li><Link to={to ?? `/posts/${note.slug}`}>
    <span className="collection-entry-copy">
      <strong>{note.title}</strong>
      <small>{note.description}</small>
    </span>
    <span className="post-meta">{detail ?? <time dateTime={note.date}>{note.date}</time>}</span>
  </Link></li>;
}

function noteCount(count: number) {
  return `${count} ${count === 1 ? 'investigation' : 'investigations'}`;
}

export default function Collections() {
  const { collection, folder } = useParams();
  const [search, setSearch] = useSearchParams();
  const current = collection === indiaCollection?.root.slug ? indiaCollection : null;
  const currentFolder = current?.folders.find(item => item.note.slug === folder);
  const query = search.get('q')?.trim() ?? '';
  const matches = current && query ? filterArticles([...current.members.values()], query) : null;
  const title = currentFolder?.note.title ?? current?.root.title ?? 'Library';
  useEffect(() => {
    document.title = `${title} — Silver Life`;
    return () => { document.title = 'Silver Life — Trash of Thought'; };
  }, [title]);

  if (collection && (!current || (folder && !currentFolder))) {
    return <main id="main" className="not-found"><h1>FOLDER NOT FOUND.</h1><Link to="/library">BROWSE THE LIBRARY</Link></main>;
  }
  return <main id="main" className="paths-page collection-page">
    {current && <nav className="collection-breadcrumb" aria-label="Library breadcrumb">
      <Link to="/library">Library</Link>
      {currentFolder && <><span aria-hidden="true"> / </span><Link to={indiaLibraryUrl}>{current.root.title}</Link></>}
    </nav>}
    <h1 className="paths-heading">{title}</h1>
    {current && <p className="paths-intro">{currentFolder?.note.description ?? current.root.description}</p>}
    {currentFolder ? <>
      <Link className="path-detail-back" to={`/posts/${currentFolder.note.slug}`}>View all topics and research status ↗</Link>
      {currentFolder.posts.length ? <ul className="collection-list" aria-label="Investigations">
        {currentFolder.posts.map(note => <Entry key={note.slug} note={note} />)}
      </ul> : <p className="path-empty">Research is pending for this folder.</p>}
    </> : current ? <>
      <Link className="path-detail-back" to={`/posts/${current.root.slug}`}>Full research index ↗</Link>
      <form className="library-tools" role="search" aria-label="Search this collection" onSubmit={event => {
        event.preventDefault();
        const value = String(new FormData(event.currentTarget).get('q') ?? '').trim();
        setSearch(value ? { q: value } : {});
      }}>
        <label htmlFor="collection-search">SEARCH THIS COLLECTION</label>
        <div className="search-row"><input key={query} id="collection-search" name="q" type="search" defaultValue={query} /><button>Search</button></div>
      </form>
      {matches ? <>
        <p className="results-count" role="status">{matches.length} {matches.length === 1 ? 'result' : 'results'}</p>
        <Link className="path-detail-back" to={indiaLibraryUrl}>Clear search</Link>
        <ul className="collection-list" aria-label="Collection search results">
          {matches.map(note => <Entry key={note.slug} note={note} />)}
        </ul>
      </> : <>
      <ul className="collection-list" aria-label="Research folders">
        {current.folders.map(({ note, posts }) => <Entry key={note.slug} note={note} to={`${indiaLibraryUrl}/${note.slug}`} detail={noteCount(posts.length)} />)}
      </ul>
      <h2>Research guides and evidence</h2>
      <ul className="collection-list">
        {current.documents.map(note => <Entry key={note.slug} note={note} />)}
      </ul>
      </>}
    </> : <>
      {indiaCollection && <ul className="collection-list" aria-label="Folders">
        <Entry note={indiaCollection.root} to={indiaLibraryUrl} detail={`${indiaCollection.folders.length} collections`} />
      </ul>}
      {readingSequences.length > 0 && <section aria-label="Reading sequences">
        <h2>Reading sequences</h2>
        <ul className="collection-list">{readingSequences.map(sequence => <li key={sequence.slug}>
          <Link to={`/paths/${sequence.slug}`}><strong>{sequence.title}</strong><span className="post-meta">{sequence.lessons.length} lessons</span></Link>
        </li>)}</ul>
      </section>}
      {!indiaCollection && !readingSequences.length && <p className="path-empty">No collections published yet.</p>}
    </>}
  </main>;
}
