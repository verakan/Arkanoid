// Страница правил
async function loadRulesPage() {
    console.log("Loading Rules page...");
    
    return `
        <h2 style="color: var(--dark); margin-bottom: 20px;">📜 Правила игры Arkanoid</h2>
        
        <div style="background: white; padding: 30px; border-radius: var(--border-radius); box-shadow: var(--shadow);">
            <div style="margin-bottom: 30px;">
                <h3 style="color: var(--primary); margin-bottom: 15px;">🎯 Цель игры</h3>
                <ul style="color: var(--gray-dark); line-height: 1.6; padding-left: 20px;">
                    <li style="margin-bottom: 10px;">Разрушите все кирпичи на уровне с помощью мяча и платформы</li>
                    <li style="margin-bottom: 10px;">Каждый уровень сложнее предыдущего - увеличивается скорость мяча</li>
                    <li style="margin-bottom: 10px;">Наберите как можно больше очков и установите новый рекорд!</li>
                </ul>
            </div>
            
            <div style="margin-bottom: 30px;">
                <h3 style="color: var(--primary); margin-bottom: 15px;">🎮 Управление платформой</h3>
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px;">
                    <div style="padding: 15px; background: rgba(67, 97, 238, 0.05); border-radius: var(--border-radius);">
                        <div style="font-weight: bold; color: var(--dark); margin-bottom: 5px;">← </div>
                        <div style="font-size: 0.9rem; color: var(--gray-dark);">Движение платформы влево</div>
                    </div>
                    <div style="padding: 15px; background: rgba(67, 97, 238, 0.05); border-radius: var(--border-radius);">
                        <div style="font-weight: bold; color: var(--dark); margin-bottom: 5px;">→ </div>
                        <div style="font-size: 0.9rem; color: var(--gray-dark);">Движение платформы вправо</div>
                    </div>
                    <div style="padding: 15px; background: rgba(67, 97, 238, 0.05); border-radius: var(--border-radius);">
                        <div style="font-weight: bold; color: var(--dark); margin-bottom: 5px;">P</div>
                        <div style="font-size: 0.9rem; color: var(--gray-dark);">Пауза/продолжить игру</div>
                    </div>
                    <div style="padding: 15px; background: rgba(67, 97, 238, 0.05); border-radius: var(--border-radius);">
                        <div style="font-weight: bold; color: var(--dark); margin-bottom: 5px;">Space</div>
                        <div style="font-size: 0.9rem; color: var(--gray-dark);">Запуск мяча с платформы</div>
                    </div>
                </div>
            </div>

            
            <div style="margin-bottom: 30px;">
                <h3 style="color: var(--primary); margin-bottom: 15px;">✨ Система бонусов</h3>
                <div style="margin-bottom: 20px;">
                    <h4 style="color: var(--success); margin-bottom: 10px;">✅ Хорошие бонусы:</h4>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; margin-bottom: 15px;">
                        <div style="padding: 10px; background: rgba(76, 201, 240, 0.1); border-radius: var(--border-radius); border-left: 4px solid #4cc9f0;">
                            <span style="font-weight: bold;">❤️ Доп. жизнь</span>
                            <div style="font-size: 0.85rem; color: var(--gray-dark);">+1 жизнь (макс. 5)</div>
                        </div>
                        <div style="padding: 10px; background: rgba(247, 37, 133, 0.1); border-radius: var(--border-radius); border-left: 4px solid #f72585;">
                            <span style="font-weight: bold;">⚽ Доп. мяч</span>
                            <div style="font-size: 0.85rem; color: var(--gray-dark);">Второй мяч на 15 сек</div>
                        </div>
                        <div style="padding: 10px; background: rgba(67, 97, 238, 0.1); border-radius: var(--border-radius); border-left: 4px solid #4361ee;">
                            <span style="font-weight: bold;">📏 Большая платформа</span>
                            <div style="font-size: 0.85rem; color: var(--gray-dark);">На 10 секунд</div>
                        </div>
                        <div style="padding: 10px; background: rgba(6, 214, 160, 0.1); border-radius: var(--border-radius); border-left: 4px solid #06d6a0;">
                            <span style="font-weight: bold;">🐌 Медленный мяч</span>
                            <div style="font-size: 0.85rem; color: var(--gray-dark);">На 15 секунд</div>
                        </div>
                        <div style="padding: 10px; background: rgba(255, 215, 0, 0.1); border-radius: var(--border-radius); border-left: 4px solid #ffd700;">
                            <span style="font-weight: bold;">💰 Двойные очки</span>
                            <div style="font-size: 0.85rem; color: var(--gray-dark);">На 30 секунд</div>
                        </div>
                    </div>
                </div>
                
                <div>
                    <h4 style="color: var(--danger); margin-bottom: 10px;">⚠️ Опасные антибонусы:</h4>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px;">
                        <div style="padding: 10px; background: rgba(255, 107, 107, 0.1); border-radius: var(--border-radius); border-left: 4px solid #ff6b6b;">
                            <span style="font-weight: bold;">📏 Маленькая платформа</span>
                            <div style="font-size: 0.85rem; color: var(--gray-dark);">На 20 секунд</div>
                        </div>
                        <div style="padding: 10px; background: rgba(255, 158, 0, 0.1); border-radius: var(--border-radius); border-left: 4px solid #ff9e00;">
                            <span style="font-weight: bold;">⚡ Быстрый мяч</span>
                            <div style="font-size: 0.85rem; color: var(--gray-dark);">В 8 раз быстрее на 30 сек</div>
                        </div>
                        <div style="padding: 10px; background: rgba(148, 0, 211, 0.1); border-radius: var(--border-radius); border-left: 4px solid #9400d3;">
                            <span style="font-weight: bold;">🌀 Случайный телепорт</span>
                            <div style="font-size: 0.85rem; color: var(--gray-dark);">Мгновенная смена позиции мяча</div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div style="margin-bottom: 30px;">
                <h3 style="color: var(--primary); margin-bottom: 15px;">⚙️ Игровые механики</h3>
                <ul style="color: var(--gray-dark); line-height: 1.6; padding-left: 20px;">
                    <li style="margin-bottom: 10px;"><strong>3 жизни</strong> в начале игры</li>
                    <li style="margin-bottom: 10px;">Мяч отскакивает от стен, платформы и кирпичей</li>
                    <li style="margin-bottom: 10px;">Проигрыш жизни при падении мяча вниз</li>
                    <li style="margin-bottom: 10px;">Бонусы выпадают случайно из разрушенных кирпичей</li>
                    <li style="margin-bottom: 10px;">Чем выше уровень, тем выше шанс выпадения бонусов</li>
                </ul>
            </div>
        </div>
        
        <div style="text-align: center; margin-top: 30px;">
            <button onclick="switchToGamePage()" class="btn-primary" style="font-size: 1.1rem; padding: 12px 30px;">
                <span style="margin-right: 8px;">🎮</span> Начать играть
            </button>
        </div>
    `;
}

// Экспортируем функцию
window.loadRulesPage = loadRulesPage;