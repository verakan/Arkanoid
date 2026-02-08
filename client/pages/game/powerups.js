// Типы бонусов и антибонусов
const powerUps = {
    // БОНУСЫ (хорошие)
    EXTRA_LIFE: {
        type: 'bonus',
        name: 'Доп. жизнь',
        color: '#4cc9f0',
        icon: '❤️',
        chance: 0.1,
        apply: function() {
            if (game.lives < 5) {
                game.lives++;
                if (window.updateLivesDisplay) window.updateLivesDisplay();
                return { message: 'Дополнительная жизнь!', type: 'success' };
            }
            return { message: 'Максимум жизней', type: 'info' };
        }
    },
    
    EXTRA_BALL: {
        type: 'bonus',
        name: 'Доп. мяч',
        color: '#f72585',
        icon: '⚽',
        chance: 0.08,
        apply: function() {
            createExtraBall();
            return { message: 'Дополнительный мяч!', type: 'success' };
        }
    },
    
    BIG_PLATFORM: {
        type: 'bonus',
        name: 'Большая платформа',
        color: '#4361ee',
        icon: '📏',
        chance: 0.12,
        apply: function() {
            const originalWidth = game.platform.width;
            game.platform.width = Math.min(originalWidth * 1.5, game.width * 0.4);
            game.platform.effectActive = true;
            game.platform.effectName = 'BIG_PLATFORM';
            
            setTimeout(() => {
                game.platform.width = originalWidth;
                game.platform.effectActive = false;
                game.platform.effectName = '';
                if (window.drawGame) window.drawGame();
            }, 10000);
            
            return { message: 'Платформа увеличена!', type: 'success' };
        }
    },
    
    SLOW_BALL: {
        type: 'bonus',
        name: 'Медленный мяч',
        color: '#06d6a0',
        icon: '🐌',
        chance: 0.07,
        apply: function() {
            const originalSpeed = game.ball.speed;
            game.ball.speed *= 0.5;
            game.ball.effectActive = true;
            game.ball.effectName = 'SLOW_BALL';
            
            setTimeout(() => {
                game.ball.speed = originalSpeed;
                game.ball.effectActive = false;
                game.ball.effectName = '';
            }, 15000);
            
            return { message: 'Мяч замедлен!', type: 'success' };
        }
    },
    
    DOUBLE_POINTS: {
        type: 'bonus',
        name: 'Двойные очки',
        color: '#ffd700',
        icon: '💰',
        chance: 0.05,
        apply: function() {
            const originalMultiplier = game.scoreMultiplier || 1;
            game.scoreMultiplier = 2;
            game.multiplierActive = true;
            game.multiplierEndTime = Date.now() + 30000; // 30 секунд
            
            setTimeout(() => {
                if (game.multiplierActive) {
                    game.scoreMultiplier = originalMultiplier;
                    game.multiplierActive = false;
                }
            }, 15000);
            
            return { message: 'Двойные очки! (30 сек)', type: 'success' };
        }
    },

    // АНТИБОНУСЫ (плохие)
    SMALL_PLATFORM: {
        type: 'anti',
        name: 'Маленькая платформа',
        color: '#ff6b6b',
        icon: '📏',
        chance: 0.09,
        apply: function() {
            const originalWidth = game.platform.width;
            game.platform.width = Math.max(originalWidth * 0.6, 60);
            game.platform.effectActive = true;
            game.platform.effectName = 'SMALL_PLATFORM';
            
            setTimeout(() => {
                game.platform.width = originalWidth;
                game.platform.effectActive = false;
                game.platform.effectName = '';
                if (window.drawGame) window.drawGame();
            }, 20000);
            
            return { message: 'Платформа уменьшена!', type: 'warning' };
        }
    },
    
    FAST_BALL: {
        type: 'anti',
        name: 'Быстрый мяч',
        color: '#ff9e00',
        icon: '⚡',
        chance: 0.08,
        apply: function() {
            const originalSpeed = game.ball.speed;
            game.ball.speed *= 8;
            game.ball.effectActive = true;
            game.ball.effectName = 'FAST_BALL';
            
            setTimeout(() => {
                game.ball.speed = originalSpeed;
                game.ball.effectActive = false;
                game.ball.effectName = '';
            }, 30000);
            
            return { message: 'Мяч ускорен!', type: 'warning' };
        }
    },
    

    RANDOM_TELEPORT: {
        type: 'anti',
        name: 'Случайный телепорт',
        color: '#9400d3',
        icon: '🌀',
        chance: 0.05,
        apply: function() {
            // Телепортируем мяч в случайное место
            game.ball.x = Math.random() * (game.width - game.ball.radius * 2) + game.ball.radius;
            game.ball.y = Math.random() * (game.height * 0.4) + 50; // В верхней половине экрана
            
            // Случайный угол движения
            const angle = Math.random() * Math.PI * 2;
            game.ball.dx = Math.cos(angle) * game.ball.speed;
            game.ball.dy = Math.sin(angle) * game.ball.speed;
            
            return { message: 'Мяч телепортировался!', type: 'warning' };
        }
    },
    
};


// Массивы для быстрого доступа
const bonuses = Object.values(powerUps).filter(p => p.type === 'bonus');
const antibonuses = Object.values(powerUps).filter(p => p.type === 'anti');

// Дополнительные мячи
let extraBalls = [];

// Создание дополнительного мяча
function createExtraBall() {
    const newBall = {
        x: game.ball.x,
        y: game.ball.y,
        radius: game.ball.radius,
        dx: (Math.random() > 0.5 ? 1 : -1) * game.ball.speed,
        dy: -game.ball.speed,
        speed: game.ball.speed,
        color: '#ff0000',
        active: true,
        lifespan: 15000 // 15 секунд
    };
    
    extraBalls.push(newBall);
    
    // Автоматическое удаление через время
    setTimeout(() => {
        const index = extraBalls.indexOf(newBall);
        if (index > -1) {
            extraBalls.splice(index, 1);
        }
    }, newBall.lifespan);
    
    return newBall;
}

// Обработка дополнительных мячей
function updateExtraBalls() {
    for (let i = extraBalls.length - 1; i >= 0; i--) {
        const ball = extraBalls[i];
        
        if (!ball.active) continue;
        
        // Движение
        ball.x += ball.dx;
        ball.y += ball.dy;
        
        // Проверка столкновений со стенами
        if (ball.x + ball.radius > game.width || ball.x - ball.radius < 0) {
            ball.dx = -ball.dx;
        }
        
        if (ball.y - ball.radius < (game.fullscreen ? 50 : 0)) {
            ball.dy = Math.abs(ball.dy);
        }
        
        // Проверка столкновения с нижней границей
        if (ball.y + ball.radius > game.height) {
            ball.active = false;
            extraBalls.splice(i, 1);
            continue;
        }
        
        // Проверка столкновения с платформой
        if (checkExtraBallPlatformCollision(ball)) {
            ball.dy = -Math.abs(ball.dy);
        }
        
        // Проверка столкновения с кирпичами
        checkExtraBallBrickCollisions(ball);
    }
}

// Проверка столкновения дополнительного мяча с платформой
function checkExtraBallPlatformCollision(ball) {
    const platform = game.platform;
    
    if (ball.y + ball.radius >= platform.y && 
        ball.y - ball.radius <= platform.y + platform.height &&
        ball.x + ball.radius >= platform.x && 
        ball.x - ball.radius <= platform.x + platform.width) {
        
        const hitPoint = (ball.x - (platform.x + platform.width / 2)) / (platform.width / 2);
        const maxAngle = Math.PI / 3;
        const angle = hitPoint * maxAngle;
        const speed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
        
        ball.dx = speed * Math.sin(angle);
        ball.dy = -speed * Math.cos(angle);
        ball.y = platform.y - ball.radius;
        
        return true;
    }
    
    return false;
}

// Проверка столкновения дополнительного мяча с кирпичами
function checkExtraBallBrickCollisions(ball) {
    for (let c = 0; c < game.brickColumnCount; c++) {
        for (let r = 0; r < game.brickRowCount; r++) {
            const brick = game.bricks[c] ? game.bricks[c][r] : null;
            
            if (brick && brick.visible) {
                if (checkBallBrickCollision(ball, brick)) {
                    brick.visible = false;
                    
                    // Очки за кирпич (меньше, чем основной мяч)
                    game.score += brick.points * game.level * 0.5;
                    if (window.updateScoreDisplay) window.updateScoreDisplay();
                    
                    // Эффект разрушения
                    createBrickEffect(brick);
                    
                    // Шанс на выпадение бонуса
                    tryDropPowerUp(brick);
                    
                    return true;
                }
            }
        }
    }
    return false;
}

// Отрисовка дополнительных мячей
function drawExtraBalls() {
    if (!game.ctx || extraBalls.length === 0) return;
    
    const ctx = game.ctx;
    
    extraBalls.forEach(ball => {
        if (!ball.active) return;
        
        // Основной мяч
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fillStyle = ball.color;
        ctx.fill();
        
        // Блик
        ctx.beginPath();
        ctx.arc(ball.x - ball.radius * 0.3, ball.y - ball.radius * 0.3, 
                ball.radius * 0.4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.fill();
        
        // Контур
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();
    });
}

// Шанс выпадения бонуса из кирпича
function tryDropPowerUp(brick) {
    // Базовый шанс 15% на уровень 1, увеличивается с уровнем
    const baseChance = 0.15 + (game.level * 0.02);
    const random = Math.random();
    
    if (random < baseChance) {
        // Решаем, бонус или антибонус (70% бонус, 30% антибонус)
        const isBonus = Math.random() < 0.7;
        const availablePowerUps = isBonus ? bonuses : antibonuses;
        
        if (availablePowerUps.length > 0) {
            // Учитываем шансы каждого бонуса
            const totalChance = availablePowerUps.reduce((sum, p) => sum + p.chance, 0);
            let roll = Math.random() * totalChance;
            
            for (const powerUp of availablePowerUps) {
                roll -= powerUp.chance;
                if (roll <= 0) {
                    createFallingPowerUp(powerUp, brick.x + brick.width / 2, brick.y + brick.height / 2);
                    break;
                }
            }
        }
    }
}

// Создание падающего бонуса
let fallingPowerUps = [];

function createFallingPowerUp(powerUp, x, y) {
    const fallingPowerUp = {
        type: powerUp,
        x: x,
        y: y,
        width: 20,
        height: 20,
        speed: 2 + (game.level * 0.2),
        active: true
    };
    
    fallingPowerUps.push(fallingPowerUp);
    
    // Автоматическое удаление через 10 секунд
    setTimeout(() => {
        const index = fallingPowerUps.indexOf(fallingPowerUp);
        if (index > -1) {
            fallingPowerUps.splice(index, 1);
        }
    }, 10000);
}

// Обновление падающих бонусов
function updateFallingPowerUps() {
    for (let i = fallingPowerUps.length - 1; i >= 0; i--) {
        const powerUp = fallingPowerUps[i];
        
        if (!powerUp.active) continue;
        
        // Падение вниз
        powerUp.y += powerUp.speed;
        
        // Проверка выхода за пределы
        if (powerUp.y > game.height) {
            powerUp.active = false;
            fallingPowerUps.splice(i, 1);
            continue;
        }
        
        // Проверка столкновения с платформой
        if (checkPowerUpPlatformCollision(powerUp)) {
            applyPowerUp(powerUp.type);
            powerUp.active = false;
            fallingPowerUps.splice(i, 1);
        }
    }
}

// Проверка столкновения бонуса с платформой
function checkPowerUpPlatformCollision(powerUp) {
    const platform = game.platform;
    
    return powerUp.y + powerUp.height >= platform.y &&
           powerUp.y <= platform.y + platform.height &&
           powerUp.x + powerUp.width >= platform.x &&
           powerUp.x <= platform.x + platform.width;
}

// Применение бонуса
function applyPowerUp(powerUp) {
    const result = powerUp.apply();
    
    if (result && result.message && window.showGameMessage) {
        showGameMessage(result.message, result.type || 'info');
    }
    
    // Звуковой эффект (если есть)
    if (window.playSound) {
        playSound(powerUp.type === 'bonus' ? 'powerup' : 'antipowerup');
    }
}

// Отрисовка падающих бонусов
function drawFallingPowerUps() {
    if (!game.ctx || fallingPowerUps.length === 0) return;
    
    const ctx = game.ctx;
    
    fallingPowerUps.forEach(powerUp => {
        if (!powerUp.active) return;
        
        // Форма бонуса (круг или квадрат)
        if (powerUp.type.icon) {
            // Рисуем иконку (если есть эмодзи поддержка)
            ctx.font = '16px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(powerUp.type.icon, powerUp.x + powerUp.width/2, powerUp.y + powerUp.height/2);
        }
        
        // Контур
        ctx.strokeStyle = powerUp.type.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(powerUp.x, powerUp.y, powerUp.width, powerUp.height);
        
        // Фон с прозрачностью
        ctx.fillStyle = powerUp.type.type === 'bonus' 
            ? `${powerUp.type.color}40` 
            : `${powerUp.type.color}30`;
        ctx.fillRect(powerUp.x, powerUp.y, powerUp.width, powerUp.height);
        
        // Мигание для привлечения внимания
        if (Math.sin(Date.now() / 200) > 0) {
            ctx.fillStyle = `${powerUp.type.color}60`;
            ctx.fillRect(powerUp.x, powerUp.y, powerUp.width, powerUp.height);
        }
    });
}

// Обновление платформы с учетом эффектов
function updatePlatformMovement() {
    const speed = game.platform.speed * (1 + (game.level * 0.05));
    let moveLeft = false;
    let moveRight = false;
    
    // Определяем направление движения с учетом инвертированного управления
    if (game.keys['ArrowLeft'] || game.keys['a'] || game.keys['A']) {
        moveLeft = !game.controlsInverted;
        moveRight = game.controlsInverted;
    }
    if (game.keys['ArrowRight'] || game.keys['d'] || game.keys['D']) {
        moveRight = !game.controlsInverted;
        moveLeft = game.controlsInverted;
    }
    
    // Применяем движение
    if (moveLeft) {
        game.platform.x -= speed;
    }
    if (moveRight) {
        game.platform.x += speed;
    }
    
    // Ограничение движения платформы
    if (game.platform.x < 0) {
        game.platform.x = 0;
    }
    if (game.platform.x + game.platform.width > game.width) {
        game.platform.x = game.width - game.platform.width;
    }
}

// Отрисовка платформы с учетом эффектов
function drawPlatformWithEffects() {
    const ctx = game.ctx;
    const platform = game.platform;
    
    let mainColor = '#4361ee';
    let glowColor = 'rgba(255, 255, 255, 0.3)';
    
    // Цвет платформы в зависимости от эффекта
    if (platform.effectName === 'BIG_PLATFORM') {
        mainColor = '#4361ee';
        glowColor = 'rgba(67, 97, 238, 0.6)';
    } else if (platform.effectName === 'SMALL_PLATFORM') {
        mainColor = '#ff6b6b';
        glowColor = 'rgba(255, 107, 107, 0.6)';
    } else if (game.controlsInverted) {
        mainColor = '#7209b7';
        glowColor = 'rgba(114, 9, 183, 0.6)';
    }
    
    // Тень
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(platform.x, platform.y + platform.height, 
                 platform.width, 5);
    ctx.fillRect(platform.x + platform.width, platform.y, 
                 5, platform.height);
    
    // Основная платформа
    ctx.fillStyle = mainColor;
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    
    // Блик
    const gradient = ctx.createLinearGradient(
        platform.x, platform.y,
        platform.x, platform.y + platform.height
    );
    gradient.addColorStop(0, glowColor);
    gradient.addColorStop(0.5, 'transparent');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height / 2);
    
    // Контур
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 2;
    ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
    
    // Эффект свечения для активных эффектов
    if (platform.effectActive || game.controlsInverted) {
        ctx.shadowColor = mainColor;
        ctx.shadowBlur = 15;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.strokeRect(platform.x - 2, platform.y - 2, 
                       platform.width + 4, platform.height + 4);
        ctx.shadowBlur = 0;
    }
}

// Отрисовка мяча с учетом эффектов
function drawBallWithEffects() {
    const ctx = game.ctx;
    const ball = game.ball;
    
    let ballColor = '#f72585';
    
    // Цвет мяча в зависимости от эффекта
    if (ball.effectName === 'SLOW_BALL') {
        ballColor = '#06d6a0';
    } else if (ball.effectName === 'FAST_BALL') {
        ballColor = '#ff9e00';
    } else if (ball.ghostMode) {
        ballColor = 'rgba(139, 139, 139, 0.5)';
    }
    
    // В призрачном режиме мяч полупрозрачный
    const alpha = ball.ghostMode ? 0.5 : 1;
    
    // Шарик
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = ballColor.replace(')', `, ${alpha})`).replace('rgb', 'rgba');
    ctx.fill();
    
    // Блик (только если не призрачный)
    if (!ball.ghostMode) {
        ctx.beginPath();
        ctx.arc(ball.x - ball.radius * 0.3, ball.y - ball.radius * 0.3, 
                ball.radius * 0.4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${0.6 * alpha})`;
        ctx.fill();
    }
    
    // Контур
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.3 * alpha})`;
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Эффект движения
    if (game.level >= 3 && game.isRunning && !ball.ghostMode) {
        const trailLength = 3;
        for (let i = 0; i < trailLength; i++) {
            const trailAlpha = 0.3 * (1 - i / trailLength) * alpha;
            const radius = ball.radius * (1 - i * 0.2);
            
            ctx.beginPath();
            ctx.arc(ball.x - ball.dx * i * 0.5, 
                    ball.y - ball.dy * i * 0.5, 
                    radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(247, 37, 133, ${trailAlpha})`;
            ctx.fill();
        }
    }
}

// Отрисовка множителя очков
function drawMultiplier() {
    if (!game.multiplierActive || !game.ctx) return;
    
    const ctx = game.ctx;
    const timeLeft = Math.max(0, game.multiplierEndTime - Date.now());
    const secondsLeft = Math.ceil(timeLeft / 1000);
    
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText(`×${game.scoreMultiplier} (${secondsLeft}с)`, 
                 game.width - 10, 10);
}

// Инициализация системы бонусов
function initPowerUps() {
    extraBalls = [];
    fallingPowerUps = [];
    
    // Инициализация свойств
    game.controlsInverted = false;
    game.ball.ghostMode = false;
    game.ball.effectActive = false;
    game.ball.effectName = '';
    game.platform.effectActive = false;
    game.platform.effectName = '';
    game.scoreMultiplier = 1;
    game.multiplierActive = false;
}

// Очистка всех бонусов
function clearAllPowerUps() {
    extraBalls = [];
    fallingPowerUps = [];
    game.controlsInverted = false;
    game.ball.ghostMode = false;
    game.ball.effectActive = false;
    game.ball.effectName = '';
    game.platform.effectActive = false;
    game.platform.effectName = '';
    game.scoreMultiplier = 1;
    game.multiplierActive = false;
}


    window.powerUps = powerUps;
    window.extraBalls = extraBalls;
    window.fallingPowerUps = fallingPowerUps;
    window.createExtraBall = createExtraBall;
    window.updateExtraBalls = updateExtraBalls;
    window.drawExtraBalls = drawExtraBalls;
    window.updateFallingPowerUps = updateFallingPowerUps;
    window.drawFallingPowerUps = drawFallingPowerUps;
    window.updatePlatformMovement = updatePlatformMovement;
    window.drawPlatformWithEffects = drawPlatformWithEffects;
    window.drawBallWithEffects = drawBallWithEffects;
    window.initPowerUps = initPowerUps;
    window.clearAllPowerUps = clearAllPowerUps;
    window.drawMultiplier = drawMultiplier;