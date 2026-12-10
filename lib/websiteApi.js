import BASE from "../service/config";

// GET helper used by every read endpoint:
//  • De-duplicates identical in-flight requests and briefly caches the result,
//    so components that need the same data (e.g. the home header and the home
//    page both read /video-banner, every page reads /site-info) share ONE
//    network request instead of each firing their own.
//  • Never rejects: network errors / non-JSON responses resolve to
//    { success: false }, which every caller already handles as "use the
//    fallback". Previously a failed request threw an unhandled promise
//    rejection in callers without .catch().
const CACHE_TTL_MS = 30 * 1000
const cache = new Map() // path -> { at, promise }

function get(path) {
  const hit = cache.get(path)
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.promise

  const promise = fetch(`${BASE}${path}`)
    .then(r => r.json())
    .then(data => {
      // don't keep failures around — the next caller should retry
      if (!data || data.success === false) cache.delete(path)
      return data
    })
    .catch(err => {
      cache.delete(path)
      return { success: false, message: err?.message || 'Network error' }
    })

  cache.set(path, { at: Date.now(), promise })
  return promise
}


const websiteApi = {

  getProperties: () =>
    get(`/api/website/properties`),

  getSalesProperties: () =>
    get(`/api/website/properties/sales`),

  getHomepageProperties: () =>
    get(`/api/website/properties/homepage`),

  getProperty: (id) =>
    get(`/api/website/properties/${id}`),

  getPropertyImages: (id) =>
    get(`/api/website/properties/${id}/images`),

  getApartmentImages: (id) =>
    get(`/api/website/properties/${id}/apartment-images`),

  submitInquiry: (data) =>
    fetch(`${BASE}/api/website/inquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),

  submitSuchagent: (data) =>
    fetch(`${BASE}/api/website/suchagent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),

  submitContact: (data) =>
    fetch(`${BASE}/api/website/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),

  subscribe: (email) =>
    fetch(`${BASE}/api/website/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    }).then(r => r.json()),

  getSliders: () =>
    get(`/api/website/sliders`),

  getTestimonials: () =>
    get(`/api/website/testimonials`),

  getBlogs: () =>
    get(`/api/website/blogs`),

  getBlog: (id) =>
    get(`/api/website/blogs/${id}`),

  getSiteInfo: () =>
    get(`/api/website/site-info`),

  getTeam: () =>
    get(`/api/website/team`),

  getAbout: () =>
    get(`/api/website/about`),

  getHomeIntro: () =>
    get(`/api/website/home-intro`),

  getVideoBanner: () =>
    get(`/api/website/video-banner`),

  getVerkaufPage: () =>
    get(`/api/website/verkauf-page`),

  getKontaktPage: () =>
    get(`/api/website/kontakt-page`),

  getPrivacyPage: () =>
    get(`/api/website/privacy-page`),

  getImpressumPage: () =>
    get(`/api/website/impressum-page`),

}

export default websiteApi
