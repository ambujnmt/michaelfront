import BASE from "../service/config";

const getToken = () =>
  typeof window !== 'undefined' ? localStorage.getItem('adminToken') : ''

const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${getToken()}`
})

const STATS_CACHE_KEY = 'adminStatsCache'

const adminApi = {

  // Auth
  login: (data) =>
    fetch(`${BASE}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),

  // Dashboard — every successful response is also saved to localStorage so
  // the dashboard can show the numbers instantly on the next visit (and
  // right after login, which pre-fetches them) instead of a loading state.
  getStats: () =>
    fetch(`${BASE}/api/admin/stats`, {
      headers: authHeaders()
    }).then(r => r.json()).then(data => {
      if (data?.success && data.data && typeof window !== 'undefined') {
        try { localStorage.setItem(STATS_CACHE_KEY, JSON.stringify(data.data)) } catch {}
      }
      return data
    }),

  getCachedStats: () => {
    if (typeof window === 'undefined') return null
    try { return JSON.parse(localStorage.getItem(STATS_CACHE_KEY)) || null } catch { return null }
  },

  // Properties
  getProperties: () =>
    fetch(`${BASE}/api/admin/properties`, {
      headers: authHeaders()
    }).then(r => r.json()),

  getProperty: (id) =>
    fetch(`${BASE}/api/admin/properties/${id}`, {
      headers: authHeaders()
    }).then(r => r.json()),

  addProperty: (data) =>
    fetch(`${BASE}/api/admin/properties`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data)
    }).then(r => r.json()),

  updateProperty: (id, data) =>
    fetch(`${BASE}/api/admin/properties/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data)
    }).then(r => r.json()),

  updatePremium: (id, show_in_premium) =>
    fetch(`${BASE}/api/admin/properties/${id}/premium`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ show_in_premium })
    }).then(r => r.json()),

  updateHomepageOrder: (id, homepage_order) =>
    fetch(`${BASE}/api/admin/properties/${id}/homepage-order`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ homepage_order })
    }).then(r => r.json()),

  // Position on the properties list page /immobilien (0 = no order)
  updateListOrder: (id, list_order) =>
    fetch(`${BASE}/api/admin/properties/${id}/list-order`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ list_order })
    }).then(r => r.json()),

  deleteProperty: (id) =>
    fetch(`${BASE}/api/admin/properties/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    }).then(r => r.json()),

  uploadBanner: (id, formData) =>
    fetch(`${BASE}/api/admin/properties/${id}/banner`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    }).then(r => r.json()),

  getApartmentImages: (id) =>
    fetch(`${BASE}/api/admin/properties/${id}/apartment-images`, {
      headers: authHeaders()
    }).then(r => r.json()),

  uploadApartmentImages: (id, formData) =>
    fetch(`${BASE}/api/admin/properties/${id}/apartment-images`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    }).then(r => r.json()),

  deleteApartmentImage: (imageId) =>
    fetch(`${BASE}/api/admin/properties/apartment-images/${imageId}`, {
      method: 'DELETE',
      headers: authHeaders()
    }).then(r => r.json()),

  getPropertyImages: (id) =>
    fetch(`${BASE}/api/admin/properties/${id}/images`, {
      headers: authHeaders()
    }).then(r => r.json()),

  uploadGalleryImages: (id, formData) =>
    fetch(`${BASE}/api/admin/properties/${id}/images`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    }).then(r => r.json()),

  deleteGalleryImage: (imageId) =>
    fetch(`${BASE}/api/admin/properties/images/${imageId}`, {
      method: 'DELETE',
      headers: authHeaders()
    }).then(r => r.json()),

  // Inquiries
  getInquiries: () =>
    fetch(`${BASE}/api/admin/inquiries`, {
      headers: authHeaders()
    }).then(r => r.json()),

  updateInquiryStatus: (id, status) =>
    fetch(`${BASE}/api/admin/inquiries/${id}/status`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ status })
    }).then(r => r.json()),

  deleteInquiry: (id) =>
    fetch(`${BASE}/api/admin/inquiries/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    }).then(r => r.json()),

  // Suchagents
  getSuchagents: () =>
    fetch(`${BASE}/api/admin/suchagents`, { headers: authHeaders() }).then(r => r.json()),

  updateSuchagentStatus: (id, status) =>
    fetch(`${BASE}/api/admin/suchagents/${id}/status`, {
      method: 'PUT', headers: authHeaders(), body: JSON.stringify({ status })
    }).then(r => r.json()),

  deleteSuchagent: (id) =>
    fetch(`${BASE}/api/admin/suchagents/${id}`, {
      method: 'DELETE', headers: authHeaders()
    }).then(r => r.json()),

  // Contacts
  getContacts: () =>
    fetch(`${BASE}/api/admin/contacts`, { headers: authHeaders() }).then(r => r.json()),

  updateContactStatus: (id, status) =>
    fetch(`${BASE}/api/admin/contacts/${id}/status`, {
      method: 'PUT', headers: authHeaders(), body: JSON.stringify({ status })
    }).then(r => r.json()),

  deleteContact: (id) =>
    fetch(`${BASE}/api/admin/contacts/${id}`, {
      method: 'DELETE', headers: authHeaders()
    }).then(r => r.json()),

  // Mail
  sendMail: (data) => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 15000)
    return fetch(`${BASE}/api/admin/send-mail`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
      signal: controller.signal,
    }).then(async r => {
      const text = await r.text()
      try { return JSON.parse(text) }
      catch { return { success: false, message: `Server error (${r.status}) — restart the server` } }
    }).finally(() => clearTimeout(timer))
  },

  // Sliders
  getSliders: () =>
    fetch(`${BASE}/api/admin/sliders`, { headers: authHeaders() }).then(r => r.json()),

  createSlider: (formData) =>
    fetch(`${BASE}/api/admin/sliders`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    }).then(r => r.json()),

  updateSlider: (id, formData) =>
    fetch(`${BASE}/api/admin/sliders/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    }).then(r => r.json()),

  deleteSlider: (id) =>
    fetch(`${BASE}/api/admin/sliders/${id}`, {
      method: 'DELETE', headers: authHeaders()
    }).then(r => r.json()),

  // Testimonials
  getTestimonials: () =>
    fetch(`${BASE}/api/admin/testimonials`, { headers: authHeaders() }).then(r => r.json()),

  createTestimonial: (formData) =>
    fetch(`${BASE}/api/admin/testimonials`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    }).then(r => r.json()),

  updateTestimonial: (id, formData) =>
    fetch(`${BASE}/api/admin/testimonials/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    }).then(r => r.json()),

  deleteTestimonial: (id) =>
    fetch(`${BASE}/api/admin/testimonials/${id}`, {
      method: 'DELETE', headers: authHeaders()
    }).then(r => r.json()),

  // Blogs
  getBlogs: () =>
    fetch(`${BASE}/api/admin/blogs`, { headers: authHeaders() }).then(r => r.json()),

  getBlog: (id) =>
    fetch(`${BASE}/api/admin/blogs/${id}`, { headers: authHeaders() }).then(r => r.json()),

  createBlog: (formData) =>
    fetch(`${BASE}/api/admin/blogs`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    }).then(r => r.json()),

  updateBlog: (id, formData) =>
    fetch(`${BASE}/api/admin/blogs/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    }).then(r => r.json()),

  deleteBlog: (id) =>
    fetch(`${BASE}/api/admin/blogs/${id}`, {
      method: 'DELETE', headers: authHeaders()
    }).then(r => r.json()),

  // Subscribers
  getSubscribers: () =>
    fetch(`${BASE}/api/admin/subscribers`, {
      headers: authHeaders()
    }).then(r => r.json()),

  deleteSubscriber: (id) =>
    fetch(`${BASE}/api/admin/subscribers/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    }).then(r => r.json()),

  // Team
  getTeam: () =>
    fetch(`${BASE}/api/admin/team`, { headers: authHeaders() }).then(r => r.json()),

  createTeamMember: (formData) =>
    fetch(`${BASE}/api/admin/team`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    }).then(r => r.json()),

  updateTeamMember: (id, formData) =>
    fetch(`${BASE}/api/admin/team/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    }).then(r => r.json()),

  deleteTeamMember: (id) =>
    fetch(`${BASE}/api/admin/team/${id}`, {
      method: 'DELETE', headers: authHeaders()
    }).then(r => r.json()),

  // About / Company Info
  getAbout: () =>
    fetch(`${BASE}/api/admin/about`, { headers: authHeaders() }).then(r => r.json()),

  updateAbout: (formData) =>
    fetch(`${BASE}/api/admin/about`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    }).then(r => r.json()),

  // Home Intro (Michael Leber Immobilien section on the homepage)
  getHomeIntro: () =>
    fetch(`${BASE}/api/admin/home-intro`, { headers: authHeaders() }).then(r => r.json()),

  updateHomeIntro: (data) =>
    fetch(`${BASE}/api/admin/home-intro`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data)
    }).then(r => r.json()),

  // Video Banner (homepage video section)
  getVideoBanner: () =>
    fetch(`${BASE}/api/admin/video-banner`, { headers: authHeaders() }).then(r => r.json()),

  updateVideoBanner: (formData) =>
    fetch(`${BASE}/api/admin/video-banner`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    }).then(r => r.json()),

  // Verkauf Page (text + photo)
  getVerkaufPage: () =>
    fetch(`${BASE}/api/admin/verkauf-page`, { headers: authHeaders() }).then(r => r.json()),

  updateVerkaufPage: (formData) =>
    fetch(`${BASE}/api/admin/verkauf-page`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    }).then(r => r.json()),

  // Kontakt Page (office section)
  getKontaktPage: () =>
    fetch(`${BASE}/api/admin/kontakt-page`, { headers: authHeaders() }).then(r => r.json()),

  updateKontaktPage: (formData) =>
    fetch(`${BASE}/api/admin/kontakt-page`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    }).then(r => r.json()),

  // Privacy Page (Datenschutz)
  getPrivacyPage: () =>
    fetch(`${BASE}/api/admin/privacy-page`, { headers: authHeaders() }).then(r => r.json()),

  updatePrivacyPage: (data) =>
    fetch(`${BASE}/api/admin/privacy-page`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data)
    }).then(r => r.json()),

  // Impressum Page
  getImpressumPage: () =>
    fetch(`${BASE}/api/admin/impressum-page`, { headers: authHeaders() }).then(r => r.json()),

  updateImpressumPage: (data) =>
    fetch(`${BASE}/api/admin/impressum-page`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data)
    }).then(r => r.json()),

  // Settings
  updateProfile: (data) =>
    fetch(`${BASE}/api/admin/settings/profile`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data)
    }).then(r => r.json()),

  updatePassword: (data) =>
    fetch(`${BASE}/api/admin/settings/password`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data)
    }).then(r => r.json()),

  getSiteSettings: () =>
    fetch(`${BASE}/api/admin/settings/site`, {
      headers: authHeaders()
    }).then(r => r.json()),

  updateSiteSettings: (data) =>
    fetch(`${BASE}/api/admin/settings/site`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data)
    }).then(r => r.json()),


    // NEW: Social media links
  updateSocialLinks: (data) =>
    fetch(`${BASE}/api/admin/settings/social`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data)
    }).then(r => r.json()),


  updateNewsletterBackground: (formData) =>
    fetch(`${BASE}/api/admin/settings/newsletter-bg`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    }).then(r => r.json()),

}

export default adminApi
