// Физика игры и обработка столкновений с учетом уровней

function updateGame(timestamp) {
    // Защита от многократного вызова
    if (game.updating) return;
    game.updating = true;
    
    try {
        if (!game.isRunning || game.isPaused) {
            game.updating = false;
            return;
        }
        
        // Инициализация времени
        if (!game.lastTime) game.lastTime = timestamp;
        let deltaTime = timestamp - game.lastTime;
        game.lastTime = timestamp;
        
        // Защита от больших deltaTime (когда вкладка неактивна)
        if (deltaTime > 100) {
            deltaTime = 100;
        }
        
        // Фактор времени для плавного движения
        const deltaFactor = deltaTime / 16.67; // Нормализация к 60 FPS
        
        // Обработка движения платформы
        handlePlatformMovement(deltaFactor);
        
        // Движение шарика с учетом времени
        const speedMultiplier = 1 + ((game.level - 1) * 0.05);
        game.ball.x += game.ball.dx * speedMultiplier * deltaFactor;
        game.ball.y += game.ball.dy * speedMultiplier * deltaFactor;
        
        // Столкновение со стенами
        handleWallCollisions();
        
        // Проверка нижней границы
        if (game.ball.y + game.ball.radius > game.height) {
            loseLife();
            game.updating = false;
            return;
        }
        
        // Столкновение с платформой
        if (handlePlatformCollision()) {
            // После успешного столкновения ограничиваем скорость
            limitBallSpeed();
        }
        
        // Столкновение с кирпичами
        handleBrickCollisions();
        
        // Обновление дополнительных мячей (если есть)
        if (window.updateExtraBalls) {
            updateExtraBalls();
        }
        
        // Обновление падающих бонусов (если есть)
        if (window.updateFallingPowerUps) {
            updateFallingPowerUps();
        }
        
        // Ограничиваем максимальную скорость
        limitBallSpeed();
        
        // Проверка завершения уровня
        checkLevelCompletion();
        
        // Отрисовка
        if (window.drawGame) {
            drawGame();
        }
        
    } catch (error) {
        console.error("Ошибка в игровом цикле:", error);
        game.isRunning = false;
        if (window.showGameMessage) {
            showGameMessage("Ошибка в игре. Нажмите 'Сбросить'", 'error');
        }
    } finally {
        game.updating = false;
    }
    
    // Продолжаем игровой цикл только если игра активна
    if (game.isRunning && !game.isPaused && game.lives > 0) {
        game.animationId = requestAnimationFrame(updateGame);
    } else if (game.lives <= 0) {
        // Если жизни закончились, вызываем gameOver
        if (window.gameOver) {
            gameOver();
        }
    }
}

function handlePlatformMovement(deltaFactor = 1) {
    if (!game.platform) return;
    
    // Скорость платформы с учетом уровня
    const baseSpeed = game.platform.speed || 8;
    const speed = baseSpeed * (1 + ((game.level - 1) * 0.05)) * deltaFactor;
    
    // Движение влево
    if (game.keys['ArrowLeft'] || game.keys['a'] || game.keys['A']) {
        game.platform.x -= speed;
    }
    
    // Движение вправо
    if (game.keys['ArrowRight'] || game.keys['d'] || game.keys['D']) {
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

function handleWallCollisions() {
    if (!game.ball) return;
    
    const ball = game.ball;
    const topBoundary = game.fullscreen ? 50 : 0;
    
    // Столкновение с правой стенкой
    if (ball.x + ball.radius > game.width) {
        ball.x = game.width - ball.radius;
        ball.dx = -Math.abs(ball.dx) * 0.98; // Небольшое поглощение
    }
    
    // Столкновение с левой стенкой
    if (ball.x - ball.radius < 0) {
        ball.x = ball.radius;
        ball.dx = Math.abs(ball.dx) * 0.98;
    }
    
    // Столкновение с верхней стенкой
    if (ball.y - ball.radius < topBoundary) {
        ball.y = topBoundary + ball.radius;
        ball.dy = Math.abs(ball.dy) * 0.98;
    }
}

function handlePlatformCollision() {
    if (!game.ball || !game.platform) return false;
    
    const ball = game.ball;
    const platform = game.platform;
    
    // Быстрая проверка на столкновение
    if (ball.y + ball.radius < platform.y) return false;
    if (ball.y - ball.radius > platform.y + platform.height) return false;
    if (ball.x + ball.radius < platform.x) return false;
    if (ball.x - ball.radius > platform.x + platform.width) return false;
    
    // Проверяем, что шарик движется вниз
    if (ball.dy <= 0) return false;
    
    // Определяем точку удара (от -1 до 1)
    const hitPoint = (ball.x - (platform.x + platform.width / 2)) / (platform.width / 2);
    const clampedHitPoint = Math.max(-0.9, Math.min(0.9, hitPoint));
    
    // Угол отскока (чем ближе к краю, тем больше угол)
    const maxAngle = Math.PI / 3; // 60 градусов
    const angle = clampedHitPoint * maxAngle;
    
    // Текущая скорость шарика
    const currentSpeed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
    
    // Немного увеличиваем скорость
    const newSpeed = Math.min(currentSpeed * 1.03, 6);
    
    // Новые компоненты скорости
    ball.dx = newSpeed * Math.sin(angle);
    ball.dy = -newSpeed * Math.cos(angle);
    
    // Корректируем позицию шарика
    ball.y = platform.y - ball.radius - 1;
    
    return true;
}

function handleBrickCollisions() {
    let brickHit = false;
    
    for (let c = 0; c < game.brickColumnCount; c++) {
        if (!game.bricks[c]) continue;
        
        for (let r = 0; r < game.brickRowCount; r++) {
            const brick = game.bricks[c][r];
            
            if (brick && brick.visible) {
                const collision = checkBallBrickCollision(game.ball, brick);
                if (collision) {
                    brick.visible = false;
                    brickHit = true;
                    
                    // Бонусные очки за специальные кирпичи
                    const bonus = brick.special ? 2 : 1;
                    game.score += brick.points * game.level * bonus;
                    
                    if (window.updateScoreDisplay) {
                        updateScoreDisplay();
                    }
                    
                    // Эффект разрушения
                    createBrickEffect(brick);
                    
                    // ВЫЗЫВАЙТЕ tryDropPowerUp ЗДЕСЬ - это главное!
                    if (window.tryDropPowerUp) {
                        tryDropPowerUp(brick);
                    }
                    
                    if (window.debugMode) {
                        console.log("Brick destroyed! Points:", brick.points * game.level * bonus);
                    }
                    
                    break; // После разрушения кирпича прерываем проверку
                }
            }
        }
        if (brickHit) break;
    }
    
    return brickHit;
}

function checkBallBrickCollision(ball, brick) {
    // Находим ближайшую точку на кирпиче к шарику
    const closestX = Math.max(brick.x, Math.min(ball.x, brick.x + brick.width));
    const closestY = Math.max(brick.y, Math.min(ball.y, brick.y + brick.height));
    
    // Расстояние от центра шарика до ближайшей точки
    const distanceX = ball.x - closestX;
    const distanceY = ball.y - closestY;
    const distanceSquared = distanceX * distanceX + distanceY * distanceY;
    
    // Проверяем столкновение
    if (distanceSquared < ball.radius * ball.radius) {
        // Определяем сторону столкновения
        const overlapLeft = ball.x + ball.radius - brick.x;
        const overlapRight = brick.x + brick.width - (ball.x - ball.radius);
        const overlapTop = ball.y + ball.radius - brick.y;
        const overlapBottom = brick.y + brick.height - (ball.y - ball.radius);
        
        // Находим минимальное перекрытие
        const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);
        
        // Отскок в зависимости от стороны
        if (minOverlap === overlapLeft || minOverlap === overlapRight) {
            // Боковое столкновение
            ball.dx = -ball.dx * 0.95; // Небольшое поглощение
            ball.x += ball.dx > 0 ? 2 : -2; // Корректировка позиции
        } else {
            // Вертикальное столкновение
            ball.dy = -ball.dy * 0.95;
            ball.y += ball.dy > 0 ? 2 : -2;
        }
        
        return true;
    }
    
    return false;
}

function limitBallSpeed() {
    if (!game.ball) return;
    
    const ball = game.ball;
    const maxSpeed = 6; // Максимальная скорость
    const minSpeed = 1.5; // Минимальная скорость
    
    // Текущая скорость
    const currentSpeed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
    
    if (currentSpeed > maxSpeed) {
        // Нормализуем скорость
        const ratio = maxSpeed / currentSpeed;
        ball.dx *= ratio;
        ball.dy *= ratio;
    } else if (currentSpeed < minSpeed && currentSpeed > 0) {
        // Увеличиваем если слишком медленно
        const ratio = minSpeed / currentSpeed;
        ball.dx *= ratio;
        ball.dy *= ratio;
    }
    
    // Защита от залипания (очень малые скорости)
    if (Math.abs(ball.dx) < 0.1) ball.dx = Math.sign(ball.dx || 1) * 0.1;
    if (Math.abs(ball.dy) < 0.1) ball.dy = Math.sign(ball.dy || 1) * 0.1;
}

function createBrickEffect(brick) {
    // Упрощенный эффект без setTimeout
    if (!game.ctx || !window.drawGame) return;
    
    // Просто перерисовываем игру - эффекты в функции отрисовки
    drawGame();
}

function loseLife() {
    if (game.lives <= 0) return;
    
    game.lives--;
    
    if (window.updateLivesDisplay) {
        updateLivesDisplay();
    }
    
    console.log(`Life lost! Lives remaining: ${game.lives}`);
    
    if (game.lives <= 0) {
        gameOver();
        return;
    }
    
    // Показываем сообщение
    if (window.showGameMessage) {
        showGameMessage(`Потеряна жизнь! Осталось: ${game.lives}`, 'warning');
    }
    
    // Сбрасываем позиции
    resetPositions();
    
    // Пауза перед продолжением
    game.isRunning = false;
    
    // Перерисовываем
    if (window.drawGame) {
        drawGame();
    }
    
    // Возобновляем через 1.5 секунды
    setTimeout(() => {
        if (!game.isRunning && game.lives > 0) {
            game.isRunning = true;
            game.lastTime = performance.now();
            requestAnimationFrame(updateGame);
        }
    }, 1500);
}

function resetPositions() {
    if (!game.platform || !game.ball) return;
    
    // Платформа в центре
    game.platform.x = game.width / 2 - game.platform.width / 2;
    game.platform.y = game.height - 50;
    
    // Шарик над платформой
    game.ball.x = game.width / 2;
    game.ball.y = game.height - 100;
    
    // Случайное направление
    const angle = Math.random() * Math.PI/4 + Math.PI/8; // 22.5-67.5 градусов
    const speed = 3 + ((game.level - 1) * 0.3);
    
    game.ball.dx = Math.cos(angle) * speed * (Math.random() > 0.5 ? 1 : -1);
    game.ball.dy = -Math.sin(angle) * speed;
    
    // Ограничиваем скорость
    limitBallSpeed();
}

function checkLevelCompletion() {
    if (!game.bricks || game.bricks.length === 0) return;
    
    let hasVisibleBricks = false;
    
    // Быстрая проверка - ищем хотя бы один видимый кирпич
    for (let c = 0; c < game.brickColumnCount && !hasVisibleBricks; c++) {
        if (!game.bricks[c]) continue;
        
        for (let r = 0; r < game.brickRowCount; r++) {
            const brick = game.bricks[c][r];
            if (brick && brick.visible) {
                hasVisibleBricks = true;
                break;
            }
        }
    }
    
    // Если кирпичей нет - уровень завершен
    if (!hasVisibleBricks) {
        setTimeout(() => levelComplete(), 100);
    }
}

function levelComplete() {
    // Проверяем, не завершаем ли мы уже уровень
    if (game.completingLevel) return;
    game.completingLevel = true;
    
    // Останавливаем игру
    game.isRunning = false;
    game.isPaused = false;
    
    // Бонус за уровень
    const levelBonus = 1000 * game.level;
    game.score += levelBonus;
    
    if (window.updateScoreDisplay) {
        updateScoreDisplay();
    }
    
    // Следующий уровень
    game.level++;
    
    if (window.updateLevelDisplay) {
        updateLevelDisplay();
    }
    
    // Сообщение
    if (window.showGameMessage) {
        showGameMessage(`Уровень ${game.level - 1} пройден! Бонус: ${levelBonus}`, 'success');
    }
    
    // Сбрасываем позиции
    resetPositions();
    
    // Создаем новый уровень
    if (window.createLevel) {
        createLevel(game.level);
    }
    
    // Перерисовываем
    if (window.drawGame) {
        drawGame();
    }
    
    // Запускаем следующий уровень через 2 секунды
    setTimeout(() => {
        game.completingLevel = false;
        if (!game.isRunning) {
            game.isRunning = true;
            game.lastTime = performance.now();
            requestAnimationFrame(updateGame);
        }
    }, 2000);
}

function gameOver() {
    // Останавливаем игру
    game.isRunning = false;
    game.isPaused = false;
    
    // Сохраняем результаты в БД
    if (window.currentUser && window.updateUserStats) {
        window.updateUserStats(
            window.currentUser.username,
            game.score,        // текущие очки
            game.level,        // текущий уровень
            game.duration || 0 // время игры в секундах
        );
        
        // Обновляем текущего пользователя
        const updatedUser = window.getUserByUsername(window.currentUser.username);
        if (updatedUser) {
            window.updateCurrentUser(updatedUser);
        }
    }
    
    // Показываем сообщение
    if (window.showGameMessage) {
        showGameMessage(`Игра окончена! Финальный счет: ${game.score}`, 'error');
    }
    
    // Рисуем экран Game Over
    if (window.drawGameOverScreen) {
        drawGameOverScreen();
    }
    
    // Обновляем кнопки
    if (window.updateGameButtons) {
        updateGameButtons();
    }
}

// Экспортируем функции
window.updateGame = updateGame;
window.loseLife = loseLife;
window.gameOver = gameOver;
window.levelComplete = levelComplete;
window.handlePlatformMovement = handlePlatformMovement;
window.handleWallCollisions = handleWallCollisions;
window.handlePlatformCollision = handlePlatformCollision;
window.handleBrickCollisions = handleBrickCollisions;
window.checkLevelCompletion = checkLevelCompletion;
window.checkBallBrickCollision = checkBallBrickCollision;
window.resetPositions = resetPositions;
window.limitBallSpeed = limitBallSpeed;
window.tryDropPowerUp = tryDropPowerUp;