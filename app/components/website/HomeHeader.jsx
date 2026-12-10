'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLanguage } from '@/lib/LanguageContext'
import { useSiteInfo } from '@/lib/SiteInfoContext'
import websiteApi from '@/lib/websiteApi'
import { API_URL as API } from '@/service/config'
import LazyVideo from './LazyVideo'

const t = {
  de: {
    contact:    'Kontaktieren Sie uns',
    immobilien: 'immobilien',
    verkauf:    'verkauf',
    unternehmen:'unternehmen',
    kontakt:    'kontakt',
    aboutUs:    'Über Uns',
    ourTeam:    'Unser Team',
  },
  en: {
    contact:    'Contact Us',
    immobilien: 'properties',
    verkauf:    'sales',
    unternehmen:'company',
    kontakt:    'contact',
    aboutUs:    'About Us',
    ourTeam:    'Our Team',
  },
}

export default function HomeHeader() {
  const { lang, setLang } = useLanguage()
  const { phone } = useSiteInfo()
  const tr = t[lang]
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  // null = admin API hasn't answered yet → don't start any download yet.
  const [heroVideoSrc, setHeroVideoSrc] = useState(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Editable in the admin panel (Video Banner → Top Hero Banner Video); falls
  // back to the static asset if none is saved or the API fails. We wait for
  // the API answer before setting a src. Before, the 45 MB static video
  // started downloading and was then replaced by the admin video, so the
  // visitor downloaded two hero videos.
  useEffect(() => {
    let alive = true
    websiteApi.getVideoBanner().then(res => {
      if (!alive) return
      const v = res?.success && res.data?.hero_video
      setHeroVideoSrc(v ? `${API}${v}` : '/assets/img/hero-vdo.mp4')
    })
    return () => { alive = false }
  }, [])

  // Route change hote hi menu hamesha band ho jaye (refresh ho ya na ho, dono me consistent)
  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  return (
    <div className="video-container">
      {/* Above the fold → not lazy, but still waits for the real URL */}
      <LazyVideo src={heroVideoSrc} lazy={false} className="background-video" />

      <style>{`
        .hh-dropdown { position: relative; }
        .hh-dropdown .hh-sub {
          display: none;
          position: absolute;
          top: 100%;
          left: 0;
          background: #1a1212;
          min-width: 160px;
          border-radius: 6px;
          padding: 6px 0;
          z-index: 9999;
          box-shadow: 0 8px 24px rgba(0,0,0,0.4);
          list-style: none;
          margin: 0;
        }
        .hh-dropdown:hover .hh-sub { display: block; }
        .hh-sub li a {
          display: block;
          padding: 10px 18px;
          color: #ccc !important;
          font-size: 13px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          text-decoration: none;
          white-space: nowrap;
          transition: color 0.2s;
        }
        .hh-sub li a:hover { color: #fff !important; }

        @media (max-width: 991px) {
          .header-nav.navbar-collapse { display: none; padding-top: 60px; }
          .header-nav.navbar-collapse.show { display: block; }

          .vdo-header .row.align-items-center { position: relative; }
          .vdo-header .logo-col {
            flex: 0 0 100%;
            max-width: 100%;
          }
          .vdo-header .lang-col {
            position: absolute;
            top: 50%;
            right: 15px;
            transform: translateY(-50%);
            width: auto;
            flex: none;
            max-width: none;
          }
          .vdo-header .lang-col .top-lang-col {
            margin-top: 0;
            float: none;
          }
        }
      `}</style>

      <header className={`site-header header-style-1 vdo-header mobile-sider-drawer-menu ${menuOpen ? 'active' : ''}`}
        style={{ background: scrolled ? '#000' : 'transparent', transition: 'background 0.3s ease' }}>
        <div className="container">
          <div className="row align-items-center">

            {/* PHONE */}
            <div className="col-lg-4 col-md-4 top-col4-1">
              <div className="top-col1">
                <img src="/assets/img/phone.png" alt="image" />
                <h5>
                  <a href={`tel:${phone.replace(/\s/g, '')}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    {phone}
                  </a>
                </h5>
              </div>
            </div>

            {/* LOGO */}
            <div className="col-lg-4 col-md-6 col-6 d-flex justify-content-center logo-col">
              <div className="logo-header text-center">
                <Link href="/">
                  <img src="/assets/img/new-logo.svg" alt="image" />
                </Link>
              </div>
            </div>

            {/* LANGUAGE */}
            <div className="col-lg-4 col-md-6 col-6 lang-col">
              <div className="top-lang-col">
                <h5>
                  <span onClick={() => setLang('de')} style={{ cursor: 'pointer', fontWeight: lang === 'de' ? '900' : '400' }}>DE</span>
                  &nbsp; | &nbsp;
                  <span onClick={() => setLang('en')} style={{ cursor: 'pointer', fontWeight: lang === 'en' ? '900' : '400' }}>EN</span>
                </h5>
              </div>
            </div>

          </div>
        </div>

        {/* STICKY NAV */}
        <div className="sticky-header main-bar-wraper">
          <div className="main-bar">
            <div className="container">
              <div
                className="header-nav navbar-collapse"
                style={{ display: menuOpen ? 'block' : undefined }}
              >
                <ul className="nav navbar-nav">
                  {/* IMMOBILIEN → link to /immobilien */}
                  <li onClick={() => setMenuOpen(false)}>
                    <Link href="/immobilien">{tr.immobilien}</Link>
                  </li>

                  {/* VERKAUF */}
                  <li onClick={() => setMenuOpen(false)}>
                    <Link href="/verkauf">{tr.verkauf}</Link>
                  </li>

                  {/* UNTERNEHMEN → dropdown */}
                  <li className="hh-dropdown" onClick={() => setMenuOpen(false)}>
                    <Link href="/unternehmen">
                      {tr.unternehmen}
                    </Link>
                  </li>

                  {/* KONTAKT */}
                  <li onClick={() => setMenuOpen(false)}>
                    <Link href="/kontakt">{tr.kontakt}</Link>
                  </li>
                </ul>
              </div>

              {/* MOBILE TOGGLE */}
              <button
                type="button"
                className={`navbar-toggler ${menuOpen ? '' : 'collapsed'}`}
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  setMenuOpen((prev) => !prev)
                }}
              >
                <span className="sr-only">Toggle navigation</span>
                <span className="icon-bar icon-bar-first"></span>
                <span className="icon-bar icon-bar-two"></span>
                <span className="icon-bar icon-bar-three"></span>
              </button>

            </div>
          </div>
        </div>

      </header>
    </div>
  )
}