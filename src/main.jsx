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
