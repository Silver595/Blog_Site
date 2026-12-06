import { Link, useParams } from 'react-router';
import { articleIndex } from '../library';
import { buildLearningPaths } from '../lib/library.mjs';

const paths = buildLearningPaths(articleIndex);

export default function Paths() {
  const { slug } = useParams();
  const current = paths.find(path => path.slug === slug);
  if (!current) {
    return <main id="main" className="not-found"><span>ERROR 404</span><h1>PATH NOT FOUND.</h1><Link to="/library">BROWSE THE LIBRARY</Link></main>;
  }
  return <main id="main" className="paths-page">
    <Link className="path-detail-back" to="/library">← BACK TO LIBRARY</Link>
    <p className="eyebrow" style={{marginTop:42}}>CURATED SEQUENCE</p>
    <h1 className="paths-heading">{current.title}</h1>
    <p className="paths-intro">Work through these lessons in order. Each lesson opens as a regular article, with its original shareable URL.</p>
    <p className="path-detail-meta">{current.lessons.length} {current.lessons.length === 1 ? 'LESSON' : 'LESSONS'}</p>
    <ol className="path-lesson-list">{current.lessons.map((lesson, index) =>
      <li key={lesson.slug}><Link to={`/posts/${lesson.slug}`}>
        <span className="path-lesson-index">{String(index+1).padStart(2,'0')}</span>
        <span className="path-lesson-copy"><strong>{lesson.title}</strong><small>{lesson.description}</small></span>
        <span className="path-lesson-duration" aria-hidden="true">↗</span>
      </Link></li>)}</ol>
    <Link className="path-detail-back" to="/library">← BACK TO LIBRARY</Link>
  </main>;
}
