const carPreview = document.getElementById('WPCM-car');
const colorButtons = document.querySelectorAll('#WPCM-color button[data-color]');
let colorRequest = 0;
let colorAnimation;

colorButtons.forEach((button) => {
    button.addEventListener('click', () => {
        const color = button.dataset.color;
        const request = ++colorRequest;
        if (button.getAttribute('aria-pressed') === 'true') return;
        const image = new Image();

        image.onload = () => {
            if (request !== colorRequest) return;
            if (colorAnimation) colorAnimation.cancel();
            carPreview.style.backgroundImage = `url("${image.src}")`;
            carPreview.setAttribute('aria-label', `Lexus GS F in ${color}`);

            colorButtons.forEach((colorButton) => {
                colorButton.setAttribute('aria-pressed', String(colorButton === button));
            });

            if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && carPreview.animate) {
                colorAnimation = carPreview.animate([
                    { opacity: 0.3, transform: 'translateX(12px)' },
                    { opacity: 1, transform: 'translateX(0)' }
                ], { duration: 420, easing: 'cubic-bezier(.2, .7, .3, 1)' });
            }
        };
        image.src = `assets/images/color/gsf-${color}.png`;
    });
});

window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (event) => {
    if (event.matches && colorAnimation) colorAnimation.cancel();
});
