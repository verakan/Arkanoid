// Основные переменные и состояния игры
let game = {
    canvas: null,
    ctx: null,
    isRunning: false,
    isPaused: false,
    score: 0,
    lives: 3,
    level: 1,
    animationId: null,
    lastTime: 0,
    updating: false, 
    completingLevel: false,

    // Размеры canvas (будут установлены динамически)
    width: 0,
    height: 0,
    
    controlsInverted: false,

    // Платформа
    platform: {
        x: 0,
        y: 0,
        width: 100,
        height: 15,
        speed: 8,
        color: '#4361ee',
        effectActive: false,
        effectName: ''
    },
    
    // Шарик
    ball: {
        x: 0,
        y: 0,
        radius: 10,
        dx: 3,
        dy: -3,
        speed: 3,
        color: '#f72585',
        ghostMode: false,
        effectActive: false,
        effectName: ''
    },
    
    // Кирпичи
    bricks: [],
    brickRowCount: 0,
    brickColumnCount: 0,
    brickWidth: 0,
    brickHeight: 20,
    brickPadding: 10,
    brickOffsetTop: 50,
    brickOffsetLeft: 0,
    
    // Цвета для уровней
    levelColors: [
    // Каждый уровень имеет 3-4 основных цвета
    ['#4cc9f0', '#4361ee', '#3a0ca3'],                          // 1: Холодные синие
    ['#5325f7', '#7209b7', '#3a0ca3', '#751df9'],               // 2: Фиолетовые с акцентами
    ['#ff9e00', '#ff6b6b', '#f72585', '#7209b7'],               // 3: Теплые с контрастом
    ['#06d6a0', '#118ab2', '#073b4c', '#4cc9f0'],               // 4: Изумрудные
    ['#ffd166', '#ef476f', '#118ab2', '#06d6a0'],               // 5: Радужные
    ['#9d4edd', '#7b2cbf', '#5a189a', '#bf25f7', '#760a78'],    // 6: Пурпурные
    ['#ff006e', '#3a86ff', '#ffbe0b', '#06d6a0', '#f72585'],    // 7: Неоновые
    ['#f72585', '#7209b7', '#3a0ca3', '#4361ee', '#4cc9f0']    // 8: Полный спектр
],
    
    // Клавиши управления
    keys: {},
    
    // Режим полного экрана
    fullscreen: false
};

// Экспорт объекта игры
window.game = game;

// Основные функции игры
function initGameCore() {
    console.log("Initializing game core...");
    
    game.canvas = document.getElementById('gameCanvas');
    
    if (!game.canvas) {
        console.error("Canvas не найден!");
        setTimeout(initGameCore, 100);
        return false;
    }
    
    game.ctx = game.canvas.getContext('2d');
    
    if (!game.ctx) {
        console.error("Context 2D не поддерживается!");
        return false;
    }
    
    // Устанавливаем размеры canvas на весь экран
    resizeCanvas();
    
    // Обработчик изменения размера окна
    window.addEventListener('resize', resizeCanvas);
    
    document.addEventListener('keydown', function(event) {
        // Если нажата клавиша P (в любом регистре)
        if (event.key === 'p' || event.key === 'P' || 
            event.key === 'з' || event.key === 'З') { // Русская P
            togglePause();
        }
    });

    console.log("Game core initialized - canvas size:", game.width, "x", game.height);
    return true;
}

function resizeCanvas() {
    if (!game.canvas) return;
    
    // Получаем размеры родительского контейнера
    const container = game.canvas.parentElement;
    if (!container) return;
    
    // Устанавливаем размеры canvas
    game.width = container.clientWidth - 40; // Отступы
    game.height = Math.min(600, game.width * 0.625); // Пропорции 16:10, но не более 600px
    
    game.canvas.width = game.width;
    game.canvas.height = game.height;
    
    // Пересчитываем позиции элементов
    game.platform.width = Math.max(80, game.width / 10); // Платформа 10% ширины
    game.platform.x = game.width / 2 - game.platform.width / 2;
    game.platform.y = game.height - 50;
    
    game.ball.radius = Math.max(8, game.width / 100); // Радиус шарика
    game.ball.x = game.width / 2;
    game.ball.y = game.height / 2;
    
    // Обновляем отображение если игра не запущена
    if (!game.isRunning && window.drawGame) {
        drawGame();
    }
    
    console.log("Canvas resized to:", game.width, "x", game.height);
}

function resetGameState() {
    game.isRunning = false;
    game.isPaused = false;
    game.score = 0;
    game.lives = 3;
    game.level = 1;
    game.ball.speed = 3;
    
    // Сбрасываем позиции с учетом текущих размеров
    game.platform.x = game.width / 2 - game.platform.width / 2;
    game.platform.y = game.height - 50;
    game.ball.x = game.width / 2;
    game.ball.y = game.height / 2;
    game.ball.dx = game.ball.speed * (Math.random() > 0.5 ? 1 : -1);
    game.ball.dy = -game.ball.speed;
    
    // Очищаем клавиши
    game.keys = {};
    
    // Останавливаем анимацию если она идет
    if (game.animationId) {
        cancelAnimationFrame(game.animationId);
        game.animationId = null;
    }
    
    console.log("Game state reset");
}

function startGame() {
    console.log("startGame() called");
    
    if (game.lives <= 0) {
        showGameMessage("Игра окончена! Нажмите 'Сбросить' чтобы начать заново", 'error');
        return;
    }
    
    if (game.isRunning) {
        console.log("Game is already running");
        return;
    }
    
    game.isRunning = true;
    game.isPaused = false;
    game.lastTime = performance.now();
    
    // Запускаем игровой цикл
    game.animationId = requestAnimationFrame(updateGame);
    
    // Обновляем UI
    updateGameButtons();
    showGameMessage("Игра началась! Удачи!", 'success');
    
    console.log("Game started successfully");
}

function togglePause() {
    console.log("togglePause() called");
    
    if (!game.isRunning) {
        console.log("Cannot pause - game is not running");
        return;
    }
    
    game.isPaused = !game.isPaused;
    
    if (game.isPaused) {
        // Останавливаем анимацию
        if (game.animationId) {
            cancelAnimationFrame(game.animationId);
            game.animationId = null;
        }
        showGameMessage("Игра на паузе", 'info');
        console.log("Game paused");
    } else {
        // Продолжаем анимацию
        game.lastTime = performance.now();
        game.animationId = requestAnimationFrame(updateGame);
        showGameMessage("Продолжаем игру!", 'info');
        setTimeout(() => clearGameMessage(), 1000);
        console.log("Game resumed");
    }
    
    updateGameButtons();
}

function resetGame() {
    console.log("resetGame() called");
    
    // Останавливаем анимацию
    if (game.animationId) {
        cancelAnimationFrame(game.animationId);
        game.animationId = null;
    }
    
    // Сбрасываем состояние
    resetGameState();
    
    // Создаем новый уровень
    if (window.createLevel) {
        createLevel(game.level);
    }
    
    // Обновляем отображение
    if (window.updateScoreDisplay) updateScoreDisplay();
    if (window.updateLivesDisplay) updateLivesDisplay();
    if (window.updateLevelDisplay) updateLevelDisplay();
    if (window.drawGame) drawGame();
    
    // Обновляем кнопки
    if (window.updateGameButtons) updateGameButtons();
    
    // Очищаем сообщения
    clearGameMessage();
    
    console.log("Game reset - ready to play again");
}

function toggleFullscreen() {
    const canvas = game.canvas;
    if (!canvas) return;
    
    if (!game.fullscreen) {
        // Входим в полноэкранный режим
        if (canvas.requestFullscreen) {
            canvas.requestFullscreen();
        } else if (canvas.webkitRequestFullscreen) {
            canvas.webkitRequestFullscreen();
        } else if (canvas.msRequestFullscreen) {
            canvas.msRequestFullscreen();
        }
        game.fullscreen = true;
    } else {
        // Выходим из полноэкранного режима
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
        game.fullscreen = false;
    }
}

// Обработчик выхода из полноэкранного режима
document.addEventListener('fullscreenchange', () => {
    game.fullscreen = !!document.fullscreenElement;
});

// Экспортируем функции
window.initGameCore = initGameCore;
window.resetGameState = resetGameState;
window.startGame = startGame;
window.togglePause = togglePause;
window.resetGame = resetGame;
window.toggleFullscreen = toggleFullscreen;
window.resizeCanvas = resizeCanvas;