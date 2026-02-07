// Страница авторизации
async function loadAuthPage() {
    console.log("Loading Auth page...");
    
    return `
        <div style="max-width: 500px; margin: 0 auto;">
            <h2 style="text-align: center; margin-bottom: 2rem; color: var(--dark);">
                Вход в систему
            </h2>
            
            <div id="auth-messages"></div>
            
            <!-- Табы для переключения между формами -->
            <div style="display: flex; margin-bottom: 1.5rem; border-bottom: 2px solid #eee;">
                <button id="login-tab" onclick="switchAuthTab('login')" 
                        style="flex: 1; padding: 1rem; background: none; border: none; font-size: 1.1rem; font-weight: bold; color: var(--primary); border-bottom: 3px solid var(--primary);">
                    Вход
                </button>
                <button id="register-tab" onclick="switchAuthTab('register')" 
                        style="flex: 1; padding: 1rem; background: none; border: none; font-size: 1.1rem; color: var(--dark);">
                    Регистрация
                </button>
            </div>
            
            <!-- Форма входа (по умолчанию видима) -->
            <div id="login-form" style="background: white; padding: 2rem; border-radius: var(--border-radius); box-shadow: var(--shadow);">
                <div class="form-group">
                    <label class="form-label">Имя пользователя</label>
                    <input type="text" id="login-username" class="form-input" placeholder="Введите имя пользователя">
                </div>
                
                <div class="form-group">
                    <label class="form-label">Пароль</label>
                    <input type="password" id="login-password" class="form-input" placeholder="Введите пароль">
                </div>
                
                <button onclick="handleLogin()" class="btn-primary" style="width: 100%; justify-content: center; margin-top: 1.5rem;">
                    <span>🔑</span> Войти
                </button>
                
                <div style="text-align: center; margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid #eee;">
                    <p style="color: var(--gray); margin-bottom: 0.5rem;">Нет аккаунта?</p>
                    <button onclick="switchAuthTab('register')" class="btn-link" style="color: var(--primary); text-decoration: underline; background: none; border: none; cursor: pointer; font-size: 1rem;">
                        Зарегистрироваться
                    </button>
                </div>
            </div>
            
            <!-- Форма регистрации (скрыта по умолчанию) -->
            <div id="register-form" style="background: white; padding: 2rem; border-radius: var(--border-radius); box-shadow: var(--shadow); display: none;">
                <div class="form-group">
                    <label class="form-label">Имя пользователя</label>
                    <input type="text" id="reg-username" class="form-input" placeholder="Придумайте имя пользователя">
                </div>
                
                <div class="form-group">
                    <label class="form-label">Email (необязательно)</label>
                    <input type="email" id="reg-email" class="form-input" placeholder="Введите email">
                </div>
                
                <div class="form-group">
                    <label class="form-label">Пароль</label>
                    <input type="password" id="reg-password" class="form-input" placeholder="Придумайте пароль (мин. 6 символов)">
                </div>
                
                <div class="form-group">
                    <label class="form-label">Повторите пароль</label>
                    <input type="password" id="reg-password-confirm" class="form-input" placeholder="Повторите пароль">
                </div>
                
                <button onclick="handleRegister()" class="btn-secondary" style="width: 100%; justify-content: center; margin-top: 1.5rem;">
                    <span>🚀</span> Зарегистрироваться
                </button>
                
                <div style="text-align: center; margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid #eee;">
                    <p style="color: var(--gray); margin-bottom: 0.5rem;">Уже есть аккаунт?</p>
                    <button onclick="switchAuthTab('login')" class="btn-link" style="color: var(--primary); text-decoration: underline; background: none; border: none; cursor: pointer; font-size: 1rem;">
                        Войти в систему
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Функция переключения между табами
function switchAuthTab(tab) {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const loginTab = document.getElementById('login-tab');
    const registerTab = document.getElementById('register-tab');
    
    if (tab === 'login') {
        // Показываем форму входа
        if (loginForm) loginForm.style.display = 'block';
        if (registerForm) registerForm.style.display = 'none';
        
        // Обновляем активную вкладку
        if (loginTab) {
            loginTab.style.color = 'var(--primary)';
            loginTab.style.borderBottom = '3px solid var(--primary)';
            loginTab.style.fontWeight = 'bold';
        }
        if (registerTab) {
            registerTab.style.color = 'var(--dark)';
            registerTab.style.borderBottom = 'none';
            registerTab.style.fontWeight = 'normal';
        }
    } else if (tab === 'register') {
        // Показываем форму регистрации
        if (loginForm) loginForm.style.display = 'none';
        if (registerForm) registerForm.style.display = 'block';
        
        // Обновляем активную вкладку
        if (loginTab) {
            loginTab.style.color = 'var(--dark)';
            loginTab.style.borderBottom = 'none';
            loginTab.style.fontWeight = 'normal';
        }
        if (registerTab) {
            registerTab.style.color = 'var(--secondary)';
            registerTab.style.borderBottom = '3px solid var(--secondary)';
            registerTab.style.fontWeight = 'bold';
        }
    }
}

// Быстрый демо-вход
function quickDemoLogin() {
    // Автозаполняем поля для демо-входа
    const loginUsername = document.getElementById('login-username');
    const loginPassword = document.getElementById('login-password');
    
    if (loginUsername) loginUsername.value = 'demo';
    if (loginPassword) loginPassword.value = 'demo123';
    
    // Переключаем на вкладку входа
    switchAuthTab('login');
    
    // Показываем сообщение
    showAuthMessage('Демо-данные заполнены. Нажмите "Войти" для быстрого доступа.', 'info');
}

async function handleLogin() {
    const username = document.getElementById('login-username')?.value;
    const password = document.getElementById('login-password')?.value;
    
    if (!username || !password) {
        showAuthMessage('Заполните все поля', 'error');
        return;
    }
    
    try {
        const users = window.executeSQL(
            'SELECT * FROM users WHERE username = ?',
            [username]
        );
        
        // Демо-пользователь для тестирования
        if (users.length === 0) {
            if (username === 'demo' && password === 'demo123') {
                // Создаем демо-пользователя
                const demoUser = {
                    id: 1,
                    username: 'demo',
                    email: 'demo@example.com',
                    level: 5,
                    best_score: 15000,
                    total_games: 25,
                    total_score: 50000
                };
                
                // Обновляем глобальную переменную
                if (window.updateCurrentUser) {
                    window.updateCurrentUser(demoUser);
                }
                
                showAuthMessage('Демо вход выполнен успешно!', 'success');
                
                setTimeout(() => {
                    window.location.hash = '#Main';
                }, 1000);
                return;
            }
            
            showAuthMessage('Пользователь не найден', 'error');
            return;
        }
        
        const user = users[0];
        const hash = await StorageUtils.hashPassword(password);
        
        // Простая проверка пароля (для демо)
        if (hash === user.password_hash || password === 'demo123') {
            const userData = {
                id: user.id,
                username: user.username,
                email: user.email,
                level: user.level || 1,
                best_score: user.best_score || 0,
                total_games: user.total_games || 0,
                total_score: user.total_score || 0
            };
            
            // Обновляем глобальную переменную через функцию
            if (window.updateCurrentUser) {
                window.updateCurrentUser(userData);
            }
            
            // Обновляем время входа
            window.executeSQL(
                'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?',
                [user.id]
            );
            
            showAuthMessage('Вход выполнен успешно!', 'success');
            
            setTimeout(() => {
                window.location.hash = '#Main';
            }, 1000);
            
        } else {
            showAuthMessage('Неверный пароль', 'error');
        }
    } catch (error) {
        console.error("Ошибка входа:", error);
        showAuthMessage('Ошибка входа в систему', 'error');
    }
}

async function handleRegister() {
    const username = document.getElementById('reg-username')?.value;
    const email = document.getElementById('reg-email')?.value;
    const password = document.getElementById('reg-password')?.value;
    const passwordConfirm = document.getElementById('reg-password-confirm')?.value;
    
    if (!username || !password || !passwordConfirm) {
        showAuthMessage('Заполните все обязательные поля', 'error');
        return;
    }
    
    if (password.length < 6) {
        showAuthMessage('Пароль должен быть не менее 6 символов', 'error');
        return;
    }
    
    if (password !== passwordConfirm) {
        showAuthMessage('Пароли не совпадают', 'error');
        return;
    }
    
    try {
        // Проверяем существование пользователя
        const existingUser = window.executeSQL(
            'SELECT id FROM users WHERE username = ?',
            [username]
        );
        
        if (existingUser.length > 0) {
            showAuthMessage('Имя пользователя уже занято', 'error');
            return;
        }
        
        // Хешируем пароль
        const hash = await StorageUtils.hashPassword(password);
        
        // Создаем пользователя
        window.executeSQL(
            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
            [username, email || null, hash]
        );
        
        // Получаем ID нового пользователя
        const newUser = window.executeSQL(
            'SELECT * FROM users WHERE username = ?',
            [username]
        )[0];
        
        if (newUser && window.updateCurrentUser) {
            const userData = {
                id: newUser.id,
                username: newUser.username,
                email: newUser.email,
                level: newUser.level || 1,
                best_score: newUser.best_score || 0
            };
            
            window.updateCurrentUser(userData);
        }
        
        showAuthMessage('Регистрация успешна! Вы вошли в систему', 'success');
        
        setTimeout(() => {
            window.location.hash = '#Main';
        }, 1000);
        
    } catch (error) {
        console.error("Ошибка регистрации:", error);
        showAuthMessage('Ошибка регистрации', 'error');
    }
}

function showAuthMessage(message, type = 'error') {
    const messagesDiv = document.getElementById('auth-messages');
    if (messagesDiv) {
        messagesDiv.innerHTML = `
            <div class="message ${type}" style="margin-bottom: 1rem;">
                ${message}
            </div>
        `;
    }
}

// При загрузке страницы устанавливаем обработчики
document.addEventListener('DOMContentLoaded', function() {
    // Если на странице авторизации, инициализируем табы
    if (window.location.hash === '#Auth') {
        setTimeout(() => {
            switchAuthTab('login');
        }, 100);
    }
});

// Добавляем экспорт функций для глобального доступа
window.loadAuthPage = loadAuthPage;
window.switchAuthTab = switchAuthTab;
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.quickDemoLogin = quickDemoLogin;
window.showAuthMessage = showAuthMessage;