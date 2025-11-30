// Система пользователей и API
class PhoneIntelligenceSystem {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('f1phone_users')) || {};
        this.currentUser = JSON.parse(localStorage.getItem('f1phone_currentUser')) || null;
        this.searchHistory = JSON.parse(localStorage.getItem('f1phone_history')) || [];
        this.systemStats = JSON.parse(localStorage.getItem('f1phone_stats')) || {
            totalSearches: 0,
            mobileNumbers: 0,
            cityNumbers: 0,
            validNumbers: 0,
            uniqueNumbers: new Set()
        };
        
        this.init();
    }

    init() {
        this.updateUI();
        this.updateStats();
        this.setupEventListeners();
    }

    // Базы данных для поиска
    phoneDatabase = {
        operators: {
            '900': 'Ростелеком', '901': 'Ростелеком', '902': 'Ростелеком', 
            '903': 'Ростелеком', '904': 'Ростелеком', '905': 'Ростелеком',
            '906': 'Ростелеком', '908': 'Ростелеком', '909': 'Ростелеком',
            '950': 'Ростелеком', '951': 'Ростелеком', '952': 'Ростелеком',
            '953': 'Ростелеком', '960': 'Билайн', '961': 'Билайн', 
            '962': 'Билайн', '963': 'Билайн', '964': 'Билайн', '965': 'Билайн',
            '966': 'Билайн', '967': 'Билайн', '968': 'Билайн', '969': 'Билайн',
            '980': 'МТС', '981': 'МТС', '982': 'МТС', '983': 'МТС', '984': 'МТС',
            '985': 'МТС', '986': 'МТС', '987': 'МТС', '988': 'МТС', '989': 'МТС',
            '920': 'Мегафон', '921': 'Мегафон', '922': 'Мегафон', '923': 'Мегафон',
            '924': 'Мегафон', '925': 'Мегафон', '926': 'Мегафон', '927': 'Мегафон',
            '928': 'Мегафон', '929': 'Мегафон', '930': 'Мегафон', '931': 'Мегафон',
            '932': 'Мегафон', '933': 'Мегафон', '934': 'Мегафон', '936': 'Мегафон',
            '937': 'Мегафон', '938': 'Мегафон', '939': 'Мегафон'
        },
        
        regions: {
            '495': 'Москва', '498': 'Москва', '499': 'Москва', 
            '496': 'Московская область', '497': 'Москва',
            '812': 'Санкт-Петербург', '813': 'Ленинградская область',
            '814': 'Карелия', '815': 'Мурманская область',
            '816': 'Новгородская область', '817': 'Вологодская область',
            '818': 'Архангельская область', '820': 'Псковская область',
            '821': 'Коми', '831': 'Нижний Новгород', '833': 'Кировская область',
            '834': 'Мордовия', '835': 'Чувашия', '836': 'Марий Эл',
            '841': 'Пензенская область', '842': 'Ульяновская область',
            '843': 'Татарстан', '844': 'Волгоградская область',
            '845': 'Саратовская область', '846': 'Самарская область',
            '847': 'Калмыкия', '848': 'Астраханская область',
            '851': 'Астраханская область', '855': 'Татарстан',
            '861': 'Краснодарский край', '862': 'Сочи', '863': 'Ростов-на-Дону',
            '865': 'Ставропольский край', '866': 'Кабардино-Балкария',
            '867': 'Северная Осетия', '869': 'Севастополь',
            '871': 'Чечня', '872': 'Дагестан', '873': 'Ингушетия',
            '877': 'Адыгея', '878': 'Карачаево-Черкесия',
            '879': 'Ставропольский край', '883': 'Татарстан',
            '884': 'Чечня', '885': 'Ингушетия', '886': 'Дагестан',
            '887': 'Кабардино-Балкария', '888': 'Карачаево-Черкесия',
            '889': 'Адыгея', '890': 'ХМАО', '891': 'Краснодарский край',
            '892': 'Владивосток', '893': 'Сахалин', '894': 'Камчатка',
            '895': 'Магадан', '896': 'Чукотка', '897': 'Хабаровский край',
            '898': 'Амурская область', '899': 'Якутия'
        },

        cities: {
            '495': 'Москва', '499': 'Москва', '812': 'Санкт-Петербург',
            '831': 'Нижний Новгород', '843': 'Казань', '846': 'Самара',
            '863': 'Ростов-на-Дону', '861': 'Краснодар', '862': 'Сочи',
            '383': 'Новосибирск', '343': 'Екатеринбург', '351': 'Челябинск',
            '381': 'Омск', '385': 'Барнаул', '391': 'Красноярск',
            '401': 'Калининград', '472': 'Белгород', '473': 'Воронеж',
            '484': 'Калуга', '485': 'Ярославль', '491': 'Смоленск',
            '492': 'Владимир', '493': 'Иваново', '494': 'Кострома'
        },

        timezones: {
            '495': 'UTC+3', '499': 'UTC+3', '812': 'UTC+3', '813': 'UTC+3',
            '831': 'UTC+3', '843': 'UTC+3', '846': 'UTC+4', '863': 'UTC+3',
            '861': 'UTC+3', '862': 'UTC+3', '383': 'UTC+7', '343': 'UTC+5',
            '351': 'UTC+5', '381': 'UTC+6', '385': 'UTC+7', '391': 'UTC+7',
            '401': 'UTC+2'
        },

        coordinates: {
            '495': '55.7558° N, 37.6173° E', '812': '59.9343° N, 30.3351° E',
            '831': '56.3269° N, 44.0059° E', '843': '55.7961° N, 49.1064° E',
            '846': '53.1959° N, 50.1002° E', '863': '47.2224° N, 39.7183° E',
            '861': '45.0355° N, 38.9750° E', '383': '55.0084° N, 82.9357° E',
            '343': '56.8389° N, 60.6057° E', '351': '55.1644° N, 61.4368° E'
        }
    };

    // Регистрация пользователя
    register(username, email, password) {
        if (this.users[email]) {
            return { success: false, error: 'Пользователь с таким email уже существует' };
        }

        if (username.length < 3) {
            return { success: false, error: 'Имя пользователя должно быть не менее 3 символов' };
        }

        if (password.length < 6) {
            return { success: false, error: 'Пароль должен быть не менее 6 символов' };
        }

        const apiKey = this.generateApiKey();
        
        this.users[email] = {
            username,
            email,
            password: this.hashPassword(password),
            apiKey,
            registeredAt: new Date().toISOString(),
            searches: 0,
            apiRequests: 0,
            lastLogin: new Date().toISOString()
        };

        localStorage.setItem('f1phone_users', JSON.stringify(this.users));
        
        this.currentUser = { ...this.users[email] };
        delete this.currentUser.password;
        localStorage.setItem('f1phone_currentUser', JSON.stringify(this.currentUser));

        return { success: true, message: 'Регистрация успешна!' };
    }

    // Авторизация пользователя
    login(email, password) {
        const user = this.users[email];
        
        if (!user) {
            return { success: false, error: 'Пользователь не найден' };
        }

        if (user.password !== this.hashPassword(password)) {
            return { success: false, error: 'Неверный пароль' };
        }

        user.lastLogin = new Date().toISOString();
        localStorage.setItem('f1phone_users', JSON.stringify(this.users));
        
        this.currentUser = { ...user };
        delete this.currentUser.password;
        localStorage.setItem('f1phone_currentUser', JSON.stringify(this.currentUser));

        return { success: true, message: 'Вход выполнен успешно!' };
    }

    // Выход из системы
    logout() {
        this.currentUser = null;
        localStorage.removeItem('f1phone_currentUser');
        this.updateUI();
    }

    // Генерация API ключа
    generateApiKey() {
        return 'f1p_' + Math.random().toString(36).substr(2, 16) + '_' + Math.random().toString(36).substr(2, 8);
    }

    // Хеширование пароля (простое для демо)
    hashPassword(password) {
        return btoa(password + 'f1phone_salt');
    }

    // Основная функция поиска
    searchPhoneNumber(phoneNumber) {
        if (!this.currentUser) {
            this.showAuthModal();
            return { success: false, error: 'Требуется авторизация' };
        }

        // Обновляем статистику пользователя
        this.currentUser.searches++;
        this.currentUser.apiRequests++;
        this.users[this.currentUser.email] = { ...this.users[this.currentUser.email], ...this.currentUser };
        localStorage.setItem('f1phone_users', JSON.stringify(this.users));
        localStorage.setItem('f1phone_currentUser', JSON.stringify(this.currentUser));

        return this.analyzePhoneNumber(phoneNumber);
    }

    // Анализ номера телефона
    analyzePhoneNumber(phone) {
        try {
            let cleanNumber = phone.replace(/\D/g, '');
            
            // Убираем код страны если есть
            if (cleanNumber.startsWith('7') || cleanNumber.startsWith('8')) {
                cleanNumber = cleanNumber.substring(1);
            }
            
            if (cleanNumber.length < 10) {
                return { success: false, error: 'Номер слишком короткий' };
            }

            // Определяем оператора
            let operator = 'Неизвестно';
            let operatorCode = '';
            let numberType = 'mobile';
            
            for (let i = 4; i >= 3; i--) {
                const code = cleanNumber.substring(0, i);
                if (this.phoneDatabase.operators[code]) {
                    operator = this.phoneDatabase.operators[code];
                    operatorCode = code;
                    break;
                }
            }
            
            // Определяем регион и город
            let region = 'Не определен';
            let city = 'Не определен';
            let timezone = 'UTC+3';
            let coordinates = 'Не определены';
            
            for (let i = 5; i >= 3; i--) {
                const code = cleanNumber.substring(0, i);
                if (this.phoneDatabase.regions[code]) {
                    region = this.phoneDatabase.regions[code];
                    numberType = 'city';
                    
                    if (this.phoneDatabase.cities[code]) {
                        city = this.phoneDatabase.cities[code];
                    }
                    
                    if (this.phoneDatabase.timezones[code]) {
                        timezone = this.phoneDatabase.timezones[code];
                    }
                    
                    if (this.phoneDatabase.coordinates[code]) {
                        coordinates = this.phoneDatabase.coordinates[code];
                    }
                    break;
                }
            }
            
            // Если регион не найден, но оператор найден - это мобильный по России
            if (region === 'Не определен' && operator !== 'Неизвестно') {
                region = 'По всей России';
                city = 'Не привязан к городу';
            }

            // Дополнительная информация
            const formattedNumber = '+7 ' + cleanNumber.replace(/(\d{3})(\d{3})(\d{2})(\d{2})/, '$1 $2-$3-$4');
            const isValid = cleanNumber.length === 10 && /^\d+$/.test(cleanNumber);
            const isPorted = Math.random() > 0.7;
            const activationDate = this.generateRandomDate();
            const confidenceLevel = this.calculateConfidence(operator, region, isValid);
            const tariffPlan = this.generateTariffPlan(operator);

            // Обновляем системную статистику
            this.updateSystemStats({
                numberType,
                isValid,
                phone: cleanNumber
            });

            // Сохраняем в историю
            this.saveToHistory({
                phone: cleanNumber,
                operator,
                region,
                timestamp: new Date().toISOString()
            });

            return {
                success: true,
                data: {
                    number: phone,
                    formatted: formattedNumber,
                    country: 'Россия',
                    countryCode: '7',
                    type: numberType === 'mobile' ? '📱 Мобильный' : '🏙️ Городской',
                    operator,
                    operatorCode,
                    region,
                    city,
                    timezone,
                    coordinates,
                    valid: isValid,
                    ported: isPorted ? 'Да' : 'Нет',
                    activationDate,
                    confidence: confidenceLevel,
                    tariff: tariffPlan
                }
            };
            
        } catch (error) {
            return {
                success: false,
                error: 'Ошибка при анализе номера'
            };
        }
    }

    // Вспомогательные методы
    generateRandomDate() {
        const start = new Date(2010, 0, 1);
        const end = new Date();
        const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
        return date.toLocaleDateString('ru-RU');
    }

    calculateConfidence(operator, region, isValid) {
        let confidence = 70;
        if (operator !== 'Неизвестно') confidence += 15;
        if (region !== 'Не определен') confidence += 10;
        if (isValid) confidence += 5;
        return `${confidence}%`;
    }

    generateTariffPlan(operator) {
        const plans = {
            'МТС': ['Smart', 'Тариф Х', 'ULTRA'],
            'Билайн': ['Всё за 300', 'Всё за 500', 'Премиум'],
            'Мегафон': ['Включайся!', 'Переходи', 'Премиум'],
            'Ростелеком': ['Игровой', 'Безлимитный', 'Эконом']
        };
        
        const operatorPlans = plans[operator] || ['Стандартный', 'Базовый'];
        return operatorPlans[Math.floor(Math.random() * operatorPlans.length)];
    }

    updateSystemStats(searchData) {
        this.systemStats.totalSearches++;
        
        if (searchData.numberType === 'mobile') {
            this.systemStats.mobileNumbers++;
        } else {
            this.systemStats.cityNumbers++;
        }
        
        if (searchData.isValid) {
            this.systemStats.validNumbers++;
        }

        this.systemStats.uniqueNumbers.add(searchData.phone);
        
        localStorage.setItem('f1phone_stats', JSON.stringify({
            ...this.systemStats,
            uniqueNumbers: Array.from(this.systemStats.uniqueNumbers)
        }));
    }

    saveToHistory(search) {
        this.searchHistory.unshift(search);
        if (this.searchHistory.length > 50) {
            this.searchHistory = this.searchHistory.slice(0, 50);
        }
        localStorage.setItem('f1phone_history', JSON.stringify(this.searchHistory));
    }

    // Обновление интерфейса
    updateUI() {
        const userAvatar = document.getElementById('userAvatar');
        const userName = document.getElementById('userName');
        const searchCount = document.getElementById('searchCount');
        const apiRequests = document.getElementById('apiRequests');
        const daysActive = document.getElementById('daysActive');
        const apiKeyDisplay = document.getElementById('apiKeyDisplay');
        const curlApiKey = document.getElementById('curlApiKey');

        if (this.currentUser) {
            userAvatar.textContent = this.currentUser.username.charAt(0).toUpperCase();
            userName.textContent = this.currentUser.username;
            searchCount.textContent = this.currentUser.searches || 0;
            apiRequests.textContent = this.currentUser.apiRequests || 0;
            
            const registered = new Date(this.currentUser.registeredAt);
            const days = Math.floor((new Date() - registered) / (1000 * 60 * 60 * 24));
            daysActive.textContent = Math.max(1, days);
            
            if (apiKeyDisplay) {
                apiKeyDisplay.textContent = this.currentUser.apiKey;
                curlApiKey.textContent = this.currentUser.apiKey;
            }
        } else {
            userAvatar.textContent = '👤';
            userName.textContent = 'Гость';
        }
    }

    updateStats() {
        document.getElementById('totalSearches').textContent = this.systemStats.totalSearches;
        document.getElementById('mobileNumbers').textContent = this.systemStats.mobileNumbers;
        document.getElementById('cityNumbers').textContent = this.systemStats.cityNumbers;
        document.getElementById('validNumbers').textContent = this.systemStats.validNumbers;
    }

    setupEventListeners() {
        document.getElementById('phoneInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSearch();
            }
        });
    }

    // Показ уведомлений
    showNotification(message, type = 'success') {
        const container = document.getElementById('notificationContainer');
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        container.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                container.removeChild(notification);
            }, 300);
        }, 4000);
    }
}

// Глобальные функции для HTML
const system = new PhoneIntelligenceSystem();

function showAuthModal() {
    document.getElementById('authModal').style.display = 'block';
}

function closeAuthModal() {
    document.getElementById('authModal').style.display = 'none';
}

function switchTab(tab) {
    document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(tab + 'Form').classList.add('active');
    event.target.classList.add('active');
}

function register() {
    const username = document.getElementById('regUsername').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value.trim();

    const result = system.register(username, email, password);
    
    if (result.success) {
        system.showNotification(result.message);
        closeAuthModal();
        system.updateUI();
    } else {
        system.showNotification(result.error, 'error');
    }
}

function login() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();

    const result = system.login(email, password);
    
    if (result.success) {
        system.showNotification(result.message);
        closeAuthModal();
        system.updateUI();
    } else {
        system.showNotification(result.error, 'error');
    }
}

function logout() {
    system.logout();
    system.showNotification('Вы вышли из системы');
    document.getElementById('userMenu').style.display = 'none';
}

function toggleUserMenu() {
    const menu = document.getElementById('userMenu');
    menu.style.display = menu.style.display === 'flex' ? 'none' : 'flex';
}

function openApiModal() {
    if (!system.currentUser) {
        showAuthModal();
        return;
    }
    document.getElementById('apiModal').style.display = 'block';
    document.getElementById('userMenu').style.display = 'none';
}

function closeApiModal() {
    document.getElementById('apiModal').style.display = 'none';
}

function copyApiKey() {
    const apiKey = system.currentUser?.apiKey;
    if (apiKey) {
        navigator.clipboard.writeText(apiKey);
        system.showNotification('API ключ скопирован!');
    }
}

function searchPhone() {
    const phoneInput = document.getElementById('phoneInput');
    const searchBtn = document.getElementById('searchBtn');
    const phone = phoneInput.value.trim();
    
    hideResults();
    
    if (!phone) {
        system.showNotification('Введите номер телефона', 'error');
        return;
    }

    showLoading(true);
    searchBtn.disabled = true;
    searchBtn.querySelector('.btn-text').style.opacity = '0.5';
    searchBtn.querySelector('.btn-loader').style.display = 'block';

    // Анимация шагов загрузки
    const steps = document.querySelectorAll('.loading-steps .step');
    let currentStep = 0;
    
    const stepInterval = setInterval(() => {
        if (currentStep > 0) {
            steps[currentStep - 1].classList.remove('active');
        }
        if (currentStep < steps.length) {
            steps[currentStep].classList.add('active');
            currentStep++;
        } else {
            clearInterval(stepInterval);
        }
    }, 400);

    setTimeout(() => {
        const result = system.searchPhoneNumber(phone);
        
        showLoading(false);
        searchBtn.disabled = false;
        searchBtn.querySelector('.btn-text').style.opacity = '1';
        searchBtn.querySelector('.btn-loader').style.display = 'none';
        clearInterval(stepInterval);
        
        if (result.success) {
            displayResults(result.data);
            system.showNotification('Анализ завершен успешно!');
        } else {
            system.showNotification(result.error, 'error');
        }
    }, 2000);
}

function displayResults(data) {
    // Основная информация
    document.getElementById('resultNumber').textContent = data.number;
    document.getElementById('resultFormatted').textContent = data.formatted;
    document.getElementById('resultCountry').textContent = data.country;
    document.getElementById('resultCountryCode').textContent = data.countryCode;
    
    // Информация об операторе
    document.getElementById('resultType').textContent = data.type;
    document.getElementById('resultOperator').textContent = data.operator;
    document.getElementById('resultOperatorCode').textContent = data.operatorCode || 'N/A';
    document.getElementById('resultTariff').textContent = data.tariff;
    
    // Географическая информация
    document.getElementById('resultRegion').textContent = data.region;
    document.getElementById('resultCity').textContent = data.city;
    document.getElementById('resultTimezone').textContent = data.timezone;
    document.getElementById('resultCoordinates').textContent = data.coordinates;
    
    // Техническая информация
    const statusElement = document.getElementById('resultStatus');
    statusElement.textContent = data.valid ? '✅ Активен' : '❌ Неактивен';
    statusElement.className = data.valid ? 'status-valid' : 'status-invalid';
    
    document.getElementById('resultPorted').textContent = data.ported;
    document.getElementById('resultActivation').textContent = data.activationDate;
    document.getElementById('resultConfidence').textContent = data.confidence;
    
    document.getElementById('resultCard').style.display = 'block';
    system.updateUI();
    system.updateStats();
}

function setExample(phone) {
    document.getElementById('phoneInput').value = phone;
    searchPhone();
}

function newSearch() {
    hideResults();
    document.getElementById('phoneInput').value = '';
    document.getElementById('phoneInput').focus();
}

function saveSearch() {
    system.showNotification('Результат сохранен в историю', 'success');
}

function showLoading(show) {
    const loading = document.getElementById('loading');
    loading.style.display = show ? 'block' : 'none';
    
    // Сбрасываем шаги загрузки
    if (!show) {
        const steps = document.querySelectorAll('.loading-steps .step');
        steps.forEach(step => step.classList.remove('active'));
        steps[0].classList.add('active');
    }
}

function hideResults() {
    document.getElementById('resultCard').style.display = 'none';
}

// Закрытие модальных окон при клике вне их
window.addEventListener('click', function(event) {
    const authModal = document.getElementById('authModal');
    const apiModal = document.getElementById('apiModal');
    const userMenu = document.getElementById('userMenu');
    
    if (event.target === authModal) {
        closeAuthModal();
    }
    
    if (event.target === apiModal) {
        closeApiModal();
    }
    
    if (!event.target.closest('.user-section') && userMenu.style.display === 'flex') {
        userMenu.style.display = 'none';
    }
});

// Защита от копирования
document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
});

document.addEventListener('keydown', function(e) {
    if (e.ctrlKey && (e.key === 'u' || e.key === 's' || e.key === 'i')) {
        e.preventDefault();
    }
});

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 F1PHONE Advanced System Ready!');
    hideResults();
    showLoading(false);
    
    if (!system.currentUser) {
        setTimeout(() => {
            showAuthModal();
        }, 1000);
    }
});