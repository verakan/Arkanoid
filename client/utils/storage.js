// Утилиты для работы с localStorage

// Простое хеширование для демо
async function hashPassword(password) {
    try {
        // Простой хеш для демонстрации
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash).toString(16);
    } catch (error) {
        console.error('Ошибка хеширования:', error);
        return password; // В демо-версии возвращаем пароль как есть
    }
}

// Сохранение данных
function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error('Ошибка сохранения:', error);
        return false;
    }
}

// Загрузка данных
function loadFromStorage(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Ошибка загрузки:', error);
        return null;
    }
}

// Экспортируем функции
window.StorageUtils = {
    saveToStorage,
    loadFromStorage,
    hashPassword
};