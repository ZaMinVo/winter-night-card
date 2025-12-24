/**
 * UI.js - User interaction handlers
 * Handles click and keyboard interactions
 */

(function() {
    'use strict';
    
    // DOM elements
    const card = document.getElementById('winter-card');
    const lightsOverlay = document.getElementById('lights-overlay');
    const cardCover = document.getElementById('card-cover');
    const cardContent = document.getElementById('card-content');
    const revealLines = document.querySelectorAll('.reveal-line');
    
    // State
    let cardOpened = false;
    let lightsActivated = false;
    let hasInteracted = false;
    
    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    /**
     * Open the card to reveal content
     */
    function openCard() {
        if (cardOpened) return;
        
        cardOpened = true;
        hasInteracted = true;
        
        // Hide cover
        if (cardCover) {
            cardCover.classList.add('hidden');
        }
        
        // Show content
        if (cardContent) {
            setTimeout(() => {
                cardContent.classList.add('visible');
            }, 300);
        }
        
        // Mark card as opened
        card.classList.add('opened');
        card.setAttribute('aria-label', 'Christmas card opened');

        revealGreetingLines();

        // Activate lights effect
        setTimeout(() => {
            activateLightsEffect();
        }, 2000);
    }
    
    /**
     * Activate lights and slow snow effect
     */
    function activateLightsEffect() {
        if (lightsActivated) return;
        
        lightsActivated = true;
        
        // Add visible class to lights overlay
        lightsOverlay.classList.add('visible');
        
        // Slow down snow (if SnowEffect is available)
        if (window.SnowEffect && typeof window.SnowEffect.setSlowMode === 'function') {
            window.SnowEffect.setSlowMode(true);
        }
        
        // Optional: Add subtle feedback to card
        card.style.transition = 'all 600ms ease';
    }
    
    /**
     * Handle click on card
     */
    function handleClick(event) {
        if (!cardOpened) {
            openCard();
        }
    }
    
    /**
     * Handle keyboard interaction (Space or Enter)
     */
    function handleKeydown(event) {
        if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            if (!cardOpened) {
                openCard();
            }
        }
    }
    
    // Text scrolling removed; gentle fade-in for lines

    function revealGreetingLines() {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const baseDelay = 400;
        const stepDelay = 220;
        revealLines.forEach((line, index) => {
            if (prefersReducedMotion) {
                line.classList.add('is-visible');
                return;
            }
            setTimeout(() => {
                line.classList.add('is-visible');
            }, baseDelay + index * stepDelay);
        });
    }
    
    /**
     * Initialize touch handling for mobile
     */
    function initTouchHandling() {
        let touchStartY = 0;
        
        card.addEventListener('touchstart', (e) => {
            touchStartY = e.touches[0].clientY;
        }, { passive: true });
        
        card.addEventListener('touchend', (e) => {
            const touchEndY = e.changedTouches[0].clientY;
            const deltaY = Math.abs(touchEndY - touchStartY);
            
            // If it's a tap (minimal movement), open card
            if (deltaY < 10 && !cardOpened) {
                openCard();
            }
        }, { passive: true });
    }
    
    /**
     * Handle auto-hide hint after timeout
     */
    function initHintTimeout() {
        // No longer needed as hint is removed
    }
    
    /**
     * Add accessible focus indicators
     */
    function initAccessibility() {
        // Announce to screen readers when card opens
        card.addEventListener('click', () => {
            if (cardOpened && !lightsActivated) {
                const announcement = document.createElement('div');
                announcement.setAttribute('role', 'status');
                announcement.setAttribute('aria-live', 'polite');
                announcement.className = 'sr-only';
                announcement.textContent = 'Thiệp Giáng sinh đã mở, lời chúc đang hiển thị';
                document.body.appendChild(announcement);
                
                setTimeout(() => {
                    document.body.removeChild(announcement);
                }, 1000);
            }
        }, { once: true });
    }
    
    /**
     * Initialize all UI interactions
     */
    function init() {
        // Click and keyboard events
        if (card) {
            card.addEventListener('click', handleClick);
            card.addEventListener('keydown', handleKeydown);
        }
        
        // Touch handling for mobile
        initTouchHandling();
        
        // Accessibility enhancements
        initAccessibility();
        
        // Handle reduced motion preference
        if (prefersReducedMotion && cardContent) {
            // For reduced motion, show content immediately without animation
            cardCover.style.display = 'none';
            cardContent.style.opacity = '1';
            cardContent.style.transform = 'none';
            cardContent.classList.add('visible');
            revealLines.forEach(line => {
                line.classList.add('is-visible');
            });
            cardOpened = true;
        }
        
        // Log initialization (can be removed in production)
        if (process.env.NODE_ENV !== 'production') {
            console.log('UI interactions initialized');
        }
    }
    
    /**
     * Cleanup (if needed)
     */
    function destroy() {
        if (card) {
            card.removeEventListener('click', handleClick);
            card.removeEventListener('keydown', handleKeydown);
        }
    }
    
    // Expose public API
    window.UIController = {
        init,
        destroy,
        activateLightsEffect
    };
    
    // Auto-initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();
