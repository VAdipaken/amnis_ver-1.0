// Standalone map initializer to avoid script.js failures.
(function () {
    window.__projectsMapHandledByMapInit = true;
    if (window.__projectsMapInitDone) return;

    const mapElement = document.getElementById('projectsMap');
    if (!mapElement) return;

    const ensureLeafletLoaded = () => {
        if (typeof L !== 'undefined') return Promise.resolve(true);
        return new Promise((resolve) => {
            const existing = document.querySelector('script[data-leaflet-inline], script[src*="leaflet"]');
            if (existing) {
                if (typeof L !== 'undefined') { resolve(true); return; }
                existing.addEventListener('load', () => resolve(typeof L !== 'undefined'));
                existing.addEventListener('error', () => resolve(false));
                return;
            }
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css';
            document.head.appendChild(link);

            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js';
            script.defer = true;
            script.setAttribute('data-leaflet-inline', 'true');
            script.onload = () => resolve(typeof L !== 'undefined');
            script.onerror = () => resolve(false);
            document.head.appendChild(script);
        });
    };

    const parseCsvLine = (line) => {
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
    };

    const parseExtraProjects = (text, startId) => {
        const lines = text.split(/\r?\n/).filter((line) => line.trim());
        if (lines.length <= 1) return [];
        lines.shift();
        const year = new Date().getFullYear();
        let idCounter = startId;
        const extraProjects = [];

        lines.forEach((line) => {
            const [titleRaw, coordsRaw] = parseCsvLine(line);
            const title = (titleRaw || '').trim();
            const coordsText = (coordsRaw || '').trim();
            if (!title || !coordsText) return;
            const parts = coordsText.split(',').map((v) => parseFloat(v.trim()));
            if (parts.length !== 2 || parts.some((n) => Number.isNaN(n))) return;
            extraProjects.push({
                id: idCounter++,
                title,
                location: 'Россия',
                coordinates: [parts[0], parts[1]],
                year,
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
    };

    const loadExtraProjectsFromCsv = async (startId) => {
        try {
            const response = await fetch('/uploads/Map_reestr.txt', { cache: 'no-store' });
            if (!response.ok) return [];
            const text = await response.text();
            return parseExtraProjects(text, startId);
        } catch {
            return [];
        }
    };

    const loadProjectsData = async () => {
        try {
            const response = await fetch('/assets/data/projects.json');
            if (response.ok) return await response.json();
        } catch {
            /* ignore */
        }
        return [];
    };

    const showMapFallback = (el, msg) => {
        if (!el) return;
        el.innerHTML = '<div class="map-status map-status-error">' + (msg || 'Не удалось загрузить карту.') + '</div>' +
            '<iframe title="Карта проектов (fallback)" style="width:100%;height:100%;border:0;border-radius:10px;" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.openstreetmap.org/export/embed.html?bbox=29.9%2C59.7%2C30.7%2C60.1&amp;layer=mapnik"></iframe>';
    };

    const spreadCoordinates = (projects) => {
        const buckets = new Map();
        projects.forEach((p) => {
            const key = `${p.coordinates[0].toFixed(6)},${p.coordinates[1].toFixed(6)}`;
            const list = buckets.get(key) || [];
            list.push(p);
            buckets.set(key, list);
        });

        buckets.forEach((list, key) => {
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
    };

    const init = async () => {
        try {
            const loaded = await ensureLeafletLoaded();
            if (!loaded || typeof L === 'undefined') {
                showMapFallback(mapElement, 'Leaflet не загружен.');
                return;
            }

            const baseProjects = await loadProjectsData();
            const maxId = baseProjects.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0);
            const extraProjects = await loadExtraProjectsFromCsv(maxId + 1);
            const allProjects = baseProjects.concat(extraProjects).filter((p) => {
                return Array.isArray(p.coordinates) &&
                    p.coordinates.length === 2 &&
                    typeof p.coordinates[0] === 'number' &&
                    typeof p.coordinates[1] === 'number' &&
                    !Number.isNaN(p.coordinates[0]) &&
                    !Number.isNaN(p.coordinates[1]);
            });
            spreadCoordinates(allProjects);

            mapElement.innerHTML = '';

            L.Icon.Default.mergeOptions({
            iconRetinaUrl: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-icon-2x.png',
            iconUrl: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-icon.png',
            shadowUrl: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-shadow.png'
        });

        const center = allProjects.length
            ? [
                allProjects.reduce((s, p) => s + p.coordinates[0], 0) / allProjects.length,
                allProjects.reduce((s, p) => s + p.coordinates[1], 0) / allProjects.length
            ]
            : [59.934543, 30.301235];

        const map = L.map('projectsMap', { center, zoom: 8, zoomControl: true });
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(map);

        // Create shared hover card element
        const hoverCard = document.createElement('div');
        hoverCard.className = 'map-hover-card';
        hoverCard.style.display = 'none';
        mapElement.appendChild(hoverCard);

        // Helper function to escape HTML
        const escapeHtml = (text) => {
            if (!text) return '';
            const div = document.createElement('div');
            div.textContent = String(text);
            return div.innerHTML;
        };

        // Function to show hover card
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
            
            // Keep tooltip within map bounds
            const cardRect = hoverCard.getBoundingClientRect();
            const mapRect = mapElement.getBoundingClientRect();
            if (cardRect.right > mapRect.right) {
                hoverCard.style.left = `${mapRect.right - mapRect.left - cardRect.width - 12}px`;
            }
            if (cardRect.bottom > mapRect.bottom) {
                hoverCard.style.top = `${mapRect.bottom - mapRect.top - cardRect.height - 12}px`;
            }
        };

        // Function to hide hover card
        const hideHoverCard = () => {
            hoverCard.style.display = 'none';
        };

        const group = L.layerGroup().addTo(map);
        allProjects.forEach((project) => {
            const marker = L.circleMarker(project.coordinates, {
                radius: 6,
                color: '#1e4a7e',
                fillColor: '#1e4a7e',
                fillOpacity: 0.85,
                weight: 1
            });
            
            // Remove default tooltip, we'll use custom hover card
            marker.options.interactive = true;
            
            // Add hover events
            marker.on('mousemove', (e) => {
                showHoverCard(e, project);
            });
            marker.on('mouseout', hideHoverCard);
            marker.on('mouseleave', hideHoverCard);
            
            // Set cursor to pointer
            marker.on('mouseover', () => {
                mapElement.style.cursor = 'pointer';
            });
            marker.on('mouseout', () => {
                mapElement.style.cursor = '';
            });
            
            marker.addTo(group);
        });

        if (allProjects.length) {
            const bounds = L.latLngBounds(allProjects.map((p) => p.coordinates));
            if (bounds.isValid()) {
                map.fitBounds(bounds, { padding: [40, 40] });
            }
        }

        window.__projectsMapInitDone = true;
        window.__projectsMapInstance = map;
        window.__projectsMapGroup = group;
        window.__projectsMapMapElement = mapElement;
        window.__projectsMapHoverCard = hoverCard;
        const countEl = document.getElementById('visibleProjects');
        if (countEl) countEl.textContent = '120';
        } catch (e) {
            showMapFallback(mapElement, (e && e.message) ? e.message : 'Ошибка загрузки карты.');
            console.error('[map-init]', e);
        }
    };

    // Функция перезагрузки карты
    window.reloadProjectsMap = async () => {
        if (!window.__projectsMapInstance) {
            await init();
            return;
        }
        
        const map = window.__projectsMapInstance;
        const group = window.__projectsMapGroup;
        const mapElement = window.__projectsMapMapElement || document.getElementById('projectsMap');
        const hoverCard = window.__projectsMapHoverCard || mapElement.querySelector('.map-hover-card');
        
        // Очищаем старые маркеры
        group.clearLayers();
        
        // Загружаем свежие данные
        const baseProjects = await loadProjectsData();
        const maxId = baseProjects.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0);
        const extraProjects = await loadExtraProjectsFromCsv(maxId + 1);
        const allProjects = baseProjects.concat(extraProjects).filter((p) => {
            return Array.isArray(p.coordinates) &&
                p.coordinates.length === 2 &&
                typeof p.coordinates[0] === 'number' &&
                typeof p.coordinates[1] === 'number' &&
                !Number.isNaN(p.coordinates[0]) &&
                !Number.isNaN(p.coordinates[1]);
        });
        spreadCoordinates(allProjects);

        // Helper function to escape HTML
        const escapeHtml = (text) => {
            if (!text) return '';
            const div = document.createElement('div');
            div.textContent = String(text);
            return div.innerHTML;
        };

        // Function to show hover card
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
            
            const cardRect = hoverCard.getBoundingClientRect();
            const mapRect = mapElement.getBoundingClientRect();
            if (cardRect.right > mapRect.right) {
                hoverCard.style.left = `${mapRect.right - mapRect.left - cardRect.width - 12}px`;
            }
            if (cardRect.bottom > mapRect.bottom) {
                hoverCard.style.top = `${mapRect.bottom - mapRect.top - cardRect.height - 12}px`;
            }
        };

        const hideHoverCard = () => {
            hoverCard.style.display = 'none';
        };

        // Добавляем новые маркеры
        allProjects.forEach((project) => {
            const marker = L.circleMarker(project.coordinates, {
                radius: 6,
                color: '#1e4a7e',
                fillColor: '#1e4a7e',
                fillOpacity: 0.85,
                weight: 1
            });
            
            marker.options.interactive = true;
            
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
            
            marker.addTo(group);
        });

        // Обновляем границы карты
        if (allProjects.length) {
            const bounds = L.latLngBounds(allProjects.map((p) => p.coordinates));
            if (bounds.isValid()) {
                map.fitBounds(bounds, { padding: [40, 40] });
            }
        }

        // Счетчик «проектов на карте» всегда 120 (фиксированное значение)
        const countEl = document.getElementById('visibleProjects');
        if (countEl) countEl.textContent = '120';
    };

    function runInit() {
        init();
        const refreshBtn = document.getElementById('refreshMapBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', async () => {
                refreshBtn.disabled = true;
                refreshBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.64A9 9 0 0 0 20.49 15"/></svg> Обновление...';
                try {
                    await window.reloadProjectsMap();
                } catch (error) {
                    console.error('Ошибка обновления карты:', error);
                    alert('Ошибка обновления карты. Проверьте консоль.');
                } finally {
                    refreshBtn.disabled = false;
                    refreshBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.64A9 9 0 0 0 20.49 15"/></svg> Обновить карту';
                }
            });
        }
    }

    if (document.readyState === 'complete') {
        runInit();
    } else {
        window.addEventListener('load', runInit);
    }
})();
