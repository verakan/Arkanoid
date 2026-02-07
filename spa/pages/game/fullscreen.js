// pages/game/fullscreen.js
let fullscreenOverlay = null;

function toggleFullscreen() {
    const canvas = document.getElementById('gameCanvas');
    if (!canvas) return;
    
    if (!game.fullscreen) {
        // Входим в полный экран
        if (canvas.requestFullscreen) {
            canvas.requestFullscreen();
        } else if (canvas.webkitRequestFullscreen) {
            canvas.webkitRequestFullscreen();
        } else if (canvas.msRequestFullscreen) {
            canvas.msRequestFullscreen();
        }
        game.fullscreen = true;
    } else {
        // Выходим из полного экрана
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
        game.fullscreen = false;
    }
    
    // Перерисовываем игру
    if (window.drawGame) {
        setTimeout(() => window.drawGame(), 100);
    }
}

function setupFullscreenListeners() {
    // Обработчики изменения состояния полного экрана
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('msfullscreenchange', handleFullscreenChange);
}

function handleFullscreenChange() {
    const isFullscreen = !!(document.fullscreenElement || 
                          document.webkitFullscreenElement || 
                          document.msFullscreenElement);
    
    game.fullscreen = isFullscreen;
    
    // Перерисовываем игру при изменении состояния
    if (window.drawGame) {
        setTimeout(() => window.drawGame(), 100);
    }
    
    // Обновляем кнопку полного экрана
    updateFullscreenButton();
}

function updateFullscreenButton() {
    const fullscreenBtn = document.getElementById('fullscreenBtn');
    if (fullscreenBtn) {
        if (game.fullscreen) {
            fullscreenBtn.innerHTML = '<span>📺</span> Обычный экран';
        } else {
            fullscreenBtn.innerHTML = '<span>📺</span> Полный экран';
        }
    }
}

