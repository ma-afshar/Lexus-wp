(() => {
    const carousel = document.getElementById('carouselExampleCaptions');
    const section = document.getElementById('WP-slider');
    if (!carousel || !section || !window.jQuery) return;

    const defaultInterval = Number(carousel.dataset.interval) || 5000;
    const intervalOf = (item) => Number(item?.dataset.interval) || defaultInterval;
    const setDuration = (item) => {
        section.style.setProperty('--slide-duration', `${intervalOf(item)}ms`);
    };

    // First slide (the video) has its own longer interval.
    setDuration(carousel.querySelector('.carousel-item.active'));

    // Set the duration before Bootstrap marks the new indicator active,
    // so the fill animation starts with the right length.
    window.jQuery(carousel).on('slide.bs.carousel', (event) => {
        setDuration(event.relatedTarget);
    });
})();
