document.addEventListener('DOMContentLoaded', function() {
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const mobileNav = document.querySelector('.mobile-nav');
    const header = document.querySelector('header');

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            mobileNav.classList.toggle('active');
            this.classList.toggle('active');
        });
    }

    document.querySelectorAll('.mobile-nav a').forEach(link => {
        link.addEventListener('click', () => {
            mobileNav.classList.remove('active');
            mobileMenuBtn.classList.remove('active');
        });
    });

    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    const scrollTopBtn = document.getElementById('scrollTop');
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 500) {
            scrollTopBtn.classList.add('visible');
        } else {
            scrollTopBtn.classList.remove('visible');
        }
    });

    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    const fadeElements = document.querySelectorAll('.fade-in');
    
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const fadeObserver = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    fadeElements.forEach(element => {
        fadeObserver.observe(element);
    });

    const testimonialsTrack = document.getElementById('testimonials-track');
    const prevBtn = document.getElementById('testimonial-prev');
    const nextBtn = document.getElementById('testimonial-next');
    let testimonialIndex = 0;

    if (testimonialsTrack && prevBtn && nextBtn) {
        const testimonialCards = testimonialsTrack.querySelectorAll('.testimonial-card');
        const totalCards = testimonialCards.length;
        
        function getCardsPerView() {
            if (window.innerWidth < 768) return 1;
            if (window.innerWidth < 1024) return 2;
            return 2;
        }

        function updateSlider() {
            const cardsPerView = getCardsPerView();
            const cardWidth = testimonialCards[0].offsetWidth + 30;
            const maxIndex = Math.max(0, totalCards - cardsPerView);
            
            if (testimonialIndex > maxIndex) testimonialIndex = maxIndex;
            if (testimonialIndex < 0) testimonialIndex = 0;
            
            testimonialsTrack.style.transform = `translateX(-${testimonialIndex * cardWidth}px)`;
        }

        prevBtn.addEventListener('click', function() {
            testimonialIndex--;
            if (testimonialIndex < 0) testimonialIndex = 0;
            updateSlider();
        });

        nextBtn.addEventListener('click', function() {
            const cardsPerView = getCardsPerView();
            const maxIndex = Math.max(0, totalCards - cardsPerView);
            testimonialIndex++;
            if (testimonialIndex > maxIndex) testimonialIndex = maxIndex;
            updateSlider();
        });

        window.addEventListener('resize', updateSlider);
    }

    const compareContainers = document.querySelectorAll('.compare-container');
    compareContainers.forEach(container => {
        const range = container.querySelector('.compare-range');
        const after = container.querySelector('.compare-after');
        const set = v => { after.style.width = v + '%'; };
        if (range && after) {
            set(range.value);
            range.addEventListener('input', e => set(e.target.value));
        }
    });

    const compareWrappers = document.querySelectorAll('.compare-wrapper');
    compareWrappers.forEach(compareWrapper => {
        const range = compareWrapper.querySelector('.compare-range');
        const after = compareWrapper.querySelector('.compare-after');
        const setWidth = v => {
            after.style.width = v + '%';
            compareWrapper.style.setProperty('--split', v + '%');
        };
        if (range && after) {
            setWidth(range.value);
            range.addEventListener('input', e => setWidth(e.target.value));
        }
        const calcPercent = x => {
            const rect = compareWrapper.getBoundingClientRect();
            const pct = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
            return Math.round(pct * 100);
        };
        const onPointer = (e) => {
            const clientX = e.clientX ?? (e.touches && e.touches[0].clientX);
            if (clientX != null) {
                const pct = calcPercent(clientX);
                if (range) range.value = pct;
                setWidth(pct);
            }
        };
        // Pointer events
        compareWrapper.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            onPointer(e);
            const move = (ev) => onPointer(ev);
            const up = () => {
                window.removeEventListener('pointermove', move);
                window.removeEventListener('pointerup', up);
            };
            window.addEventListener('pointermove', move);
            window.addEventListener('pointerup', up);
        });
        // Mouse/touch fallback
        compareWrapper.addEventListener('mousedown', (e) => {
            e.preventDefault();
            onPointer(e);
            const move = (ev) => onPointer(ev);
            const up = () => {
                window.removeEventListener('mousemove', move);
                window.removeEventListener('mouseup', up);
            };
            window.addEventListener('mousemove', move);
            window.addEventListener('mouseup', up);
        });
        compareWrapper.addEventListener('touchstart', (e) => {
            onPointer(e);
            const move = (ev) => onPointer(ev);
            const end = () => {
                window.removeEventListener('touchmove', move);
                window.removeEventListener('touchend', end);
            };
            window.addEventListener('touchmove', move, { passive: true });
            window.addEventListener('touchend', end);
        }, { passive: true });
    });

    const counters = document.querySelectorAll('.count');
    const speed = 1200;
    function animateCount(el) {
        const target = +el.getAttribute('data-target');
        const startTime = performance.now();
        function update(now) {
            const progress = Math.min((now - startTime) / speed, 1);
            const value = Math.floor(progress * target);
            el.textContent = value.toString();
            if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
    }
    if (counters.length) {
        const obs = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCount(entry.target);
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.4 });
        counters.forEach(c => obs.observe(c));
    }

    const filterTabs = document.querySelectorAll('.filter-tab, .filter-tab-modern');
    const blogCards = document.querySelectorAll('.blog-list-card, .blog-card-horizontal');

    filterTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            filterTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            const filter = this.dataset.filter;
            
            blogCards.forEach(card => {
                if (filter === 'all' || card.dataset.category === filter) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    // Handle form feedback status from URL
    const urlParams = new URLSearchParams(window.location.search);
    const status = urlParams.get('status');
    
    if (status === 'success') {
        alert('Thank you! Your quote request has been sent successfully. We will get back to you shortly.');
        // Clean up URL
        window.history.replaceState({}, document.title, window.location.pathname);
    } else if (status === 'error') {
        alert('Sorry, something went wrong. Please try again later or contact us directly.');
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    // Update file upload text
    const imageUpload = document.getElementById('imageUpload');
    const fileCountText = document.getElementById('file-count');
    if (imageUpload && fileCountText) {
        imageUpload.addEventListener('change', function() {
            const count = this.files.length;
            if (count > 0) {
                fileCountText.textContent = `${count} image${count > 1 ? 's' : ''} selected`;
                fileCountText.style.color = '#000080';
                fileCountText.style.fontWeight = '600';
            } else {
                fileCountText.textContent = 'You can upload at least 3 images at once';
                fileCountText.style.color = '';
                fileCountText.style.fontWeight = '';
            }
        });
    }

    const contactForms = document.querySelectorAll('.contact-form');
    
    contactForms.forEach(form => {
        // Only prevent default if it's NOT the quote form (which we want to submit to PHP)
        if (form.id !== 'quoteForm') {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                alert('Thank you for your message! We will get back to you soon.');
                form.reset();
            });
        }
    });

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });
});

function shareOnFacebook() {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank', 'width=600,height=400');
}

function shareOnTwitter() {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(document.title);
    window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, '_blank', 'width=600,height=400');
}

function copyLink() {
    navigator.clipboard.writeText(window.location.href).then(() => {
        alert('Link copied to clipboard!');
    }).catch(err => {
        const textArea = document.createElement('textarea');
        textArea.value = window.location.href;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        alert('Link copied to clipboard!');
    });
}
