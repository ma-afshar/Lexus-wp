(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const groups = [
        '#WPStM-title, #WPStM-option > div',
        '#WPLM-title, #WPLM-section > div',
        '#WPCM-title, #WPCM-descript, #WPCM-car, #WPCM-color',
        '#WPOM-title, #WPOM-section > div',
        '#WPDM-title, #WPDM-section > div',
        '#WPFM-header, #WPFM-menu, #WPFM-brand, #WPFM-warranty, #WPFM-help'
    ];

    if (!('IntersectionObserver' in window) || motionPreference.matches) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.08 });

    groups.forEach((selector) => {
        document.querySelectorAll(selector).forEach((element, index) => {
            element.style.setProperty('--reveal-delay', `${Math.min(index, 4) * 80}ms`);
            element.classList.add('scroll-reveal');
            observer.observe(element);
        });
    });

    const revealAll = () => {
        observer.disconnect();
        document.querySelectorAll('.scroll-reveal').forEach((element) => {
            element.classList.add('is-visible');
        });
    };

    // Keyboard navigation must never land on an invisible control.
    document.addEventListener('focusin', (event) => {
        const container = event.target.closest('.scroll-reveal');
        if (container) {
            container.classList.add('is-visible');
            observer.unobserve(container);
        }
    });

    motionPreference.addEventListener('change', (event) => {
        if (event.matches) revealAll();
    });
})();
