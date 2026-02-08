// Создание и управление уровнями с разным дизайном

function createLevel(levelNumber) {
    console.log(`Creating level ${levelNumber}`);
    
    // Сбрасываем кирпичи
    game.bricks = [];
    
    // Настройки уровня в зависимости от номера
    switch(levelNumber) {
        case 1:
            // Уровень 1: Простой, 4 ряда
            game.brickRowCount = 4;
            game.brickColumnCount = 8;
            game.ball.speed = 7;
            break;
            
        case 2:
            // Уровень 2: Средний, 5 рядов
            game.brickRowCount = 5;
            game.brickColumnCount = 10;
            game.ball.speed = 9;
            break;
            
        case 3:
            // Уровень 3: Сложный, 6 рядов
            game.brickRowCount = 6;
            game.brickColumnCount = 12;
            game.ball.speed = 11;
            break;
            
        case 4:
            // Уровень 4: Очень сложный, пирамида
            game.brickRowCount = 7;
            game.brickColumnCount = 14;
            game.ball.speed = 13;
            break;
            
        case 5:
            // Уровень 5: Экстремальный, шахматный порядок
            game.brickRowCount = 8;
            game.brickColumnCount = 16;
            game.ball.speed = 15;
            break;
            
        case 6:
            // Уровень 6: Экстремальный, шахматный порядок
            game.brickRowCount = 9;
            game.brickColumnCount = 17;
            game.ball.speed = 17;
            break;
            
        case 7:
            // Уровень 7: Экстремальный, шахматный порядок
            game.brickRowCount = 10;
            game.brickColumnCount = 16;
            game.ball.speed = 19;
            break;

        default:
            // Для уровней выше 7 увеличиваем сложность
            game.brickRowCount = 9 + Math.floor(levelNumber / 2);
            game.brickColumnCount = 20 + Math.floor(levelNumber / 2);
            game.ball.speed = 19 + (levelNumber * 0.3);
    }
    
    // Рассчитываем ширину кирпича так, чтобы они помещались на экран
    const maxBrickWidth = (game.width - game.brickPadding * 2) / game.brickColumnCount;
    game.brickWidth = Math.min(80, maxBrickWidth - game.brickPadding);
    
    // Рассчитываем отступ слева для центрирования
    const totalWidth = game.brickColumnCount * (game.brickWidth + game.brickPadding) - game.brickPadding;
    game.brickOffsetLeft = (game.width - totalWidth) / 2;
    
    // Создаем кирпичи для уровня
    createBricksForLevel(levelNumber);
    
    console.log(`Level ${levelNumber} created with ${game.brickRowCount} rows and ${game.brickColumnCount} columns`);
    console.log(`Brick width: ${game.brickWidth}, offset: ${game.brickOffsetLeft}`);
}

function createBricksForLevel(levelNumber) {
    const colors = game.levelColors[(levelNumber - 1) % game.levelColors.length];
    
    for (let c = 0; c < game.brickColumnCount; c++) {
        game.bricks[c] = [];
        for (let r = 0; r < game.brickRowCount; r++) {
            const brickX = c * (game.brickWidth + game.brickPadding) + game.brickOffsetLeft;
            const brickY = r * (game.brickHeight + game.brickPadding) + game.brickOffsetTop;
            
            // Разные паттерны для разных уровней
            let visible = true;
            let points = 0;
            let colorIndex = 0;
            
            switch(levelNumber) {
                case 1:
                    // Все кирпичи видны, простой градиент
                    colorIndex = r % colors.length;
                    points = 10 * (game.brickRowCount - r);
                    break;
                    
                case 2:
                    // Шахматный порядок
                    visible = (c + r) % 2 === 0;
                    colorIndex = c % colors.length;
                    points = 15 * (game.brickRowCount - r);
                    break;
                    
                case 3:
                    // Диагональные полосы
                    visible = (c + levelNumber) % 3 !== 0;
                    colorIndex = (c + r) % colors.length;
                    points = 20 * (game.brickRowCount - r);
                    break;
                    
                case 4:
                    // Пирамида (меньше кирпичей сверху)
                    const center = game.brickColumnCount / 2;
                    const distanceFromCenter = Math.abs(c - center);
                    visible = r >= distanceFromCenter;
                    colorIndex = Math.floor(r / 2) % colors.length;
                    points = 25 * (game.brickRowCount - r);
                    break;
                    
                case 5:
                    // Случайный паттерн
                    visible = Math.random() > 0.3;
                    colorIndex = Math.floor(Math.random() * colors.length);
                    points = 30 * (game.brickRowCount - r);
                    break;
                    
                case 6:
                    const centerPyramid = game.brickColumnCount / 2;
                    const distanceCenter = Math.abs(c - centerPyramid);
                    let pyramidVisible = r >= distanceCenter;
                    const checkerboard = (c + r) % 2 === 0;
                    visible = pyramidVisible && checkerboard;
                    colorIndex = (Math.floor(r / 2) + Math.floor(distanceCenter)) % colors.length;
                    points = 50 * (game.brickRowCount - r) * (1 - distanceCenter / centerPyramid);
                    points = Math.max(25, Math.round(points));
                    break;   

                case 7:
                    const centerBrilliant = game.brickColumnCount / 2; 
                    const maxDist = Math.floor(game.brickColumnCount / 2); 
                    const horDistance = Math.abs(c - centerBrilliant);
                    const totalDistance = Math.floor(horDistance) + r;
                    const maxTotalDistance = maxDist + Math.floor(game.brickRowCount / 2); 
                    visible = totalDistance <= maxTotalDistance;
                    if (visible) {
                        visible = (c + Math.floor(r / 2)) % 2 === 0;
                    }
                    const positionInDiamond = totalDistance / maxTotalDistance;
                    colorIndex = Math.floor(positionInDiamond * colors.length);
                    const distanceFromDiamondCenter = Math.abs(totalDistance - maxDist);
                    const diamondCenterBonus = 1 - (distanceFromDiamondCenter / maxDist);
                    const rowBonus = 1 + (game.brickRowCount - r) * 0.5;
                    points = Math.round(60 * diamondCenterBonus * rowBonus);
                    points = Math.max(45, points);
                    break;   

                default:
                    // Для более высоких уровней - сложный паттерн
                    const pattern = (c * levelNumber + r * 2) % 4;
                    visible = pattern !== 0;
                    colorIndex = (c + r + levelNumber) % colors.length;
                    points = 35 * (game.brickRowCount - r);
            }
            
            game.bricks[c][r] = {
                x: brickX,
                y: brickY,
                width: game.brickWidth,
                height: game.brickHeight,
                color: colors[colorIndex],
                visible: visible,
                points: points,
                level: levelNumber,
                special: levelNumber >= 3 && Math.random() > 0.7 // Специальные кирпичи на высоких уровнях
            };
        }
    }
    
    // Проверяем, что кирпичи не выходят за пределы экрана
    validateBrickPositions();
}

function validateBrickPositions() {
    let errors = 0;
    
    for (let c = 0; c < game.brickColumnCount; c++) {
        for (let r = 0; r < game.brickRowCount; r++) {
            const brick = game.bricks[c][r];
            
            // Проверяем, что кирпич в пределах canvas
            if (brick.x < 0 || brick.x + brick.width > game.width) {
                console.warn(`Brick [${c},${r}] out of bounds: x=${brick.x}, width=${brick.width}, canvas width=${game.width}`);
                errors++;
            }
            
            if (brick.y < 0 || brick.y + brick.height > game.height) {
                console.warn(`Brick [${c},${r}] out of bounds vertically: y=${brick.y}, height=${brick.height}, canvas height=${game.height}`);
                errors++;
            }
        }
    }
    
    if (errors > 0) {
        console.error(`Found ${errors} bricks out of bounds!`);
    }
}


// Экспортируем функции уровней
window.createLevel = createLevel;
window.createBricksForLevel = createBricksForLevel;
window.validateBrickPositions = validateBrickPositions;
