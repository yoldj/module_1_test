// Sample user data
let users = [
    { id: 1, name: '김철수', email: 'kim@example.com', role: 'Admin', status: 'active' },
    { id: 2, name: '이영희', email: 'lee@example.com', role: 'User', status: 'active' },
    { id: 3, name: '박민수', email: 'park@example.com', role: 'Manager', status: 'inactive' },
    { id: 4, name: '정수진', email: 'jung@example.com', role: 'User', status: 'active' },
    { id: 5, name: '최동욱', email: 'choi@example.com', role: 'User', status: 'active' }
];

let editingUserId = null;

// Login functionality
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    if (username === 'admin' && password === 'password') {
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('dashboard').style.display = 'flex';
        document.getElementById('currentUser').textContent = username;
        renderUsers();
    } else {
        alert('로그인 실패! 사용자명 또는 비밀번호를 확인하세요.');
    }
});

// Logout functionality
document.getElementById('logoutBtn').addEventListener('click', function(e) {
    e.preventDefault();
    document.getElementById('dashboard').style.display = 'none';
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
});

// Navigation
document.querySelectorAll('.nav-item[data-page]').forEach(item => {
    item.addEventListener('click', function(e) {
        e.preventDefault();
        const page = this.getAttribute('data-page');

        // Update active nav item
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        this.classList.add('active');

        // Update active page
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(page + 'Page').classList.add('active');

        // Update page title
        const titles = {
            'overview': '대시보드',
            'users': '사용자 관리',
            'settings': '설정'
        };
        document.getElementById('pageTitle').textContent = titles[page];
    });
});

// Render users table
function renderUsers(filteredUsers = null) {
    const tbody = document.getElementById('userTableBody');
    const usersToRender = filteredUsers || users;

    tbody.innerHTML = '';
    usersToRender.forEach(user => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.role}</td>
            <td><span class="badge ${user.status}">${user.status === 'active' ? '활성' : '비활성'}</span></td>
            <td>
                <button class="btn-small btn-edit" onclick="editUser(${user.id})">수정</button>
                <button class="btn-small btn-delete" onclick="deleteUser(${user.id})">삭제</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Search users
document.getElementById('searchUser').addEventListener('input', function(e) {
    const searchTerm = e.target.value.toLowerCase();
    const filtered = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm) ||
        user.email.toLowerCase().includes(searchTerm)
    );
    renderUsers(filtered);
});

// Modal functionality
const modal = document.getElementById('userModal');
const addUserBtn = document.getElementById('addUserBtn');
const closeBtn = document.querySelector('.close');
const cancelBtn = document.getElementById('cancelBtn');

addUserBtn.addEventListener('click', function() {
    editingUserId = null;
    document.getElementById('modalTitle').textContent = '사용자 추가';
    document.getElementById('userForm').reset();
    modal.style.display = 'block';
});

closeBtn.addEventListener('click', function() {
    modal.style.display = 'none';
});

cancelBtn.addEventListener('click', function() {
    modal.style.display = 'none';
});

window.addEventListener('click', function(e) {
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

// Add/Edit user form
document.getElementById('userForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const name = document.getElementById('userName').value;
    const email = document.getElementById('userEmail').value;
    const role = document.getElementById('userRole').value;

    if (editingUserId) {
        // Edit existing user
        const user = users.find(u => u.id === editingUserId);
        user.name = name;
        user.email = email;
        user.role = role;
    } else {
        // Add new user
        const newUser = {
            id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
            name: name,
            email: email,
            role: role,
            status: 'active'
        };
        users.push(newUser);
    }

    renderUsers();
    modal.style.display = 'none';
    this.reset();
});

// Edit user
function editUser(id) {
    editingUserId = id;
    const user = users.find(u => u.id === id);

    document.getElementById('modalTitle').textContent = '사용자 수정';
    document.getElementById('userName').value = user.name;
    document.getElementById('userEmail').value = user.email;
    document.getElementById('userRole').value = user.role;

    modal.style.display = 'block';
}

// Delete user
function deleteUser(id) {
    if (confirm('정말 이 사용자를 삭제하시겠습니까?')) {
        users = users.filter(u => u.id !== id);
        renderUsers();
    }
}

// Initialize
renderUsers();
