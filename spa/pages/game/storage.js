// Сохранение и загрузка результатов игры

async function saveGameResult() {
    if (!window.currentUser) {
        console.log("No user logged in, skipping save");
        return;
    }
    
    try {
        const currentBest = window.currentUser.best_score || 0;
        const newBestScore = Math.max(currentBest, game.score);
        
        if (newBestScore > currentBest) {
            // Обновляем пользователя
            window.currentUser.best_score = newBestScore;
            window.currentUser.total_games = (window.currentUser.total_games || 0) + 1;
            window.currentUser.total_score = (window.currentUser.total_score || 0) + game.score;
            
            // Сохраняем в localStorage
            localStorage.setItem('currentUser', JSON.stringify(window.currentUser));
            
            // Сохраняем в БД
            if (window.executeSQL) {
                window.executeSQL(
                    'UPDATE users SET best_score = ?, total_games = ?, total_score = ? WHERE id = ?',
                    [newBestScore, window.currentUser.total_games, window.currentUser.total_score, window.currentUser.id]
                );
                
                // Добавляем в таблицу рекордов
                window.executeSQL(
                    'INSERT INTO leaderboard (user_id, username, score, level) VALUES (?, ?, ?, ?)',
                    [window.currentUser.id, window.currentUser.username, game.score, game.level]
                );
            }
            
            showGameMessage(`Новый рекорд: ${game.score} очков!`, 'success');
            console.log("New record saved:", game.score);
        } else {
            // Все равно обновляем статистику
            if (window.executeSQL) {
                window.executeSQL(
                    'UPDATE users SET total_games = total_games + 1, total_score = total_score + ? WHERE id = ?',
                    [game.score, window.currentUser.id]
                );
            }
            console.log("Game result saved:", game.score);
        }
        
        // Обновляем глобальную переменную пользователя
        if (window.updateCurrentUser) {
            window.updateCurrentUser(window.currentUser);
        }
        
    } catch (error) {
        console.error("Ошибка сохранения результата:", error);
        showGameMessage("Ошибка сохранения результата", 'error');
    }
}

function loadUserStats() {
    if (!window.currentUser) return null;
    
    try {
        if (window.executeSQL) {
            const result = window.executeSQL(
                'SELECT * FROM users WHERE id = ?',
                [window.currentUser.id]
            );
            
            if (result && result[0]) {
                return result[0];
            }
        }
    } catch (error) {
        console.error("Ошибка загрузки статистики:", error);
    }
    
    return window.currentUser;
}

// Экспортируем функции сохранения
window.saveGameResult = saveGameResult;
window.loadUserStats = loadUserStats;