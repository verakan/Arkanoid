// Функции отрисовки игровых элементов с разными стилями для уровней

function drawGame() {
    if (!game.ctx || !game.canvas) {
        console.error("Cannot draw: ctx or canvas is null");
        return;
    }
    
    const ctx = game.ctx;
    const canvas = game.canvas;
    
    // Очистка canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Рисуем фон в зависимости от уровня
    drawBackground();
    
    // Рисуем кирпичи
    drawBricks();
    
    // Рисуем платформу
    drawPlatform();
    
    // Рисуем шарик
    drawBall();
    
    // РИСУЕМ БОНУСЫ (если есть функции)
    if (window.drawFallingPowerUps) {
        drawFallingPowerUps();
    }
    
    if (window.drawExtraBalls) {
        drawExtraBalls();
    }
    
    // Рисуем UI только если не в полном экране
    if (!game.fullscreen) {
        drawUI();
    } else {
        // В полном экране рисуем упрощенный UI сверху
        drawFullscreenUI();
    }
}

function drawFullscreenUI() {
    const ctx = game.ctx;
    
    // Сохраняем текущее состояние контекста
    ctx.save();
    
    // Включаем режим композиции для рисования поверх всего
    ctx.globalCompositeOperation = 'source-over';
    
    // Полностью черная панель (без прозрачности) - только верх 50px
    ctx.fillStyle = '#0f172a'; // Темный фон как у canvas
    ctx.fillRect(0, 0, game.width, 45);
    
    // Белая тонкая линия снизу панели
    ctx.fillStyle = '#4cc9f0';
    ctx.fillRect(0, 44, game.width, 1); // Исправлено: линия на y=49, а не 59
    
    // Статистика - поднимаем текст выше
    const stats = [
        { label: 'ОЧКИ', value: game.score, color: '#4cc9f0', x: game.width * 0.25 },
        { label: 'ЖИЗНИ', value: game.lives, color: '#ff9e00', x: game.width * 0.5 },
        { label: 'УРОВЕНЬ', value: game.level, color: '#f72585', x: game.width * 0.75 }
    ];
    
    // Рисуем статистику
    stats.forEach(stat => {
        // Метка
        ctx.font = 'bold 10px Arial';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(stat.label, stat.x, 8);
        
        // Значение
        ctx.font = 'bold 24px Arial'; // Уменьшили размер
        ctx.fillStyle = stat.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(stat.value, stat.x, 28); // Подняли выше (было 35)
    });
    
    // Информация об игроке слева
    if (window.currentUser) {
        ctx.font = '11px Arial';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(window.currentUser.username, 10, 8); // Подняли
        
        if (window.currentUser.best_score) {
            ctx.font = '10px Arial';
            ctx.fillStyle = '#4cc9f0';
            ctx.fillText(`Лучший: ${window.currentUser.best_score}`, 10, 22); // Подняли
        }
    }
    
    // Подсказка справа
    ctx.font = '10px Arial';
    ctx.fillStyle = '#cccccc';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('F - выход', game.width - 10, 8); // Подняли и укоротили текст
    
    ctx.restore();
}


function drawBackground() {
    const ctx = game.ctx;
    
    // Градиентный фон в зависимости от уровня - сочетается с цветами кирпичей
    const gradient = ctx.createLinearGradient(0, 0, 0, game.height);
    
    switch(game.level) {
        case 1: // Холодные синие кирпичи
            gradient.addColorStop(0, '#0a1a2a'); // Темно-синий
            gradient.addColorStop(1, '#1a2a5a'); // Синий
            break;
        case 2: // Фиолетовые кирпичи
            gradient.addColorStop(0, '#1a0033'); // Темно-фиолетовый
            gradient.addColorStop(0.5, '#2a0055'); // Фиолетовый
            gradient.addColorStop(1, '#3a0077'); // Светло-фиолетовый
            break;
        case 3: // Теплые с контрастом
            gradient.addColorStop(0, '#331a00'); // Темно-коричневый
            gradient.addColorStop(1, '#663300'); // Коричневый
            break;
        case 4: // Изумрудные
            gradient.addColorStop(0, '#002a1a'); // Темно-зеленый
            gradient.addColorStop(1, '#005533'); // Зеленый
            break;
        case 5: // Радужные
            gradient.addColorStop(0, '#1a1a33'); // Темно-пурпурный
            gradient.addColorStop(0.5, '#333366'); // Пурпурный
            gradient.addColorStop(1, '#4d4d99'); // Светло-пурпурный
            break;
        case 6: // Пурпурные
            gradient.addColorStop(0, '#330033'); // Темно-пурпурный
            gradient.addColorStop(1, '#660066'); // Пурпурный
            break;
        case 7: // Неоновые
            gradient.addColorStop(0, '#000033'); // Темно-синий
            gradient.addColorStop(0.5, '#1a0066'); // Индиго
            gradient.addColorStop(1, '#330099'); // Фиолетовый
            break;
        default:
            gradient.addColorStop(0, '#00001a'); // Очень темный
            gradient.addColorStop(1, '#1a1a66'); // Темно-фиолетовый
    }
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, game.width, game.height);
    
    // Остальной код drawBackground остается без изменений...
    // Сетка, звезды и т.д.
}

function drawPlatform() {
    const ctx = game.ctx;
    const platform = game.platform;
    
    // Основной цвет платформы всегда синий (#4361ee)
    // Но добавляем эффекты в зависимости от уровня
    let mainColor = '#4361ee'; // Основной синий цвет
    let glowColor = 'rgba(255, 255, 255, 0.3)';
    let shadowColor = 'rgba(0, 0, 0, 0.3)';
    
    switch(game.level) {
        case 1:
            // Просто синий
            break;
        case 2:
            // Синий с фиолетовым свечением
            glowColor = 'rgba(114, 9, 183, 0.4)'; // #7209b7 с прозрачностью
            break;
        case 3:
            // Синий с оранжевым свечением
            glowColor = 'rgba(255, 158, 0, 0.3)'; // #ff9e00
            break;
        case 4:
            // Синий с зеленым свечением
            glowColor = 'rgba(6, 214, 160, 0.3)'; // #06d6a0
            break;
        case 5:
            // Радужная платформа
            const gradient = ctx.createLinearGradient(
                platform.x, platform.y,
                platform.x + platform.width, platform.y
            );
            gradient.addColorStop(0, '#4361ee'); // Синий
            gradient.addColorStop(0.3, '#f72585'); // Розовый (цвет мяча)
            gradient.addColorStop(0.7, '#4cc9f0'); // Голубой
            gradient.addColorStop(1, '#ff9e00'); // Оранжевый
            mainColor = gradient;
            glowColor = 'rgba(255, 255, 255, 0.4)';
            break;
        case 6:
            // Пурпурное свечение
            glowColor = 'rgba(157, 78, 221, 0.4)'; // #9d4edd
            break;
        case 7:
            // Неоновое свечение
            glowColor = 'rgba(255, 0, 110, 0.3)'; // #ff006e
            break;
    }
    
    // Тень платформы
    ctx.fillStyle = shadowColor;
    ctx.fillRect(platform.x, platform.y + platform.height, 
                 platform.width, 5);
    ctx.fillRect(platform.x + platform.width, platform.y, 
                 5, platform.height);
    
    // Основная платформа
    ctx.fillStyle = mainColor;
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    
    // Блик
    const highlightGradient = ctx.createLinearGradient(
        platform.x, platform.y,
        platform.x, platform.y + platform.height
    );
    highlightGradient.addColorStop(0, glowColor);
    highlightGradient.addColorStop(0.5, 'transparent');
    
    ctx.fillStyle = highlightGradient;
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height / 2);
    
    // Контур
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 2;
    ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
    
    // Эффект свечения для высоких уровней
    if (game.level >= 4) {
        // Используем цвет из glowColor для свечения
        const glowHex = glowColor.includes('#') ? 
                       glowColor.substring(0, 7) : 
                       game.level >= 6 ? '#9d4edd' : '#4361ee';
        
        ctx.shadowColor = glowHex;
        ctx.shadowBlur = 15;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.strokeRect(platform.x - 2, platform.y - 2, 
                       platform.width + 4, platform.height + 4);
        ctx.shadowBlur = 0;
    }
}

function drawBall() {
    const ctx = game.ctx;
    const ball = game.ball;
    
    // Основной цвет мяча всегда розовый (#f72585)
    // Но добавляем эффекты в зависимости от уровня
    let ballColor = '#f72585'; // Основной розовый цвет
    let trailColor = 'rgba(247, 37, 133, 0.3)'; // Розовый для следа
    
    switch(game.level) {
        case 1:
            // Просто розовый
            break;
        case 2:
            // Розовый с фиолетовым оттенком
            trailColor = 'rgba(114, 9, 183, 0.3)'; // #7209b7
            break;
        case 3:
            // Розовый с оранжевым оттенком
            trailColor = 'rgba(255, 158, 0, 0.3)'; // #ff9e00
            break;
        case 4:
            // Розовый с зеленым оттенком
            trailColor = 'rgba(6, 214, 160, 0.3)'; // #06d6a0
            break;
        case 5:
            // Радужный шарик
            const gradient = ctx.createRadialGradient(
                ball.x, ball.y, 0,
                ball.x, ball.y, ball.radius
            );
            gradient.addColorStop(0, '#ffffff'); // Белый центр
            gradient.addColorStop(0.2, '#f72585'); // Розовый
            gradient.addColorStop(0.5, '#4361ee'); // Синий (цвет платформы)
            gradient.addColorStop(0.8, '#4cc9f0'); // Голубой
            gradient.addColorStop(1, '#ff9e00'); // Оранжевый
            ballColor = gradient;
            trailColor = 'rgba(255, 0, 110, 0.3)'; // #ff006e
            break;
        case 6:
            // Пурпурный оттенок
            trailColor = 'rgba(157, 78, 221, 0.3)'; // #9d4edd
            break;
        case 7:
            // Неоновый след
            trailColor = 'rgba(255, 0, 110, 0.4)'; // #ff006e
            break;
    }
    
    // Рисуем след для высоких уровней (перед шариком, чтобы был под ним)
    if (game.level >= 3 && game.isRunning) {
        const trailLength = Math.min(5, game.level - 2); // Длиннее след на высоких уровнях
        
        for (let i = trailLength; i > 0; i--) {
            const alpha = 0.4 * (1 - i / trailLength);
            const radius = ball.radius * (1 - i * 0.15);
            
            ctx.beginPath();
            ctx.arc(ball.x - ball.dx * i * 0.3, 
                    ball.y - ball.dy * i * 0.3, 
                    radius, 0, Math.PI * 2);
            ctx.fillStyle = trailColor.replace('0.3', alpha.toFixed(2));
            ctx.fill();
        }
    }
    
    // Шарик
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    
    if (typeof ballColor === 'string') {
        ctx.fillStyle = ballColor;
    } else {
        ctx.fillStyle = ballColor;
    }
    ctx.fill();
    
    // Блик (белый)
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
    
    // Эффект свечения для высоких уровней
    if (game.level >= 5) {
        ctx.shadowColor = '#f72585';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }
}

function drawBrick(brick, col, row) {
    const ctx = game.ctx;
    
    // Специальные эффекты для специальных кирпичей
    if (brick.special) {
        // Анимация для специальных кирпичей
        const pulse = Math.sin(Date.now() / 300) * 0.1 + 0.9;
        const pulseColor = `rgba(255, 255, 255, ${0.3 + Math.sin(Date.now() / 200) * 0.2})`;
        
        // Свечение - используем цвет кирпича
        ctx.shadowColor = brick.color;
        ctx.shadowBlur = 15;
        
        // Также добавляем пульсацию размера
        const pulseWidth = brick.width * pulse;
        const pulseHeight = brick.height * pulse;
        const pulseX = brick.x + (brick.width - pulseWidth) / 2;
        const pulseY = brick.y + (brick.height - pulseHeight) / 2;
        
        ctx.fillStyle = brick.color;
        ctx.fillRect(pulseX, pulseY, pulseWidth, pulseHeight);
        ctx.shadowBlur = 0;
    }
    
    // Основной кирпич
    ctx.fillStyle = brick.color;
    ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
    
    // Внутренняя часть - цвет зависит от уровня
    let innerColor = 'rgba(255, 255, 255, 0.2)';
    
    // Для высоких уровней используем контрастные внутренние цвета
    if (game.level >= 5) {
        // Определяем яркость цвета кирпича
        const hexColor = brick.color;
        const r = parseInt(hexColor.substr(1, 2), 16);
        const g = parseInt(hexColor.substr(3, 2), 16);
        const b = parseInt(hexColor.substr(5, 2), 16);
        const brightness = (r * 299 + g * 587 + b * 114) / 1000;
        
        // Для темных цветов - светлая внутренность, для светлых - темная
        innerColor = brightness > 128 ? 
                    'rgba(0, 0, 0, 0.3)' : 
                    'rgba(255, 255, 255, 0.3)';
    }
    
    ctx.fillStyle = innerColor;
    ctx.fillRect(brick.x + 2, brick.y + 2, 
                 brick.width - 4, brick.height - 4);
    
    // Тень
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(brick.x, brick.y + brick.height, 
                 brick.width, 2);
    ctx.fillRect(brick.x + brick.width, brick.y, 
                 2, brick.height);
    
    // Блик - цвет зависит от уровня
    let highlightColor = 'rgba(255, 255, 255, 0.3)';
    
    // На высоких уровнях блик соответствует цвету кирпича
    if (game.level >= 6) {
        // Создаем полупрозрачную версию цвета кирпича
        const hexToRgba = (hex, alpha) => {
            const r = parseInt(hex.substr(1, 2), 16);
            const g = parseInt(hex.substr(3, 2), 16);
            const b = parseInt(hex.substr(5, 2), 16);
            return `rgba(${r}, ${g}, ${b}, ${alpha})`;
        };
        highlightColor = hexToRgba(brick.color, 0.4);
    }
    
    const gradient = ctx.createLinearGradient(
        brick.x, brick.y,
        brick.x, brick.y + brick.height
    );
    gradient.addColorStop(0, highlightColor);
    gradient.addColorStop(0.5, 'transparent');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(brick.x, brick.y, brick.width, brick.height / 2);
    
    // Контур
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.strokeRect(brick.x, brick.y, brick.width, brick.height);
    
    
}

function drawStars() {
    const ctx = game.ctx;
    const starCount = 20 + game.level * 5;
    
    for (let i = 0; i < starCount; i++) {
        const x = Math.random() * game.width;
        const y = Math.random() * (game.height * 0.5);
        const size = Math.random() * 2 + 1;
        
        // Цвет звезд зависит от уровня
        let starColor;
        switch(game.level) {
            case 1: case 2:
                starColor = `rgba(255, 255, 255, ${Math.random() * 0.5 + 0.3})`;
                break;
            case 3: case 4:
                starColor = `rgba(255, 200, 150, ${Math.random() * 0.5 + 0.3})`;
                break;
            case 5:
                starColor = `rgba(${Math.floor(Math.random() * 200) + 55}, 
                                 ${Math.floor(Math.random() * 200) + 55}, 
                                 255, ${Math.random() * 0.5 + 0.3})`;
                break;
            default:
                // Разноцветные звезды для высоких уровней
                const colors = ['#4cc9f0', '#f72585', '#ff9e00', '#06d6a0', '#ffd166'];
                const color = colors[Math.floor(Math.random() * colors.length)];
                starColor = color.replace(')', `, ${Math.random() * 0.5 + 0.3})`).replace('#', 'rgba(');
        }
        
        ctx.fillStyle = starColor;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
        
        // Для высоких уровней добавляем свечение
        if (game.level >= 6 && size > 1.5) {
            ctx.shadowColor = starColor;
            ctx.shadowBlur = 5;
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }
}




function drawBricks() {
    const ctx = game.ctx;
    let visibleCount = 0;
    
    for (let c = 0; c < game.brickColumnCount; c++) {
        for (let r = 0; r < game.brickRowCount; r++) {
            const brick = game.bricks[c] ? game.bricks[c][r] : null;
            
            if (brick && brick.visible) {
                visibleCount++;
                
                // Рисуем кирпич
                drawBrick(brick, c, r);
            }
        }
    }
}



function drawUI() {
    const ctx = game.ctx;
    
    // Пол внизу с разным стилем
    const floorGradient = ctx.createLinearGradient(0, game.height - 10, 0, game.height);
    floorGradient.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
    floorGradient.addColorStop(1, 'rgba(255, 255, 255, 0.3)');
    
    ctx.fillStyle = floorGradient;
    ctx.fillRect(0, game.height - 10, game.width, 10);
    
    // Граница игрового поля
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.1 + game.level * 0.02})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, game.width - 4, game.height - 4);
    
    // Отображение уровня в углу
    if (game.level >= 2) {
        ctx.fillStyle = `rgba(255, 255, 255, 0.2)`;
        ctx.font = '14px Arial';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'top';
        ctx.fillText(`Уровень ${game.level}`, game.width - 10, 10);
    }

    
}

function drawGameOverScreen() {
    if (!game.ctx || !game.canvas) return;
    
    const ctx = game.ctx;
    const canvas = game.canvas;
    
    // Полупрозрачный черный оверлей
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Текст GAME OVER
    ctx.font = 'bold 60px Arial, sans-serif';
    ctx.fillStyle = '#f72585';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Тень текста
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 15;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 3;
    
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 60);
    
    // Счет
    ctx.font = 'bold 40px Arial, sans-serif';
    ctx.fillStyle = '#4cc9f0';
    ctx.fillText(`Счет: ${game.score}`, canvas.width / 2, canvas.height / 2);
    
    // Уровень
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillStyle = '#ff9e00';
    ctx.fillText(`Достигнут уровень: ${game.level}`, canvas.width / 2, canvas.height / 2 + 50);
    
    // Инструкция
    ctx.font = '20px Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('Нажмите "Сбросить" чтобы начать заново', canvas.width / 2, canvas.height / 2 + 100);
    
    // Сбрасываем тень
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    
    // Анимация пульсации
    const pulse = Math.sin(Date.now() / 500) * 0.2 + 1;
    ctx.font = `bold ${60 * pulse}px Arial, sans-serif`;
    ctx.fillStyle = `rgba(247, 37, 133, ${0.5 + pulse * 0.3})`;
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 60);
}

// Экспортируем функции отрисовки
window.drawGame = drawGame;
window.drawGameOverScreen = drawGameOverScreen;
window.drawBackground = drawBackground;
window.drawPlatform = drawPlatform;
window.drawBall = drawBall;
window.drawBricks = drawBricks;
window.drawUI = drawUI;
window.drawFullscreenUI = drawFullscreenUI; 
window.drawPlatformWithEffects = drawPlatformWithEffects || drawPlatform;
window.drawBallWithEffects = drawBallWithEffects || drawBall;
window.drawExtraBalls = drawExtraBalls || function() {};
window.drawFallingPowerUps = drawFallingPowerUps || function() {};