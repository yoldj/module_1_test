// Initialize map - Default to Seoul, South Korea
const map = L.map('map').setView([37.5665, 126.9780], 13);

// Add OpenStreetMap tiles
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19
}).addTo(map);

// Data storage
let locations = JSON.parse(localStorage.getItem('mapLocations')) || [];
let markers = {};
let editingLocationId = null;
let currentLat = null;
let currentLng = null;

// Category colors
const categoryColors = {
    restaurant: '#e74c3c',
    cafe: '#e67e22',
    travel: '#3498db',
    shopping: '#9b59b6',
    friend: '#1abc9c',
    work: '#34495e',
    company: '#2980b9',
    etc: '#95a5a6'
};

// Category names
const categoryNames = {
    restaurant: '🍴 음식점',
    cafe: '☕ 카페',
    travel: '✈️ 여행지',
    shopping: '🛍️ 쇼핑',
    friend: '👥 지인',
    work: '💼 업무',
    company: '🏢 회사',
    etc: '📌 기타'
};

// Modal elements
const modal = document.getElementById('locationModal');
const closeBtn = document.querySelector('.close');
const cancelBtn = document.getElementById('cancelBtn');
const locationForm = document.getElementById('locationForm');

// Rating stars
const stars = document.querySelectorAll('.star');
let selectedRating = 0;

stars.forEach(star => {
    star.addEventListener('click', function() {
        selectedRating = parseInt(this.getAttribute('data-rating'));
        document.getElementById('locationRating').value = selectedRating;
        updateStars();
    });

    star.addEventListener('mouseenter', function() {
        const rating = parseInt(this.getAttribute('data-rating'));
        highlightStars(rating);
    });
});

document.querySelector('.rating-input').addEventListener('mouseleave', function() {
    highlightStars(selectedRating);
});

function highlightStars(rating) {
    stars.forEach((star, index) => {
        if (index < rating) {
            star.textContent = '★';
            star.classList.add('active');
        } else {
            star.textContent = '☆';
            star.classList.remove('active');
        }
    });
}

function updateStars() {
    highlightStars(selectedRating);
}

// Map click event - Add new location
map.on('click', function(e) {
    currentLat = e.latlng.lat;
    currentLng = e.latlng.lng;

    editingLocationId = null;
    document.getElementById('modalTitle').textContent = '위치 정보 추가';
    document.getElementById('modalLat').textContent = currentLat.toFixed(6);
    document.getElementById('modalLng').textContent = currentLng.toFixed(6);

    locationForm.reset();
    selectedRating = 0;
    updateStars();

    modal.style.display = 'block';
});

// Close modal
closeBtn.addEventListener('click', () => modal.style.display = 'none');
cancelBtn.addEventListener('click', () => modal.style.display = 'none');

window.addEventListener('click', function(e) {
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

// Submit form
locationForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const locationData = {
        id: editingLocationId || Date.now(),
        name: document.getElementById('locationName').value,
        category: document.getElementById('locationCategory').value,
        address: document.getElementById('locationAddress').value,
        description: document.getElementById('locationDescription').value,
        rating: parseInt(document.getElementById('locationRating').value),
        lat: currentLat,
        lng: currentLng,
        createdAt: editingLocationId ? locations.find(l => l.id === editingLocationId).createdAt : new Date().toISOString()
    };

    if (editingLocationId) {
        // Update existing location
        const index = locations.findIndex(l => l.id === editingLocationId);
        locations[index] = locationData;

        // Remove old marker
        if (markers[editingLocationId]) {
            map.removeLayer(markers[editingLocationId]);
        }
    } else {
        // Add new location
        locations.push(locationData);
    }

    saveLocations();
    addMarker(locationData);
    renderLocationList();

    modal.style.display = 'none';
    locationForm.reset();
});

// Add marker to map
function addMarker(location) {
    const color = categoryColors[location.category];

    const marker = L.circleMarker([location.lat, location.lng], {
        radius: 8,
        fillColor: color,
        color: '#fff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.8
    }).addTo(map);

    const popupContent = `
        <div class="popup-content">
            <h3>${location.name}</h3>
            <p><strong>${categoryNames[location.category]}</strong></p>
            ${location.address ? `<p>📍 ${location.address}</p>` : ''}
            ${location.description ? `<p>${location.description}</p>` : ''}
            ${location.rating > 0 ? `<p>${'★'.repeat(location.rating)}${'☆'.repeat(5-location.rating)}</p>` : ''}
        </div>
    `;

    marker.bindPopup(popupContent);
    markers[location.id] = marker;

    // Click marker to edit
    marker.on('click', function() {
        setTimeout(() => {
            const editBtn = document.createElement('button');
            editBtn.textContent = '수정';
            editBtn.className = 'btn btn-primary btn-small';
            editBtn.style.marginTop = '10px';
            editBtn.onclick = () => editLocation(location.id);

            const popupElement = marker.getPopup().getElement();
            if (popupElement && !popupElement.querySelector('.btn')) {
                popupElement.querySelector('.leaflet-popup-content').appendChild(editBtn);
            }
        }, 100);
    });
}

// Render location list
function renderLocationList(filteredLocations = null) {
    const locationList = document.getElementById('locationList');
    const locationsToRender = filteredLocations || locations;

    if (locationsToRender.length === 0) {
        locationList.innerHTML = '<p class="empty-message">저장된 위치가 없습니다.<br>지도를 클릭해서 추가해보세요!</p>';
    } else {
        locationList.innerHTML = locationsToRender.map(location => `
            <div class="location-item" onclick="focusLocation(${location.id})">
                <div class="location-header">
                    <div class="location-name">${location.name}</div>
                    <div class="location-category">${categoryNames[location.category]}</div>
                </div>
                ${location.address ? `<div class="location-address">📍 ${location.address}</div>` : ''}
                ${location.description ? `<div class="location-description">${location.description}</div>` : ''}
                <div class="location-footer">
                    <div class="location-rating">
                        ${location.rating > 0 ? '★'.repeat(location.rating) + '☆'.repeat(5-location.rating) : ''}
                    </div>
                    <div class="location-actions">
                        <button class="btn-small btn-edit" onclick="event.stopPropagation(); editLocation(${location.id})">수정</button>
                        <button class="btn-small btn-delete" onclick="event.stopPropagation(); deleteLocation(${location.id})">삭제</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    document.getElementById('locationCount').textContent = locationsToRender.length;
}

// Focus on location
function focusLocation(id) {
    const location = locations.find(l => l.id === id);
    if (location && markers[id]) {
        map.setView([location.lat, location.lng], 16);
        markers[id].openPopup();
    }
}

// Edit location
function editLocation(id) {
    const location = locations.find(l => l.id === id);
    if (!location) return;

    editingLocationId = id;
    currentLat = location.lat;
    currentLng = location.lng;

    document.getElementById('modalTitle').textContent = '위치 정보 수정';
    document.getElementById('locationName').value = location.name;
    document.getElementById('locationCategory').value = location.category;
    document.getElementById('locationAddress').value = location.address || '';
    document.getElementById('locationDescription').value = location.description || '';
    document.getElementById('modalLat').textContent = location.lat.toFixed(6);
    document.getElementById('modalLng').textContent = location.lng.toFixed(6);

    selectedRating = location.rating;
    document.getElementById('locationRating').value = selectedRating;
    updateStars();

    modal.style.display = 'block';
}

// Delete location
function deleteLocation(id) {
    if (confirm('이 위치를 삭제하시겠습니까?')) {
        locations = locations.filter(l => l.id !== id);

        if (markers[id]) {
            map.removeLayer(markers[id]);
            delete markers[id];
        }

        saveLocations();
        renderLocationList();
    }
}

// Search locations
document.getElementById('searchLocation').addEventListener('input', function(e) {
    const searchTerm = e.target.value.toLowerCase();
    const filtered = locations.filter(location =>
        location.name.toLowerCase().includes(searchTerm) ||
        (location.address && location.address.toLowerCase().includes(searchTerm)) ||
        (location.description && location.description.toLowerCase().includes(searchTerm))
    );
    renderLocationList(filtered);
});

// Clear all locations
document.getElementById('clearAllBtn').addEventListener('click', function() {
    if (confirm('모든 위치를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
        locations = [];
        Object.values(markers).forEach(marker => map.removeLayer(marker));
        markers = {};
        saveLocations();
        renderLocationList();
    }
});

// Export data
document.getElementById('exportBtn').addEventListener('click', function() {
    const dataStr = JSON.stringify(locations, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `map-locations-${new Date().toISOString().split('T')[0]}.json`;
    link.click();

    URL.revokeObjectURL(url);
});

// Save to localStorage
function saveLocations() {
    localStorage.setItem('mapLocations', JSON.stringify(locations));
}

// Initialize - Load saved locations
function init() {
    locations.forEach(location => addMarker(location));
    renderLocationList();
}

init();
