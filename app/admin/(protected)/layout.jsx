'use client'

import dynamic from 'next/dynamic'

// The admin shell is rendered in the browser only. Auth (adminToken) and the
// cached dashboard stats live in localStorage, which the server can't read.
// Server-rendering it meant the first paint on every refresh was a
// "Loading..." gate. Client-only, the first paint is the real dashboard.
// Until the JS runs, only the plain admin background color shows (no text,
// no spinner).
const AdminLayout = dynamic(() => import('../../components/admin/adminLayouts'), {
  ssr: false,
  loading: () => <div style={{ minHeight: '100vh', background: '#0f1623' }} />,
})

export default function Layout({ children }) {
  return <AdminLayout>{children}</AdminLayout>
}
