/**
 * Music.js - Background music controller
 * Handles YouTube iframe API for background music
 */

(function() {
    'use strict';
    
    // DOM elements
    const musicToggle = document.getElementById('music-toggle');
    const youtubePlayer = document.getElementById('youtube-player');
    
    // State
    let player = null;
    let isPlaying = false;
    let isReady = false;
    
    /**
     * Initialize YouTube iframe API
     */
    function initYouTubeAPI() {
        // Check if API is already loaded
        if (window.YT && window.YT.Player) {
            initPlayer();
            return;
        }
        
        // Load YouTube iframe API
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
        
        // Set up callback for when API is ready
        window.onYouTubeIframeAPIReady = initPlayer;
    }
    
    /**
     * Initialize YouTube player
     */
    function initPlayer() {
        player = new YT.Player('youtube-player', {
            height: '0',
            width: '0',
            videoId: 'aAkMkVFwAoo',
            playerVars: {
                autoplay: 1,
                muted: 1,
                controls: 0,
                loop: 1,
                playlist: 'aAkMkVFwAoo',
                playsinline: 1,
                modestbranding: 1,
                rel: 0,
                showinfo: 0,
                iv_load_policy: 3,
                fs: 0,
                enablejsapi: 1
            },
            events: {
                onReady: onPlayerReady,
                onStateChange: onPlayerStateChange,
                onError: onPlayerError
            }
        });
    }
    
    /**
     * Player ready callback
     */
    function onPlayerReady(event) {
        isReady = true;
        
        // Auto-play music when ready
        try {
            player.playVideo();
            
            // Unmute after a brief delay to bypass autoplay restrictions
            setTimeout(() => {
                player.unMute();
                player.setVolume(30);
            }, 300);
            
            isPlaying = true;
            updateToggleButton();
        } catch (error) {
            console.log('Autoplay blocked, user interaction required');
        }
        
        console.log('Music player ready');
    }
    
    /**
     * Player state change callback
     */
    function onPlayerStateChange(event) {
        // Loop the video when it ends
        if (event.data === YT.PlayerState.ENDED) {
            player.playVideo();
        }
        
        // Update playing state
        isPlaying = (event.data === YT.PlayerState.PLAYING);
        updateToggleButton();
    }
    
    /**
     * Player error callback
     */
    function onPlayerError(event) {
        console.error('YouTube player error:', event.data);
        // Hide music button if video can't be played
        if (musicToggle) {
            musicToggle.style.display = 'none';
        }
    }
    
    /**
     * Toggle music playback
     */
    function toggleMusic() {
        if (!isReady || !player) {
            console.warn('Player not ready yet');
            return;
        }
        
        try {
            if (isPlaying) {
                player.pauseVideo();
                isPlaying = false;
            } else {
                player.playVideo();
                isPlaying = true;
            }
            updateToggleButton();
        } catch (error) {
            console.error('Error toggling music:', error);
        }
    }
    
    /**
     * Update toggle button appearance
     */
    function updateToggleButton() {
        if (!musicToggle) return;
        
        if (isPlaying) {
            musicToggle.classList.add('playing');
            musicToggle.setAttribute('aria-label', 'Tắt nhạc nền');
        } else {
            musicToggle.classList.remove('playing');
            musicToggle.setAttribute('aria-label', 'Bật nhạc nền');
        }
    }
    
    /**
     * Initialize music controls
     */
    function init() {
        if (!musicToggle) {
            console.warn('Music toggle button not found');
            return;
        }
        
        // Add click handler
        musicToggle.addEventListener('click', toggleMusic);
        
        // Initialize YouTube API
        initYouTubeAPI();
        
        // Keyboard shortcut (M key)
        document.addEventListener('keydown', (e) => {
            if (e.key === 'm' || e.key === 'M') {
                if (!e.target.matches('input, textarea')) {
                    toggleMusic();
                }
            }
        });
        
        // Backup autoplay trigger on first user interaction
        let hasTriggeredAutoplay = false;
        const triggerAutoplay = () => {
            if (!hasTriggeredAutoplay && isReady && !isPlaying && player) {
                hasTriggeredAutoplay = true;
                try {
                    player.unMute();
                    player.setVolume(30);
                    player.playVideo();
                    isPlaying = true;
                    updateToggleButton();
                    console.log('Music started after user interaction');
                } catch (error) {
                    console.error('Failed to start music:', error);
                }
            }
        };
        
        // Listen for any user interaction to trigger music
        ['click', 'touchstart', 'keydown', 'scroll'].forEach(eventType => {
            document.addEventListener(eventType, triggerAutoplay, { once: true, passive: true });
        });
    }
    
    /**
     * Cleanup
     */
    function destroy() {
        if (player && typeof player.destroy === 'function') {
            player.destroy();
        }
        if (musicToggle) {
            musicToggle.removeEventListener('click', toggleMusic);
        }
    }
    
    // Expose public API
    window.MusicController = {
        init,
        destroy,
        toggleMusic,
        isPlaying: () => isPlaying
    };
    
    // Auto-initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();
