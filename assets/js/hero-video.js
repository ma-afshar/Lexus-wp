(() => {
    const carousel = document.getElementById('carouselExampleCaptions');
    const video = carousel?.querySelector('video');
    const toggle = carousel?.querySelector('.carousel-video-toggle');
    if (!video || !toggle) return;

    const slide = video.closest('.carousel-item');
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let inView = true;
    let transitioning = false;
    let userPaused = false;
    let userStarted = false;

    // Set the playback property as well as the HTML attribute for autoplay.
    video.muted = true;

    const shouldPlay = () => slide.classList.contains('active') && !transitioning
        && inView && !document.hidden && !userPaused
        && (!motionPreference.matches || userStarted);

    const syncPlayback = () => {
        if (!shouldPlay()) {
            video.pause();
            return;
        }

        const playback = video.play();
        if (playback) {
            playback.then(() => {
                if (!shouldPlay()) video.pause();
            }).catch(() => {
                // Autoplay may be blocked; the poster and play button remain usable.
            });
        }
    };

    const updateToggle = () => {
        const label = video.paused ? 'Play video' : 'Pause video';
        toggle.textContent = label;
        toggle.setAttribute('aria-label', label);
    };

    toggle.addEventListener('click', () => {
        userPaused = !video.paused;
        userStarted = !userPaused;
        syncPlayback();
    });

    video.addEventListener('play', updateToggle);
    video.addEventListener('pause', updateToggle);
    document.addEventListener('visibilitychange', syncPlayback);
    motionPreference.addEventListener('change', () => {
        userStarted = false;
        syncPlayback();
    });

    if (window.jQuery) {
        window.jQuery(carousel).on('slide.bs.carousel', () => {
            transitioning = true;
            syncPlayback();
        }).on('slid.bs.carousel', () => {
            transitioning = false;
            syncPlayback();
        });
    }

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            syncPlayback();
        }, { threshold: 0 });
        observer.observe(carousel);
    }

    syncPlayback();
})();
