'use client'

import { useState, useEffect } from 'react'
import cleanRichHtml from '@/lib/cleanRichHtml'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/lib/LanguageContext'
import translations from '@/lib/translations'
import websiteApi from '@/lib/websiteApi'
import { API_URL as API } from '@/service/config'

export default function UberUns() {
  const router = useRouter()
  const { lang } = useLanguage()
  const tr = translations.about[lang]
  const trTeam = translations.team[lang]

  const [members, setMembers] = useState([])
  const [teamLoading, setTeamLoading] = useState(true)
  const [about, setAbout] = useState(null)

  useEffect(() => {
    websiteApi.getTeam()
      .then(res => { if (res.success) setMembers(res.data) })
      .catch(() => {})
      .finally(() => setTeamLoading(false))

    websiteApi.getAbout()
      .then(res => { if (res.success) setAbout(res.data) })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (teamLoading || members.length === 0) return
    let retryTimer = null
    const tryInit = () => {
      const jq = window.jQuery
      if (!jq || !jq.fn || !jq.fn.owlCarousel) { retryTimer = setTimeout(tryInit, 300); return }
      const $el = jq('.team-slider')
      if (!$el.length) { retryTimer = setTimeout(tryInit, 300); return }
      if ($el.hasClass('owl-loaded')) $el.trigger('destroy.owl.carousel').removeClass('owl-loaded owl-drag')
      // Owl's `loop` clones items to fill the row — with few members that shows
      // the same person twice. Only loop/autoplay when there are more members
      // than visible slots at that breakpoint.
      const count = members.length
      const bp = (items) => {
        const scroll = count > items
        return { items, loop: scroll, autoplay: scroll, dots: scroll, mouseDrag: scroll, touchDrag: scroll }
      }
      $el.owlCarousel({
        margin: 24,
        nav: false,
        dotsClass: 'owl-dashed-dot',
        autoplayTimeout: 4000,
        autoplaySpeed: 800,
        autoplayHoverPause: true,
        responsive: {
          0:    bp(1),
          576:  bp(2),
          992:  bp(3),
          1200: bp(4),
        },
      })
    }
    const t = setTimeout(tryInit, 400)
    return () => { clearTimeout(t); clearTimeout(retryTimer) }
  }, [teamLoading, members])

  // Falls back to the static translation until an admin saves content for this field
  const pick = (dbVal, fallback) => (dbVal && dbVal.trim()) ? dbVal : fallback

  // Quill leaves a trailing empty <p><br></p> / <li><br></li> behind — strip those
  // so an empty bullet/paragraph doesn't render with nothing next to it.
  const stripEmptyBlocks = (html) => html.replace(/<(p|li)>(\s|&nbsp;|<br\s*\/?>)*<\/\1>/gi, '')

  const titleText    = pick(about?.[`title_${lang}`], tr.bannerTitle)
  const contentHtml  = stripEmptyBlocks(about?.[`content_${lang}`] || '')
  const aboutImage   = about?.image ? `${API}${about.image}` : ''

  return (
    <>
      <section className="inner-page-banner head-sec" style={{ padding: '50px 0px 50px 0px' }}>
        <div className="container text-center page-banner-inner">
          <button onClick={() => router.back()} className="btn btn1 page-banner-back" style={{ fontSize: '13px', padding: '8px 20px', flexShrink: 0 }}>
            <i className="fa fa-arrow-left" style={{ marginRight: '6px' }}></i>
            {lang === 'de' ? 'Zurück' : 'Back'}
          </button>
          <h1 style={{ margin: 0 }}>{titleText}</h1>
        </div>
      </section>

      <section className="section-padding">
        <div className="container">
          <style>{`
            .about-img-full {
              width: 100%;
              height: auto;
              object-fit: contain;
              border-radius: 10px;
              border: 1px solid #ece6db;
              margin-bottom: 40px;
            }
            @media (max-width: 767px) {
              .about-img-full { height: auto; object-fit: contain; margin-bottom: 28px; }
            }
            /* center the cards when there are fewer members than slots */
            .team-slider .owl-stage { margin: 0 auto; }
            .team-card-img { height: 270px; }
            @media (max-width: 767px) {
              .team-card-img { height: 330px; }
              .team-heading { font-size: 24px !important; line-height: 34px; }
            }
            .about-content { max-width: 100% !important; text-align: left; overflow-wrap: normal; }
            /* also neutralise justify coming from the admin editor (class or inline style) */
            .about-content .ql-align-justify,
            .about-content [style*="justify"] { text-align: left !important; }
            .about-content * {
              max-width: 100% !important;
              white-space: normal !important;
              /* Never break in the middle of a word — only wrap at spaces
                 (DE + EN, including long German compounds). Pasted admin
                 content can carry inline styles (e.g. white-space: pre from
                 Word/Quill) that would otherwise defeat this and push the
                 text off the right edge of the page — !important beats them. */
              overflow-wrap: normal !important;
              word-break: normal !important;
              hyphens: none;
            }
            .about-content p { margin-bottom: 16px; }
            .about-content ul { list-style: none; margin: 16px 0 0; padding: 0; text-align: left; }
            .about-content ul li {
              position: relative;
              padding-left: 28px;
              margin-bottom: 10px;
              color: rgb(68, 68, 68);
            }
            .about-content ul li::before {
              content: "\\f058";
              font-family: "FontAwesome";
              position: absolute;
              left: 0;
              top: 0;
              font-size: 16px;
              color: rgb(68, 68, 68);
            }
          `}</style>

          <div className="row">
            {aboutImage && (
              <div className="col-12">
                <img src={aboutImage} alt="About" className="about-img-full" />
              </div>
            )}

            {contentHtml && (
            <div className="col-12 head-sec">
              <div className="about-content" dangerouslySetInnerHTML={{ __html: cleanRichHtml(contentHtml) }} />
            </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Team section — appended right below About content ── */}
      <section className="section-padding pt-0" style={{ paddingBottom: '40px' }}>
        <div className="container">
          <div className="head-sec-page text-center m-5">
            <h1 className="team-heading" style={{ margin: 0, fontWeight: 700 }}>{trTeam.bannerTitle}</h1>
            <p>{trTeam.bannerSub}</p>
          </div>

          {teamLoading ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#888' }}>
              <i className="fa fa-spinner fa-spin" style={{ fontSize: '28px', display: 'block', marginBottom: '12px' }} />
              {lang === 'de' ? 'Laden...' : 'Loading...'}
            </div>
          ) : members.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#888' }}>
              <i className="fa fa-users" style={{ fontSize: '40px', display: 'block', marginBottom: '14px', opacity: 0.3 }} />
              <p>{lang === 'de' ? 'Keine Teammitglieder gefunden.' : 'No team members found.'}</p>
            </div>
          ) : (
            <div className="owl-carousel owl-theme team-slider">
              {members.map((m) => (
                <div key={m.id} className="item text-center">
                  <div
                    className="team-card"
                    style={{
                      background: '#fff',
                      border: '1px solid #ece6db',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      height: '100%',
                      transition: 'box-shadow 0.25s ease, transform 0.25s ease',
                    }}
                  >
                    {m.image
                      ? <img
                          src={`${API}${m.image}`}
                          alt={m[`name_${lang}`] || m.name}
                          className="team-card-img"
                          style={{ width: '100%', borderRadius: '5px', objectFit: 'cover', objectPosition: 'top', display: 'block' }}
                        />
                      : <div className="team-card-img" style={{ width: '100%', borderRadius: '5px', background: '#f2efe9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px' }}>
                          👤
                        </div>
                    }

                    <div style={{ padding: '20px' }}>
                      {(() => {
                        const nm = m[`name_${lang}`] || m.name
                        return nm ? <h5 style={{ marginBottom: '4px', color: '#1a1a1a', fontWeight: 600 }}>{nm}</h5> : null
                      })()}
                      {(() => {
                        const pos = m[`position_${lang}`] || m.position
                        return pos ? <p style={{ fontSize: '13px', color: '#8a8a8a', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{pos}</p> : null
                      })()}
                      {(() => {
                        const bio = m[`bio_${lang}`] || m.bio
                        return bio ? <p style={{ fontSize: '13px', color: '#666', lineHeight: '1.6', marginBottom: '14px' }}>{bio}</p> : null
                      })()}

                      <div style={{ borderTop: '1px solid #ece6db', paddingTop: '14px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {m.phone && (
                          <a
                            href={`tel:${m.phone}`}
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#444', fontSize: '13px', textDecoration: 'none' }}
                          >
                            <i className="fa fa-phone" style={{ fontSize: '13px', color: '#444' }} />
                            <span>{m.phone}</span>
                          </a>
                        )}
                        {m.email && (
                          <a
                            href={`mailto:${m.email}`}
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#444', fontSize: '13px', textDecoration: 'none', overflowWrap: 'anywhere' }}
                          >
                            <i className="fa fa-envelope" style={{ fontSize: '13px', color: '#444' }} />
                            <span>{m.email}</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
