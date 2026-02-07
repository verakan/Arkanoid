// UI элементы и управление с поддержкой полного экрана

function setupControls() {
    console.log("Setting up controls...");
    
    // Обработка нажатий клавиш
    document.addEventListener('keydown', (e) => {
        game.keys[e.key] = true;
        
        // Space для старта/паузы
        if (e.key === ' ') {
            e.preventDefault();
            if (!game.isRunning) {
                startGame();
            } else {
                togglePause();
            }
        }
        
        // R для сброса
        if (e.key === 'r' || e.key === 'R') {
            resetGame();
        }
        
        // F для полного экрана
        if (e.key === 'f' || e.key === 'F') {
            toggleFullscreen();
        }
    });
    
    document.addEventListener('keyup', (e) => {
        game.keys[e.key] = false;
    });
    
    // Обработка мыши/тача для управления платформой
    game.canvas.addEventListener('mousemove', (e) => {
        if (!game.isRunning) return;
        
        const rect = game.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        game.platform.x = x - game.platform.width / 2;
        
        // Ограничение движения
        if (game.platform.x < 0) {
            game.platform.x = 0;
        }
        if (game.platform.x + game.platform.width > game.width) {
            game.platform.x = game.width - game.platform.width;
        }
    });
    
    // Касания для мобильных устройств
    game.canvas.addEventListener('touchmove', (e) => {
        if (!game.isRunning) return;
        
        e.preventDefault();
        const rect = game.canvas.getBoundingClientRect();
        const touch = e.touches[0];
        const x = touch.clientX - rect.left;
        game.platform.x = x - game.platform.width / 2;
        
        // Ограничение движения
        if (game.platform.x < 0) {
            game.platform.x = 0;
        }
        if (game.platform.x + game.platform.width > game.width) {
            game.platform.x = game.width - game.platform.width;
        }
    });
    
    console.log("Controls set up");
}

function updateGameButtons() {
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const fullscreenBtn = document.getElementById('fullscreenBtn');
    
    if (startBtn && pauseBtn) {
        if (!game.isRunning) {
            startBtn.disabled = false;
            startBtn.innerHTML = '<span>▶️</span> Начать игру';
            pauseBtn.disabled = true;
            pauseBtn.innerHTML = '<span>⏸️</span> Пауза';
        } else if (game.isPaused) {
            startBtn.disabled = true;
            pauseBtn.disabled = false;
            pauseBtn.innerHTML = '<span>▶️</span> Продолжить';
        } else {
            startBtn.disabled = true;
            pauseBtn.disabled = false;
            pauseBtn.innerHTML = '<span>⏸️</span> Пауза';
        }
    }
    
    if (fullscreenBtn) {
        fullscreenBtn.innerHTML = game.fullscreen ? 
            '<span>📺</span> Обычный экран' : 
            '<span>📺</span> Полный экран';
    }
}

function updateScoreDisplay() {
    const scoreElement = document.getElementById('score');
    if (scoreElement) {
        // Форматируем с пробелами для тысяч
        const formattedScore = game.score.toLocaleString('ru-RU');
        scoreElement.textContent = formattedScore;
        
        // Анимация обновления
        scoreElement.style.transform = 'scale(1.2)';
        scoreElement.style.color = '#f72585';
        
        setTimeout(() => {
            scoreElement.style.transform = 'scale(1)';
            scoreElement.style.color = '#4361ee';
        }, 300);
    }
}

function updateLivesDisplay() {
    const livesElement = document.getElementById('lives');
    if (livesElement) {
        livesElement.textContent = game.lives;
        
        // Изменение цвета в зависимости от количества жизней
        if (game.lives === 3) {
            livesElement.style.color = '#4cc9f0';
        } else if (game.lives === 2) {
            livesElement.style.color = '#ff9e00';
        } else if (game.lives === 1) {
            livesElement.style.color = '#f72585';
            livesElement.style.animation = 'pulse 1s infinite';
        } else {
            livesElement.style.color = '#666';
            livesElement.style.animation = 'none';
        }
        
        // Анимация при потере жизни
        if (game.lives < 3) {
            livesElement.style.transform = 'scale(1.3)';
            setTimeout(() => {
                livesElement.style.transform = 'scale(1)';
            }, 500);
        }
    }
}

function updateLevelDisplay() {
    const levelElement = document.getElementById('level');
    if (levelElement) {
        levelElement.textContent = game.level;
        
        // Разные цвета для разных уровней
        const colors = ['#4cc9f0', '#4361ee', '#7209b7', '#ff9e00', '#f72585'];
        const colorIndex = (game.level - 1) % colors.length;
        levelElement.style.color = colors[colorIndex];
        
        // Анимация при переходе на новый уровень
        levelElement.style.transform = 'scale(1.3)';
        setTimeout(() => {
            levelElement.style.transform = 'scale(1)';
        }, 500);
    }
    
    // Обновляем описание уровня если есть элемент
    const levelDescElement = document.getElementById('level-description');
    if (levelDescElement && window.getLevelDescription) {
        levelDescElement.textContent = getLevelDescription(game.level);
    }
}

function showGameMessage(text, type = 'info') {
    const messageElement = document.getElementById('game-message');
    if (messageElement) {
        let color = '#4361ee'; // info
        if (type === 'success') color = '#4cc9f0';
        if (type === 'error') color = '#f72585';
        if (type === 'warning') color = '#ff9e00';
        
        messageElement.innerHTML = `
            <div style="display: inline-block; padding: 12px 24px; 
                 background: ${color}20; color: ${color}; 
                 border-radius: 8px; font-weight: bold; border: 2px solid ${color}40;
                 box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                ${text}
            </div>
        `;
        
        // Автоматическое скрытие через 3 секунды
        setTimeout(clearGameMessage, 3000);
    }
}

function clearGameMessage() {
    const messageElement = document.getElementById('game-message');
    if (messageElement) {
        messageElement.innerHTML = '';
    }
}

// Экспортируем UI функции
window.setupControls = setupControls;
window.updateGameButtons = updateGameButtons;
window.updateScoreDisplay = updateScoreDisplay;
window.updateLivesDisplay = updateLivesDisplay;
window.updateLevelDisplay = updateLevelDisplay;
window.showGameMessage = showGameMessage;
window.clearGameMessage = clearGameMessage;