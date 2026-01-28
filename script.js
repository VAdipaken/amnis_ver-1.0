console.log('[MAP] script.js loaded');

// Hero video fallback
const heroVideo = document.querySelector('.hero-video');
if (heroVideo) {
    heroVideo.addEventListener('error', () => {
        // Если видео не загрузилось, используем fallback градиент
        const heroSection = document.querySelector('.hero-section');
        if (heroSection) {
            heroSection.style.background = 'var(--gradient-primary)';
        }
    });
    
    // Попытка загрузить видео
    heroVideo.load();
}

// Mobile menu toggle
const menuToggle = document.querySelector('.menu-toggle');
const navMenu = document.querySelector('.nav-menu');

if (menuToggle) {
    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });
}

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
    if (navMenu && menuToggle && !navMenu.contains(e.target) && !menuToggle.contains(e.target)) {
        navMenu.classList.remove('active');
    }
});

// Keyboard: Enter activates portfolio cards and video item
document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const el = e.target.closest('.portfolio-item, .video-item');
    if (el && document.activeElement === el) {
        e.preventDefault();
        el.click();
    }
});

// Cookie banner: Accept / Decline, persist in localStorage, hide banner
(function () {
    var KEY = 'amnis_cookie_consent';
    var banner = document.getElementById('cookieBanner');
    var acceptBtn = document.getElementById('cookieAcceptBtn');
    var declineBtn = document.getElementById('cookieDeclineBtn');
    if (!banner || !acceptBtn || !declineBtn) return;
    var stored = localStorage.getItem(KEY);
    if (!stored) banner.classList.add('show');
    function hide() {
        banner.classList.remove('show');
    }
    acceptBtn.addEventListener('click', function () {
        localStorage.setItem(KEY, 'accept');
        hide();
    });
    declineBtn.addEventListener('click', function () {
        localStorage.setItem(KEY, 'decline');
        hide();
    });
})();

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href && href !== '#') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const headerOffset = 120;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
                
                // Close mobile menu if open
                if (navMenu) {
                    navMenu.classList.remove('active');
                }
            }
        }
    });
});

// Update active nav link on scroll
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    const scrollY = window.pageYOffset;

    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 150;
        const sectionId = section.getAttribute('id');
        const navLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
            });
            if (navLink) {
                navLink.classList.add('active');
            }
        }
    });
});

// CTA Buttons - scroll to form (except topCtaBtn which opens calculator)
document.addEventListener('DOMContentLoaded', () => {
    const topCtaBtn = document.getElementById('topCtaBtn');
    if (topCtaBtn) {
        topCtaBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = 'calculator.html';
        });
    }

    // Other CTA buttons - scroll to form
    const ctaButtons = document.querySelectorAll('#heroCtaBtn, #consultationBtn, #processCtaBtn');
    ctaButtons.forEach(btn => {
        if (btn) {
            btn.addEventListener('click', () => {
                const formSection = document.getElementById('request-form');
                if (formSection) {
                    const headerOffset = 120;
                    const elementPosition = formSection.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        }
    });
});

// Phone input mask
const phoneInputs = document.querySelectorAll('input[type="tel"]');
phoneInputs.forEach(input => {
    input.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 0) {
            if (value[0] !== '7' && value[0] !== '8') {
                value = '7' + value;
            }
            if (value[0] === '8') {
                value = '7' + value.slice(1);
            }
            
            let formattedValue = '+7';
            if (value.length > 1) {
                formattedValue += ' (' + value.slice(1, 4);
            }
            if (value.length >= 4) {
                formattedValue += ') ' + value.slice(4, 7);
            }
            if (value.length >= 7) {
                formattedValue += '-' + value.slice(7, 9);
            }
            if (value.length >= 9) {
                formattedValue += '-' + value.slice(9, 11);
            }
            
            e.target.value = formattedValue;
        }
    });
});


// Initialize Yandex Map
function initMap() {
    if (typeof ymaps === 'undefined') {
        // If Yandex Maps API is not loaded, try again after a short delay
        setTimeout(initMap, 100);
        return;
    }

    ymaps.ready(function () {
        const mapElement = document.getElementById('map');
        if (!mapElement) return;

        const coordinates = [59.934543, 30.301235]; // Санкт-Петербург, Митрофаньевское шоссе
        
        // Create map
        const myMap = new ymaps.Map('map', {
            center: coordinates,
            zoom: 16,
            controls: ['zoomControl', 'typeSelector', 'fullscreenControl', 'routeButtonControl']
        });

        // Add marker
        const myPlacemark = new ymaps.Placemark(coordinates, {
            balloonContentHeader: '<strong>ООО «АМНИС»</strong>',
            balloonContentBody: '196084, г. Санкт-Петербург, Митрофаньевское шоссе, дом 27, литер А, офис 10/6<br><br>' +
                '<strong>Телефон:</strong> <a href="tel:+79216253441">+7 (921) 625-34-41</a><br>' +
                '<strong>Email:</strong> <a href="mailto:amnis-info@yandex.ru">amnis-info@yandex.ru</a><br><br>' +
                '<strong>Схема проезда:</strong> от метро «Московские ворота» 15 минут пешком или 5 минут на автобусе №13',
            balloonContentFooter: '<a href="https://yandex.ru/maps/?pt=' + coordinates[1] + ',' + coordinates[0] + '&z=16&l=map" target="_blank">Открыть в Яндекс.Картах</a>',
            hintContent: 'ООО «АМНИС» - Геодезические услуги и лазерное сканирование'
        }, {
            preset: 'islands#blueDotIcon',
            iconColor: '#2c5aa0'
        });

        myMap.geoObjects.add(myPlacemark);
        
        // Open balloon automatically
        myPlacemark.balloon.open();
    });
}

// Initialize map when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMap);
} else {
    initMap();
}

// Add scroll animation for elements
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.querySelectorAll('.service-category-card, .advantage-item, .guarantee-item, .portfolio-item, .process-step').forEach(item => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(20px)';
    item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(item);
});

// Set minimum date for deadline input
document.addEventListener('DOMContentLoaded', () => {
    const deadlineInput = document.getElementById('deadline');
    if (deadlineInput) {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const minDate = tomorrow.toISOString().split('T')[0];
        deadlineInput.setAttribute('min', minDate);
    }
});

// Handle window resize
window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        if (navMenu) {
            navMenu.classList.remove('active');
        }
    }
});

// Initialize forms and modals
document.addEventListener('DOMContentLoaded', () => {
    // Request Form submission
    // Форма отправляется через PHP (telegram.php)
    const requestForm = document.getElementById('requestForm');
    
    // Modal Callback
    const callbackModal = document.getElementById('callbackModal');
    const callbackForm = document.getElementById('callbackForm');
    const closeModal = document.querySelector('.close');
    
    if (closeModal) {
        closeModal.addEventListener('click', () => {
            if (callbackModal) {
                callbackModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }
    
    // Close modal when clicking outside
    if (callbackModal) {
        callbackModal.addEventListener('click', (e) => {
            if (e.target === callbackModal) {
                callbackModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }
    
    // Callback form submission
    // Форма отправляется через PHP (telegram.php)
    if (callbackForm) {
        callbackForm.addEventListener('submit', (e) => {
            // Закрываем модальное окно после отправки
            setTimeout(() => {
                callbackForm.reset();
                if (callbackModal) {
                    callbackModal.classList.remove('active');
                    document.body.style.overflow = '';
                }
            }, 100);
        });
    }

// Form validation
function validateForm(form) {
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            isValid = false;
            field.style.borderColor = 'var(--error-color)';
            setTimeout(() => {
                field.style.borderColor = '';
            }, 2000);
        } else {
            field.style.borderColor = '';
        }
    });
    
    // Validate email
    const emailFields = form.querySelectorAll('input[type="email"]');
    emailFields.forEach(field => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (field.value && !emailRegex.test(field.value)) {
            isValid = false;
            field.style.borderColor = 'var(--error-color)';
            setTimeout(() => {
                field.style.borderColor = '';
            }, 2000);
        }
    });
    
    // Validate phone
    const phoneFields = form.querySelectorAll('input[type="tel"]');
    phoneFields.forEach(field => {
        const phoneRegex = /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/;
        if (field.value && !phoneRegex.test(field.value)) {
            isValid = false;
            field.style.borderColor = 'var(--error-color)';
            setTimeout(() => {
                field.style.borderColor = '';
            }, 2000);
        }
    });
    
    return isValid;
}

// Add validation to forms
if (requestForm) {
    requestForm.addEventListener('submit', (e) => {
        if (!validateForm(requestForm)) {
            e.preventDefault();
            alert('Пожалуйста, заполните все обязательные поля корректно.');
        }

        // Дополнительная проверка размера файлов для формы расчёта
        const fileInput = document.getElementById('file');
        if (fileInput && fileInput.files && fileInput.files.length > 0) {
            const maxSize = 20 * 1024 * 1024; // 20 МБ
            for (let i = 0; i < fileInput.files.length; i++) {
                const file = fileInput.files[i];
                if (file.size > maxSize) {
                    e.preventDefault();
                    alert(`Файл "${file.name}" превышает допустимый размер 20 МБ.`);
                    return;
                }
            }
        }
    });
}

if (callbackForm) {
    callbackForm.addEventListener('submit', (e) => {
        if (!validateForm(callbackForm)) {
            e.preventDefault();
            alert('Пожалуйста, введите корректный номер телефона.');
        }
    });
}
});


// Projects Map with Filters (используем Leaflet вместо Yandex Maps)
let projectsMap = null;
let projectsMarkers = [];
let allProjects = [];
let leafletLoadPromise = null;
let mapFallbackShown = false;

function showProjectsMapStatus(mapElement, message, isError = false) {
    if (!mapElement || window.__projectsMapHandledByMapInit) return;
    mapElement.innerHTML = `
        <div class="map-status ${isError ? 'map-status-error' : 'map-status-loading'}">
            ${message}
        </div>
    `;
}

function showProjectsMapFallback(mapElement, reason) {
    if (!mapElement || mapFallbackShown || window.__projectsMapHandledByMapInit) return;
    mapFallbackShown = true;
    const safeReason = reason ? String(reason) : 'Не удалось загрузить интерактивную карту.';
    mapElement.innerHTML = `
        <div class="map-status map-status-error">
            <div>${safeReason}</div>
            <div style="margin-top:8px;">Показана карта OpenStreetMap в режиме просмотра.</div>
        </div>
        <iframe
            title="Карта проектов (fallback)"
            style="width:100%; height:100%; border:0; border-radius:10px;"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            src="https://www.openstreetmap.org/export/embed.html?bbox=29.9%2C59.7%2C30.7%2C60.1&amp;layer=mapnik">
        </iframe>
    `;
}

function ensureLeafletLoaded() {
    if (typeof L !== 'undefined') {
        return Promise.resolve(true);
    }
    if (leafletLoadPromise) {
        return leafletLoadPromise;
    }

    leafletLoadPromise = new Promise((resolve) => {
        try {
            const existingScript = document.querySelector('script[data-leaflet]');
            if (existingScript) {
                existingScript.addEventListener('load', () => resolve(typeof L !== 'undefined'));
                existingScript.addEventListener('error', () => resolve(false));
                return;
            }

            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css';
            link.setAttribute('data-leaflet', 'true');
            document.head.appendChild(link);

            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js';
            script.defer = true;
            script.setAttribute('data-leaflet', 'true');
            script.onload = () => resolve(typeof L !== 'undefined');
            script.onerror = () => resolve(false);
            document.head.appendChild(script);
        } catch (e) {
            resolve(false);
        }
    });

    return leafletLoadPromise;
}

// Загрузка проектов из JSON файла
async function loadProjectsData() {
    try {
        const response = await fetch('assets/data/projects.json');
        if (response.ok) {
            const data = await response.json();
            console.log('Projects loaded from JSON:', data.length);
            return data;
        } else {
            console.warn('Не удалось загрузить projects.json (status:', response.status, '), используем встроенные данные');
            const defaults = getDefaultProjects();
            console.log('Using default projects:', defaults.length);
            return defaults;
        }
    } catch (error) {
        console.warn('Ошибка загрузки projects.json:', error);
        const defaults = getDefaultProjects();
        console.log('Using default projects due to error:', defaults.length);
        return defaults;
    }
}

function parseCsvLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            if (inQuotes && line[i + 1] === '"') {
                current += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            result.push(current);
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current);
    return result;
}

function parseExtraProjects(text, startId) {
    const lines = text.split(/\r?\n/).filter(line => line.trim());
    if (lines.length <= 1) {
        return [];
    }
    // remove header
    lines.shift();
    const year = new Date().getFullYear();
    let idCounter = startId;
    const extraProjects = [];

    lines.forEach(line => {
        const [titleRaw, coordsRaw] = parseCsvLine(line);
        const title = (titleRaw || '').trim();
        const coordsText = (coordsRaw || '').trim();
        if (!title || !coordsText) return;

        const parts = coordsText.split(',').map(v => parseFloat(v.trim()));
        if (parts.length !== 2 || parts.some(n => Number.isNaN(n))) return;

        extraProjects.push({
            id: idCounter++,
            title: title,
            location: 'Россия',
            coordinates: [parts[0], parts[1]],
            year: year,
            type: 'other',
            region: 'other',
            date: String(year),
            challenge: '',
            solution: '',
            results: [],
            client: '',
            tenderLinks: [],
            photos: [],
            caseLink: ''
        });
    });

    return extraProjects;
}

async function loadExtraProjectsFromCsv(startId) {
    try {
        const response = await fetch('uploads/Map_reestr.txt', { cache: 'no-store' });
        if (!response.ok) {
            console.warn('Не удалось загрузить Map_reestr.txt (status:', response.status, ')');
            return [];
        }
        const text = await response.text();
        return parseExtraProjects(text, startId);
    } catch (error) {
        console.warn('Ошибка загрузки Map_reestr.txt:', error);
        return [];
    }
}

// Встроенные проекты по умолчанию (если JSON не загрузился)
function getDefaultProjects() {
    return [
    {
        id: 1,
        title: "Технический паспорт и технический план линейного объекта благоустройства",
        location: "Санкт-Петербург",
        coordinates: [59.934543, 30.301235],
        year: 2024,
        type: "cadastre",
        region: "spb",
        date: "2024",
        challenge: "Подготовка технического паспорта и технического плана линейного объекта благоустройства",
        solution: "Выполнены кадастровые работы по подготовке технического паспорта и технического плана",
        results: [
            "Подготовлен технический паспорт",
            "Подготовлен технический план линейного объекта",
            "Работы выполнены в установленные сроки"
        ],
        client: "АДМИНИСТРАЦИЯ ПЕТРОДВОРЦОВОГО РАЙОНА САНКТ-ПЕТЕРБУРГА",
        tenderLinks: [
            "https://zakupki.mos.ru",
            "https://estore.gz-spb.ru"
        ],
        photos: [],
        caseLink: "case-study.html?id=1"
    },
    {
        id: 2,
        title: "Изыскательные работы в Невском районе",
        location: "Санкт-Петербург, Невский район",
        coordinates: [59.931111, 30.360833],
        year: 2024,
        type: "survey",
        region: "spb",
        date: "2024",
        challenge: "Выполнение инженерно-геодезических изысканий",
        solution: "Проведены комплексные инженерно-геодезические изыскания",
        results: [
            "Выполнены инженерно-геодезические изыскания",
            "Подготовлена техническая документация",
            "Соблюдены все требования нормативных документов"
        ],
        client: "МА ВМО СПБ МО № 54",
        tenderLinks: [
            "https://sberbank-ast.ru",
            "https://zakupki.gov.ru"
        ],
        photos: [],
        caseLink: "case-study.html?id=2"
    },
    {
        id: 3,
        title: "Кадастровые работы в г. Ивангород",
        location: "г. Ивангород",
        coordinates: [59.371667, 28.216667],
        year: 2024,
        type: "cadastre",
        region: "lo",
        date: "2024",
        challenge: "Выполнение кадастровых работ",
        solution: "Проведены кадастровые работы по объекту",
        results: [
            "Выполнены кадастровые работы",
            "Подготовлена кадастровая документация",
            "Работы выполнены качественно и в срок"
        ],
        client: "ФГКУ РОСГРАНСТРОЙ",
        tenderLinks: [
            "https://rts-tender.ru",
            "https://zakupki.gov.ru"
        ],
        photos: [],
        caseLink: "case-study.html?id=3"
    },
    {
        id: 4,
        title: "Комплексные кадастровые работы в Ломоносовском районе",
        location: "Ломоносовский район; г. Ломоносов",
        coordinates: [59.907778, 29.772222],
        year: 2024,
        type: "cadastre",
        region: "lo",
        date: "2024",
        challenge: "Выполнение комплексных кадастровых работ",
        solution: "Проведены комплексные кадастровые работы на территории Ломоносовского района",
        results: [
            "Выполнены комплексные кадастровые работы",
            "Подготовлена полная кадастровая документация",
            "Работы соответствуют требованиям заказчика"
        ],
        client: "КОМИТЕТ ПО УПРАВЛЕНИЮ МУНИЦИПАЛЬНЫМ ИМУЩЕСТВОМ",
        tenderLinks: [
            "https://44.fabrikant.ru",
            "https://zakupki.gov.ru"
        ],
        photos: [],
        caseLink: "case-study.html?id=4"
    },
    {
        id: 5,
        title: "Геотехнический мониторинг на ул. Розенштейна",
        location: "Санкт-Петербург, ул. Розенштейна, д. 39",
        coordinates: [59.920833, 30.280556],
        year: 2024,
        type: "monitoring",
        region: "spb",
        date: "2024",
        challenge: "Геотехнический мониторинг объекта",
        solution: "Организован и проведен геотехнический мониторинг",
        results: [
            "Выполнен геотехнический мониторинг",
            "Получены данные о состоянии объекта",
            "Подготовлены отчеты по результатам мониторинга"
        ],
        client: "АДМИРАЛТЕЙСКОЕ РЖА",
        tenderLinks: [
            "https://rts-tender.ru",
            "https://zakupki.gov.ru"
        ],
        photos: [],
        caseLink: "case-study.html?id=5"
    },
    {
        id: 6,
        title: "Подготовка зон с особыми условиями использования в г. Гатчина",
        location: "г. Гатчина, Ленинградская область",
        coordinates: [59.565278, 30.128333],
        year: 2024,
        type: "cadastre",
        region: "lo",
        date: "2024",
        challenge: "Подготовка зон с особыми условиями использования территории",
        solution: "Выполнены работы по подготовке зон с особыми условиями использования",
        results: [
            "Подготовлены зоны с особыми условиями использования",
            "Выполнена кадастровая работа",
            "Подготовлена необходимая документация"
        ],
        client: "МУП \"ГОРОДСКАЯ ЭЛЕКТРОСЕТЬ\" Г.ГАТЧИНА",
        tenderLinks: [
            "https://zakupki.gov.ru"
        ],
        photos: [],
        caseLink: "case-study.html?id=6"
    }
];

// Функция для экранирования HTML (определена выше, используется в карте)

// Рендеринг портфолио превью на главной странице
async function renderPortfolioPreview() {
    console.log('=== renderPortfolioPreview START ===');
    const portfolioGrid = document.getElementById('portfolioPreviewGrid');
    if (!portfolioGrid) {
        console.error('Portfolio grid element not found!');
        return; // Элемент не найден, возможно мы не на главной странице
    }
    console.log('Portfolio grid found:', portfolioGrid);

    try {
        console.log('Loading portfolio projects...');
        const projects = await loadProjectsData();
        console.log('Loaded projects:', projects ? projects.length : 0, projects);
        
        if (!projects || projects.length === 0) {
            console.warn('No projects found, showing fallback message');
            portfolioGrid.innerHTML = '<p style="padding: 20px; text-align: center;">Проекты загружаются...</p>';
            return;
        }
        
        // Берем первые 6 проектов для превью
        const previewProjects = projects.slice(0, 6);
        console.log('Rendering', previewProjects.length, 'projects');
        
        portfolioGrid.innerHTML = '';
        
        previewProjects.forEach((project, index) => {
            try {
                const portfolioItem = document.createElement('div');
                portfolioItem.className = 'portfolio-item';
                
                const imageUrl = project.photos && project.photos.length > 0 
                    ? project.photos[0] 
                    : 'https://via.placeholder.com/400x300/2c5aa0/ffffff?text=' + encodeURIComponent((project.title || 'Проект').substring(0, 30));
                
                // Создаем элементы через DOM API для безопасности
                const imageDiv = document.createElement('div');
                imageDiv.className = 'portfolio-image';
                const img = document.createElement('img');
                img.src = imageUrl;
                img.alt = project.title || 'Проект';
                img.style.cssText = 'width: 100%; height: 300px; object-fit: cover;';
                img.loading = 'lazy';
                imageDiv.appendChild(img);
                
                const title = document.createElement('h4');
                title.textContent = project.title || 'Проект';
                
                const description = document.createElement('p');
                description.textContent = project.challenge || '';
                
                portfolioItem.appendChild(imageDiv);
                portfolioItem.appendChild(title);
                portfolioItem.appendChild(description);
                
                if (project.location) {
                    const location = document.createElement('p');
                    location.className = 'portfolio-location';
                    location.innerHTML = `<strong>Местоположение:</strong> ${escapeHtml(project.location)}`;
                    portfolioItem.appendChild(location);
                }
                
                if (project.client) {
                    const client = document.createElement('p');
                    client.className = 'portfolio-client';
                    client.innerHTML = `<strong>Клиент:</strong> ${escapeHtml(project.client)}`;
                    portfolioItem.appendChild(client);
                }
                
                if (project.tenderLinks && project.tenderLinks.length > 0) {
                    const tenderDiv = document.createElement('div');
                    tenderDiv.className = 'portfolio-tender-links';
                    tenderDiv.innerHTML = '<strong>Ссылки на закупки:</strong> ';
                    tenderDiv.addEventListener('click', (e) => e.stopPropagation());
                    
                    project.tenderLinks.forEach((link, linkIndex) => {
                        if (linkIndex > 0) {
                            tenderDiv.appendChild(document.createTextNode(', '));
                        }
                        const linkEl = document.createElement('a');
                        linkEl.href = link;
                        linkEl.target = '_blank';
                        linkEl.rel = 'noopener noreferrer';
                        try {
                            const url = new URL(link);
                            linkEl.textContent = url.hostname;
                        } catch (e) {
                            linkEl.textContent = link;
                        }
                        linkEl.addEventListener('click', (e) => e.stopPropagation());
                        tenderDiv.appendChild(linkEl);
                    });
                    
                    portfolioItem.appendChild(tenderDiv);
                }
                
                // Добавляем клик для перехода на страницу кейса (только если клик не на ссылку)
                portfolioItem.style.cursor = 'pointer';
                portfolioItem.addEventListener('click', (e) => {
                    // Не переходим, если клик был на ссылку
                    if (e.target.tagName === 'A' || e.target.closest('a')) {
                        return;
                    }
                    if (project.caseLink) {
                        window.location.href = project.caseLink;
                    }
                });
                
                portfolioGrid.appendChild(portfolioItem);
                console.log('Rendered project', index + 1, project.title);
            } catch (itemError) {
                console.error('Error rendering project', index, itemError);
            }
        });
        
        console.log('Portfolio rendering complete');
    } catch (error) {
        console.error('Ошибка загрузки портфолио:', error);
        portfolioGrid.innerHTML = '<p style="padding: 20px; color: red;">Ошибка загрузки проектов. Пожалуйста, обновите страницу.</p>';
    }
}

// Генерируем больше проектов для демонстрации (если нужно)
function generateMoreProjects(existingProjects) {
    const startId = existingProjects.length + 1;
    const regions = [
        { name: "spb", coords: [59.934543, 30.301235], cities: ["Санкт-Петербург"] },
        { name: "moscow", coords: [55.755817, 37.617644], cities: ["Москва"] },
        { name: "lo", coords: [59.944543, 30.311235], cities: ["Выборг", "Гатчина", "Колпино"] },
        { name: "mo", coords: [55.755817, 37.617644], cities: ["Химки", "Мытищи", "Красногорск"] },
        { name: "other", coords: [56.326887, 44.007481], cities: ["Нижний Новгород", "Казань", "Екатеринбург"] }
    ];
    
    const types = ["facade", "laser", "construction"];
    const years = [2021, 2022, 2023, 2024];
    
    for (let i = startId; i <= startId + 44; i++) {
        const region = regions[Math.floor(Math.random() * regions.length)];
        const type = types[Math.floor(Math.random() * types.length)];
        const year = years[Math.floor(Math.random() * years.length)];
        const city = region.cities[Math.floor(Math.random() * region.cities.length)];
        
        const offsetLat = (Math.random() - 0.5) * 0.5;
        const offsetLon = (Math.random() - 0.5) * 0.5;
        
        existingProjects.push({
            id: i,
            title: `Проект ${i}`,
            location: city,
            coordinates: [region.coords[0] + offsetLat, region.coords[1] + offsetLon],
            year: year,
            type: type,
            region: region.name,
            area: `${Math.floor(Math.random() * 10000 + 500)} м²`,
            date: `${["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь"][Math.floor(Math.random() * 6)]} ${year}`,
            challenge: "Стандартная задача",
            solution: "Профессиональное выполнение",
            results: ["Выполнено в срок", "Высокое качество", "Соответствие ГОСТ"],
            clientLogo: "",
            photos: [],
            caseLink: "#"
        });
    }
}

// Инициализация карты с использованием Leaflet (OpenStreetMap) - бесплатно, без ключа
async function initProjectsMap() {
    if (window.__projectsMapInitDone) {
        console.log('[MAP] Map already initialized by map-init.js');
        return;
    }
    console.log('[MAP] === Начало инициализации карты ===');
    
    // Проверяем элемент
    const mapElement = document.getElementById('projectsMap');
    if (!mapElement) {
        console.error('[MAP] Элемент projectsMap не найден!');
        return;
    }
    console.log('[MAP] Элемент найден, размеры:', mapElement.offsetWidth, 'x', mapElement.offsetHeight);

    console.log('[MAP] Leaflet доступен');

    try {
        // Загружаем проекты
        console.log('[MAP] Загрузка проектов...');
        const loadedProjects = await loadProjectsData();
        const maxId = loadedProjects.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0);
        const extraProjects = await loadExtraProjectsFromCsv(maxId + 1);
        const combinedProjects = loadedProjects.concat(extraProjects);
        console.log('[MAP] Загружено проектов:', loadedProjects.length, 'Дополнительно из CSV:', extraProjects.length);
        if (extraProjects.length === 0) {
            console.warn('[MAP] Дополнительные проекты из CSV не найдены');
        }
        
        // Фильтруем проекты с координатами
        allProjects = combinedProjects.filter(p => {
            if (!p.coordinates || !Array.isArray(p.coordinates) || p.coordinates.length !== 2) {
                return false;
            }
            const lat = p.coordinates[0];
            const lon = p.coordinates[1];
            return typeof lat === 'number' && typeof lon === 'number' && 
                   !isNaN(lat) && !isNaN(lon) &&
                   lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
        });
        
        console.log('[MAP] Проектов с валидными координатами:', allProjects.length);
        if (allProjects.length === 0) {
            showProjectsMapStatus(mapElement, 'Не найдено проектов с координатами.', true);
        } else {
            const sample = allProjects.slice(0, 3).map(p => p.coordinates);
            console.log('[MAP] Примеры координат:', sample);
            showProjectsMapStatus(mapElement, `Загружено точек: ${allProjects.length}`);
        }
        
        // Вычисляем центр карты
        let center = [59.934543, 30.301235]; // Санкт-Петербург по умолчанию
        let zoom = 8;
        
        if (allProjects.length > 0) {
            const lats = allProjects.map(p => p.coordinates[0]);
            const lons = allProjects.map(p => p.coordinates[1]);
            center = [
                lats.reduce((a, b) => a + b, 0) / lats.length,
                lons.reduce((a, b) => a + b, 0) / lons.length
            ];
            
            const latRange = Math.max(...lats) - Math.min(...lats);
            const lonRange = Math.max(...lons) - Math.min(...lons);
            const maxRange = Math.max(latRange, lonRange);
            
            if (maxRange < 0.1) zoom = 12;
            else if (maxRange < 0.5) zoom = 10;
            else if (maxRange < 1) zoom = 9;
            else zoom = 8;
        }

        console.log('[MAP] Создание карты. Центр:', center, 'Зум:', zoom);

        // Настраиваем иконки маркеров (иначе в Leaflet они могут не загрузиться)
        L.Icon.Default.mergeOptions({
            iconRetinaUrl: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-icon-2x.png',
            iconUrl: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-icon.png',
            shadowUrl: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-shadow.png'
        });

        // Создаем карту Leaflet
        mapElement.innerHTML = '';
        projectsMap = L.map('projectsMap', {
            center: center,
            zoom: zoom,
            zoomControl: true
        });

        // Добавляем тайлы OpenStreetMap
        const tiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        });
        tiles.on('tileerror', () => {
            console.warn('[MAP] Ошибка загрузки тайла');
        });
        tiles.addTo(projectsMap);

        console.log('[MAP] Карта создана!');
        setTimeout(() => {
            if (projectsMap) {
                projectsMap.invalidateSize();
            }
        }, 300);
        setTimeout(() => {
            const hasTiles = mapElement.querySelector('.leaflet-tile');
            if (!hasTiles) {
                showProjectsMapFallback(mapElement, 'Не удалось загрузить тайлы карты.');
            }
        }, 3000);

        // Создаем группу для маркеров
        const markersGroup = L.layerGroup().addTo(projectsMap);
        projectsMarkers = [];

        // Создаем общий элемент hover карточки
        let hoverCard = mapElement.querySelector('.map-hover-card');
        if (!hoverCard) {
            hoverCard = document.createElement('div');
            hoverCard.className = 'map-hover-card';
            hoverCard.style.display = 'none';
            mapElement.appendChild(hoverCard);
        }

        // Функция экранирования HTML
        const escapeHtml = (text) => {
            if (!text) return '';
            const div = document.createElement('div');
            div.textContent = String(text);
            return div.innerHTML;
        };

        // Функция показа hover карточки
        const showHoverCard = (e, project) => {
            const rect = mapElement.getBoundingClientRect();
            const x = e.originalEvent.clientX - rect.left + 12;
            const y = e.originalEvent.clientY - rect.top - 12;
            
            hoverCard.innerHTML = `
                <div class="map-hover-card-title">${escapeHtml(project.title || 'Проект')}</div>
                <div class="map-hover-card-location">${escapeHtml(project.location || 'Россия')}</div>
            `;
            
            hoverCard.style.left = `${x}px`;
            hoverCard.style.top = `${y}px`;
            hoverCard.style.display = 'block';
            
            // Держим tooltip в пределах карты
            const cardRect = hoverCard.getBoundingClientRect();
            const mapRect = mapElement.getBoundingClientRect();
            if (cardRect.right > mapRect.right) {
                hoverCard.style.left = `${mapRect.right - mapRect.left - cardRect.width - 12}px`;
            }
            if (cardRect.bottom > mapRect.bottom) {
                hoverCard.style.top = `${mapRect.bottom - mapRect.top - cardRect.height - 12}px`;
            }
        };

        // Функция скрытия hover карточки
        const hideHoverCard = () => {
            hoverCard.style.display = 'none';
        };

        // Разводим совпадающие координаты, чтобы метки не накладывались
        const coordBuckets = new Map();
        allProjects.forEach((p) => {
            const key = `${p.coordinates[0].toFixed(6)},${p.coordinates[1].toFixed(6)}`;
            const list = coordBuckets.get(key) || [];
            list.push(p);
            coordBuckets.set(key, list);
        });
        coordBuckets.forEach((list, key) => {
            if (list.length <= 1) return;
            const [latBase, lonBase] = key.split(',').map(Number);
            list.forEach((p, index) => {
                const ring = Math.floor(index / 8) + 1;
                const angle = (index % 8) * (Math.PI / 4);
                const offset = 0.0015 * ring;
                const lat = latBase + offset * Math.cos(angle);
                const lon = lonBase + offset * Math.sin(angle);
                p.coordinates = [lat, lon];
            });
        });

        // Добавляем проекты на карту
        if (allProjects.length > 0) {
            console.log('[MAP] Добавление', allProjects.length, 'проектов на карту...');
            
            allProjects.forEach(project => {
                const marker = L.circleMarker(project.coordinates, {
                    radius: 6,
                    color: '#1e4a7e',
                    fillColor: '#1e4a7e',
                    fillOpacity: 0.85,
                    weight: 1
                });

                // Создаем popup с информацией (для клика)
                const popupContent = `
                    <div style="padding: 10px; min-width: 200px;">
                        <h3 style="margin: 0 0 10px 0; font-size: 16px; color: #1e4a7e;">${escapeHtml(project.title || 'Проект')}</h3>
                        <p style="margin: 5px 0;"><strong>Местоположение:</strong> ${escapeHtml(project.location || '')}</p>
                        <p style="margin: 5px 0;"><strong>Клиент:</strong> ${escapeHtml(project.client || '')}</p>
                        ${project.challenge ? `<p style="margin: 5px 0;"><strong>Задача:</strong> ${escapeHtml(project.challenge)}</p>` : ''}
                        ${project.caseLink ? `<p style="margin: 10px 0 0 0;"><a href="${escapeHtml(project.caseLink)}" style="color: #1e4a7e; text-decoration: underline;">Подробнее о проекте →</a></p>` : ''}
                    </div>
                `;

                marker.bindPopup(popupContent);
                
                // Убираем стандартный tooltip, используем кастомный hover card
                marker.options.interactive = true;
                
                // Добавляем hover события
                marker.on('mousemove', (e) => {
                    showHoverCard(e, project);
                });
                marker.on('mouseout', hideHoverCard);
                marker.on('mouseleave', hideHoverCard);
                
                // Устанавливаем курсор pointer
                marker.on('mouseover', () => {
                    mapElement.style.cursor = 'pointer';
                });
                marker.on('mouseout', () => {
                    mapElement.style.cursor = '';
                });

                marker.addTo(markersGroup);
                projectsMarkers.push(marker);
            });

            console.log('[MAP] Метки добавлены:', projectsMarkers.length);
            showProjectsMapStatus(mapElement, `Отображено меток: ${projectsMarkers.length}`);
            const bounds = L.latLngBounds(allProjects.map(p => p.coordinates));
            if (bounds.isValid()) {
                projectsMap.fitBounds(bounds, { padding: [40, 40] });
            }
        }

        // Обновляем счетчик
        updateProjectsCount(allProjects.length);

        // Обработчики фильтров
        const filterYear = document.getElementById('filterYear');
        const filterType = document.getElementById('filterType');
        const filterRegion = document.getElementById('filterRegion');
        const resetBtn = document.getElementById('resetFilters');

        function applyFilters() {
            let filtered = [...allProjects];
            if (filterYear && filterYear.value !== 'all') {
                filtered = filtered.filter(p => p.year === parseInt(filterYear.value));
            }
            if (filterType && filterType.value !== 'all') {
                filtered = filtered.filter(p => p.type === filterType.value);
            }
            if (filterRegion && filterRegion.value !== 'all') {
                filtered = filtered.filter(p => p.region === filterRegion.value);
            }

            // Удаляем все маркеры
            markersGroup.clearLayers();
            projectsMarkers = [];

            // Добавляем отфильтрованные маркеры
            filtered.forEach(project => {
                const marker = L.circleMarker(project.coordinates, {
                    radius: 6,
                    color: '#1e4a7e',
                    fillColor: '#1e4a7e',
                    fillOpacity: 0.85,
                    weight: 1
                });

                const popupContent = `
                    <div style="padding: 10px; min-width: 200px;">
                        <h3 style="margin: 0 0 10px 0; font-size: 16px; color: #1e4a7e;">${escapeHtml(project.title || 'Проект')}</h3>
                        <p style="margin: 5px 0;"><strong>Местоположение:</strong> ${escapeHtml(project.location || '')}</p>
                        <p style="margin: 5px 0;"><strong>Клиент:</strong> ${escapeHtml(project.client || '')}</p>
                        ${project.caseLink ? `<p style="margin: 10px 0 0 0;"><a href="${escapeHtml(project.caseLink)}" style="color: #1e4a7e;">Подробнее →</a></p>` : ''}
                    </div>
                `;

                marker.bindPopup(popupContent);
                marker.options.interactive = true;
                
                // Добавляем hover события для фильтрованных маркеров
                marker.on('mousemove', (e) => {
                    showHoverCard(e, project);
                });
                marker.on('mouseout', hideHoverCard);
                marker.on('mouseleave', hideHoverCard);
                
                marker.on('mouseover', () => {
                    mapElement.style.cursor = 'pointer';
                });
                marker.on('mouseout', () => {
                    mapElement.style.cursor = '';
                });
                
                marker.addTo(markersGroup);
                projectsMarkers.push(marker);
            });

            updateProjectsCount(filtered.length);
        }

        if (filterYear) filterYear.addEventListener('change', applyFilters);
        if (filterType) filterType.addEventListener('change', applyFilters);
        if (filterRegion) filterRegion.addEventListener('change', applyFilters);
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                if (filterYear) filterYear.value = 'all';
                if (filterType) filterType.value = 'all';
                if (filterRegion) filterRegion.value = 'all';
                applyFilters();
            });
        }

        console.log('[MAP] ✅ Карта успешно инициализирована!');
        
    } catch (error) {
        console.error('[MAP] ❌ ОШИБКА:', error);
        console.error('[MAP] Stack:', error.stack);
        console.error('[MAP] Message:', error.message);
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function generatePopupContent(project) {
    const resultsList = (project.results || []).map(r => '<li>' + escapeHtml(r) + '</li>').join('');
    
    return '<div class="map-popup-content">' +
        '<div class="map-popup-header">' +
        '<h3>' + escapeHtml(project.title || '') + '</h3>' +
        '<div class="popup-location">' + escapeHtml(project.location || '') + '</div>' +
        '</div>' +
        '<div class="map-popup-body">' +
        '<div class="map-popup-info">' +
        '<div class="map-popup-info-item">' +
        '<span class="map-popup-info-label">Дата:</span>' +
        '<span class="map-popup-info-value">' + escapeHtml(project.date || '') + '</span>' +
        '</div>' +
        '<div class="map-popup-info-item">' +
        '<span class="map-popup-info-label">Площадь:</span>' +
        '<span class="map-popup-info-value">' + escapeHtml(project.area || '') + '</span>' +
        '</div>' +
        '</div>' +
        '<div class="map-popup-challenge">' +
        '<strong>Задача:</strong> ' +
        escapeHtml(project.challenge || '') +
        '</div>' +
        '<div class="map-popup-solution">' +
        '<strong>Решение:</strong> ' +
        escapeHtml(project.solution || '') +
        '</div>' +
        '<div class="map-popup-results">' +
        '<strong>Результаты:</strong>' +
        '<ul>' + resultsList + '</ul>' +
        '</div>' +
        '</div>' +
                '<div class="map-popup-footer">' +
                '<a href="case-study.html?id=' + (project.id || '') + '" class="map-popup-link">Подробнее о проекте</a>' +
                '</div>' +
                '</div>';
}

function updateProjectsCount(count) {
    const countEl = document.getElementById('visibleProjects');
    if (countEl) {
        countEl.textContent = count;
    }
}

// Простая инициализация карты на главной странице
(function initMapOnPageLoad() {
    // Проверяем, что мы на главной странице
    const isMainPage = !window.location.pathname.includes('calculator.html') && 
                       !window.location.pathname.includes('case-study.html') &&
                       !window.location.pathname.includes('service-quiz.html') &&
                       !window.location.pathname.includes('gov-customers.html') &&
                       !window.location.pathname.includes('add-projects.html') &&
                       !window.location.pathname.includes('privacy-policy.html');
    
    if (!isMainPage) {
        return;
    }
    
    // Функция для попытки инициализации
    function scheduleInit() {
        if (window.__projectsMapHandledByMapInit) return true;
        const mapElement = document.getElementById('projectsMap');
        if (!mapElement) {
            return false;
        }
        if (projectsMap) {
            return true;
        }
        showProjectsMapStatus(mapElement, 'Загрузка карты...');
        ensureLeafletLoaded().then((loaded) => {
            if (!loaded) {
                console.error('[MAP] Leaflet не удалось загрузить');
                showProjectsMapFallback(mapElement, 'Leaflet не удалось загрузить.');
                return;
            }
            if (!projectsMap) {
                initProjectsMap();
            }
        });
        return true;
    }
    
    // Пробуем инициализировать
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(() => {
                if (!scheduleInit()) {
                    // Если не получилось, пробуем еще раз
                    const retryInterval = setInterval(() => {
                        if (scheduleInit()) {
                            clearInterval(retryInterval);
                        }
                    }, 500);
                    
                    // Останавливаем через 10 секунд
                    setTimeout(() => clearInterval(retryInterval), 10000);
                }
            }, 1000);
        });
    } else {
        // DOM уже загружен
        setTimeout(() => {
            if (!scheduleInit()) {
                const retryInterval = setInterval(() => {
                    if (scheduleInit()) {
                        clearInterval(retryInterval);
                    }
                }, 500);
                setTimeout(() => clearInterval(retryInterval), 10000);
            }
        }, 1000);
    }
    
    // Также пробуем при полной загрузке
    window.addEventListener('load', () => {
        setTimeout(() => {
            if (!projectsMap) {
                scheduleInit();
            }
        }, 2000);
    });
})();

// Инициализация портфолио превью на главной странице
function initPortfolioPreview() {
    console.log('initPortfolioPreview called, readyState:', document.readyState);
    
    const tryRender = () => {
        const grid = document.getElementById('portfolioPreviewGrid');
        if (grid) {
            console.log('Grid found, calling renderPortfolioPreview');
            renderPortfolioPreview();
        } else {
            console.warn('Grid not found yet, retrying...');
            setTimeout(tryRender, 100);
        }
    };
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            console.log('DOMContentLoaded - initializing portfolio preview');
            setTimeout(tryRender, 300);
        });
    } else {
        // DOM уже загружен
        console.log('DOM already loaded - initializing portfolio preview');
        setTimeout(tryRender, 300);
    }
    
    // Также пробуем через window.onload на случай, если DOMContentLoaded уже прошел
    window.addEventListener('load', () => {
        console.log('Window loaded - checking portfolio preview');
        setTimeout(tryRender, 100);
    });
}

// Вызываем инициализацию
if (typeof window !== 'undefined') {
    initPortfolioPreview();
}

// City Selector Functionality
document.addEventListener('DOMContentLoaded', () => {
    const cityModal = document.getElementById('citySelectorModal');
    const cityConfirmBtn = document.getElementById('cityConfirmBtn');
    const cityChangeBtn = document.getElementById('cityChangeBtn');
    const citySkipBtn = document.getElementById('citySkipBtn');
    const citySelectorBtn = document.getElementById('citySelectorBtn');
    const citySelectorList = document.getElementById('citySelectorList');
    const citySearchInput = document.getElementById('citySearchInput');
    const citiesGrid = document.getElementById('citiesGrid');
    const selectedCitySpan = document.getElementById('selectedCity');

    // Get saved city from localStorage with error handling
    let savedCity = null;
    let cityModalShown = null;
    try {
        savedCity = localStorage.getItem('selectedCity');
        cityModalShown = localStorage.getItem('cityModalShown');
    } catch (e) {
        // localStorage may be unavailable
    }

    // Show city selector on first visit
    if (!savedCity && !cityModalShown) {
        setTimeout(() => {
            if (cityModal) {
                cityModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        }, 1000);
    } else if (savedCity && selectedCitySpan) {
        selectedCitySpan.textContent = savedCity;
    }

    // Confirm button - set default city (Saint-Petersburg)
    if (cityConfirmBtn) {
        cityConfirmBtn.addEventListener('click', () => {
            const defaultCity = 'Санкт-Петербург';
            try {
                localStorage.setItem('selectedCity', defaultCity);
                localStorage.setItem('cityModalShown', 'true');
            } catch (e) {
                // localStorage may be unavailable
            }
            if (selectedCitySpan) {
                selectedCitySpan.textContent = defaultCity;
            }
            closeCityModal();
        });
    }

    // Change city button - show city list
    if (cityChangeBtn) {
        cityChangeBtn.addEventListener('click', () => {
            if (citySelectorList) {
                citySelectorList.style.display = 'block';
            }
        });
    }

    // Skip button - close modal without selecting
    if (citySkipBtn) {
        citySkipBtn.addEventListener('click', () => {
            try {
                localStorage.setItem('cityModalShown', 'true');
            } catch (e) {
                // localStorage may be unavailable
            }
            closeCityModal();
        });
    }

    // City selector button in header - reopen modal
    if (citySelectorBtn) {
        citySelectorBtn.addEventListener('click', () => {
            if (cityModal) {
                cityModal.classList.add('active');
                document.body.style.overflow = 'hidden';
                if (citySelectorList) {
                    citySelectorList.style.display = 'block';
                }
            }
        });
    }

    // City search functionality
    if (citySearchInput) {
        citySearchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const cityOptions = citiesGrid.querySelectorAll('.city-option');
            
            cityOptions.forEach(option => {
                const cityName = option.getAttribute('data-city').toLowerCase();
                if (cityName.includes(searchTerm)) {
                    option.style.display = 'block';
} else {
                    option.style.display = 'none';
                }
            });
        });
    }

    // City option selection
    if (citiesGrid) {
        citiesGrid.addEventListener('click', (e) => {
            const cityOption = e.target.closest('.city-option');
            if (cityOption) {
                const selectedCity = cityOption.getAttribute('data-city');
                try {
                    localStorage.setItem('selectedCity', selectedCity);
                    localStorage.setItem('cityModalShown', 'true');
                } catch (e) {
                    // localStorage may be unavailable
                }
                if (selectedCitySpan) {
                    selectedCitySpan.textContent = selectedCity;
                }
                closeCityModal();
            }
        });
    }

    // Close modal when clicking outside
    if (cityModal) {
        cityModal.addEventListener('click', (e) => {
            if (e.target === cityModal) {
                closeCityModal();
            }
        });
    }

    function closeCityModal() {
        if (cityModal) {
            cityModal.classList.remove('active');
            document.body.style.overflow = '';
            if (citySelectorList) {
                citySelectorList.style.display = 'none';
            }
            if (citySearchInput) {
                citySearchInput.value = '';
            }
            // Reset city options visibility
            if (citiesGrid) {
                const cityOptions = citiesGrid.querySelectorAll('.city-option');
                cityOptions.forEach(option => {
                    option.style.display = 'block';
                });
            }
        }
    }
});
// Video Gallery functionality
document.addEventListener('DOMContentLoaded', function() {
    console.log('=== Video Gallery Module Started ===');
    
    const videoItems = document.querySelectorAll('.video-item');
    const videoModal = document.getElementById('videoModal');
    const videoPlayer = document.getElementById('videoPlayer');
    const videoModalClose = document.querySelector('.video-modal-close');
    
    console.log('Video items:', videoItems.length);
    console.log('Video modal:', videoModal);
    console.log('Video player:', videoPlayer);
    
    if (videoItems.length === 0) {
        console.warn('No video items found!');
        return;
    }
    
    // Video data
    const videos = [
        {
            title: 'Лазерное сканирование в действии',
            url: 'videos/Video_RS-10.mp4',
            type: 'local'
        }
    ];
    
    videoItems.forEach((item, index) => {
        item.style.cursor = 'pointer';
        
        item.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            console.log('=== Клик по видео ===');
            console.log('Индекс:', index);
            console.log('Видео данные:', videos[index]);
            
            if (!videos[index]) {
                console.error('Видео не найдено для индекса:', index);
                return;
            }
            
            if (!videoModal) {
                console.error('Модальное окно не найдено');
                return;
            }
            
            if (!videoPlayer) {
                console.error('Видео плеер не найден');
                return;
            }
            
            console.log('Открытие видео:', videos[index]);
            
                // Clear previous content safely
                videoPlayer.innerHTML = '';
                
                if (videos[index].type === 'youtube') {
                    const iframe = document.createElement('iframe');
                    iframe.src = videos[index].url + '?autoplay=1';
                    iframe.frameBorder = '0';
                    iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
                    iframe.setAttribute('allowfullscreen', '');
                iframe.style.width = '100%';
                iframe.style.height = '100%';
                    videoPlayer.appendChild(iframe);
            } else if (videos[index].type === 'local') {
                console.log('Загрузка локального видео:', videos[index].url);
                    const video = document.createElement('video');
                
                // Используем encodeURI для правильной обработки кириллицы в пути
                const videoUrl = encodeURI(videos[index].url).replace(/#/g, '%23');
                video.src = videoUrl;
                console.log('Путь к видео:', videoUrl);
                
                    video.controls = true;
                    video.autoplay = true;
                video.setAttribute('playsinline', '');
                video.setAttribute('preload', 'auto');
                video.setAttribute('crossorigin', 'anonymous');
                
                // Обработка ошибок
                video.addEventListener('error', (e) => {
                    console.error('Ошибка загрузки видео:', e);
                    console.error('Код ошибки:', video.error ? video.error.code : 'неизвестно');
                    console.error('URL:', videoUrl);
                    const errorMsg = document.createElement('p');
                    errorMsg.style.cssText = 'color: white; padding: 20px; text-align: center; font-size: 16px;';
                    errorMsg.innerHTML = 'Ошибка загрузки видео.<br>Проверьте консоль браузера (F12) для деталей.<br>Путь: ' + videoUrl;
                    videoPlayer.innerHTML = '';
                    videoPlayer.appendChild(errorMsg);
                });
                
                video.addEventListener('loadeddata', () => {
                    console.log('Видео загружено успешно:', videoUrl);
                });
                
                video.addEventListener('canplay', () => {
                    console.log('Видео готово к воспроизведению');
                });
                
                    videoPlayer.appendChild(video);
                }
            
            console.log('Добавление класса active к модальному окну');
                videoModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            console.log('Модальное окно должно быть открыто');
        });
    });
    
    // Close modal
    if (videoModalClose) {
        videoModalClose.addEventListener('click', () => {
            closeVideoModal();
        });
    }
    
    // Close modal when clicking outside
    if (videoModal) {
        videoModal.addEventListener('click', (e) => {
            if (e.target === videoModal) {
                closeVideoModal();
            }
        });
    }
    
    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && videoModal && videoModal.classList.contains('active')) {
            closeVideoModal();
        }
    });
    
    function closeVideoModal() {
        if (videoModal && videoPlayer) {
            videoModal.classList.remove('active');
            videoPlayer.innerHTML = '';
            document.body.style.overflow = '';
        }
    }
});

// Дополнительная инициализация портфолио после полной загрузки
if (typeof window !== 'undefined') {
    // Пробуем сразу, если DOM готов
    if (document.readyState === 'complete') {
        setTimeout(() => {
            console.log('Page fully loaded, initializing portfolio');
            renderPortfolioPreview();
        }, 500);
    } else {
        window.addEventListener('load', () => {
            setTimeout(() => {
                console.log('Window load event, initializing portfolio');
                renderPortfolioPreview();
            }, 500);
        });
    }
}
}
