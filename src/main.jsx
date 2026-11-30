import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  ArrowDown, ArrowDownRight, ArrowUpRight, Github, ExternalLink, Star,
  GitFork, MapPin, Menu, X, Code2, Sparkles, Terminal, Mail, Globe2,
  CalendarDays, Layers3, RefreshCw, Search, ChevronRight, Facebook
} from 'lucide-react'
import './styles.css'

const USERNAME = 'montasirshihan'
const GITHUB = `https://github.com/${USERNAME}`
const API = 'https://api.github.com'
const CACHE_KEY = `portfolio-github-${USERNAME}`
const CACHE_TTL = 15 * 60 * 1000

// Replace these placeholders with your own public contact links.
const CONTACT = {
  facebook: 'https://www.facebook.com/montasirshihan/',
  email: 'montasirshihan@gmail.com',
}

function useGithubProfile() {
  const [data, setData] = useState(null)
  const [repos, setRepos] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  async function load(force = false) {
    setStatus('loading')
    setError('')
    if (!force) {
      try {
        const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null')
        if (cached && Date.now() - cached.savedAt < CACHE_TTL) {
          setData(cached.profile)
          setRepos(cached.repos)
          setStatus('success')
          return
        }
      } catch { /* Ignore invalid browser cache. */ }
    }
    try {
      const headers = { Accept: 'application/vnd.github+json' }
      const [profileRes, reposRes] = await Promise.all([
        fetch(`${API}/users/${USERNAME}`, { headers }),
        fetch(`${API}/users/${USERNAME}/repos?per_page=100&sort=updated`, { headers })
      ])
      if (!profileRes.ok) {
        if (profileRes.status === 404) throw new Error('This GitHub profile could not be found.')
        if (profileRes.status === 403 || profileRes.status === 429) throw new Error('GitHub API rate limit reached. Please try again later.')
        throw new Error(`GitHub returned an error (${profileRes.status}).`)
      }
      if (!reposRes.ok) throw new Error('Profile loaded, but repositories could not be fetched.')
      const profile = await profileRes.json()
      const repositoryList = await reposRes.json()
      setData(profile)
      setRepos(Array.isArray(repositoryList) ? repositoryList.filter(r => !r.fork) : [])
      setStatus('success')
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({
          savedAt: Date.now(), profile,
          repos: Array.isArray(repositoryList) ? repositoryList.filter(r => !r.fork) : []
        }))
      } catch { /* Storage can be unavailable in private browsing. */ }
    } catch (err) {
      setError(err.message || 'Unable to connect to GitHub.')
      setStatus('error')
    }
  }

  useEffect(() => { load() }, [])
  return { data, repos, status, error, refresh: () => load(true) }
}

function Reveal({ children, className = '', delay = 0 }) {
  const reduce = useReducedMotion()
  return <motion.div className={className}
    initial={reduce ? false : { opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.14 }}
    transition={{ duration: reduce ? 0 : 0.65, delay, ease: [0.22, 1, 0.36, 1] }}>
    {children}
  </motion.div>
}

function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const links = ['About', 'Stack', 'Projects', 'Journey', 'Contact']
  return <header className={`nav ${scrolled ? 'nav-scrolled' : ''}`}>
    <a className="brand" href="#home" aria-label="Go to home"><span className="brand-mark">M.</span><span>MON<span className="muted">TASIR</span></span></a>
    <nav className={open ? 'nav-links nav-open' : 'nav-links'} aria-label="Main navigation">
      {links.map((item, i) => <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setOpen(false)}><span className="nav-index">0{i + 1}</span>{item}</a>)}
      <a className="nav-github" href={GITHUB} target="_blank" rel="noreferrer"><Github size={15}/> GitHub <ArrowUpRight size={13}/></a>
    </nav>
    <button className="menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
  </header>
}

function SectionHeading({ eyebrow, title, number }) {
  return <div className="section-heading">
    <div><span className="eyebrow"><span className="eyebrow-dot"/> {eyebrow}</span><h2>{title}</h2></div>
    <span className="section-number">{number} / 05</span>
  </div>
}

function Hero({ profile }) {
  const name = profile?.name || `@${USERNAME}`
  const avatar = profile?.avatar_url
  const bio = profile?.bio || 'Developer building thoughtful things for the web. Explore my public work and projects below.'
  const reduce = useReducedMotion()
  return <section id="home" className="hero section-wrap">
    <div className="hero-grid-bg"/>
    <div className="hero-copy">
      <motion.div className="availability" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .15 }}>
        <span className="pulse-dot"/> PUBLIC GITHUB PROFILE <span className="availability-line"/>
      </motion.div>
      <motion.p className="hero-kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .25 }}>HELLO, WORLD. I'M</motion.p>
      <motion.h1 initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, delay: .3 }}>
        {profile?.name ? <>{profile.name.split(' ').slice(0, -1).join(' ') || profile.name}<br/><span>{profile.name.split(' ').slice(-1)[0]}<i>.</i></span></> : <span>{name}<i>.</i></span>}
      </motion.h1>
      <motion.p className="hero-description" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .55 }}>{bio}</motion.p>
      <motion.div className="hero-actions" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .65 }}>
        <a className="button button-primary" href="#projects">Explore my work <ArrowDownRight size={17}/></a>
        <a className="button button-ghost" href={GITHUB} target="_blank" rel="noreferrer"><Github size={17}/> View GitHub <ArrowUpRight size={15}/></a>
      </motion.div>
      <div className="hero-social"><a href={GITHUB} target="_blank" rel="noreferrer"><Github size={16}/> github.com/{USERNAME}</a><span className="social-separator"/> <span>OPEN SOURCE · WEB · CURIOSITY</span></div>
    </div>
    <motion.div className="hero-visual" initial={{ opacity: 0, scale: .92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay: .35 }}>
      <div className="orbit orbit-one"/><div className="orbit orbit-two"/>
      <div className="avatar-halo">
        {avatar ? <img src={avatar} alt={`${name} GitHub avatar`} /> : <div className="avatar-fallback">M<span>.</span></div>}
      </div>
      <div className="floating-chip chip-top"><Code2 size={14}/> DEVELOPER</div>
      <div className="floating-chip chip-bottom"><Sparkles size={14}/> ALWAYS LEARNING</div>
      <div className="visual-cross cross-one">✳</div><div className="visual-cross cross-two">✳</div>
      <div className="visual-caption"><span>FIG. 01</span><span>THE HUMAN BEHIND THE CODE</span></div>
    </motion.div>
    <a className="scroll-cue" href="#about"><span>SCROLL TO EXPLORE</span><ArrowDown size={15}/></a>
    <div className="hero-side-note">CREATIVE<br/>DEVELOPMENT<br/>— 2026</div>
  </section>
}

function About({ profile }) {
  return <section id="about" className="section-wrap section-block">
    <SectionHeading eyebrow="A LITTLE ABOUT ME" title={<>Curiosity into<br/><em>creation.</em></>} number="01"/>
    <div className="about-layout">
      <Reveal className="about-statement"><p className="large-copy">I’m a developer who believes the best work happens where <span>logic meets imagination.</span></p><p className="body-copy">{profile?.bio || 'This space is reserved for a personal introduction. Your public GitHub bio will appear here automatically when available.'}</p></Reveal>
      <Reveal className="about-details" delay={.12}>
        <div className="detail-row"><span>BASED IN</span><strong>{profile?.location || 'Not listed publicly'}</strong><MapPin size={16}/></div>
        <div className="detail-row"><span>GITHUB SINCE</span><strong>{profile?.created_at ? new Date(profile.created_at).getFullYear() : '—'}</strong><CalendarDays size={16}/></div>
        <div className="detail-row"><span>FOCUS</span><strong>Building & learning</strong><Code2 size={16}/></div>
        <div className="about-note"><span className="note-mark">“</span><p>Good software is built with patience, curiosity, and attention to the details people feel.</p></div>
      </Reveal>
    </div>
  </section>
}

function Stats({ profile, repos }) {
  const stars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0)
  const stats = [
    ['PUBLIC REPOS', profile?.public_repos ?? repos.length, 'Code made public'],
    ['FOLLOWERS', profile?.followers ?? '—', 'Community connections'],
    ['TOTAL STARS', stars, 'Across original repos'],
    ['FOLLOWING', profile?.following ?? '—', 'Developers followed']
  ]
  return <div className="stats-strip">{stats.map(([label, value, hint], i) => <Reveal key={label} delay={i * .07}><div className="stat-cell"><span>{label}</span><strong>{Number(value).toLocaleString()}</strong><small>{hint}</small></div></Reveal>)}</div>
}

function Stack({ repos }) {
  const counts = useMemo(() => {
    const map = {}
    repos.forEach(r => { if (r.language) map[r.language] = (map[r.language] || 0) + 1 })
    return Object.entries(map).sort((a,b) => b[1] - a[1]).slice(0, 12)
  }, [repos])
  const total = counts.reduce((n, x) => n + x[1], 0)
  return <section id="stack" className="section-wrap section-block">
    <SectionHeading eyebrow="TOOLS OF THE TRADE" title={<>The language of<br/><em>making.</em></>} number="02"/>
    <div className="stack-intro"><p className="body-copy">A snapshot of primary languages detected in public repositories. Repository usage is not a claim of proficiency.</p><span className="source-label"><span className="pulse-dot"/> LIVE FROM GITHUB</span></div>
    {counts.length ? <div className="language-panel">
      <div className="language-bars">{counts.slice(0, 6).map(([lang, count], i) => <div className="language-row" key={lang}><div className="language-meta"><strong>{lang}</strong><span>{count} {count === 1 ? 'repository' : 'repositories'}</span></div><div className="bar-track"><motion.div className="bar-fill" initial={{ width: 0 }} whileInView={{ width: `${count / total * 100}%` }} viewport={{ once: true }} transition={{ duration: .9, delay: i * .08 }}/></div></div>)}</div>
      <div className="language-cloud">{counts.map(([lang]) => <span className="tech-pill" key={lang}><i/>{lang}</span>)}</div>
    </div> : <div className="empty-panel"><Code2/><p>Language insights will appear when public repositories are available.</p></div>}
  </section>
}

function Projects({ repos }) {
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const languages = useMemo(() => [...new Set(repos.map(r => r.language).filter(Boolean))].sort(), [repos])
  const filtered = useMemo(() => repos.filter(r => (filter === 'All' || r.language === filter) && `${r.name} ${r.description || ''}`.toLowerCase().includes(query.toLowerCase())).sort((a,b) => b.stargazers_count - a.stargazers_count || new Date(b.updated_at) - new Date(a.updated_at)), [repos, filter, query])
  return <section id="projects" className="section-wrap section-block projects-section">
    <SectionHeading eyebrow="SELECTED WORK" title={<>Things I’ve<br/><em>put into the world.</em></>} number="03"/>
    <div className="projects-toolbar"><p className="body-copy">Original public repositories, ranked by stars and recent activity.</p><label className="search-box"><Search size={15}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a project…" aria-label="Search projects"/></label></div>
    <div className="filter-row" role="group" aria-label="Filter projects by language">
      {['All', ...languages].map(lang => <button key={lang} className={filter === lang ? 'filter active' : 'filter'} onClick={() => setFilter(lang)}>{lang}</button>)}
    </div>
    {filtered.length ? <div className="project-grid">{filtered.slice(0, 12).map((repo, i) => <Reveal key={repo.id} delay={(i % 3) * .06}><article className="project-card">
      <div className="project-topline"><span className="project-index">PROJECT / {String(i + 1).padStart(2, '0')}</span><span className="project-external"><ArrowUpRight size={17}/></span></div>
      <h3>{repo.name.replace(/[-_]/g, ' ')}</h3>
      <p className="project-description">{repo.description || 'No description has been added to this repository yet.'}</p>
      <div className="project-meta"><span>{repo.language || 'Language not specified'}</span><span><Star size={13}/>{repo.stargazers_count}</span><span><GitFork size={13}/>{repo.forks_count}</span></div>
      <div className="project-footer"><span>UPDATED {new Date(repo.updated_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }).toUpperCase()}</span><a href={repo.html_url} target="_blank" rel="noreferrer">VIEW REPOSITORY <ArrowUpRight size={14}/></a></div>
      {repo.homepage && <a className="demo-link" href={repo.homepage} target="_blank" rel="noreferrer"><Globe2 size={13}/> Live preview</a>}
    </article></Reveal>)}</div> : <div className="empty-panel"><Layers3/><p>{repos.length ? 'No projects match this filter.' : 'Your public repositories will appear here once GitHub data loads.'}</p></div>}
    <div className="projects-end"><span>SHOWING {Math.min(filtered.length, 12)} OF {filtered.length} MATCHING REPOSITORIES</span><a href={`${GITHUB}?tab=repositories`} target="_blank" rel="noreferrer">BROWSE ALL ON GITHUB <ArrowUpRight size={14}/></a></div>
  </section>
}

function Journey({ repos, profile }) {
  const latest = [...repos].sort((a,b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 3)
  const milestones = [
    { date: profile?.created_at ? new Date(profile.created_at).getFullYear() : 'GITHUB', title: 'The journey begins', text: 'Public GitHub account created — the beginning of this visible development timeline.' },
    ...latest.map(r => ({ date: new Date(r.created_at).getFullYear(), title: `Created ${r.name}`, text: r.description || `A public repository built with ${r.language || 'an unspecified language'}.`, url: r.html_url }))
  ]
  return <section id="journey" className="section-wrap section-block">
    <SectionHeading eyebrow="THE PROCESS" title={<>A journey in<br/><em>progress.</em></>} number="04"/>
    <p className="body-copy journey-intro">A small timeline generated from public GitHub account and repository dates — not a claim of professional experience.</p>
    <div className="timeline">{milestones.map((m, i) => <Reveal key={`${m.title}-${i}`} delay={i * .08}><div className="timeline-item"><div className="timeline-marker">{String(i + 1).padStart(2, '0')}</div><div className="timeline-date">{m.date}</div><div className="timeline-content"><h3>{m.title}</h3><p>{m.text}</p>{m.url && <a href={m.url} target="_blank" rel="noreferrer">EXPLORE REPOSITORY <ArrowUpRight size={13}/></a>}</div></div></Reveal>)}</div>
  </section>
}

function Contact() {
  return <section id="contact" className="section-wrap contact-section">
    <div className="contact-glow"/>
    <SectionHeading eyebrow="HAVE A GOOD IDEA?" title={<>Let’s make<br/><em>something matter.</em></>} number="05"/>
    <div className="contact-bottom">
      <p className="body-copy">Have a project, an idea, or just want to say hello? Feel free to reach out.</p>
      <div className="contact-actions">
        <a className="button button-primary" href={CONTACT.facebook} target="_blank" rel="noopener noreferrer">
          <Facebook size={16}/> Facebook <ArrowUpRight size={15}/>
        </a>
        <a className="button button-ghost" href={`mailto:${CONTACT.email}`}>
          <Mail size={16}/> Email me <ArrowUpRight size={15}/>
        </a>
        <a className="button button-ghost" href={GITHUB} target="_blank" rel="noopener noreferrer">
          <Github size={16}/> GitHub <ArrowUpRight size={15}/>
        </a>
      </div>
    </div>
    <div className="contact-footnote">
      <span>CONNECT THROUGH MY SOCIAL LINKS.</span>
      <span>BUILT WITH CURIOSITY</span>
    </div>
  </section>
}

function Footer({ profile }) {
  return <footer className="footer section-wrap"><a className="brand" href="#home"><span className="brand-mark">M.</span><span>MON<span className="muted">TASIR</span></span></a><span>DESIGNED & BUILT WITH CURIOSITY <span className="purple">✳</span></span><a href={GITHUB} target="_blank" rel="noreferrer">@{profile?.login || USERNAME} <ArrowUpRight size={13}/></a></footer>
}

function App() {
  const { data, repos, status, error, refresh } = useGithubProfile()
  const [showTop, setShowTop] = useState(false)
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return <>
    <div className="grain"/>
    <Header/>
    <main>
      <Hero profile={data}/>
      {status === 'loading' && <div className="api-status"><span className="loader"/> CONNECTING TO GITHUB…</div>}
      {status === 'error' && <div className="api-status api-error"><span>{error}</span><button onClick={refresh}><RefreshCw size={14}/> Retry</button></div>}
      {status === 'success' && <div className="api-status"><span className="pulse-dot"/> LIVE PROFILE DATA · UPDATED ON LOAD <button onClick={refresh}><RefreshCw size={13}/> Refresh</button></div>}
      <Stats profile={data} repos={repos}/>
      <About profile={data}/>
      <Stack repos={repos}/>
      <Projects repos={repos}/>
      <Journey repos={repos} profile={data}/>
      <Contact/>
    </main>
    <Footer profile={data}/>
    <AnimatePresence>{showTop && <motion.button className="back-top" aria-label="Back to top" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><ArrowUpRight size={18}/></motion.button>}</AnimatePresence>
  </>
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>)