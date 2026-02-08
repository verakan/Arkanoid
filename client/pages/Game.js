// Страница игры Арканоид с полным экраном
async function loadGamePage() {
    console.log("Loading Arkanoid Game page...");
    
    if (!window.currentUser) {
        return `
            <div style="text-align: center; padding: 50px;">
                <h2 style="color: var(--dark); margin-bottom: 20px;">Для игры необходимо войти в систему</h2>
                <button onclick="switchToAuthPage()" class="btn-primary">
                    <span>🔑</span> Войти в систему
                </button>
            </div>
        `;
    }
    
    return `
        <div style="text-align: center; margin-bottom: 20px;">
            <h2 style="color: var(--dark); margin-bottom: 5px;">Арканоид</h2>
            <p id="level-description" style="color: var(--gray-dark); font-size: 0.9rem; margin-bottom: 10px;">
                Разбей все кирпичи и набери максимум очков!
            </p>
        </div>
        
        <!-- Игровая статистика -->
        <div id="game-stats" style="background: white; padding: 15px; border-radius: var(--border-radius); 
             box-shadow: var(--shadow); margin-bottom: 20px; display: flex; justify-content: space-around; align-items: center;">
            <div style="text-align: center;">
                <div style="font-size: 0.9rem; color: var(--gray-dark);">Счет</div>
                <div id="score" style="font-size: 1.8rem; font-weight: bold; color: var(--primary);">0</div>
            </div>
            <div style="text-align: center;">
                <div style="font-size: 0.9rem; color: var(--gray-dark);">Жизни</div>
                <div id="lives" style="font-size: 1.8rem; font-weight: bold; color: var(--secondary);">3</div>
            </div>
            <div style="text-align: center;">
                <div style="font-size: 0.9rem; color: var(--gray-dark);">Уровень</div>
                <div id="level" style="font-size: 1.8rem; font-weight: bold; color: var(--warning);">1</div>
            </div>
        </div>
        
        <!-- Контейнер для canvas -->
        <div id="game-container" style="text-align: center; margin-bottom: 20px; position: relative;">
            <canvas id="gameCanvas" width="800" height="500" 
                    style="background: #0f172a; border-radius: 10px; box-shadow: 0 10px 30px rgba(0,0,0,0.3); 
                           display: block; margin: 0 auto; max-width: 100%;">
                Ваш браузер не поддерживает Canvas
            </canvas>
            
            <!-- Индикатор полного экрана -->
            <div id="fullscreen-indicator" style="position: absolute; top: 10px; right: 10px; 
                 background: rgba(0,0,0,0.5); color: white; padding: 5px 10px; border-radius: 5px;
                 font-size: 12px; display: none;">
                Полный экран (F для выхода)
            </div>
        </div>
        
        <!-- Контролы игры -->
        <div style="text-align: center; margin-bottom: 30px;">
            <button id="startBtn" onclick="startGame()" class="btn-primary" style="margin-right: 10px;">
                <span>▶️</span> Начать игру
            </button>
            <button id="pauseBtn" onclick="togglePause()" class="btn-secondary" style="margin-right: 10px;" disabled>
                <span>⏸️</span> Пауза
            </button>
            <button onclick="resetGame()" class="btn-secondary" style="margin-right: 10px;">
                <span>🔄</span> Сбросить
            </button>
            <button id="fullscreenBtn" onclick="toggleFullscreen()" class="btn-secondary">
                <span>📺</span> Полный экран
            </button>
        </div>
        
        <!-- Отладочная информация -->
        <div id="debug-info" style="background: #f8f9fa; padding: 10px; border-radius: 5px; 
             margin-bottom: 10px; font-family: monospace; font-size: 11px; display: none;">
            <div>Размер canvas: <span id="canvas-size">800x500</span></div>
            <div>Кирпичей: <span id="brick-count">0</span></div>
            <div>Позиция шарика: <span id="ball-pos">400,300</span></div>
        </div>
        
        <!-- Сообщения игры -->
        <div id="game-message" style="text-align: center; margin-top: 20px;"></div>
    `;
}

// Функция инициализации игры
function initArkanoidGame() {
    console.log("Initializing Arkanoid game...");
    
    // Проверяем загрузку модулей
    const requiredModules = ['initGameCore', 'setupControls', 'createLevel', 'drawGame'];
    for (const module of requiredModules) {
        if (typeof window[module] !== 'function') {
            console.error(`Missing required module: ${module}`);
            showGameMessage(`Ошибка загрузки игры: ${module}`, 'error');
            return;
        }
    }
    
    // Инициализируем основную логику
    if (window.initGameCore()) {
        // Настраиваем управление
        window.setupControls();
        
        // Создаем первый уровень
        window.createLevel(game.level);
        
        // Обновляем описание уровня
        if (window.getLevelDescription) {
            const descElement = document.getElementById('level-description');
            if (descElement) {
                descElement.textContent = getLevelDescription(game.level);
            }
        }
        
        // Отрисовываем начальное состояние
        window.drawGame();
        
        // Обновляем UI
        updateGameButtons();
        updateScoreDisplay();
        updateLivesDisplay();
        updateLevelDisplay();
        
        // Обновляем отладочную информацию
        updateDebugInfo();
        
        showGameMessage("Игра загружена. Нажмите 'Начать игру'!", 'success');
        setTimeout(clearGameMessage, 2000);
    } else {
        console.error("Failed to initialize game core");
        showGameMessage("Ошибка инициализации игры", 'error');
    }
}

function updateDebugInfo() {
    const debugElement = document.getElementById('debug-info');
    if (!debugElement) return;
    
    const canvasSize = document.getElementById('canvas-size');
    const brickCount = document.getElementById('brick-count');
    const ballPos = document.getElementById('ball-pos');
    
    if (canvasSize) {
        canvasSize.textContent = `${game.width}x${game.height}`;
    }
    
    if (brickCount) {
        let count = 0;
        for (let c = 0; c < game.brickColumnCount; c++) {
            for (let r = 0; r < game.brickRowCount; r++) {
                if (game.bricks[c] && game.bricks[c][r] && game.bricks[c][r].visible) {
                    count++;
                }
            }
        }
        brickCount.textContent = count;
    }
    
    if (ballPos) {
        ballPos.textContent = `${Math.round(game.ball.x)},${Math.round(game.ball.y)}`;
    }
}

// Экспортируем функции
window.loadGamePage = loadGamePage;
window.initArkanoidGame = initArkanoidGame;
window.updateDebugInfo = updateDebugInfo;
window.toggleFullscreen = toggleFullscreen;