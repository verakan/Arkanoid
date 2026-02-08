// Страница рекордов (исправленная для localStorage)
async function loadScorePage() {
    console.log("Loading Score page...");
    
    // Используем новые функции из script.js
    let topPlayers = getTopPlayers(20); // Берем топ-20 игроков
    const totalPlayers = getTotalPlayers();
    let userPosition = null;
    
    console.log("Топ игроков:", topPlayers);
    
    // Если текущий пользователь авторизован, получаем его позицию
    if (window.currentUser) {
        const userStats = getUserStats(window.currentUser.username);
        if (userStats) {
            // Получаем позицию в рейтинге из статистики
            userPosition = {
                rank: userStats.rank || 0,
                best_score: userStats.best_score || 0,
                level: userStats.level || 1,
                total_games: userStats.total_games || 0,
                total_score: userStats.total_score || 0
            };
        }
    }
    
    // Если нет данных, показываем демо данные
    if (topPlayers.length === 0) {
        topPlayers = [
            { username: 'Player1', score: 15000, level: 15 },
            { username: 'Player2', score: 12000, level: 12 },
            { username: 'Player3', score: 10000, level: 10 },
            { username: 'Player4', score: 8500, level: 9 },
            { username: 'Player5', score: 7200, level: 8 },
            { username: 'Player6', score: 6000, level: 7 },
            { username: 'Player7', score: 5000, level: 6 },
            { username: 'Player8', score: 4000, level: 5 },
            { username: 'Player9', score: 3000, level: 4 },
            { username: 'Player10', score: 2000, level: 3 }
        ];
    }
    
    // Получаем даты последних рекордов для игроков
    const leaderboardEntries = getLeaderboard(100); // Берем последние 100 записей
    
    return `
        <h2 style="color: var(--dark); margin-bottom: 20px;">🏆 Таблица рекордов</h2>
        
        <div style="background: white; padding: 30px; border-radius: var(--border-radius); box-shadow: var(--shadow); margin-bottom: 30px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3 style="color: var(--dark); margin: 0;">Лучшие игроки</h3>
                <div style="color: var(--gray-dark); font-size: 0.9rem;">
                    Всего игроков: <span style="font-weight: bold; color: var(--primary);">${totalPlayers}</span>
                </div>
            </div>
            
            <div style="overflow-x: auto;">
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%); color: white;">
                            <th style="padding: 15px; text-align: center; width: 80px;">Место</th>
                            <th style="padding: 15px; text-align: left;">Игрок</th>
                            <th style="padding: 15px; text-align: right;">Лучший счет</th>
                            <th style="padding: 15px; text-align: center;">Уровень</th>
                            <th style="padding: 15px; text-align: center;">Последняя игра</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${topPlayers.map((player, index) => {
                            const isCurrentUser = window.currentUser && player.username === window.currentUser.username;
                            const rowStyle = isCurrentUser ? 
                                'background: linear-gradient(90deg, rgba(67, 97, 238, 0.1) 0%, rgba(67, 97, 238, 0.05) 100%); border-left: 4px solid #4361ee;' : 
                                '';
                            
                            // Медальки для первых трех мест
                            let medal = '';
                            if (index === 0) medal = '🥇';
                            else if (index === 1) medal = '🥈';
                            else if (index === 2) medal = '🥉';
                            
                            // Находим дату последнего рекорда для игрока
                            let lastDate = '—';
                            const playerEntry = leaderboardEntries.find(entry => entry.username === player.username);
                            if (playerEntry && playerEntry.achieved_date) {
                                lastDate = formatDate(playerEntry.achieved_date);
                            }
                            
                            return `
                                <tr style="${rowStyle} border-bottom: 1px solid #e9ecef;">
                                    <td style="padding: 12px; text-align: center; font-weight: bold; font-size: 1.1rem;">
                                        ${medal} ${index + 1}
                                    </td>
                                    <td style="padding: 12px; text-align: left; font-weight: ${isCurrentUser ? 'bold' : 'normal'};">
                                        ${isCurrentUser ? '⭐ ' : ''}${player.username}
                                    </td>
                                    <td style="padding: 12px; text-align: right; font-weight: bold; font-size: 1.1rem; color: var(--primary);">
                                        ${player.score.toLocaleString()}
                                    </td>
                                    <td style="padding: 12px; text-align: center;">
                                        <span style="display: inline-block; padding: 4px 12px; background: ${getLevelColor(player.level || 1)}; color: white; border-radius: 20px; font-size: 0.9rem; font-weight: bold;">
                                            ${player.level || 1}
                                        </span>
                                    </td>
                                    <td style="padding: 12px; text-align: center; color: var(--gray-dark); font-size: 0.9rem;">
                                        ${lastDate}
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
            
            ${topPlayers.length === 0 ? `
                <div style="text-align: center; padding: 40px; color: var(--gray-dark);">
                    <div style="font-size: 3rem; margin-bottom: 15px;">🏆</div>
                    <div style="font-size: 1.2rem; margin-bottom: 10px;">Рекордов пока нет</div>
                    <div style="margin-bottom: 20px;">Сыграйте свою первую игру!</div>
                    <button onclick="switchToGamePage()" class="btn-primary">
                        Начать игру
                    </button>
                </div>
            ` : ''}
        </div>
        
        ${window.currentUser ? renderUserPosition(userPosition) : `
            <div style="background: white; padding: 25px; border-radius: var(--border-radius); box-shadow: var(--shadow);">
                <div style="display: flex; align-items: center; gap: 20px;">
                    <div style="font-size: 2.5rem; color: var(--gray);">🔒</div>
                    <div style="flex: 1;">
                        <div style="font-size: 1.1rem; font-weight: bold; color: var(--dark); margin-bottom: 5px;">
                            Войдите в систему
                        </div>
                        <div style="color: var(--gray-dark); margin-bottom: 15px;">
                            Чтобы увидеть свою позицию в рейтинге и сохранять рекорды
                        </div>
                        <button onclick="switchToAuthPage()" class="btn-primary">
                            Войти или зарегистрироваться
                        </button>
                    </div>
                </div>
            </div>
        `}
    `;
}

// Функция для отображения позиции текущего пользователя
function renderUserPosition(userPosition) {
    if (!userPosition || userPosition.rank === 0) {
        return `
            <div style="background: white; padding: 25px; border-radius: var(--border-radius); box-shadow: var(--shadow);">
                <div style="display: flex; align-items: center; gap: 20px;">
                    <div style="font-size: 2.5rem; color: var(--primary);">🎮</div>
                    <div style="flex: 1;">
                        <div style="font-size: 1.1rem; font-weight: bold; color: var(--dark); margin-bottom: 5px;">
                            У вас пока нет рекордов
                        </div>
                        <div style="color: var(--gray-dark); margin-bottom: 15px;">
                            Сыграйте первую игру, чтобы попасть в таблицу рекордов!
                        </div>
                        <button onclick="switchToGamePage()" class="btn-primary">
                            Начать игру
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    return `
        <div style="background: white; padding: 25px; border-radius: var(--border-radius); box-shadow: var(--shadow);">
            <div style="display: flex; align-items: center; gap: 20px; margin-bottom: 20px;">
                <div style="font-size: 2.5rem; color: var(--primary);">⭐</div>
                <div style="flex: 1;">
                    <div style="font-size: 1.1rem; font-weight: bold; color: var(--dark); margin-bottom: 5px;">
                        Ваша позиция в рейтинге
                    </div>
                    <div style="color: var(--gray-dark);">
                        Всего сыграно игр: <strong>${userPosition.total_games}</strong>
                    </div>
                </div>
                <div style="text-align: center; background: linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%); 
                         color: white; padding: 10px 20px; border-radius: var(--border-radius);">
                    <div style="font-size: 0.9rem; opacity: 0.9;">Место</div>
                    <div style="font-size: 2rem; font-weight: bold;">#${userPosition.rank}</div>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px;">
                <div style="padding: 15px; background: #f8f9fa; border-radius: var(--border-radius); text-align: center;">
                    <div style="font-size: 0.9rem; color: var(--gray-dark); margin-bottom: 5px;">Лучший счет</div>
                    <div style="font-size: 1.5rem; font-weight: bold; color: var(--primary);">${userPosition.best_score.toLocaleString()}</div>
                </div>
                
                <div style="padding: 15px; background: #f8f9fa; border-radius: var(--border-radius); text-align: center;">
                    <div style="font-size: 0.9rem; color: var(--gray-dark); margin-bottom: 5px;">Уровень</div>
                    <div style="font-size: 1.5rem; font-weight: bold; color: var(--success);">${userPosition.level}</div>
                </div>
                
                <div style="padding: 15px; background: #f8f9fa; border-radius: var(--border-radius); text-align: center;">
                    <div style="font-size: 0.9rem; color: var(--gray-dark); margin-bottom: 5px;">Всего очков</div>
                    <div style="font-size: 1.5rem; font-weight: bold; color: var(--warning);">
                        ${(userPosition.total_score || 0).toLocaleString()}
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Вспомогательная функция для получения цвета уровня
function getLevelColor(level) {
    if (level >= 15) return '#dc3545'; // Красный
    if (level >= 10) return '#fd7e14'; // Оранжевый
    if (level >= 5) return '#ffc107';  // Желтый
    if (level >= 3) return '#28a745';  // Зеленый
    return '#6c757d';                  // Серый
}

// Вспомогательная функция для форматирования даты
function formatDate(dateString) {
    if (!dateString) return '—';
    try {
        const date = new Date(dateString);
        const now = new Date();
        const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Сегодня';
        if (diffDays === 1) return 'Вчера';
        if (diffDays < 7) return `${diffDays} дней назад`;
        
        return date.toLocaleDateString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    } catch (e) {
        return dateString;
    }
}

// Экспортируем функцию
window.loadScorePage = loadScorePage;