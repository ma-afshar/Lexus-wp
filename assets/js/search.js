(() => {
    const wrapper = document.getElementById('WPHM-search');
    const form = wrapper?.querySelector('form');
    const input = document.getElementById('WPHS-input');
    const list = document.getElementById('WPHS-results');
    if (!wrapper || !form || !input || !list) return;

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Searchable content: headings, captions, footer links and nav links.
    const sources = [
        ['#WP-slider h5', 'Slider'],
        ['#WP-header nav a', 'Menu'],
        ['#WP-shoppingtools h2, #WP-shoppingtools h3', 'Shopping tools'],
        ['#WP-limit h2, #WP-limit h3', 'Models'],
        ['#WP-color h2, #WP-color h3, #WP-color p', 'Colours'],
        ['#WP-owner h2, #WP-owner h3', 'Ownership'],
        ['#WP-discover h2, #WP-discover h3', 'Discover'],
        ['#WP-footer li', 'Footer']
    ];

    const clean = (text) => text.replace(/\s+/g, ' ').trim();
    const entries = [];
    const seen = new Set();
    sources.forEach(([selector, group]) => {
        document.querySelectorAll(selector).forEach((element) => {
            const text = clean(element.textContent);
            if (!text || seen.has(text.toLowerCase())) return;
            seen.add(text.toLowerCase());
            entries.push({ element, text, group });
        });
    });

    let matches = [];
    let activeIndex = -1;

    const escapeHtml = (value) => value.replace(/[&<>"']/g, (c) => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));

    const highlight = (text, query) => {
        const index = text.toLowerCase().indexOf(query);
        if (index < 0) return escapeHtml(text);
        return escapeHtml(text.slice(0, index))
            + '<mark>' + escapeHtml(text.slice(index, index + query.length)) + '</mark>'
            + escapeHtml(text.slice(index + query.length));
    };

    const setActive = (index) => {
        activeIndex = index;
        [...list.children].forEach((item, i) => {
            item.setAttribute('aria-selected', String(i === index));
        });
        if (index >= 0) input.setAttribute('aria-activedescendant', `WPHS-opt-${index}`);
        else input.removeAttribute('aria-activedescendant');
    };

    const closeResults = () => {
        list.hidden = true;
        input.setAttribute('aria-expanded', 'false');
        setActive(-1);
    };

    const go = (entry) => {
        closeResults();
        const target = entry.element;
        target.scrollIntoView({ behavior: motionPreference.matches ? 'auto' : 'smooth', block: 'center' });
        // Make sure scroll-reveal content is visible before it is flashed.
        target.closest('.scroll-reveal')?.classList.add('is-visible');
        target.classList.add('search-hit');
        setTimeout(() => target.classList.remove('search-hit'), 2200);
    };

    const render = (query) => {
        list.innerHTML = '';
        matches = [];
        if (!query) return closeResults();

        matches = entries.filter((entry) => entry.text.toLowerCase().includes(query)).slice(0, 8);

        if (!matches.length) {
            const empty = document.createElement('li');
            empty.className = 'is-empty';
            empty.textContent = 'No results found';
            list.appendChild(empty);
        } else {
            matches.forEach((entry, i) => {
                const item = document.createElement('li');
                item.id = `WPHS-opt-${i}`;
                item.setAttribute('role', 'option');
                item.setAttribute('aria-selected', 'false');
                item.innerHTML = `${highlight(entry.text, query)}<small>${escapeHtml(entry.group.toUpperCase())}</small>`;
                item.addEventListener('mousedown', (event) => {
                    event.preventDefault();
                    go(entry);
                });
                list.appendChild(item);
            });
        }
        list.hidden = false;
        input.setAttribute('aria-expanded', 'true');
        setActive(-1);
    };

    const open = () => {
        wrapper.classList.add('is-open');
        input.focus();
    };

    const close = () => {
        wrapper.classList.remove('is-open');
        input.value = '';
        render('');
    };

    input.addEventListener('input', () => render(input.value.trim().toLowerCase()));

    input.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            close();
            form.querySelector('button').focus();
        } else if (event.key === 'ArrowDown' && matches.length) {
            event.preventDefault();
            setActive((activeIndex + 1) % matches.length);
        } else if (event.key === 'ArrowUp' && matches.length) {
            event.preventDefault();
            setActive((activeIndex - 1 + matches.length) % matches.length);
        }
    });

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!wrapper.classList.contains('is-open')) return open();
        const query = input.value.trim().toLowerCase();
        if (!query) return close();
        if (!matches.length) render(query);
        const entry = matches[activeIndex >= 0 ? activeIndex : 0];
        if (entry) go(entry);
    });

    document.addEventListener('click', (event) => {
        if (!wrapper.contains(event.target) && wrapper.classList.contains('is-open')) close();
    });
})();
