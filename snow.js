/**
 * Snow.js - Canvas-based snowfall animation
 * Lightweight, performant snowfall with parallax effect
 */


(function() {
    'use strict';
    
    // Configuration
    const CONFIG = {
        flakeCount: 60,           // Number of snowflakes (40-70 range for low density)
        minSize: 1.5,             // Minimum flake size in pixels
        maxSize: 4,               // Maximum flake size in pixels
        minSpeed: 10,             // Minimum fall speed (px/s)
        maxSpeed: 60,             // Maximum fall speed (px/s)
        driftAmplitude: 0.8,      // Horizontal drift amount
        driftFrequency: 0.0008,   // Drift oscillation frequency
        slowModeFactor: 0.4       // Speed multiplier when slow mode active
    };
    
    // Canvas and context
    const canvas = document.getElementById('snow');
    const ctx = canvas.getContext('2d', { alpha: true });
    
    // Animation state
    let flakes = [];
    let animationId = null;
    let lastTime = 0;
    let isVisible = true;
    let slowMode = false;
    
    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    /**
     * Snowflake class
     */
    class Snowflake {
        constructor() {
            this.reset(true);
        }
        
        reset(initial = false) {
            this.x = Math.random() * canvas.width;
            this.y = initial ? Math.random() * canvas.height : -10;
            this.size = CONFIG.minSize + Math.random() * (CONFIG.maxSize - CONFIG.minSize);
            this.baseSpeed = CONFIG.minSpeed + Math.random() * (CONFIG.maxSpeed - CONFIG.minSpeed);
            this.speed = this.baseSpeed;
            this.driftPhase = Math.random() * Math.PI * 2;
            this.opacity = 0.4 + Math.random() * 0.6;
            
            // Parallax: larger flakes fall slightly faster
            this.parallaxFactor = 0.8 + (this.size / CONFIG.maxSize) * 0.4;
        }
        
        update(deltaTime) {
            // Apply speed (with slow mode if active)
            const speedMultiplier = slowMode ? CONFIG.slowModeFactor : 1;
            const effectiveSpeed = this.speed * speedMultiplier * this.parallaxFactor;
            
            // Vertical movement
            this.y += effectiveSpeed * deltaTime / 1000;
            
            // Horizontal drift (sine wave)
            const driftOffset = Math.sin(this.driftPhase + performance.now() * CONFIG.driftFrequency) 
                * CONFIG.driftAmplitude * this.parallaxFactor;
            this.x += driftOffset * deltaTime / 1000 * 30;
            
            // Reset if off screen
            if (this.y > canvas.height + 10) {
                this.reset();
            }
            
            // Wrap horizontally
            if (this.x > canvas.width + 10) {
                this.x = -10;
            } else if (this.x < -10) {
                this.x = canvas.width + 10;
            }
        }
        
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size / 2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
            ctx.fill();
        }
    }
    
    /**
     * Initialize canvas size (respecting devicePixelRatio for sharpness)
     */
    function resizeCanvas() {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
        
        ctx.scale(dpr, dpr);
        
        // Re-initialize flakes on significant resize
        if (flakes.length > 0) {
            flakes.forEach(flake => {
                if (flake.x > canvas.width || flake.y > canvas.height) {
                    flake.reset(true);
                }
            });
        }
    }
    
    /**
     * Initialize snowflakes
     */
    function initFlakes() {
        flakes = [];
        for (let i = 0; i < CONFIG.flakeCount; i++) {
            flakes.push(new Snowflake());
        }
    }
    
    /**
     * Animation loop
     */
    function animate(currentTime) {
        if (!isVisible) {
            animationId = requestAnimationFrame(animate);
            return;
        }
        
        const deltaTime = currentTime - lastTime;
        lastTime = currentTime;
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Update and draw all flakes (batch rendering)
        flakes.forEach(flake => {
            flake.update(deltaTime);
            flake.draw();
        });
        
        animationId = requestAnimationFrame(animate);
    }
    
    /**
     * Set slow mode (called from ui.js)
     */
    function setSlowMode(enabled) {
        slowMode = enabled;
    }
    
    /**
     * Handle visibility change (pause when tab not visible)
     */
    function handleVisibilityChange() {
        isVisible = !document.hidden;
        if (isVisible) {
            lastTime = performance.now();
        }
    }
    
    /**
     * Throttled resize handler
     */
    let resizeTimeout;
    function handleResize() {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(resizeCanvas, 150);
    }
    
    /**
     * Initialize and start animation
     */
    function init() {
        if (prefersReducedMotion) {
            canvas.style.display = 'none';
            return;
        }
        
        resizeCanvas();
        initFlakes();
        
        // Start animation
        lastTime = performance.now();
        animationId = requestAnimationFrame(animate);
        
        // Event listeners
        window.addEventListener('resize', handleResize);
        document.addEventListener('visibilitychange', handleVisibilityChange);
    }
    
    /**
     * Cleanup (if needed)
     */
    function destroy() {
        if (animationId) {
            cancelAnimationFrame(animationId);
        }
        window.removeEventListener('resize', handleResize);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
    }
    
    // Expose public API
    window.SnowEffect = {
        init,
        destroy,
        setSlowMode
    };
    
    // Auto-initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();

