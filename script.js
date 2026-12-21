
(() => {
    'use strict';

    const root = document.documentElement;

    const themeButton = document.getElementById('theme-toggle');
    const printButton = document.getElementById('print-resume');
    const copyButton = document.getElementById('copy-email');
    const controls = document.querySelector('.project-controls');

    const filterButtons = [
        ...document.querySelectorAll('.filter-button')
    ];

    const projects = [
        ...document.querySelectorAll('.project-card')
    ];

    const details = [
        ...document.querySelectorAll('.experience-card')
    ];

    const nav = [
        ...document.querySelectorAll('.nav-links a')
    ];


    /* =========================================
       ENABLE INTERACTIVE CONTROLS
    ========================================= */

    [themeButton, printButton, copyButton, controls]
        .forEach(el => {
            if (el) el.hidden = false;
        });


    /* =========================================
       DARK / LIGHT THEME
    ========================================= */

    function applyTheme(theme) {

        root.dataset.theme = theme;

        const dark = theme === 'dark';

        themeButton.setAttribute(
            'aria-label',
            dark
                ? 'Switch to light theme'
                : 'Switch to dark theme'
        );

        themeButton.querySelector('.theme-label')
            .textContent = dark ? 'Light' : 'Dark';

        document.querySelector('meta[name="theme-color"]')
            .content = dark ? '#0b1220' : '#f6f7fb';
    }

    let storedTheme;

    try {
        storedTheme = localStorage.getItem(
            'rohith-portfolio-theme'
        );
    } catch (_) {}

    applyTheme(
        storedTheme === 'dark' ? 'dark' : 'light'
    );

    themeButton.addEventListener('click', () => {

        const next =
            root.dataset.theme === 'dark'
                ? 'light'
                : 'dark';

        applyTheme(next);

        try {
            localStorage.setItem(
                'rohith-portfolio-theme',
                next
            );
        } catch (_) {}
    });


    /* =========================================
       INTERACTIVE PROJECT FILTERING
    ========================================= */

    function filterProjects(filter) {

        filterButtons.forEach(button => {

            button.setAttribute(
                'aria-pressed',
                String(button.dataset.filter === filter)
            );

        });

        let visible = 0;

        projects.forEach(project => {

            project.hidden =
                filter !== 'all' &&
                project.dataset.category !== filter;

            if (!project.hidden) {
                visible += 1;
            }

        });

        document.getElementById('project-count')
            .textContent =
                visible +
                (visible === 1 ? ' project' : ' projects');
    }

    filterButtons.forEach(button => {

        button.addEventListener('click', () => {

            filterProjects(button.dataset.filter);

        });

    });


    /* =========================================
       ACTIVE NAVIGATION ON SCROLL
    ========================================= */

    if ('IntersectionObserver' in window) {

        const sections = nav
            .map(link =>
                document.getElementById(link.hash.slice(1))
            )
            .filter(Boolean);

        const seen = new Set();

        const observer = new IntersectionObserver(
            entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {
                        seen.add(entry.target);
                    } else {
                        seen.delete(entry.target);
                    }

                });

                const current = sections.find(section =>
                    seen.has(section)
                );

                if (!current) return;

                nav.forEach(link => {

                    const active =
                        link.hash === '#' + current.id;

                    link.classList.toggle(
                        'active',
                        active
                    );

                    if (active) {

                        link.setAttribute(
                            'aria-current',
                            'location'
                        );

                    } else {

                        link.removeAttribute(
                            'aria-current'
                        );

                    }

                });

            },

            {
                rootMargin: '-12% 0px -62% 0px'
            }
        );

        sections.forEach(section =>
            observer.observe(section)
        );
    }


    /* =========================================
       PROFILE IMAGE FALLBACK
    ========================================= */

    const portrait = document.querySelector(
        '.portrait-frame img'
    );

    if (portrait) {

        const fallback = () => {
            portrait.hidden = true;
        };

        portrait.addEventListener('error', fallback);

        if (
            portrait.complete &&
            !portrait.naturalWidth
        ) {
            fallback();
        }
    }


    /* =========================================
       COPY EMAIL ADDRESS
    ========================================= */

    copyButton.addEventListener('click', async () => {

        const status = document.getElementById(
            'copy-status'
        );

        try {

            if (!navigator.clipboard) {
                throw new Error(
                    'Clipboard unavailable'
                );
            }

            await navigator.clipboard.writeText(
                'rohith.sfdc02@gmail.com'
            );

            status.textContent = 'Email copied.';

        } catch (_) {

            status.textContent =
                'Select the email address above to copy it.';

        }

    });


    /* =========================================
       PRINT / SAVE PORTFOLIO AS PDF
    ========================================= */

    let printState = null;

    window.addEventListener('beforeprint', () => {

        printState = {

            details: details.map(el => el.open),

            projects: projects.map(el => el.hidden)

        };

        details.forEach(el => {
            el.open = true;
        });

        projects.forEach(el => {
            el.hidden = false;
        });

    });

    window.addEventListener('afterprint', () => {

        if (!printState) return;

        details.forEach((el, i) => {

            el.open = printState.details[i];

        });

        projects.forEach((el, i) => {

            el.hidden = printState.projects[i];

        });

        printState = null;

    });

    printButton.addEventListener('click', () => {

        window.print();

    });


    /* =========================================
       DYNAMIC COPYRIGHT YEAR
    ========================================= */

    document.getElementById('year').textContent =
        String(new Date().getFullYear());

})();
