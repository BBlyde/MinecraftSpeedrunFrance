import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Suspense, lazy, useEffect, useRef } from 'react'
import { Analytics } from '@vercel/analytics/react'
import './App.css'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import { getLeaderboardCategory } from './pages/leaderboardCategories'

const LeaderboardRsg = lazy(() => import('./pages/LeaderboardRsg'))
const LeaderboardRanked = lazy(() => import('./pages/LeaderboardRanked'))
const LeaderboardDraftout = lazy(() => import('./pages/LeaderboardDraftout'))
const LeaderboardSheet = lazy(() => import('./pages/LeaderboardSheet'))
const Mrm = lazy(() => import('./pages/Mrm'))
const MrmPrediction = lazy(() => import('./pages/MrmPrediction'))
const Tournament = lazy(() => import('./pages/Tournament'))
const Admin = lazy(() => import('./pages/Admin/Admin'))

function ScrollToTop() {
  const { pathname } = useLocation()
  const previousPathRef = useRef(pathname)
  useEffect(() => {
    const previousPath = previousPathRef.current
    previousPathRef.current = pathname
    const isPlayerProfileSwitch =
      /^\/prediction\/mrm\/[^/]+$/.test(pathname) &&
      /^\/prediction\/mrm\/[^/]+$/.test(previousPath)
    if (!isPlayerProfileSwitch) {
      window.scrollTo(0, 0)
    }
  }, [pathname])
  return null
}

const SEO_BY_PATH = {
  '/': {
    title: 'Minecraft Speedrun France',
    description: 'Classements Minecraft speedrun France, résultats de tournois MRM et pronostiques de la communauté MSF.',
  },
  '/leaderboard/1-16': {
    title: 'Classement any%',
    description: 'Consultez le classement Any% Random Seed Glitchless des runners Minecraft Speedrun France.',
  },
  '/leaderboard/ranked': {
    title: 'Classement MCSR Ranked',
    description: 'Consultez le classement saisonnier MCSR Ranked des joueurs Minecraft Speedrun France.',
  },
  '/leaderboard/draftout': {
    title: 'Classement Draftout',
    description: 'Consultez le classement Draftout et les statistiques des runners de la communauté MSF.',
  },
  '/leaderboard/1-15': {
    title: 'Classement any% 1.15',
    description: 'Consultez le classement Any% 1.15 des runners Minecraft Speedrun France.',
  },
  '/mrm': {
    title: 'MSF Ranked Masters',
    description: 'Suivez les groupes, scores et résultats des tournois MRM de Minecraft Speedrun France.',
  },
  '/prediction/mrm': {
    title: 'Pronostiques MRM',
    description: 'Faites vos pronostiques et consultez le classement de la communauté pour les tournois MRM.',
  },
  '/tournament': {
    title: 'Archives des tournois',
    description: 'Retrouvez les informations et résultats des anciens tournois Minecraft Speedrun France.',
  },
}

function Seo() {
  const { pathname } = useLocation()

  useEffect(() => {
    const leaderboardSlug = pathname.startsWith('/leaderboard/')
      ? pathname.slice('/leaderboard/'.length)
      : null
    const leaderboardCategory = leaderboardSlug ? getLeaderboardCategory(leaderboardSlug) : null
    const metadata = leaderboardCategory
      ? {
          title: leaderboardCategory.title.replace('CLASSEMENT ', 'Classement '),
          description: `Consultez le ${leaderboardCategory.description.toLowerCase()} des runners Minecraft Speedrun France.`,
        }
      : SEO_BY_PATH[pathname] ?? {
      title: 'Minecraft Speedrun France',
      description: 'Classements et tournois Minecraft Speedrun France.',
      }
    const isAdmin = pathname.startsWith('/admin')
    const canonicalUrl = `https://minecraftspeedrunfrance.fr${pathname}`

    document.title = metadata.title
    document.documentElement.lang = 'fr'

    const setMeta = (selector, attribute, value) => {
      const element = document.head.querySelector(selector)
      if (element) element.setAttribute(attribute, value)
    }

    setMeta('meta[name="description"]', 'content', metadata.description)
    setMeta('meta[property="og:title"]', 'content', metadata.title)
    setMeta('meta[property="og:description"]', 'content', metadata.description)
    setMeta('meta[property="og:url"]', 'content', canonicalUrl)
    setMeta('meta[name="twitter:title"]', 'content', metadata.title)
    setMeta('meta[name="twitter:description"]', 'content', metadata.description)
    setMeta('meta[name="robots"]', 'content', isAdmin ? 'noindex, nofollow' : 'index, follow')
    setMeta('link[rel="canonical"]', 'href', isAdmin ? 'https://minecraftspeedrunfrance.fr/' : canonicalUrl)
  }, [pathname])

  return null
}

function App() {
  return (
    <div className="app-shell">
      <ScrollToTop />
      <Seo />
      <Header />
      <main className="app-main">
        <Suspense fallback={<div className="d-flex justify-content-center py-5 text-white-50">Chargement...</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/leaderboard/1-16" element={<LeaderboardRsg />} />
          <Route path="/leaderboard/ranked" element={<LeaderboardRanked />} />
          <Route path="/leaderboard/draftout" element={<LeaderboardDraftout />} />
          <Route path="/leaderboard/:sheetName" element={<LeaderboardSheet />} />
          <Route path="/rsg" element={<Navigate to="/leaderboard/1-16" replace />} />
          <Route path="/ranked" element={<Navigate to="/leaderboard/ranked" replace />} />
          <Route path="/draftout" element={<Navigate to="/leaderboard/draftout" replace />} />
          <Route path="/mrm" element={<Mrm />} />
          <Route path="/prediction/mrm/:discordId" element={<MrmPrediction />} />
          <Route path="/prediction/mrm" element={<MrmPrediction />} />
          <Route path="/tournament" element={<Tournament />} />
          <Route path="/admin" element={<Navigate to="/admin/mrm" replace />} />
          <Route path="/admin/:template" element={<Admin />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </main>
      <Footer />
      <Analytics />
    </div>
  )
}

export default App
