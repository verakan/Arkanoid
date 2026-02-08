// Сохранение и загрузка результатов игры (исправленная для localStorage)
async function saveGameResult(score, level, duration = 0) {
    if (!window.currentUser) {
        console.log("No user logged in, skipping save");
        return;
    }
    
    try {
        const username = window.currentUser.username;
        
        // Используем новую функцию updateUserStats из script.js
        const success = updateUserStats(username, score, level, duration);
        
        if (success) {
            // Получаем обновленную статистику
            const updatedStats = getUserStats(username);
            if (updatedStats) {
                // Обновляем текущего пользователя
                updateCurrentUser(updatedStats);
                
                // Проверяем, побит ли рекорд
                const currentBest = window.currentUser.best_score || 0;
                if (score > currentBest) {
                    showGameMessage(`Новый рекорд: ${score} очков!`, 'success');
                    console.log("New record saved:", score);
                } else {
                    console.log("Game result saved:", score);
                }
            }
        } else {
            console.error("Failed to save game result");
            showGameMessage("Ошибка сохранения результата", 'error');
        }
        
    } catch (error) {
        console.error("Ошибка сохранения результата:", error);
        showGameMessage("Ошибка сохранения результата", 'error');
    }
}

function loadUserStats() {
    if (!window.currentUser) return null;
    
    try {
        // Используем новую функцию getUserStats из script.js
        const stats = getUserStats(window.currentUser.username);
        return stats || window.currentUser;
        
    } catch (error) {
        console.error("Ошибка загрузки статистики:", error);
        return window.currentUser;
    }
}

// Экспортируем функции сохранения
window.saveGameResult = saveGameResult;
window.loadUserStats = loadUserStats;

// Если нужно, добавьте также эти вспомогательные функции:

function showGameMessage(message, type = 'info') {
    // Проверяем, есть ли контейнер для сообщений в игре
    const messageContainer = document.getElementById('game-messages') || createMessageContainer();
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `game-message ${type}`;
    messageDiv.textContent = message;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8'};
        color: white;
        border-radius: var(--border-radius);
        z-index: 1000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: slideIn 0.3s ease;
    `;
    
    messageContainer.appendChild(messageDiv);
    
    // Автоматически удаляем сообщение через 3 секунды
    setTimeout(() => {
        messageDiv.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => messageDiv.remove(), 300);
    }, 3000);
}

function createMessageContainer() {
    const container = document.createElement('div');
    container.id = 'game-messages';
    container.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 1000;
        display: flex;
        flex-direction: column;
        gap: 10px;
        pointer-events: none;
    `;
    document.body.appendChild(container);
    
    // Добавляем CSS анимации
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
    
    return container;
}

