'use client'

// Shared loading / error / empty-state toolkit for every admin module.
//
// Rules this enforces:
//   • While the first request is in flight → skeleton (never "0" or "No data").
//   • API answered successfully with an empty list → "No Data Found" style empty state.
//   • Network error / non-2xx / `{ success: false }` → error state with a Retry button.
//   • Refreshes after a mutation (`load({ silent: true })`) keep the current
//     data on screen instead of flashing the skeleton again.

import { useCallback, useEffect, useRef, useState } from 'react'

/* ------------------------------------------------------------------ */
/* Data hook                                                           */
/* ------------------------------------------------------------------ */

// Turns any adminApi response into either data or a thrown Error, so
// "request failed" can never be mistaken for "empty result".
export function unwrap(res) {
  if (!res || typeof res !== 'object') throw new Error('Unexpected server response')
  if (res.success === false) throw new Error(res.message || 'The server returned an error')
  return res
}

export function errorMessage(err) {
  if (!err) return 'Something went wrong'
  if (err.name === 'TypeError') return 'Could not reach the server. Check your connection and try again.'
  if (err.name === 'SyntaxError') return 'The server returned an invalid response.'
  return err.message || 'Something went wrong'
}

/**
 * useAdminData(fetcher, onData)
 *   fetcher: () => Promise<apiResponse | apiResponse[]>  (Promise.all is fine)
 *   onData:  (response) => void — put the data into the page's own state
 *
 * Returns { status: 'loading' | 'success' | 'error', error, load }
 */
export function useAdminData(fetcher, onData, deps = []) {
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const fetcherRef = useRef(fetcher)
  const onDataRef = useRef(onData)
  const reqId = useRef(0)
  fetcherRef.current = fetcher
  onDataRef.current = onData

  const load = useCallback(async ({ silent = false } = {}) => {
    const id = ++reqId.current
    if (!silent) { setStatus('loading'); setError('') }
    try {
      const res = await fetcherRef.current()
      ;(Array.isArray(res) ? res : [res]).forEach(unwrap)
      if (id !== reqId.current) return
      onDataRef.current(res)
      setStatus('success')
      setError('')
    } catch (err) {
      if (id !== reqId.current) return
      // A failed background refresh keeps the data that is already shown.
      if (silent) return
      setError(errorMessage(err))
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    load()
    return () => { reqId.current++ } // ignore responses after unmount / deps change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { status, error, load }
}

/* ------------------------------------------------------------------ */
/* Skeleton primitives                                                 */
/* ------------------------------------------------------------------ */

const shimmerCss = `
  @keyframes adm-shimmer { 0% { background-position: -400px 0 } 100% { background-position: 400px 0 } }
  .adm-skel {
    display: block;
    background: #232a3b;
    background-image: linear-gradient(90deg, #232a3b 0px, #2e3648 160px, #232a3b 320px);
    background-size: 800px 100%;
    background-repeat: no-repeat;
    animation: adm-shimmer 1.3s linear infinite;
    border-radius: 6px;
  }
  @media (prefers-reduced-motion: reduce) { .adm-skel { animation: none; } }
`

export function SkeletonStyles() {
  return <style>{shimmerCss}</style>
}

export function Skeleton({ width = '100%', height = 14, radius = 6, style }) {
  return (
    <span
      className="adm-skel"
      aria-hidden="true"
      style={{ width, height, borderRadius: radius, ...style }}
    />
  )
}

const rowWidths = ['40%', '75%', '60%', '85%', '50%', '70%', '45%', '65%']

/** Skeleton rows to drop inside an existing <tbody>. */
export function TableSkeletonRows({ cols, rows = 6 }) {
  return (
    <>
      <tr style={{ display: 'none' }}><td><SkeletonStyles /></td></tr>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r} aria-hidden="true" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          {Array.from({ length: cols }).map((__, c) => (
            <td key={c} style={{ padding: '17px 18px' }}>
              <Skeleton width={c === 0 ? 24 : rowWidths[(r + c) % rowWidths.length]} height={13} />
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}

/** Full-width error row with Retry, for use inside a <tbody>. */
export function TableErrorRow({ cols, message, onRetry }) {
  return (
    <tr>
      <td colSpan={cols} style={{ padding: '48px 20px' }}>
        <ErrorState message={message} onRetry={onRetry} compact />
      </td>
    </tr>
  )
}

/** Skeleton for a settings-style form card: label + input pairs. */
export function FormSkeleton({ fields = 6, title = true, editor = false }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading"
      style={{ background: '#1a1f2e', borderRadius: '18px', padding: '28px', border: '1px solid rgba(255,255,255,0.1)', marginBottom: '20px' }}
    >
      <SkeletonStyles />
      {title && <Skeleton width={220} height={20} style={{ marginBottom: 26 }} />}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
        {Array.from({ length: fields }).map((_, i) => (
          <div key={i}>
            <Skeleton width={110 + (i % 3) * 30} height={11} style={{ marginBottom: 10 }} />
            <Skeleton height={42} radius={10} />
          </div>
        ))}
      </div>
      {editor && (
        <div style={{ marginTop: 22 }}>
          <Skeleton width={140} height={11} style={{ marginBottom: 10 }} />
          <Skeleton height={180} radius={10} />
        </div>
      )}
      <Skeleton width={150} height={44} radius={10} style={{ marginTop: 26 }} />
    </div>
  )
}

/** Generic block of grid cards (used for card-style lists). */
export function CardGridSkeleton({ count = 6, minWidth = 240, height = 220 }) {
  return (
    <div aria-busy="true" aria-label="Loading" style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(${minWidth}px, 1fr))`, gap: '20px' }}>
      <SkeletonStyles />
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} style={{ background: '#1a1f2e', borderRadius: '16px', padding: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
          <Skeleton height={height * 0.55} radius={10} style={{ marginBottom: 14 }} />
          <Skeleton width="70%" height={14} style={{ marginBottom: 10 }} />
          <Skeleton width="45%" height={11} />
        </div>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Error / empty states                                                */
/* ------------------------------------------------------------------ */

export function ErrorState({ message, onRetry, compact = false }) {
  return (
    <div
      role="alert"
      style={{
        textAlign: 'center',
        padding: compact ? 0 : '48px 20px',
        ...(compact ? {} : { background: '#1a1f2e', borderRadius: '18px', border: '1px solid rgba(239,68,68,0.25)' }),
      }}
    >
      <i className="fa fa-exclamation-triangle" style={{ fontSize: '30px', color: '#f87171', display: 'block', marginBottom: '12px' }} />
      <p style={{ color: '#f1f5f9', fontWeight: 700, fontSize: '15px', margin: '0 0 6px' }}>Failed to load data</p>
      <p style={{ color: '#94a3b8', fontSize: '13px', margin: '0 0 18px' }}>{message || 'Something went wrong'}</p>
      {onRetry && (
        <button
          type="button"
          onClick={() => onRetry()}
          style={{
            background: 'linear-gradient(135deg,#2563eb,#1d4ed8)', color: '#fff', border: 'none',
            padding: '9px 22px', borderRadius: '10px', fontWeight: 600, fontSize: '13px', cursor: 'pointer',
          }}
        >
          <i className="fa fa-refresh" style={{ marginRight: '7px' }} />Retry
        </button>
      )}
    </div>
  )
}

export function EmptyState({ icon = 'fa-inbox', children = 'No Data Found' }) {
  return (
    <div style={{ textAlign: 'center', color: '#64748b', fontSize: '15px' }}>
      <i className={`fa ${icon}`} style={{ fontSize: '32px', display: 'block', marginBottom: '12px', color: '#334155' }} />
      {children}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Lazy image                                                          */
/* ------------------------------------------------------------------ */

/**
 * <LazyImage src width height radius />
 * Shows a shimmer placeholder of the final size, lets the browser defer the
 * download until the image is near the viewport (loading="lazy"), fades the
 * image in once loaded, and shows an image icon if it fails to load.
 */
export function LazyImage({ src, alt = '', width, height, radius = 6, style, fit = 'cover' }) {
  const [state, setState] = useState('loading') // 'loading' | 'loaded' | 'error'

  // Already-cached images can finish before React attaches onLoad.
  const imgRef = useCallback((el) => {
    if (el && el.complete && el.naturalWidth > 0) setState('loaded')
  }, [])

  return (
    <span style={{ position: 'relative', display: 'block', width, height, borderRadius: radius, overflow: 'hidden', flexShrink: 0, background: '#1e293b', ...style }}>
      {state === 'loading' && (
        <>
          <SkeletonStyles />
          <Skeleton width="100%" height="100%" radius={radius} style={{ position: 'absolute', inset: 0 }} />
        </>
      )}
      {state === 'error' ? (
        <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <i className="fa fa-image" style={{ color: '#334155', fontSize: '18px' }} />
        </span>
      ) : (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setState('loaded')}
          onError={() => setState('error')}
          style={{
            width: '100%', height: '100%', objectFit: fit, display: 'block',
            opacity: state === 'loaded' ? 1 : 0, transition: 'opacity 0.35s ease',
          }}
        />
      )}
    </span>
  )
}
