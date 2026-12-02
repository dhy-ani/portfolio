import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { POSTS, COLLECTIONS } from '../../data/blogData'
import './index.scss'

const Blogs = () => {
  useEffect(() => { window.scrollTo(0, 0) }, [])
  const [filter, setFilter] = useState('all')

  const count  = id => POSTS.filter(p => p.collection === id).length
  const shown  = filter === 'all' ? POSTS : POSTS.filter(p => p.collection === filter)
  const active = COLLECTIONS.find(c => c.id === filter)
  const nameOf = id => COLLECTIONS.find(c => c.id === id)?.name

  return (
    <div className="blog-page">
      <header className="blog-header">
        <h1 className="blog-title">Blog</h1>
        <p className="blog-subtitle">
          Notes on machine learning, things I built, and what I'm learning along the way.
        </p>
      </header>

      <nav className="blog-filters" aria-label="Collections">
        <button type="button" className={filter === 'all' ? 'is-active' : ''} onClick={() => setFilter('all')}>
          All <span>{POSTS.length}</span>
        </button>
        {COLLECTIONS.map(c => (
          <button key={c.id} type="button"
                  className={filter === c.id ? 'is-active' : ''}
                  onClick={() => setFilter(c.id)}>
            {c.name} <span>{count(c.id)}</span>
          </button>
        ))}
      </nav>

      {active && <p className="blog-collection-desc">{active.description}</p>}

      {shown.length > 0 ? (
        <ul className="blog-list">
          {shown.map(post => (
            <li key={post.id}>
              <Link to={`/blogs/${post.id}`} className="blog-item">
                <div className="blog-item-meta">
                  <span>{post.date}</span>
                  <span>{post.readTime} min read</span>
                  {nameOf(post.collection) && <span>{nameOf(post.collection)}</span>}
                </div>
                <h2 className="blog-item-title">{post.title}</h2>
                <p className="blog-item-excerpt">{post.excerpt}</p>
                <span className="blog-item-more">Read post →</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="blog-empty">No posts here yet. The first one is in the works.</p>
      )}
    </div>
  )
}

export default Blogs
