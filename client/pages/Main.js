// Главная страница (исправленная для localStorage)
async function loadMainPage() {
    console.log("Loading Main page...");
    
    // Используем глобальную переменную currentUser из script.js
    const isAuthenticated = window.currentUser !== null;
    let userStats = null;
    
    if (isAuthenticated && window.currentUser) {
        // Используем новую функцию getUserStats из script.js
        userStats = getUserStats(window.currentUser.username);
    }
    
    // Используем новые функции из script.js
    const totalPlayers = getTotalPlayers();
    const totalGames = getTotalGames();
    const totalScore = getTotalScore();
    
    return `
        <!-- Hero Section -->
        <div class="hero-section">
            <div class="hero-content">
                <h1 class="hero-title">Добро пожаловать в увлекательную игру!</h1>
                <p class="hero-subtitle">Соревнуйтесь с игроками и достигайте новых высот</p>
                
                <div class="hero-stats">
                    <div class="stat-item">
                        <span class="stat-number">${totalPlayers}+</span>
                        <span class="stat-label">Активных игроков</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${totalGames}+</span>
                        <span class="stat-label">Сыгранных матчей</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${totalScore}+</span>
                        <span class="stat-label">Набранных очков</span>
                    </div>
                </div>
            </div>
        </div>

        ${isAuthenticated ? renderUserDashboard(userStats) : renderWelcomeSection()}

        <!-- Features -->
        <div class="features-grid">
            <div class="feature-card">
                <div class="feature-icon">🎮</div>
                <h3 class="feature-title">Динамичный геймплей</h3>
                <p class="feature-description">
                    Увлекательная игра с постоянно меняющимися уровнями и интересными механиками
                </p>
            </div>
            
            <div class="feature-card">
                <div class="feature-icon">🏆</div>
                <h3 class="feature-title">Таблица рекордов</h3>
                <p class="feature-description">
                    Соревнуйтесь с другими игроками и попадайте в топ лучших
                </p>
            </div>
            
            <div class="feature-card">
                <div class="feature-icon">⚡</div>
                <h3 class="feature-title">Быстрый старт</h3>
                <p class="feature-description">
                    Начинайте играть моментально - никакой сложной регистрации
                </p>
            </div>
            
            <div class="feature-card">
                <div class="feature-icon">🔒</div>
                <h3 class="feature-title">Безопасность</h3>
                <p class="feature-description">
                    Ваши данные надежно защищены
                </p>
            </div>
        </div>

        <!-- CTA Section -->
        <div class="cta-section">
            <h2 class="cta-title">${isAuthenticated ? 'Готовы продолжить?' : 'Готовы начать?'}</h2>
            <p class="cta-subtitle">
                ${isAuthenticated 
                    ? 'Продолжите свое путешествие и достигните новых высот!' 
                    : 'Присоединяйтесь к тысячам игроков и откройте мир увлекательных приключений'
                }
            </p>
            
            <div class="cta-buttons">
                ${isAuthenticated ? `
                    <button onclick="switchToGamePage()" class="btn-primary">
                        <span>▶️</span> Играть сейчас
                    </button>
                    <button onclick="switchToScorePage()" class="btn-secondary">
                        <span>🏆</span> Таблица лидеров
                    </button>
                ` : `
                    <button onclick="switchToAuthPage()" class="btn-primary">
                        <span>🚀</span> Начать играть
                    </button>
                    <button onclick="switchToRulesPage()" class="btn-secondary">
                        <span>📖</span> Правила игры
                    </button>
                `}
            </div>
        </div>
    `;
}

function renderWelcomeSection() {
    return `
        <div class="user-dashboard">
            <h2 style="font-size: 1.8rem; margin-bottom: 1.5rem; color: var(--dark);">
                Добро пожаловать в нашу игру!
            </h2>
            <p style="font-size: 1.1rem; color: var(--gray-dark); margin-bottom: 2rem;">
                Чтобы получить полный доступ ко всем возможностям игры и сохранять свои достижения, 
                войдите в систему или создайте новый аккаунт.
            </p>
            
            <div style="display: flex; gap: 20px; margin-bottom: 2rem;">
                <div style="flex: 1; padding: 1.5rem; background: rgba(67, 97, 238, 0.1); border-radius: var(--border-radius);">
                    <h3 style="color: var(--primary); margin-bottom: 1rem;">Новый игрок?</h3>
                    <ul style="list-style: none; color: var(--gray-dark);">
                        <li style="margin-bottom: 0.5rem;">✓ Сохранение прогресса</li>
                        <li style="margin-bottom: 0.5rem;">✓ Таблица рекордов</li>
                        <li>✓ Персональная статистика</li>
                    </ul>
                </div>
                
                <div style="flex: 1; padding: 1.5rem; background: rgba(247, 37, 133, 0.1); border-radius: var(--border-radius);">
                    <h3 style="color: var(--secondary); margin-bottom: 1rem;">Уже есть аккаунт?</h3>
                    <ul style="list-style: none; color: var(--gray-dark);">
                        <li style="margin-bottom: 0.5rem;">✓ Доступ к статистике</li>
                        <li style="margin-bottom: 0.5rem;">✓ Продолжение игры</li>
                        <li>✓ Соревнование с друзьями</li>
                    </ul>
                </div>
            </div>
            
            <div style="text-align: center;">
                <button onclick="switchToAuthPage()" class="btn-primary" style="padding: 15px 40px; font-size: 1.1rem;">
                    <span>🎮</span> Начать играть сейчас
                </button>
            </div>
        </div>
    `;
}

function renderUserDashboard(stats) {
    if (!stats) return '';
    
    // Проверяем, что stats содержит нужные поля
    const best_score = stats.best_score || 0;
    const total_games = stats.total_games || 0;
    const total_score = stats.total_score || 0;
    const avgScore = total_games > 0 ? Math.floor(total_score / total_games) : 0;
    
    return `
        <div style="background: linear-gradient(135deg, #fff 0%, #f8f9ff 100); padding: 40px; border-radius: 24px; box-shadow: 0 15px 35px rgba(67,97,238,0.08); border: 1px solid rgba(67,97,238,0.1); margin: 30px 0;">
            <!-- Статистика в карточках -->
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-bottom: 35px;">
                <!-- Лучший счет -->
                <div style="background: white; padding: 25px; border-radius: 16px; text-align: center; box-shadow: 0 8px 20px rgba(76,201,240,0.1); border-left: 4px solid #4cc9f0; transition: all 0.3s ease;" 
                     onmouseover="this.style.transform='translateY(-5px)'" onmouseout="this.style.transform='translateY(0)'">
                    <div style="font-size: 2.2rem; font-weight: 700; color: #4cc9f0; margin-bottom: 8px;">
                        ${best_score.toLocaleString()}
                    </div>
                    <div style="font-size: 0.9rem; color: #6c757d; display: flex; align-items: center; justify-content: center; gap: 8px;">
                        Лучший счет
                    </div>
                </div>
                
                <!-- Сыграно игр -->
                <div style="background: white; padding: 25px; border-radius: 16px; text-align: center; box-shadow: 0 8px 20px rgba(247,37,133,0.1); border-left: 4px solid #06d6a0; transition: all 0.3s ease;"
                     onmouseover="this.style.transform='translateY(-5px)'" onmouseout="this.style.transform='translateY(0)'">
                    <div style="font-size: 2.2rem; font-weight: 700; color:  #06d6a0; margin-bottom: 8px;">
                        ${total_games}
                    </div>
                    <div style="font-size: 0.9rem; color: #6c757d; display: flex; align-items: center; justify-content: center; gap: 8px;">
                        Сыграно игр
                    </div>
                </div>
                
                <!-- Всего очков -->
                <div style="background: white; padding: 25px; border-radius: 16px; text-align: center; box-shadow: 0 8px 20px rgba(6,214,160,0.1); border-left: 4px solid #f72585; transition: all 0.3s ease;"
                     onmouseover="this.style.transform='translateY(-5px)'" onmouseout="this.style.transform='translateY(0)'">
                    <div style="font-size: 2.2rem; font-weight: 700; color: #f72585; margin-bottom: 8px;">
                        ${total_score.toLocaleString()}
                    </div>
                    <div style="font-size: 0.9rem; color: #6c757d; display: flex; align-items: center; justify-content: center; gap: 8px;">
                        Всего очков
                    </div>
                </div>
                
                <!-- Средний счет -->
                <div style="background: white; padding: 25px; border-radius: 16px; text-align: center; box-shadow: 0 8px 20px rgba(255,158,0,0.1); border-left: 4px solid #ff9e00; transition: all 0.3s ease;"
                     onmouseover="this.style.transform='translateY(-5px)'" onmouseout="this.style.transform='translateY(0)'">
                    <div style="font-size: 2.2rem; font-weight: 700; color: #ff9e00; margin-bottom: 8px;">
                        ${avgScore}
                    </div>
                    <div style="font-size: 0.9rem; color: #6c757d; display: flex; align-items: center; justify-content: center; gap: 8px;">
                        Средний счет
                    </div>
                </div>
            </div>
            
            <!-- Кнопки действий -->
            <div style="display: flex; gap: 20px; justify-content: center;">
                <button onclick="switchToGamePage()" 
                        style="background: linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%); color: white; border: none; padding: 16px 35px; font-size: 1.1rem; font-weight: 600; border-radius: 50px; cursor: pointer; display: inline-flex; align-items: center; gap: 12px; box-shadow: 0 8px 20px rgba(67,97,238,0.25); transition: all 0.3s ease;"
                        onmouseover="this.style.transform='translateY(-3px)'; this.style.boxShadow='0 12px 25px rgba(67,97,238,0.35)'"
                        onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 8px 20px rgba(67,97,238,0.25)'">
                    <span>🎮</span> Продолжить игру
                </button>
                
                <button onclick="switchToProfilePage()" 
                        style="background: white; color: #4361ee; border: 2px solid #4361ee; padding: 16px 35px; font-size: 1.1rem; font-weight: 600; border-radius: 50px; cursor: pointer; display: inline-flex; align-items: center; gap: 12px; transition: all 0.3s ease;"
                        onmouseover="this.style.background='#4361ee'; this.style.color='white'"
                        onmouseout="this.style.background='white'; this.style.color='#4361ee'">
                    <span>👤</span> Мой профиль
                </button>
            </div>
        </div>
    `;
}

// Экспорт функций для глобального доступа
window.loadMainPage = loadMainPage;