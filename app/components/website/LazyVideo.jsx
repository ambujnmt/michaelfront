'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * useInView(rootMargin) → [ref, inView]
 * Becomes true once the element is within `rootMargin` of the viewport and
 * stays true. Browsers without IntersectionObserver (very old Safari / IE)
 * get `true` immediately so content is never stuck unloaded.
 */
export function useInView(rootMargin = '300px') {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    if (inView) return
    const el = ref.current
    if (!el) return
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setInView(true)
      return
    }
    const io = new IntersectionObserver((entries) => {
      if (entries.some(e => e.isIntersecting)) {
        setInView(true)
        io.disconnect()
      }
    }, { rootMargin })
    io.observe(el)
    return () => io.disconnect()
  }, [inView, rootMargin])

  return [ref, inView]
}

/**
 * Muted, looping background video that:
 *  • only starts downloading once it is near the viewport (`lazy`), and
 *  • only gets a src once the real URL is known (`src` = null while the admin
 *    API is still answering). Before, the static fallback started downloading
 *    and was then thrown away when the API video arrived, so the
 *    video downloaded twice.
 *  • pauses while scrolled out of view (saves CPU/battery, esp. on mobile).
 *  • calls play() explicitly — some browsers (Safari, Firefox with strict
 *    autoplay settings, iOS low-power mode) ignore the autoPlay attribute on
 *    a <video> whose source is set after mount.
 */
export default function LazyVideo({ src, lazy = true, className, style, rootMargin = '300px' }) {
  const [wrapRef, inView] = useInView(lazy ? rootMargin : '100000px')
  const videoRef = useRef(null)
  const activeSrc = src && inView ? src : null
  // True once the first frame is actually playing; CSS uses it to keep the
  // dark overlay off (plain light background) until then.
  const [playing, setPlaying] = useState(false)

  // Try to start playback whenever the source changes.
  useEffect(() => {
    const v = videoRef.current
    if (!v || !activeSrc) return
    v.muted = true // must be set as a property for iOS autoplay
    const p = v.play()
    if (p && typeof p.catch === 'function') p.catch(() => {})
  }, [activeSrc])

  // Pause when off-screen, resume when visible again.
  useEffect(() => {
    const v = videoRef.current
    if (!v || !activeSrc || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        const p = v.play()
        if (p && typeof p.catch === 'function') p.catch(() => {})
      } else {
        v.pause()
      }
    })
    io.observe(v)
    return () => io.disconnect()
  }, [activeSrc])

  return (
    <video
      ref={(el) => { videoRef.current = el; wrapRef.current = el }}
      className={className}
      style={style}
      src={activeSrc || undefined}
      // Transparent 1×1 poster: hides the browser's default grey play-icon
      // placeholder (mobile) so the light background shows until it plays.
      poster="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
      data-playing={playing ? 'true' : 'false'}
      onPlaying={() => setPlaying(true)}
      autoPlay
      muted
      loop
      playsInline
      preload={activeSrc ? 'auto' : 'none'}
      disablePictureInPicture
      aria-hidden="true"
    />
  )
}
