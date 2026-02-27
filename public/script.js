document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const passwordInput = document.getElementById('password');
    const errorMessage = document.getElementById('error-message');
    const loginScreen = document.getElementById('login-screen');
    const videoScreen = document.getElementById('video-screen');

    const videoContainer = document.getElementById('video-container');
    const video = document.getElementById('trailer-video');
    const overlay = document.getElementById('video-overlay');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const password = passwordInput.value.trim();

        errorMessage.classList.add('hidden');
        errorMessage.textContent = '';

        if (!password) {
            errorMessage.textContent = 'Please enter an access code.';
            errorMessage.classList.remove('hidden');
            return;
        }

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ password })
            });

            const data = await response.json();

            if (response.ok && data.success) {
                // Success! Transition to video screen
                transitionToVideo();
            } else {
                // Show error
                errorMessage.textContent = data.message || 'Access denied.';
                errorMessage.classList.remove('hidden');
            }
        } catch (err) {
            console.error("Login Error:", err);
            errorMessage.textContent = 'An error occurred connecting to the server.';
            errorMessage.classList.remove('hidden');
        }
    });

    function transitionToVideo() {
        loginScreen.classList.remove('active');

        // Wait for fade out
        setTimeout(() => {
            loginScreen.classList.add('hidden');
            videoScreen.classList.remove('hidden');

            // Small delay to allow display to apply before fading in
            setTimeout(() => {
                videoScreen.classList.add('active');
            }, 50);
        }, 1000);
    }

    // Video Player Logic
    overlay.addEventListener('click', async () => {
        // Request Fullscreen
        try {
            if (videoContainer.requestFullscreen) {
                await videoContainer.requestFullscreen();
            } else if (videoContainer.webkitRequestFullscreen) { /* Safari */
                await videoContainer.webkitRequestFullscreen();
            } else if (videoContainer.msRequestFullscreen) { /* IE11 */
                await videoContainer.msRequestFullscreen();
            }
        } catch (err) {
            console.warn("Fullscreen request failed:", err);
            // We can still try to play even if fullscreen fails
        }

        // Hide overlay and play video
        overlay.classList.add('fade-out');
        video.play();
    });

    // In case the video finishes, maybe show the overlay again, or just leave it blank
    video.addEventListener('ended', () => {
        if (document.fullscreenElement) {
            document.exitFullscreen().catch(err => console.warn(err));
        }
    });

    // Handle exiting fullscreen via ESC key
    document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement && !video.paused) {
            // Un-comment the line below if we want to pause when exiting fullscreen
            // video.pause(); 
            // overlay.classList.remove('fade-out');
        }
    });
});
