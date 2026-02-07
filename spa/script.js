"use strict";

// Глобальные переменные
let db = null;
let currentUser = null;
let SPAState = {};

// Функция для обновления текущего пользователя (глобально)
function updateCurrentUser(user) {
    currentUser = user;
    window.currentUser = user; // Делаем глобально доступным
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
                // Загружаем актуальные данные пользователя из БД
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

// Инициализация базы данных SQL.js
async function initDatabase() {
    try {
        if (typeof initSqlJs === 'undefined') {
            throw new Error('SQL.js не загружен! Пожалуйста, проверьте подключение скрипта SQL.js');
        }
        
        const SQL = await initSqlJs({
            locateFile: file => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
        });
        
        // Пробуем загрузить сохраненную базу данных из localStorage
        let savedDb = localStorage.getItem('arkanoid_db');
        if (savedDb) {
            try {
                const buffer = new Uint8Array(JSON.parse(savedDb).data);
                db = new SQL.Database(buffer);
                console.log("База данных загружена из localStorage");
            } catch (e) {
                console.warn("Не удалось загрузить БД, создаем новую:", e);
                db = new SQL.Database();
            }
        } else {
            db = new SQL.Database();
            console.log("Создана новая база данных");
        }
        
        createTables();
        console.log("База данных инициализирована");
        
        // Автосохранение при изменении БД
        setInterval(saveDatabaseToStorage, 30000);
        
    } catch (error) {
        console.error("Критическая ошибка БД:", error);
        throw error; // Пробрасываем ошибку дальше
    }
}

// Функция сохранения БД в localStorage
function saveDatabaseToStorage() {
    if (!db) return;
    
    try {
        const data = db.export();
        const buffer = Array.from(new Uint8Array(data));
        localStorage.setItem('arkanoid_db', JSON.stringify({ data: buffer }));
        console.log("База данных сохранена в localStorage");
    } catch (error) {
        console.error("Ошибка сохранения БД:", error);
    }
}

// Создание таблиц в БД
function createTables() {
    try {
        // Таблица пользователей
        db.run(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                email TEXT,
                level INTEGER DEFAULT 1,
                best_score INTEGER DEFAULT 0,
                total_games INTEGER DEFAULT 0,
                total_score INTEGER DEFAULT 0,
                registration_date DATETIME DEFAULT CURRENT_TIMESTAMP,
                last_login DATETIME
            )
        `);
        
        // Таблица лидерборда
        db.run(`
            CREATE TABLE IF NOT EXISTS leaderboard (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                username TEXT NOT NULL,
                score INTEGER NOT NULL,
                level INTEGER NOT NULL,
                achieved_date DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        `);
        
        // Таблица игровых сессий
        db.run(`
            CREATE TABLE IF NOT EXISTS game_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                score INTEGER NOT NULL,
                level INTEGER NOT NULL,
                duration INTEGER NOT NULL,
                start_time DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        `);
        
        // Создаем индекс для быстрого поиска по лидерборду
        db.run('CREATE INDEX IF NOT EXISTS idx_leaderboard_score ON leaderboard(score DESC)');
        db.run('CREATE INDEX IF NOT EXISTS idx_leaderboard_username ON leaderboard(username)');
        db.run('CREATE INDEX IF NOT EXISTS idx_users_best_score ON users(best_score DESC)');
        
        console.log("Таблицы созданы успешно");
    } catch (error) {
        console.error("Ошибка создания таблиц:", error);
        throw error;
    }
}

// Функция выполнения SQL запросов
function executeSQL(sql, params = []) {
    try {
        if (!db) {
            throw new Error("База данных не инициализирована");
        }
        
        console.log("Executing SQL:", sql, "Params:", params);
        
        if (sql.trim().toUpperCase().startsWith('SELECT')) {
            // Для SELECT запросов используем prepare
            const stmt = db.prepare(sql);
            if (params && params.length > 0) {
                stmt.bind(params);
            }
            
            const results = [];
            while (stmt.step()) {
                results.push(stmt.getAsObject());
            }
            stmt.free();
            return results;
        } else {
            // Для INSERT, UPDATE, DELETE используем run
            if (params && params.length > 0) {
                db.run(sql, params);
            } else {
                db.run(sql);
            }
            
            // Для INSERT возвращаем ID последней вставленной записи
            if (sql.trim().toUpperCase().startsWith('INSERT')) {
                const result = db.exec("SELECT last_insert_rowid() as id");
                return result[0] ? result[0].values[0][0] : null;
            }
            
            return null;
        }
    } catch (error) {
        console.error("SQL ошибка:", error, "SQL:", sql, "Params:", params);
        throw error;
    }
}

// Получение пользователя по имени
function getUserByUsername(username) {
    try {
        const result = executeSQL('SELECT * FROM users WHERE username = ?', [username]);
        return result.length > 0 ? result[0] : null;
    } catch (error) {
        console.error("Ошибка получения пользователя:", error);
        return null;
    }
}

// Получение пользователя по ID
function getUserById(id) {
    try {
        const result = executeSQL('SELECT * FROM users WHERE id = ?', [id]);
        return result.length > 0 ? result[0] : null;
    } catch (error) {
        console.error("Ошибка получения пользователя по ID:", error);
        return null;
    }
}

// Регистрация нового пользователя
function registerUser(username, password, email = '') {
    try {
        // Проверяем, существует ли пользователь
        const existingUser = getUserByUsername(username);
        if (existingUser) {
            return { 
                success: false, 
                message: 'Пользователь с таким именем уже существует' 
            };
        }
        
        // Хешируем пароль
        const passwordHash = StorageUtils.hashPassword(password);
        
        // Вставляем нового пользователя
        const userId = executeSQL(
            `INSERT INTO users (username, password_hash, email, registration_date, last_login) 
             VALUES (?, ?, ?, datetime('now'), datetime('now'))`,
            [username, passwordHash, email]
        );
        
        if (userId) {
            const newUser = getUserById(userId);
            return { 
                success: true, 
                user: newUser,
                message: 'Регистрация успешна!' 
            };
        } else {
            return { 
                success: false, 
                message: 'Ошибка при создании пользователя' 
            };
        }
    } catch (error) {
        console.error("Ошибка регистрации:", error);
        return { 
            success: false, 
            message: 'Внутренняя ошибка сервера' 
        };
    }
}

// Авторизация пользователя
function loginUser(username, password) {
    try {
        // Получаем пользователя
        const user = getUserByUsername(username);
        if (!user) {
            return { 
                success: false, 
                message: 'Пользователь не найден' 
            };
        }
        
        // Проверяем пароль
        const passwordHash = StorageUtils.hashPassword(password);
        if (user.password_hash !== passwordHash) {
            return { 
                success: false, 
                message: 'Неверный пароль' 
            };
        }
        
        // Обновляем время последнего входа
        executeSQL(
            'UPDATE users SET last_login = datetime("now") WHERE id = ?',
            [user.id]
        );
        
        // Получаем обновленного пользователя
        const updatedUser = getUserById(user.id);
        
        return { 
            success: true, 
            user: updatedUser,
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
        const totalGames = (user.total_games || 0) + 1;
        const totalScore = (user.total_score || 0) + score;
        
        // Обновляем данные в БД
        executeSQL(
            `UPDATE users 
             SET best_score = ?, 
                 total_games = ?, 
                 total_score = ?,
                 last_login = datetime('now')
             WHERE id = ?`,
            [bestScore, totalGames, totalScore, user.id]
        );
        
        // Добавляем запись в лидерборд
        executeSQL(
            `INSERT INTO leaderboard (user_id, username, score, level, achieved_date) 
             VALUES (?, ?, ?, ?, datetime('now'))`,
            [user.id, username, score, level]
        );
        
        // Добавляем запись об игровой сессии
        if (duration > 0) {
            executeSQL(
                `INSERT INTO game_sessions (user_id, score, level, duration, start_time) 
                 VALUES (?, ?, ?, ?, datetime('now'))`,
                [user.id, score, level, duration]
            );
        }
        
        // Обновляем текущего пользователя в памяти
        if (currentUser && currentUser.username === username) {
            const updatedUser = getUserById(user.id);
            if (updatedUser) {
                updateCurrentUser(updatedUser);
            }
        }
        
        console.log("Статистика успешно обновлена для пользователя:", username);
        console.log("Текущий рекорд:", bestScore, "Всего игр:", totalGames, "Всего очков:", totalScore);
        
        return true;
    } catch (error) {
        console.error("Ошибка обновления статистики:", error);
        return false;
    }
}

// Получение общего количества игроков
function getTotalPlayers() {
    try {
        const result = executeSQL('SELECT COUNT(*) as count FROM users');
        return result[0]?.count || 0;
    } catch (error) {
        console.error("Ошибка получения количества игроков:", error);
        return 0;
    }
}

// Получение общего количества игр
function getTotalGames() {
    try {
        const result = executeSQL('SELECT SUM(total_games) as total FROM users');
        return result[0]?.total || 0;
    } catch (error) {
        console.error("Ошибка получения количества игр:", error);
        return 0;
    }
}

// Получение общего количества очков
function getTotalScore() {
    try {
        const result = executeSQL('SELECT SUM(total_score) as total FROM users');
        return result[0]?.total || 0;
    } catch (error) {
        console.error("Ошибка получения общего количества очков:", error);
        return 0;
    }
}

// Получение топа игроков по лучшему результату
function getTopPlayers(limit = 10) {
    try {
        return executeSQL(
            `SELECT username, best_score as score, level 
             FROM users 
             WHERE best_score > 0 
             ORDER BY best_score DESC 
             LIMIT ?`,
            [limit]
        );
    } catch (error) {
        console.error("Ошибка получения топа игроков:", error);
        return [];
    }
}

// Получение лидерборда (последние рекорды)
function getLeaderboard(limit = 10) {
    try {
        return executeSQL(
            `SELECT username, score, level, 
                    datetime(achieved_date) as achieved_date
             FROM leaderboard 
             ORDER BY score DESC 
             LIMIT ?`,
            [limit]
        );
    } catch (error) {
        console.error("Ошибка получения лидерборда:", error);
        return [];
    }
}

// Получение статистики пользователя
function getUserStats(username) {
    try {
        const user = getUserByUsername(username);
        if (!user) {
            return null;
        }
        
        // Получаем последние игры пользователя
        const recentGames = executeSQL(
            `SELECT score, level, duration, 
                    datetime(start_time) as start_time
             FROM game_sessions 
             WHERE user_id = ? 
             ORDER BY start_time DESC 
             LIMIT 5`,
            [user.id]
        );
        
        // Получаем позицию в рейтинге
        const rankResult = executeSQL(
            `SELECT COUNT(*) + 1 as rank
             FROM users 
             WHERE best_score > ?`,
            [user.best_score || 0]
        );
        
        return {
            ...user,
            recent_games: recentGames,
            rank: rankResult[0]?.rank || 0
        };
    } catch (error) {
        console.error("Ошибка получения статистики пользователя:", error);
        return null;
    }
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
        
        // Обновляем отображение пользователя
        if (userSpan) userSpan.textContent = currentUser.username;
        
        // Показываем/скрываем кнопки
        if (authBtn) authBtn.style.display = 'none';
        if (logoutBtn) logoutBtn.style.display = 'inline-block';
        if (profileBtn) profileBtn.style.display = 'inline-block';
        if (gameBtn) gameBtn.style.display = 'inline-block';
        
        // Обновляем аватар
        if (avatar) {
            avatar.textContent = currentUser.username.charAt(0).toUpperCase();
            avatar.style.display = 'inline-block';
        }
    } else {
        console.log("Updating navigation for guest");
        
        // Обновляем отображение гостя
        if (userSpan) userSpan.textContent = 'Гость';
        
        // Показываем/скрываем кнопки
        if (authBtn) authBtn.style.display = 'inline-block';
        if (logoutBtn) logoutBtn.style.display = 'none';
        if (profileBtn) profileBtn.style.display = 'none';
        if (gameBtn) gameBtn.style.display = 'inline-block';
        
        // Скрываем аватар
        if (avatar) {
            avatar.style.display = 'none';
        }
    }
}

// Обновление активной кнопки навигации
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

// Вспомогательная функция для хеширования пароля
async function hashPassword(password) {
    // Простое хеширование для демо
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString(16);
}

// Создаем глобальный объект StorageUtils если его нет
if (!window.StorageUtils) {
    window.StorageUtils = {
        hashPassword: hashPassword,
        saveToStorage: function(key, data) {
            try {
                localStorage.setItem(key, JSON.stringify(data));
                return true;
            } catch (error) {
                console.error('Ошибка сохранения:', error);
                return false;
            }
        },
        loadFromStorage: function(key) {
            try {
                const data = localStorage.getItem(key);
                return data ? JSON.parse(data) : null;
            } catch (error) {
                console.error('Ошибка загрузки:', error);
                return null;
            }
        }
    };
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
window.db = db;

// Инициализация при загрузке
window.addEventListener('DOMContentLoaded', initApp);

// Добавляем обработчик для сохранения БД при закрытии страницы
window.addEventListener('beforeunload', function() {
    if (db) {
        try {
            const data = db.export();
            const buffer = Array.from(new Uint8Array(data));
            localStorage.setItem('arkanoid_db', JSON.stringify({ data: buffer }));
            console.log("База данных сохранена перед закрытием страницы");
        } catch (error) {
            console.error("Ошибка сохранения БД перед закрытием:", error);
        }
    }
});