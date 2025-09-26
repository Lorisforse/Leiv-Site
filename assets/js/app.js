// Mobile menu toggle
document.addEventListener('DOMContentLoaded', () => {
    const btn = document.querySelector('.nav__toggle');
    const menuWrap = document.querySelector('.nav__menu');
    if (!btn || !menuWrap) return;

    btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!open));
        menuWrap.classList.toggle('is-open');
    });
});
