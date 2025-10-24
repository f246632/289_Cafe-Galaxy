/**
 * Cafe Galaxy - Gallery & Lightbox
 * Beautiful image gallery with lightbox functionality
 */

(function() {
    'use strict';

    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');

    let currentImageIndex = 0;
    const images = Array.from(galleryItems).map(item => item.getAttribute('data-image'));

    // ===================================
    // Open Lightbox
    // ===================================
    galleryItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            openLightbox(index);
        });

        // Keyboard accessibility
        item.setAttribute('tabindex', '0');
        item.setAttribute('role', 'button');
        item.setAttribute('aria-label', `Bild ${index + 1} in Lightbox öffnen`);

        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox(index);
            }
        });
    });

    function openLightbox(index) {
        currentImageIndex = index;
        lightboxImage.src = images[index];
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scrolling

        // Focus management for accessibility
        lightboxClose.focus();

        // Announce to screen readers
        const announcement = document.createElement('div');
        announcement.setAttribute('role', 'status');
        announcement.setAttribute('aria-live', 'polite');
        announcement.className = 'sr-only';
        announcement.textContent = `Lightbox geöffnet. Bild ${index + 1} von ${images.length}`;
        document.body.appendChild(announcement);

        setTimeout(() => announcement.remove(), 1000);
    }

    // ===================================
    // Close Lightbox
    // ===================================
    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = ''; // Re-enable scrolling

        // Return focus to the gallery item
        galleryItems[currentImageIndex].focus();
    }

    lightboxClose.addEventListener('click', closeLightbox);

    // Close on background click
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // ===================================
    // Navigation
    // ===================================
    function showNextImage() {
        currentImageIndex = (currentImageIndex + 1) % images.length;
        lightboxImage.src = images[currentImageIndex];
        announceImageChange();
    }

    function showPrevImage() {
        currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
        lightboxImage.src = images[currentImageIndex];
        announceImageChange();
    }

    function announceImageChange() {
        const announcement = document.createElement('div');
        announcement.setAttribute('role', 'status');
        announcement.setAttribute('aria-live', 'polite');
        announcement.className = 'sr-only';
        announcement.textContent = `Bild ${currentImageIndex + 1} von ${images.length}`;
        document.body.appendChild(announcement);

        setTimeout(() => announcement.remove(), 1000);
    }

    lightboxNext.addEventListener('click', (e) => {
        e.stopPropagation();
        showNextImage();
    });

    lightboxPrev.addEventListener('click', (e) => {
        e.stopPropagation();
        showPrevImage();
    });

    // ===================================
    // Keyboard Navigation
    // ===================================
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;

        switch(e.key) {
            case 'Escape':
                closeLightbox();
                break;
            case 'ArrowRight':
                showNextImage();
                break;
            case 'ArrowLeft':
                showPrevImage();
                break;
        }
    });

    // ===================================
    // Touch Gestures for Mobile
    // ===================================
    let touchStartX = 0;
    let touchEndX = 0;

    lightbox.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Swipe left - next image
                showNextImage();
            } else {
                // Swipe right - previous image
                showPrevImage();
            }
        }
    }

    // ===================================
    // Preload Adjacent Images
    // ===================================
    function preloadAdjacentImages() {
        const nextIndex = (currentImageIndex + 1) % images.length;
        const prevIndex = (currentImageIndex - 1 + images.length) % images.length;

        const preloadNext = new Image();
        preloadNext.src = images[nextIndex];

        const preloadPrev = new Image();
        preloadPrev.src = images[prevIndex];
    }

    // Preload images when lightbox opens
    lightbox.addEventListener('transitionend', () => {
        if (lightbox.classList.contains('active')) {
            preloadAdjacentImages();
        }
    });

    // ===================================
    // Gallery Item Hover Effects
    // ===================================
    galleryItems.forEach(item => {
        const img = item.querySelector('img');

        item.addEventListener('mouseenter', () => {
            // Add subtle zoom effect (handled by CSS)
        });

        item.addEventListener('mouseleave', () => {
            // Reset (handled by CSS)
        });
    });

    // ===================================
    // Lazy Loading for Gallery Images
    // ===================================
    const galleryObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target.querySelector('img');
                if (img && img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                }
                galleryObserver.unobserve(entry.target);
            }
        });
    }, {
        rootMargin: '50px'
    });

    galleryItems.forEach(item => {
        galleryObserver.observe(item);
    });

    // ===================================
    // Image Loading Animation
    // ===================================
    lightboxImage.addEventListener('load', () => {
        lightboxImage.style.opacity = '0';
        setTimeout(() => {
            lightboxImage.style.transition = 'opacity 0.3s ease';
            lightboxImage.style.opacity = '1';
        }, 10);
    });

    // ===================================
    // Screen Reader Only Class
    // ===================================
    const style = document.createElement('style');
    style.textContent = `
        .sr-only {
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            border-width: 0;
        }
    `;
    document.head.appendChild(style);

    // ===================================
    // Gallery Analytics
    // ===================================
    function trackGalleryEvent(action, label) {
        // In production, integrate with analytics:
        // gtag('event', action, {
        //     'event_category': 'Gallery',
        //     'event_label': label
        // });
        console.log(`Gallery Event: ${action} - ${label}`);
    }

    galleryItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            trackGalleryEvent('Image View', `Image ${index + 1}`);
        });
    });

    // ===================================
    // Initialization
    // ===================================
    console.log(`%c📸 Gallery initialized with ${images.length} images`, 'color: #d4af37; font-weight: bold;');

})();
