(function () {
    const header = document.querySelector('.site-header');
    const toggle = document.querySelector('.nav__toggle');
    const menu = document.querySelector('.nav__menu');
    if (!header || !toggle || !menu) return;

    // Toggle mobile
    toggle.addEventListener('click', () => {
        const isOpen = menu.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    // Chiudi il menu quando clicchi un link (mobile UX)
    menu.addEventListener('click', (e) => {
        if (e.target.closest('a')) {
            menu.classList.remove('is-open');
            toggle.setAttribute('aria-expanded', 'false');
        }
    });

    // Stato scrolled per intensificare il vetro quando non sei in top
    const onScroll = () => {
        if (window.scrollY > 8) header.classList.add('is-scrolled');
        else header.classList.remove('is-scrolled');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // ✅ Scroll fluido con offset dinamico
    const scrollLinks = document.querySelectorAll('a[href^="#"]:not([href="#"])');
    const headerOffset = () => {
        const baseOffset = parseInt(header.dataset.anchorOffset) || 0;
        const adminBarOffset = document.body.classList.contains('admin-bar') ? 32 : 0;
        return baseOffset + adminBarOffset;
    };

    scrollLinks.forEach(link => {
        link.addEventListener('click', e => {
            const target = document.querySelector(link.getAttribute('href'));
            if (!target) return;
            e.preventDefault();

            const offset = headerOffset();
            const targetPosition = target.getBoundingClientRect().top + window.scrollY - offset;
            window.scrollTo({ top: targetPosition, behavior: 'smooth' });
        });
    });
})();
