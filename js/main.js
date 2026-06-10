document.addEventListener('DOMContentLoaded', () => {
    const body = document.body
    const navbar = document.getElementById('navbar')
    const mainNav = document.querySelector('.main-nav')
    const mobileMenuBtn = document.getElementById('mobileMenuBtn')
    const darkModeToggle = document.getElementById('darkModeToggle')
    const backToTopBtn = document.getElementById('backToTop')
    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'))
    const revealElements = document.querySelectorAll('[data-reveal]')
    const contactForm = document.getElementById('contactForm')

    initTheme()
    initNavigation()
    initReveal()
    initModal()
    initContactForm()
    initLightbox()
    initMarqueeGallery()
    initEasterEgg()

    window.addEventListener('scroll', updateScrollUI, { passive: true })
    window.addEventListener('resize', handleResize)
    document.addEventListener('keydown', handleEscape)

    updateScrollUI()

    function initTheme() {
        const storedTheme = localStorage.getItem('darkMode')
        if (storedTheme === 'true') {
            body.classList.add('dark-mode')
        }

        if (!darkModeToggle) return

        darkModeToggle.addEventListener('click', () => {
            body.classList.toggle('dark-mode')
            localStorage.setItem('darkMode', String(body.classList.contains('dark-mode')))
        })
    }

    function initNavigation() {
        if (mobileMenuBtn && mainNav) {
            mobileMenuBtn.addEventListener('click', () => {
                const isOpen = mobileMenuBtn.classList.toggle('active')
                mainNav.classList.toggle('active', isOpen)
                body.classList.toggle('menu-open', isOpen)
                mobileMenuBtn.setAttribute('aria-expanded', String(isOpen))
            })
        }

        navLinks.forEach((link) => {
            link.addEventListener('click', () => {
                closeMobileNav()
            })
        })

        if (backToTopBtn) {
            backToTopBtn.addEventListener('click', () => {
                closeMobileNav()
            })
        }
    }

    function updateScrollUI() {
        if (navbar) {
            const wasScrolled = navbar.classList.contains('scrolled')
            if (!wasScrolled && window.scrollY > 60) {
                navbar.classList.add('scrolled')
            } else if (wasScrolled && window.scrollY <= 5) {
                navbar.classList.remove('scrolled')
            }
        }

        if (backToTopBtn) {
            backToTopBtn.classList.toggle('visible', window.scrollY > 420)
        }

        highlightCurrentSection()
    }

    function highlightCurrentSection() {
        if (!navLinks.length) return

        const sections = navLinks
            .map((link) => {
                const target = document.querySelector(link.getAttribute('href'))
                return target ? { link, target } : null
            })
            .filter(Boolean)

        if (!sections.length) return

        const offset = window.scrollY + 160
        let activeLink = sections[0].link

        sections.forEach(({ link, target }) => {
            if (offset >= target.offsetTop) {
                activeLink = link
            }
        })

        navLinks.forEach((link) => {
            link.classList.toggle('active', link === activeLink)
        })
    }

    function handleResize() {
        if (window.innerWidth > 860) {
            closeMobileNav()
        }
    }

    function closeMobileNav() {
        if (!mobileMenuBtn || !mainNav) return

        mobileMenuBtn.classList.remove('active')
        mainNav.classList.remove('active')
        body.classList.remove('menu-open')
        mobileMenuBtn.setAttribute('aria-expanded', 'false')
    }

    function initReveal() {
        if (!revealElements.length) return

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed')
                    observer.unobserve(entry.target)
                }
            })
        }, {
            threshold: 0.14,
            rootMargin: '0px 0px -40px 0px'
        })

        revealElements.forEach((element) => observer.observe(element))
    }

    function initModal() {
        const modal = document.getElementById('articleModal')
        const cards = document.querySelectorAll('.portfolio-card[data-id]')
        const articles = document.querySelectorAll('.full-article')
        const closeButtons = document.querySelectorAll('[data-close-modal], .close-modal')

        if (!modal || !cards.length) return

        cards.forEach((card) => {
            card.addEventListener('click', () => {
                const articleId = card.getAttribute('data-id')
                articles.forEach((article) => {
                    article.classList.toggle('active', article.id === articleId)
                })
                modal.classList.add('active')
                modal.setAttribute('aria-hidden', 'false')
                body.style.overflow = 'hidden'
            })
        })

        closeButtons.forEach((button) => {
            button.addEventListener('click', closeModal)
        })

        function closeModal() {
            modal.classList.remove('active')
            modal.setAttribute('aria-hidden', 'true')
            body.style.overflow = ''
        }

        modal.dataset.closeHandler = 'ready'
        window.__closeArticleModal = closeModal
    }

    function initContactForm() {
        if (!contactForm) return

        const submitButton = contactForm.querySelector('button[type="submit"]')
        const originalLabel = submitButton ? submitButton.innerHTML : ''

        contactForm.addEventListener('submit', (event) => {
            event.preventDefault()

            if (!submitButton) return

            submitButton.disabled = true
            submitButton.innerHTML = '<i class="fas fa-check"></i> 已收到，我们会尽快联系你'

            window.setTimeout(() => {
                submitButton.disabled = false
                submitButton.innerHTML = originalLabel
                contactForm.reset()
            }, 2200)
        })
    }

    function initLightbox() {
        const lightbox = document.getElementById('lightbox')
        const items = Array.from(document.querySelectorAll('.masonry-item'))

        if (!lightbox || !items.length) return

        const lightboxImage = document.getElementById('lightboxImage')
        const lightboxCurrent = document.getElementById('lightboxCurrent')
        const lightboxTotal = document.getElementById('lightboxTotal')
        const lightboxClose = document.getElementById('lightboxClose')
        const lightboxPrev = document.getElementById('lightboxPrev')
        const lightboxNext = document.getElementById('lightboxNext')
        const lightboxBackdrop = lightbox.querySelector('.lightbox-backdrop')

        let currentIndex = 0
        lightboxTotal.textContent = String(items.length)

        items.forEach((item, index) => {
            item.addEventListener('click', () => openLightbox(index))
        })

        lightboxClose.addEventListener('click', closeLightbox)
        lightboxBackdrop.addEventListener('click', closeLightbox)
        lightboxPrev.addEventListener('click', () => navigate(-1))
        lightboxNext.addEventListener('click', () => navigate(1))

        function openLightbox(index) {
            currentIndex = index
            const image = items[index].querySelector('img')
            if (!image) return

            lightboxImage.src = image.src
            lightboxImage.alt = image.alt
            lightboxCurrent.textContent = String(index + 1)
            lightbox.classList.add('active')
            body.style.overflow = 'hidden'
        }

        function closeLightbox() {
            lightbox.classList.remove('active')
            body.style.overflow = ''
        }

        function navigate(direction) {
            currentIndex = (currentIndex + direction + items.length) % items.length
            const image = items[currentIndex].querySelector('img')
            if (!image) return

            lightboxImage.src = image.src
            lightboxImage.alt = image.alt
            lightboxCurrent.textContent = String(currentIndex + 1)
        }

        window.__closeLightbox = closeLightbox
        window.__navigateLightbox = navigate
    }

    function initMarqueeGallery() {
        const marquee = document.querySelector('.gallery-marquee')
        if (!marquee) return

        const tracks = marquee.querySelectorAll('.marquee-track')
        tracks.forEach((track) => {
            const items = Array.from(track.children)
            items.forEach((item) => {
                const clone = item.cloneNode(true)
                clone.setAttribute('aria-hidden', 'true')
                track.appendChild(clone)
            })
        })

        const lightbox = document.getElementById('galleryLightbox')
        if (!lightbox) return

        const allImages = Array.from(marquee.querySelectorAll('.marquee-item:not([aria-hidden="true"]) img'))
        const lbImage = document.getElementById('glbImage')
        const lbCurrent = document.getElementById('glbCurrent')
        const lbTotal = document.getElementById('glbTotal')
        const lbClose = document.getElementById('glbClose')
        const lbPrev = document.getElementById('glbPrev')
        const lbNext = document.getElementById('glbNext')
        const lbBackdrop = lightbox.querySelector('.lightbox-backdrop')

        let currentIdx = 0
        if (lbTotal) lbTotal.textContent = String(allImages.length)

        marquee.querySelectorAll('.marquee-item').forEach((item) => {
            item.addEventListener('click', () => {
                const img = item.querySelector('img')
                if (!img) return
                const src = img.src
                const idx = allImages.findIndex((origImg) => origImg.src === src)
                openGalleryLightbox(idx >= 0 ? idx : 0)
            })
        })

        if (lbClose) lbClose.addEventListener('click', closeGalleryLightbox)
        if (lbBackdrop) lbBackdrop.addEventListener('click', closeGalleryLightbox)
        if (lbPrev) lbPrev.addEventListener('click', () => navigateGallery(-1))
        if (lbNext) lbNext.addEventListener('click', () => navigateGallery(1))

        function openGalleryLightbox(index) {
            currentIdx = index
            updateGalleryLightbox()
            lightbox.classList.add('active')
            body.style.overflow = 'hidden'
        }

        function closeGalleryLightbox() {
            lightbox.classList.remove('active')
            body.style.overflow = ''
        }

        function navigateGallery(dir) {
            currentIdx = (currentIdx + dir + allImages.length) % allImages.length
            updateGalleryLightbox()
        }

        function updateGalleryLightbox() {
            const img = allImages[currentIdx]
            if (!img || !lbImage) return
            lbImage.src = img.src
            lbImage.alt = img.alt || '课堂现场'
            if (lbCurrent) lbCurrent.textContent = String(currentIdx + 1)
        }

        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('active')) return
            if (e.key === 'ArrowLeft') navigateGallery(-1)
            if (e.key === 'ArrowRight') navigateGallery(1)
        })

        window.__closeGalleryLightbox = closeGalleryLightbox
    }

    function initEasterEgg() {
        const logoLink = document.querySelector('header .logo')
        const logoStrong = logoLink ? logoLink.querySelector('.logo-copy strong') : null
        const overlay = document.getElementById('eggOverlay')
        const particlesContainer = document.getElementById('eggParticles')
        if (!logoLink || !logoStrong || !overlay) return

        let clickCount = 0
        let clickTimer = null
        let hideTimer = null
        const REQUIRED_CLICKS = 7
        const CLICK_WINDOW = 5000

        logoLink.style.position = 'relative'

        logoLink.addEventListener('click', (e) => {
            if (!logoStrong.contains(e.target) && e.target !== logoStrong) return

            e.preventDefault()
            clickCount++

            if (clickTimer) clearTimeout(clickTimer)
            clickTimer = setTimeout(() => { 
                clickCount = 0
            }, CLICK_WINDOW)

            createClickEffect(e, logoLink, clickCount)

            if (clickCount >= REQUIRED_CLICKS) {
                clickCount = 0
                clearTimeout(clickTimer)
                showEgg()
            }
        })

        function createClickEffect(e, container, count) {
            const rect = container.getBoundingClientRect()
            const x = e.clientX - rect.left
            const y = e.clientY - rect.top

            const ripple = document.createElement('span')
            ripple.className = 'logo-click-ripple'
            ripple.style.left = x + 'px'
            ripple.style.top = y + 'px'
            ripple.style.marginLeft = '-50px'
            ripple.style.marginTop = '-50px'
            container.appendChild(ripple)
            setTimeout(() => ripple.remove(), 600)

            const glow = document.createElement('span')
            glow.className = 'logo-click-glow'
            container.appendChild(glow)
            setTimeout(() => glow.remove(), 500)

            logoStrong.classList.add('logo-click-pulse')
            setTimeout(() => logoStrong.classList.remove('logo-click-pulse'), 300)

            if (count >= 3) {
                const progress = (count / REQUIRED_CLICKS)
                const intensity = 0.1 + progress * 0.25
                logoStrong.style.textShadow = `0 0 ${8 + progress * 16}px rgba(var(--accent-rgb), ${intensity})`
                setTimeout(() => {
                    logoStrong.style.textShadow = ''
                }, 400)
            }
        }

        function showEgg() {
            if (hideTimer) { clearTimeout(hideTimer); hideTimer = null }
            if (particlesContainer) spawnParticles()
            overlay.classList.add('active')
            body.style.overflow = 'hidden'

            overlay.querySelector('.egg-backdrop').addEventListener('click', hideEgg, { once: true })
            hideTimer = setTimeout(hideEgg, 8000)
        }

        function hideEgg() {
            if (hideTimer) { clearTimeout(hideTimer); hideTimer = null }
            if (!overlay.classList.contains('active')) return
            overlay.classList.remove('active')
            body.style.overflow = ''
            if (particlesContainer) setTimeout(() => { particlesContainer.innerHTML = '' }, 800)
        }

        function spawnParticles() {
            particlesContainer.innerHTML = ''
            for (let i = 0; i < 20; i++) {
                const p = document.createElement('span')
                p.className = 'egg-particle'
                const x = 35 + Math.random() * 30
                const y = 25 + Math.random() * 20
                p.style.left = x + '%'
                p.style.top = y + '%'
                p.style.setProperty('--dx', (Math.random() - 0.5) * 80 + 'px')
                p.style.setProperty('--dy', -(30 + Math.random() * 60) + 'px')
                p.style.setProperty('--dur', (3 + Math.random() * 2) + 's')
                p.style.setProperty('--delay', (Math.random() * 1.5) + 's')
                p.style.width = (2 + Math.random() * 2) + 'px'
                p.style.height = p.style.width
                particlesContainer.appendChild(p)
            }
        }

        window.__hideEgg = hideEgg
    }

    function handleEscape(event) {
        if (event.key !== 'Escape') return

        closeMobileNav()

        if (window.__closeArticleModal) {
            window.__closeArticleModal()
        }

        if (window.__closeLightbox) {
            window.__closeLightbox()
        }

        if (window.__closeGalleryLightbox) {
            window.__closeGalleryLightbox()
        }

        if (window.__hideEgg) {
            window.__hideEgg()
        }
    }
})
