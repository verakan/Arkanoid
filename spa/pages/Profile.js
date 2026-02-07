// Страница профиля (упрощенная версия)
async function loadProfilePage() {
    console.log("Loading Profile page...");
    console.log("Current user in Profile:", window.currentUser);
    
    if (!window.currentUser) {
        return `
            <div style="text-align: center; padding: 50px;">
                <div style="font-size: 4rem; margin-bottom: 20px;">🔒</div>
                <h2 style="color: var(--dark); margin-bottom: 20px;">Для просмотра профиля необходимо войти в систему</h2>
                <button onclick="switchToAuthPage()" class="btn-primary" style="font-size: 1.1rem; padding: 12px 30px;">
                    <span style="margin-right: 8px;">🔑</span> Войти в систему
                </button>
            </div>
        `;
    }
    
    let userData = {};
    try {
        const result = window.executeSQL(
            'SELECT * FROM users WHERE id = ?',
            [window.currentUser.id]
        );
        userData = result[0] || window.currentUser;
        
        // Обновляем текущего пользователя актуальными данными
        if (userData) {
            window.updateCurrentUser(userData);
        }
    } catch (error) {
        console.error("Ошибка загрузки данных пользователя:", error);
        userData = window.currentUser;
    }
    
    // Рассчитываем звание пользователя (только по очкам, без уровня)
    const rankInfo = calculateUserRank(userData.total_score || 0);
    const rankProgress = calculateRankProgress(userData.total_score || 0, rankInfo.rank_name);
    
    // Форматируем даты
    const registrationDate = userData.registration_date ? 
        new Date(userData.registration_date + 'Z').toLocaleDateString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        }) : 'Неизвестно';

    const lastLoginDate = userData.last_login ? 
        new Date(userData.last_login + 'Z').toLocaleDateString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'Europe/Moscow'
        }) : 'Неизвестно';
    
    // Рассчитываем средний счет
    const avgScore = userData.total_games > 0 ? 
        Math.floor((userData.total_score || 0) / (userData.total_games || 1)) : 0;
    
    return `
        <h2 style="color: var(--dark); margin-bottom: 20px;">👤 Мой профиль</h2>
        
        <!-- Основная информация -->
        <div style="display: grid; grid-template-columns: 300px 1fr; gap: 30px; margin-bottom: 30px;">
            <!-- Левая колонка: Аватар и информация -->
            <div style="background: white; padding: 25px; border-radius: var(--border-radius); box-shadow: var(--shadow);">
                <!-- Аватар и звание -->
                <div style="text-align: center; margin-bottom: 25px;">
                    <div style="position: relative; margin: 0 auto 15px; width: 120px; height: 120px;">
                        <!-- Аватар -->
                        <div style="width: 120px; height: 120px; border-radius: 50%; 
                             background: linear-gradient(135deg, ${rankInfo.badge_color || '#4361ee'} 0%, #3a0ca3 100%); 
                             display: flex; align-items: center; justify-content: center; 
                             color: white; font-size: 3rem; font-weight: bold;">
                            ${window.currentUser.username.charAt(0).toUpperCase()}
                        </div>
                        <!-- Значок звания -->
                        <div style="position: absolute; bottom: 0; right: 0; width: 40px; height: 40px; 
                             background: ${rankInfo.badge_color || '#4361ee'}; border-radius: 50%; 
                             display: flex; align-items: center; justify-content: center; 
                             color: white; font-size: 1.2rem; border: 3px solid white;">
                            ${rankInfo.badge_icon || '⭐'}
                        </div>
                    </div>
                    
                    <h3 style="color: var(--dark); margin-bottom: 5px;">${window.currentUser.username}</h3>
                    ${userData.email ? `<div style="color: var(--gray-dark); font-size: 0.9rem;">${userData.email}</div>` : ''}
                    
                    <!-- Звание -->
                    <div style="margin-top: 10px;">
                        <div style="display: inline-block; padding: 8px 20px; background: ${rankInfo.badge_color || '#4361ee'}; 
                             color: white; border-radius: 20px; font-weight: bold; font-size: 0.9rem;">
                            <span style="margin-right: 5px;">${rankInfo.badge_icon || '⭐'}</span>
                            ${rankInfo.rank_name}
                        </div>
                    </div>
                    
                    <!-- Описание звания -->
                    ${rankInfo.description ? `
                        <div style="color: var(--gray-dark); font-size: 0.8rem; margin-top: 10px; font-style: italic; padding: 0 10px;">
                            ${rankInfo.description}
                        </div>
                    ` : ''}
                    
                    <!-- Кнопка редактирования профиля -->
                    <div style="margin-top: 15px;">
                        <button onclick="showEditProfileModal()" class="btn-secondary" style="padding: 8px 16px; font-size: 0.9rem;">
                            <span style="margin-right: 5px;">✏️</span> Редактировать профиль
                        </button>
                    </div>
                </div>
                
                <!-- Информация о пользователе -->
                <div style="border-top: 1px solid #eee; padding-top: 20px;">
                    <div style="margin-bottom: 12px;">
                        <div style="font-size: 0.8rem; color: var(--gray-dark); margin-bottom: 3px;">📅 Дата регистрации</div>
                        <div style="font-weight: 500; font-size: 0.95rem;">${registrationDate}</div>
                    </div>
                    <div style="margin-bottom: 12px;">
                        <div style="font-size: 0.8rem; color: var(--gray-dark); margin-bottom: 3px;">🕐 Последний вход</div>
                        <div style="font-weight: 500; font-size: 0.95rem;">${lastLoginDate}</div>
                    </div>
                </div>
                
                <!-- Блок кнопок выхода -->
                <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 20px;">
                    <button onclick="logoutUser()" class="btn-warning" style="width: 100%; padding: 10px; font-size: 0.9rem; margin-bottom: 10px;">
                        <span style="margin-right: 5px;">🚪</span> Выйти из профиля
                    </button>
                    <div style="font-size: 0.8rem; color: var(--gray-dark); text-align: center;">
                        Вы сможете войти снова с тем же логином и паролем
                    </div>
                </div>
                
                <!-- Опасная зона -->
                <div style="border-top: 2px dashed #ff6b6b; padding-top: 20px; margin-top: 20px;">
                    <div style="font-size: 0.8rem; color: var(--gray-dark); margin-bottom: 15px;">
                        Эти действия необратимы. Будьте осторожны!
                    </div>
                    
                    <!-- Кнопка удаления аккаунта -->
                    <div>
                        <button onclick="showDeleteAccountModal()" class="btn-danger" style="width: 100%; padding: 10px; font-size: 0.9rem;">
                            <span style="margin-right: 5px;">🗑️</span> Удалить аккаунт
                        </button>
                    </div>
                </div>
            </div>
            
            <!-- Правая колонка -->
            <div>
                <!-- Основная статистика -->
                <div style="background: white; padding: 25px; border-radius: var(--border-radius); box-shadow: var(--shadow); margin-bottom: 20px;">
                    <h3 style="color: var(--dark); margin-bottom: 20px;">Игровая статистика</h3>
                    
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-bottom: 25px;">
                        <div style="padding: 20px; background: linear-gradient(135deg, #4cc9f0 0%, #4361ee 100%); 
                                 color: white; border-radius: var(--border-radius); text-align: center;">
                            <div style="font-size: 2.2rem; font-weight: 700; margin-bottom: 5px;">${userData.best_score || 0}</div>
                            <div style="font-size: 0.9rem; opacity: 0.9;">Лучший результат</div>
                        </div>
                        
                        <div style="padding: 20px; background: linear-gradient(135deg, #06d6a0 0%, #4cc9f0 100%); 
                                 color: white; border-radius: var(--border-radius); text-align: center;">
                            <div style="font-size: 2.2rem; font-weight: 700; margin-bottom: 5px;">${userData.total_games || 0}</div>
                            <div style="font-size: 0.9rem; opacity: 0.9;">Всего игр</div>
                        </div>
                        
                        <div style="padding: 20px; background: linear-gradient(135deg, #f72585 0%, #4361ee 100%); 
                                 color: white; border-radius: var(--border-radius); text-align: center;">
                            <div style="font-size: 2.2rem; font-weight: 700; margin-bottom: 5px;">${userData.total_score || 0}</div>
                            <div style="font-size: 0.9rem; opacity: 0.9;">Всего очков</div>
                        </div>
                        
                        <div style="padding: 20px; background: linear-gradient(135deg, #ff9e00 0%, #f72585 100%); 
                                 color: white; border-radius: var(--border-radius); text-align: center;">
                            <div style="font-size: 2.2rem; font-weight: 700; margin-bottom: 5px;">${avgScore}</div>
                            <div style="font-size: 0.9rem; opacity: 0.9;">Средний счет</div>
                        </div>
                    </div>
                    
                    <!-- Дополнительная статистика -->
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">
                        <div style="padding: 15px; background: #f8f9fa; border-radius: var(--border-radius); text-align: center;">
                            <div style="font-size: 0.9rem; color: var(--gray-dark); margin-bottom: 5px;">Процент побед</div>
                            <div style="font-size: 1.5rem; font-weight: bold; color: #f72585;">
                                ${userData.total_games > 0 ? '100%' : '0%'}
                            </div>
                        </div>
                        <div style="padding: 15px; background: #f8f9fa; border-radius: var(--border-radius); text-align: center;">
                            <div style="font-size: 0.9rem; color: var(--gray-dark); margin-bottom: 5px;">Место в рейтинге</div>
                            <div style="font-size: 1.5rem; font-weight: bold; color: #4361ee;">
                                ${window.getUserStats ? (window.getUserStats(window.currentUser.username)?.rank || '—') : '—'}
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Прогресс игрока -->
                <div style="background: white; padding: 25px; border-radius: var(--border-radius); box-shadow: var(--shadow);">
                    <h3 style="color: var(--dark); margin-bottom: 20px;">Ваш прогресс</h3>
                    
                    <div style="text-align: center; margin-bottom: 25px;">
                        <div style="font-size: 3rem; color: #4361ee; margin-bottom: 10px;">
                            ${userData.total_games || 0}
                        </div>
                        <div style="font-size: 0.9rem; color: var(--gray-dark);">
                            сыгранных игр
                        </div>
                    </div>
                    
                    <!-- Блок прогресса звания -->
                    ${rankProgress.nextRank ? `
                        <div style="margin-bottom: 25px; padding: 15px; background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); 
                            border-radius: 12px; border-left: 4px solid ${rankInfo.badge_color};">
                            <div style="display: flex; align-items: center; margin-bottom: 10px;">
                                <div style="width: 40px; height: 40px; border-radius: 50%; 
                                    background: ${rankInfo.badge_color}; color: white; display: flex; 
                                    align-items: center; justify-content: center; font-size: 1.2rem; margin-right: 12px;
                                    box-shadow: 0 4px 8px ${rankInfo.badge_color}40;">
                                    ${rankInfo.badge_icon}
                                </div>
                                <div>
                                    <div style="font-weight: bold; color: var(--dark);">${rankInfo.rank_name}</div>
                                    <div style="font-size: 0.8rem; color: var(--gray-dark);">${rankInfo.description}</div>
                                </div>
                                <div style="margin-left: auto; font-weight: bold; color: ${rankInfo.badge_color};">
                                    ${rankProgress.progress}%
                                </div>
                            </div>
                            
                            <!-- Прогресс-бар звания -->
                            <div style="height: 14px; background: rgba(0,0,0,0.1); border-radius: 7px; overflow: hidden; 
                                position: relative; margin-bottom: 8px;">
                                <div style="height: 100%; width: ${rankProgress.progress}%; 
                                    background: linear-gradient(90deg, ${rankInfo.badge_color}, ${rankProgress.nextRank.badge_color});
                                    border-radius: 7px; position: relative;">
                                    <div style="position: absolute; right: 0; top: 0; width: 6px; height: 100%;
                                         background: rgba(255,255,255,0.7); filter: blur(1px);"></div>
                                </div>
                            </div>
                            
                            <!-- Детальная информация о прогрессе -->
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-top: 12px;">
                                <div style="background: ${rankInfo.badge_color}10; padding: 10px; border-radius: 8px; text-align: center;">
                                    <div style="font-size: 0.75rem; color: var(--gray-dark); margin-bottom: 4px;">Уже пройдено</div>
                                    <div style="font-size: 1.2rem; font-weight: bold; color: ${rankInfo.badge_color};">${rankProgress.progress}%</div>
                                    <div style="font-size: 0.7rem; color: var(--gray-dark);">${userData.total_score || 0} / ${rankProgress.nextRank.min_score} очков</div>
                                </div>
                                
                                <div style="background: ${rankProgress.nextRank.badge_color}10; padding: 10px; border-radius: 8px; text-align: center;">
                                    <div style="font-size: 0.75rem; color: var(--gray-dark); margin-bottom: 4px;">Осталось до</div>
                                    <div style="font-size: 1.2rem; font-weight: bold; color: ${rankProgress.nextRank.badge_color};">${rankProgress.nextRank.rank_name}</div>
                                    <div style="font-size: 0.7rem; color: var(--gray-dark);">${rankProgress.scoreToNextRank} очков</div>
                                </div>
                            </div>
                        </div>
                    ` : rankProgress.isMaxRank ? `
                        <div style="text-align: center; padding: 15px; background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%); 
                            border-radius: var(--border-radius); margin-bottom: 25px;">
                            <div style="font-size: 1.8rem; margin-bottom: 5px;">👑</div>
                            <div style="font-weight: bold; color: #856404;">Достигнуто максимальное звание!</div>
                            <div style="font-size: 0.8rem; color: #856404; margin-top: 5px;">
                                Вы достигли вершины - звание "${rankInfo.rank_name}"
                            </div>
                        </div>
                    ` : ''}
                </div>
                        
                <!-- Кнопки действий -->
                <div style="display: flex; justify-content: center; gap: 15px; margin-top: 30px;">
                    <button onclick="switchToGamePage()" class="btn-primary" style="font-size: 1.1rem; padding: 12px 30px;">
                        <span style="margin-right: 8px;">🎮</span> Начать игру
                    </button>
                    <button onclick="switchToScorePage()" class="btn-secondary" style="font-size: 1.1rem; padding: 12px 30px;">
                        <span style="margin-right: 8px;">🏆</span> Таблица рекордов
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Функция для выхода из профиля
function logoutUser() {
    if (confirm('Вы уверены, что хотите выйти из профиля?')) {
        // Очищаем данные пользователя
        window.updateCurrentUser(null);
        localStorage.removeItem('currentUser');
        
        // Показываем сообщение о выходе
        const container = document.getElementById('IPage');
        container.innerHTML = `
            <div style="text-align: center; padding: 50px;">
                <div style="font-size: 4rem; color: #4361ee; margin-bottom: 20px;">👋</div>
                <h2 style="color: var(--dark); margin-bottom: 15px;">Вы успешно вышли из профиля</h2>
                <p style="color: var(--gray-dark); margin-bottom: 25px;">
                    Все ваши данные сохранены. Вы можете войти снова в любое время.
                </p>
                <div style="display: flex; justify-content: center; gap: 15px;">
                    <button onclick="switchToMainPage()" class="btn-primary" style="font-size: 1.1rem; padding: 12px 30px;">
                        <span style="margin-right: 8px;">🏠</span> На главную
                    </button>
                    <button onclick="switchToAuthPage()" class="btn-secondary" style="font-size: 1.1rem; padding: 12px 30px;">
                        <span style="margin-right: 8px;">🔑</span> Войти снова
                    </button>
                </div>
            </div>
        `;
        
        // Обновляем навигационную панель (если есть)
        if (window.updateNavigation) {
            window.updateNavigation();
        }
    }
}

// Обновленная функция для расчета звания пользователя (без уровня)
function calculateUserRank(totalScore) {
    const ranks = [
        { rank_name: 'Новичок', min_score: 0, badge_color: '#6c757d', badge_icon: '🌱', description: 'Только начинаете свой путь' },
        { rank_name: 'Ученик', min_score: 1000, badge_color: '#4cc9f0', badge_icon: '📚', description: 'Осваиваете азы игры' },
        { rank_name: 'Игрок', min_score: 5000, badge_color: '#4361ee', badge_icon: '🎮', description: 'Опытный игрок' },
        { rank_name: 'Мастер', min_score: 15000, badge_color: '#7209b7', badge_icon: '⚔️', description: 'Настоящий мастер игры' },
        { rank_name: 'Эксперт', min_score: 30000, badge_color: '#f72585', badge_icon: '🎯', description: 'Эксперт в разрушении кирпичей' },
        { rank_name: 'Ветеран', min_score: 60000, badge_color: '#ff9e00', badge_icon: '🛡️', description: 'Проверенный временем ветеран' },
        { rank_name: 'Легенда', min_score: 100000, badge_color: '#ffd700', badge_icon: '👑', description: 'Легенда Arkanoid' },
        { rank_name: 'Бог игры', min_score: 250000, badge_color: '#ff0000', badge_icon: '🔥', description: 'Божественный уровень мастерства' }
    ];
    
    // Находим самое высокое звание, которое соответствует требованиям
    let highestRank = ranks[0];
    for (const rank of ranks) {
        if (totalScore >= rank.min_score) {
            highestRank = rank;
        }
    }
    
    return highestRank;
}

// Обновленная функция для расчета прогресса до следующего звания (без уровня)
function calculateRankProgress(totalScore, currentRankName) {
    const ranks = [
        { rank_name: 'Новичок', min_score: 0 },
        { rank_name: 'Ученик', min_score: 1000 },
        { rank_name: 'Игрок', min_score: 5000 },
        { rank_name: 'Мастер', min_score: 15000 },
        { rank_name: 'Эксперт', min_score: 30000 },
        { rank_name: 'Ветеран', min_score: 60000 },
        { rank_name: 'Легенда', min_score: 100000 },
        { rank_name: 'Бог игры', min_score: 250000 }
    ];
    
    // Находим текущее и следующее звание
    const currentRankIndex = ranks.findIndex(r => r.rank_name === currentRankName);
    
    if (currentRankIndex === -1) {
        return { progress: 0, nextRank: null };
    }
    
    // Если это последнее звание
    if (currentRankIndex === ranks.length - 1) {
        return { progress: 100, nextRank: null, isMaxRank: true };
    }
    
    const currentRank = ranks[currentRankIndex];
    const nextRank = ranks[currentRankIndex + 1];
    
    // Рассчитываем прогресс
    const scoreRange = nextRank.min_score - currentRank.min_score;
    const userProgress = totalScore - currentRank.min_score;
    const progressPercentage = Math.min(100, Math.floor((userProgress / scoreRange) * 100));
    
    return {
        progress: progressPercentage,
        nextRank: nextRank,
        scoreToNextRank: Math.max(0, nextRank.min_score - totalScore)
    };
}

// Функция для отображения модального окна редактирования профиля
function showEditProfileModal() {
    const modal = document.createElement('div');
    modal.id = 'editProfileModal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
    `;
    
    modal.innerHTML = `
        <div style="background: white; padding: 30px; border-radius: var(--border-radius); 
             box-shadow: 0 10px 40px rgba(0,0,0,0.2); width: 90%; max-width: 500px;">
            <h3 style="color: var(--dark); margin-bottom: 20px; display: flex; align-items: center; gap: 10px;">
                <span>✏️</span> Редактирование профиля
            </h3>
            
            <form id="editProfileForm" onsubmit="return updateUserProfile(event)">
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; color: var(--gray-dark); font-weight: 500;">
                        Имя пользователя
                    </label>
                    <input type="text" id="editUsername" value="${window.currentUser.username}" 
                           style="width: 100%; padding: 12px; border: 2px solid #e9ecef; border-radius: var(--border-radius); 
                           font-size: 1rem;" required>
                    <div style="font-size: 0.8rem; color: var(--gray-dark); margin-top: 5px;">
                        После изменения имени потребуется войти заново
                    </div>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; color: var(--gray-dark); font-weight: 500;">
                        Email адрес
                    </label>
                    <input type="email" id="editEmail" value="${window.currentUser.email || ''}" 
                           style="width: 100%; padding: 12px; border: 2px solid #e9ecef; border-radius: var(--border-radius); 
                           font-size: 1rem;">
                    <div style="font-size: 0.8rem; color: var(--gray-dark); margin-top: 5px;">
                        Необязательное поле
                    </div>
                </div>
                
                <div style="margin-bottom: 25px;">
                    <label style="display: block; margin-bottom: 8px; color: var(--gray-dark); font-weight: 500;">
                        Сменить пароль
                    </label>
                    <input type="password" id="editPassword" placeholder="Новый пароль (оставьте пустым, если не меняете)" 
                           style="width: 100%; padding: 12px; border: 2px solid #e9ecef; border-radius: var(--border-radius); 
                           font-size: 1rem;">
                    <input type="password" id="editPasswordConfirm" placeholder="Повторите новый пароль" 
                           style="width: 100%; padding: 12px; border: 2px solid #e9ecef; border-radius: var(--border-radius); 
                           font-size: 1rem; margin-top: 10px;">
                    <div style="font-size: 0.8rem; color: var(--gray-dark); margin-top: 5px;">
                        Минимум 6 символов
                    </div>
                </div>
                
                <div style="display: flex; justify-content: flex-end; gap: 10px;">
                    <button type="button" onclick="closeEditProfileModal()" 
                            style="padding: 12px 24px; background: #6c757d; color: white; border: none; 
                            border-radius: var(--border-radius); cursor: pointer; font-weight: 500;">
                        Отмена
                    </button>
                    <button type="submit" 
                            style="padding: 12px 24px; background: var(--primary); color: white; border: none; 
                            border-radius: var(--border-radius); cursor: pointer; font-weight: 500;">
                        Сохранить изменения
                    </button>
                </div>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Функция для закрытия модального окна редактирования
function closeEditProfileModal() {
    const modal = document.getElementById('editProfileModal');
    if (modal) {
        modal.remove();
    }
}

// Функция для обновления профиля пользователя
async function updateUserProfile(event) {
    event.preventDefault();
    
    const username = document.getElementById('editUsername').value.trim();
    const email = document.getElementById('editEmail').value.trim();
    const password = document.getElementById('editPassword').value;
    const passwordConfirm = document.getElementById('editPasswordConfirm').value;
    
    // Валидация
    if (username.length < 3) {
        alert('Имя пользователя должно содержать минимум 3 символа');
        return false;
    }
    
    if (email && !validateEmail(email)) {
        alert('Пожалуйста, введите корректный email адрес');
        return false;
    }
    
    if (password && password.length < 6) {
        alert('Пароль должен содержать минимум 6 символов');
        return false;
    }
    
    if (password !== passwordConfirm) {
        alert('Пароли не совпадают');
        return false;
    }
    
    try {
        // Проверяем, не занято ли новое имя пользователя
        if (username !== window.currentUser.username) {
            const existingUser = window.getUserByUsername(username);
            if (existingUser && existingUser.id !== window.currentUser.id) {
                alert('Пользователь с таким именем уже существует');
                return false;
            }
        }
        
        // Подготавливаем данные для обновления
        const updates = {};
        updates.username = username;
        if (email) updates.email = email;
        
        // Если пароль указан, хешируем его
        if (password) {
            updates.password_hash = await window.StorageUtils.hashPassword(password);
        }
        
        // Обновляем пользователя в БД
        const sql = `
            UPDATE users 
            SET username = ?, 
                email = ?
                ${password ? ', password_hash = ?' : ''}
            WHERE id = ?
        `;
        
        const params = password ? 
            [username, email, updates.password_hash, window.currentUser.id] :
            [username, email, window.currentUser.id];
        
        window.executeSQL(sql, params);
        
        // Обновляем текущего пользователя
        const updatedUser = window.getUserById(window.currentUser.id);
        if (updatedUser) {
            window.updateCurrentUser(updatedUser);
            
            // Если изменили имя, сообщаем о необходимости перелогина
            if (username !== window.currentUser.username) {
                alert('Имя пользователя изменено. Для применения изменений потребуется войти заново.');
                setTimeout(() => {
                    logoutUser();
                }, 2000);
            }
        }
        
        closeEditProfileModal();
        
        // Перезагружаем страницу профиля
        setTimeout(() => {
            window.renderPage();
        }, 500);
        
        return true;
        
    } catch (error) {
        console.error("Ошибка обновления профиля:", error);
        alert('Ошибка при обновлении профиля');
        return false;
    }
}

// Функция для отображения модального окна удаления аккаунта
function showDeleteAccountModal() {
    const modal = document.createElement('div');
    modal.id = 'deleteAccountModal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
    `;
    
    modal.innerHTML = `
        <div style="background: white; padding: 30px; border-radius: var(--border-radius); 
             box-shadow: 0 10px 40px rgba(0,0,0,0.2); width: 90%; max-width: 500px;">
            <div style="text-align: center; margin-bottom: 25px;">
                <div style="font-size: 3rem; color: #dc3545; margin-bottom: 15px;">⚠️</div>
                <h3 style="color: var(--dark); margin-bottom: 10px;">Удаление аккаунта</h3>
                <div style="color: var(--gray-dark); line-height: 1.5;">
                    <p style="margin-bottom: 10px; font-weight: bold;">Вы собираетесь удалить свой аккаунт!</p>
                    <p style="margin-bottom: 5px;">Это действие <strong style="color: #dc3545;">необратимо</strong>.</p>
                    <p style="margin-bottom: 5px;">Будут удалены:</p>
                    <ul style="text-align: left; margin: 10px 0 15px 20px; color: #dc3545;">
                        <li>Все ваши данные профиля</li>
                        <li>Вся игровая статистика</li>
                        <li>Все ваши рекорды</li>
                        <li>Вся история игр</li>
                    </ul>
                    <p style="font-size: 0.9rem;">Для подтверждения введите "<strong style="color: #dc3545;">УДАЛИТЬ</strong>" в поле ниже:</p>
                </div>
            </div>
            
            <div style="margin-bottom: 25px;">
                <input type="text" id="deleteConfirmation" placeholder="Введите УДАЛИТЬ для подтверждения" 
                       style="width: 100%; padding: 12px; border: 2px solid #dc3545; border-radius: var(--border-radius); 
                       font-size: 1rem; text-align: center;">
                <div style="font-size: 0.8rem; color: var(--gray-dark); margin-top: 5px; text-align: center;">
                    Это действие невозможно отменить!
                </div>
            </div>
            
            <div style="display: flex; justify-content: center; gap: 10px;">
                <button type="button" onclick="closeDeleteAccountModal()" 
                        style="padding: 12px 24px; background: #6c757d; color: white; border: none; 
                        border-radius: var(--border-radius); cursor: pointer; font-weight: 500;">
                    Отмена
                </button>
                <button type="button" onclick="confirmDeleteAccount()" 
                        style="padding: 12px 24px; background: #dc3545; color: white; border: none; 
                        border-radius: var(--border-radius); cursor: pointer; font-weight: 500;">
                    Удалить аккаунт
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Функция для закрытия модального окна удаления
function closeDeleteAccountModal() {
    const modal = document.getElementById('deleteAccountModal');
    if (modal) {
        modal.remove();
    }
}

// Функция для подтверждения удаления аккаунта
async function confirmDeleteAccount() {
    const confirmation = document.getElementById('deleteConfirmation').value;
    
    if (confirmation !== 'УДАЛИТЬ') {
        alert('Пожалуйста, введите "УДАЛИТЬ" для подтверждения');
        return;
    }
    
    try {
        // Удаляем пользователя из БД
        const userId = window.currentUser.id;
        
        // Начинаем транзакцию для удаления всех связанных данных
        window.executeSQL('BEGIN TRANSACTION');
        
        try {
            // Удаляем записи из связанных таблиц
            window.executeSQL('DELETE FROM leaderboard WHERE user_id = ?', [userId]);
            window.executeSQL('DELETE FROM game_sessions WHERE user_id = ?', [userId]);
            
            // Удаляем пользователя
            window.executeSQL('DELETE FROM users WHERE id = ?', [userId]);
            
            // Подтверждаем транзакцию
            window.executeSQL('COMMIT');
            
            // Выходим из системы
            window.updateCurrentUser(null);
            localStorage.removeItem('currentUser');
            
            // Закрываем модальное окно
            closeDeleteAccountModal();
            
            // Показываем сообщение об успешном удалении
            const container = document.getElementById('IPage');
            container.innerHTML = `
                <div style="text-align: center; padding: 50px;">
                    <div style="font-size: 4rem; color: #dc3545; margin-bottom: 20px;">🗑️</div>
                    <h2 style="color: var(--dark); margin-bottom: 15px;">Аккаунт успешно удален</h2>
                    <p style="color: var(--gray-dark); margin-bottom: 25px;">
                        Все ваши данные были полностью удалены из системы.
                    </p>
                    <button onclick="switchToMainPage()" class="btn-primary" style="font-size: 1.1rem; padding: 12px 30px;">
                        <span style="margin-right: 8px;">🏠</span> На главную
                    </button>
                </div>
            `;
            
        } catch (error) {
            // Откатываем транзакцию при ошибке
            window.executeSQL('ROLLBACK');
            throw error;
        }
        
    } catch (error) {
        console.error("Ошибка удаления аккаунта:", error);
        alert('Ошибка при удалении аккаунта. Попробуйте еще раз.');
    }
}

// Функция для валидации email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Экспортируем все функции
window.loadProfilePage = loadProfilePage;
window.logoutUser = logoutUser; // Добавлена эта строка
window.showEditProfileModal = showEditProfileModal;
window.closeEditProfileModal = closeEditProfileModal;
window.updateUserProfile = updateUserProfile;
window.showDeleteAccountModal = showDeleteAccountModal;
window.closeDeleteAccountModal = closeDeleteAccountModal;
window.confirmDeleteAccount = confirmDeleteAccount;
window.calculateUserRank = calculateUserRank;
window.calculateRankProgress = calculateRankProgress;
window.validateEmail = validateEmail;