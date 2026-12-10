import Script from 'next/script'

export const metadata = {
  title: 'michaelleber',
  description: 'Michael Leber Immobilien',
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* GOOGLE FONTS — one combined request instead of three */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Poppins:wght@100;200;300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />

        {/* CSS FILES
            Removed (nothing in the app uses them; they only delayed first paint):
            bootstrap-select, switcher, revolution navigation.css */}
        <link rel="stylesheet" href="/assets/css/bootstrap.min.css" />
        <link rel="stylesheet" href="/assets/css/fontawesome/css/font-awesome.min.css" />
        <link rel="stylesheet" href="/assets/css/flaticon.min.css" />
        <link rel="stylesheet" href="/assets/css/animate.min.css" />
        <link rel="stylesheet" href="/assets/css/owl.carousel.min.css" />
        <link rel="stylesheet" href="/assets/css/magnific-popup.min.css" />
        <link rel="stylesheet" href="/assets/css/loader.min.css" />
        <link rel="stylesheet" href="/assets/css/style.css" />
        <link rel="stylesheet" href="/assets/css/custom.css" />
        <link rel="stylesheet" href="/assets/css/skin/skin-1.css" />
        {/* settings.css still styles the .rev_slider_wrapper container on the property detail page */}
        <link rel="stylesheet" href="/assets/plugins/revolution/revolution/css/settings.css" />
        <link rel="stylesheet" href="/assets/css/responsive.css" />
      </head>
      <body id="bg" suppressHydrationWarning>
        {children}

        {/* JAVASCRIPT FILES
            Only the jQuery plugins the React pages actually call are loaded:
              owlCarousel  → /unternehmen, /immobilien/[id]
              isotope + imagesLoaded, magnificPopup, scrolla → /immobilien/[id]
            Those pages retry until the plugin is present, so the plugins load
            lazily (after the page is interactive) and never compete with the
            home page's first paint.

            Removed: popper, bootstrap.js, bootstrap-select, touchspin,
            waypoints, counterup, waypoints-sticky, custom.js, shortcode.js,
            switcher.js and the Revolution Slider bundle. All of it is unused
            by the React code. custom.js and shortcode.js also caused bugs: their
            jQuery click handlers (scroll-to-top, menus) fought the React
            handlers, and they threw "bootstrap is not defined" / ".tooltip is
            not a function" whenever the browser ran them before bootstrap.js.
            Script load order varies between browsers, so this was a cross-browser
            source of broken clicks. */}
        <Script src="/assets/js/jquery-3.6.1.min.js" strategy="beforeInteractive" />
        <Script src="/assets/js/owl.carousel.min.js" strategy="lazyOnload" />
        <Script src="/assets/js/magnific-popup.min.js" strategy="lazyOnload" />
        <Script src="/assets/js/imagesloaded.pkgd.min.js" strategy="lazyOnload" />
        <Script src="/assets/js/isotope.pkgd.min.js" strategy="lazyOnload" />
        <Script src="/assets/js/scrolla.min.js" strategy="lazyOnload" />
      </body>
    </html>
  )
}
