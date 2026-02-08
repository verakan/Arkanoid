"use strict";

// Глобальные переменные
let currentUser = null;
let SPAState = {};
let database = {
    users: [],
    leaderboard: [],
    game_sessions: [],
    nextUserId: 1,
    nextLeaderboardId: 1,
    nextSessionId: 1
};

// Функция для обновления текущего пользователя (глобально)
function updateCurrentUser(user) {
    currentUser = user;
    window.currentUser = user;
    updateNavigation();
    
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
    } else {
        localStorage.removeItem('currentUser');
    }
}

// Инициализация приложения
async function initApp() {
    console.log("Initializing app...");
    
    try {
        // Инициализация БД
        await initDatabase();
        
        // Проверка авторизации
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            try {
                const user = JSON.parse(savedUser);
                const freshUser = getUserByUsername(user.username);
                if (freshUser) {
                    updateCurrentUser(freshUser);
                } else {
                    updateCurrentUser(null);
                }
            } catch (e) {
                console.error("Ошибка загрузки пользователя:", e);
                updateCurrentUser(null);
            }
        }
        
        // Загружаем начальную страницу
        if (!window.location.hash || window.location.hash === '#') {
            window.location.hash = '#Main';
        }
        
        // Назначаем обработчик изменения hash
        window.onhashchange = switchToStateFromURLHash;
        
        // Первоначальная загрузка
        await switchToStateFromURLHash();
        
        console.log("App initialized successfully");
        
    } catch (error) {
        console.error("Ошибка инициализации:", error);
        document.getElementById('IPage').innerHTML = 
            '<div class="message error">Ошибка загрузки приложения</div>';
    }
}

// Инициализация базы данных (замена SQL.js на localStorage)
async function initDatabase() {
    console.log("Инициализация БД на localStorage...");
    
    try {
        // Пробуем загрузить сохраненную базу данных из localStorage
        const savedDb = localStorage.getItem('arkanoid_database');
        
        if (savedDb) {
            try {
                const parsed = JSON.parse(savedDb);
                database = parsed;
                
                // Миграция для старых версий
                if (!database.nextUserId) database.nextUserId = 1;
                if (!database.nextLeaderboardId) database.nextLeaderboardId = 1;
                if (!database.nextSessionId) database.nextSessionId = 1;
                
                console.log("База данных загружена из localStorage");
                console.log(`Пользователей: ${database.users.length}, Рекордов: ${database.leaderboard.length}`);
            } catch (e) {
                console.warn("Не удалось загрузить БД, создаем новую:", e);
                resetDatabase();
            }
        } else {
            resetDatabase();
            console.log("Создана новая база данных");
        }
        
        // Создаем тестового пользователя если база пустая
        if (database.users.length === 0) {
            const testUser = {
                id: database.nextUserId++,
                username: "test",
                password_hash: hashPassword("test123"),
                email: "test@example.com",
                level: 1,
                best_score: 1500,
                total_games: 5,
                total_score: 7500,
                registration_date: new Date().toISOString(),
                last_login: new Date().toISOString()
            };
            database.users.push(testUser);
            saveDatabase();
            
            // Добавляем тестовые рекорды
            for (let i = 1; i <= 5; i++) {
                database.leaderboard.push({
                    id: database.nextLeaderboardId++,
                    user_id: testUser.id,
                    username: `Player${i}`,
                    score: Math.floor(Math.random() * 2000) + 1000,
                    level: Math.floor(Math.random() * 10) + 1,
                    achieved_date: new Date(Date.now() - i * 86400000).toISOString()
                });
            }
            saveDatabase();
        }
        
        console.log("База данных инициализирована");
        
    } catch (error) {
        console.error("Критическая ошибка БД:", error);
        resetDatabase();
    }
}

// Сброс базы данных
function resetDatabase() {
    database = {
        users: [],
        leaderboard: [],
        game_sessions: [],
        nextUserId: 1,
        nextLeaderboardId: 1,
        nextSessionId: 1
    };
    saveDatabase();
}

// Сохранение базы данных в localStorage
function saveDatabase() {
    try {
        localStorage.setItem('arkanoid_database', JSON.stringify(database));
    } catch (error) {
        console.error("Ошибка сохранения БД:", error);
    }
}

// Получение пользователя по имени
function getUserByUsername(username) {
    return database.users.find(u => u.username === username) || null;
}

// Получение пользователя по ID
function getUserById(id) {
    return database.users.find(u => u.id === id) || null;
}

// Регистрация нового пользователя
function registerUser(username, password, email = '') {
    try {
        if (getUserByUsername(username)) {
            return { 
                success: false, 
                message: 'Пользователь с таким именем уже существует' 
            };
        }
        
        const passwordHash = hashPassword(password);
        
        const newUser = {
            id: database.nextUserId++,
            username: username,
            password_hash: passwordHash,
            email: email,
            level: 1,
            best_score: 0,
            total_games: 0,
            total_score: 0,
            registration_date: new Date().toISOString(),
            last_login: new Date().toISOString()
        };
        
        database.users.push(newUser);
        saveDatabase();

        updateCurrentUser(newUser);
        
        return { 
            success: true, 
            user: newUser,
            message: 'Регистрация успешна!' 
        };
    } catch (error) {
        console.error("Ошибка регистрации:", error);
        return { 
            success: false, 
            message: 'Внутренняя ошибка сервера' 
        };
    }
}

// Авторизация пользователя
// В script.js функция loginUser должна возвращать успех И обновлять currentUser
function loginUser(username, password) {
    try {
        const user = getUserByUsername(username);
        if (!user) {
            return { success: false, message: 'Пользователь не найден' };
        }
        
        const passwordHash = hashPassword(password);
        if (user.password_hash !== passwordHash) {
            return { success: false, message: 'Неверный пароль' };
        }
        
        user.last_login = new Date().toISOString();
        saveDatabase();
        
        updateCurrentUser(user);
        
        return { 
            success: true, 
            user: user,
            message: 'Вход выполнен успешно!' 
        };
    } catch (error) {
        console.error("Ошибка входа:", error);
        return { 
            success: false, 
            message: 'Внутренняя ошибка сервера' 
        };
    }
}

// Обновление статистики пользователя после игры
function updateUserStats(username, score, level, duration = 0) {
    try {
        // Получаем пользователя
        const user = getUserByUsername(username);
        if (!user) {
            console.error("Пользователь не найден:", username);
            return false;
        }
        
        // Обновляем лучший результат
        let bestScore = user.best_score || 0;
        if (score > bestScore) {
            bestScore = score;
            console.log("Новый рекорд для пользователя", username, ":", bestScore);
        }
        
        // Обновляем общую статистику
        user.best_score = bestScore;
        user.total_games = (user.total_games || 0) + 1;
        user.total_score = (user.total_score || 0) + score;
        user.last_login = new Date().toISOString();
        
        // Добавляем запись в лидерборд
        const leaderboardEntry = {
            id: database.nextLeaderboardId++,
            user_id: user.id,
            username: username,
            score: score,
            level: level,
            achieved_date: new Date().toISOString()
        };
        database.leaderboard.push(leaderboardEntry);
        
        // Добавляем запись об игровой сессии
        if (duration > 0) {
            const sessionEntry = {
                id: database.nextSessionId++,
                user_id: user.id,
                score: score,
                level: level,
                duration: duration,
                start_time: new Date().toISOString()
            };
            database.game_sessions.push(sessionEntry);
        }
        
        // Ограничиваем лидерборд (храним только 100 лучших записей)
        database.leaderboard.sort((a, b) => b.score - a.score);
        if (database.leaderboard.length > 100) {
            database.leaderboard = database.leaderboard.slice(0, 100);
        }
        
        // Сохраняем изменения
        saveDatabase();
        
        // Обновляем текущего пользователя в памяти
        if (currentUser && currentUser.username === username) {
            updateCurrentUser(user);
        }
        
        console.log("Статистика успешно обновлена для пользователя:", username);
        console.log("Текущий рекорд:", bestScore, "Всего игр:", user.total_games, "Всего очков:", user.total_score);
        
        return true;
    } catch (error) {
        console.error("Ошибка обновления статистики:", error);
        return false;
    }
}

// Получение общего количества игроков
function getTotalPlayers() {
    return database.users.length;
}

// Получение общего количества игр
function getTotalGames() {
    return database.users.reduce((sum, user) => sum + (user.total_games || 0), 0);
}

// Получение общего количества очков
function getTotalScore() {
    return database.users.reduce((sum, user) => sum + (user.total_score || 0), 0);
}

// Получение топа игроков по лучшему результату
function getTopPlayers(limit = 10) {
    return database.users
        .filter(u => u.best_score > 0)
        .sort((a, b) => b.best_score - a.best_score)
        .slice(0, limit)
        .map(u => ({
            username: u.username,
            score: u.best_score,
            level: u.level
        }));
}

// Получение лидерборда (последние рекорды)
function getLeaderboard(limit = 10) {
    return database.leaderboard
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map(entry => ({
            username: entry.username,
            score: entry.score,
            level: entry.level,
            achieved_date: entry.achieved_date
        }));
}

// Получение статистики пользователя
function getUserStats(username) {
    const user = getUserByUsername(username);
    if (!user) {
        return null;
    }
    
    // Получаем последние игры пользователя
    const recentGames = database.game_sessions
        .filter(s => s.user_id === user.id)
        .sort((a, b) => new Date(b.start_time) - new Date(a.start_time))
        .slice(0, 5)
        .map(s => ({
            score: s.score,
            level: s.level,
            duration: s.duration,
            start_time: s.start_time
        }));
    
    // Получаем позицию в рейтинге
    const sortedUsers = [...database.users]
        .filter(u => u.best_score > 0)
        .sort((a, b) => b.best_score - a.best_score);
    
    let rank = sortedUsers.findIndex(u => u.id === user.id) + 1;
    if (rank === 0) rank = sortedUsers.length + 1;
    
    return {
        ...user,
        recent_games: recentGames,
        rank: rank
    };
}

// Вспомогательная функция для хеширования пароля
function hashPassword(password) {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString(16);
}

// Роутинг
async function switchToStateFromURLHash() {
    console.log("Hash changed to:", window.location.hash);
    
    const URLHash = window.location.hash;
    const stateStr = URLHash.substring(1) || 'Main';
    
    SPAState = { pagename: stateStr };
    
    await renderPage();
}

async function renderPage() {
    const container = document.getElementById('IPage');
    
    if (!container) {
        console.error("Контейнер страницы не найден!");
        return;
    }
    
    console.log("Rendering page:", SPAState.pagename);
    
    container.innerHTML = '<div class="loading">Загрузка...</div>';
    
    try {
        let pageHTML = "";
        
        const loadFunctionName = 'load' + SPAState.pagename + 'Page';
        console.log("Looking for function:", loadFunctionName);
        
        if (typeof window[loadFunctionName] === 'function') {
            pageHTML = await window[loadFunctionName]();
        } else {
            pageHTML = `<div class='message error'>Страница "${SPAState.pagename}" не найдена</div>`;
        }
        
        container.innerHTML = pageHTML;
        updateNavigation();
        updateActiveNavButton();
        
        // Если это страница игры - инициализируем игру
        if (SPAState.pagename === 'Game') {
            setTimeout(() => {
                if (typeof initArkanoidGame === 'function') {
                    console.log("Initializing Arkanoid game from renderPage");
                    initArkanoidGame();
                } else {
                    console.error("initArkanoidGame function not found!");
                }
            }, 100);
        }
        
    } catch (error) {
        console.error("Ошибка рендеринга:", error);
        container.innerHTML = `<div class='message error'>Ошибка загрузки страницы: ${error.message}</div>`;
    }
}

// Навигация
function switchToState(newState) {
    console.log("Switching to state:", newState);
    window.location.hash = newState.pagename;
}

function switchToMainPage() {
    switchToState({ pagename: 'Main' });
}

function switchToGamePage() {
    if (!currentUser) {
        alert("Для игры нужно войти в систему!");
        switchToAuthPage();
        return;
    }
    switchToState({ pagename: 'Game' });
}

function switchToScorePage() {
    switchToState({ pagename: 'Score' });
}

function switchToProfilePage() {
    if (!currentUser) {
        switchToAuthPage();
        return;
    }
    switchToState({ pagename: 'Profile' });
}

function switchToRulesPage() {
    switchToState({ pagename: 'Rules' });
}

function switchToAuthPage() {
    switchToState({ pagename: 'Auth' });
}

// Обновление навигационной панели
function updateNavigation() {
    const authBtn = document.getElementById('auth-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const userSpan = document.getElementById('current-user');
    const avatar = document.getElementById('user-avatar');
    const profileBtn = document.getElementById('profile-btn');
    const gameBtn = document.getElementById('game-btn');
    
    if (currentUser && currentUser.username) {
        console.log("Updating navigation for user:", currentUser.username);
        
        if (userSpan) userSpan.textContent = currentUser.username;
        if (authBtn) authBtn.style.display = 'none';
        if (logoutBtn) logoutBtn.style.display = 'inline-block';
        if (profileBtn) profileBtn.style.display = 'inline-block';
        if (gameBtn) gameBtn.style.display = 'inline-block';
        if (avatar) {
            avatar.textContent = currentUser.username.charAt(0).toUpperCase();
            avatar.style.display = 'inline-block';
        }
    } else {
        console.log("Updating navigation for guest");
        
        if (userSpan) userSpan.textContent = 'Гость';
        if (authBtn) authBtn.style.display = 'inline-block';
        if (logoutBtn) logoutBtn.style.display = 'none';
        if (profileBtn) profileBtn.style.display = 'none';
        if (gameBtn) gameBtn.style.display = 'inline-block';
        if (avatar) {
            avatar.style.display = 'none';
        }
    }
}

function updateActiveNavButton() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const currentPage = SPAState.pagename;
    
    navButtons.forEach(btn => {
        btn.classList.remove('active');
        
        const btnText = btn.textContent.trim();
        if (
            (currentPage === 'Main' && btnText.includes('Главная')) ||
            (currentPage === 'Game' && btnText.includes('Игра')) ||
            (currentPage === 'Score' && btnText.includes('Рекорды')) ||
            (currentPage === 'Profile' && btnText.includes('Профиль')) ||
            (currentPage === 'Rules' && btnText.includes('Правила')) ||
            (currentPage === 'Auth' && (btnText.includes('Войти') || btnText.includes('Регистрация')))
        ) {
            btn.classList.add('active');
        }
    });
}

// Выход из системы
function logout() {
    console.log("Logging out user");
    updateCurrentUser(null);
    switchToMainPage();
}

// Экспортируем функции для глобального использования
window.switchToMainPage = switchToMainPage;
window.switchToGamePage = switchToGamePage;
window.switchToScorePage = switchToScorePage;
window.switchToProfilePage = switchToProfilePage;
window.switchToRulesPage = switchToRulesPage;
window.switchToAuthPage = switchToAuthPage;
window.logout = logout;

window.getTotalPlayers = getTotalPlayers;
window.getTotalGames = getTotalGames;
window.getTotalScore = getTotalScore;
window.getTopPlayers = getTopPlayers;
window.getLeaderboard = getLeaderboard;
window.getUserStats = getUserStats;

window.registerUser = registerUser;
window.loginUser = loginUser;
window.updateUserStats = updateUserStats;
window.updateCurrentUser = updateCurrentUser;

window.currentUser = currentUser;
window.database = database;

// Инициализация при загрузке
window.addEventListener('DOMContentLoaded', initApp);