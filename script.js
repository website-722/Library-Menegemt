// Database Initialization
let students = JSON.parse(localStorage.getItem('lib_students')) || [];
let books = JSON.parse(localStorage.getItem('lib_books')) || [];
let issues = JSON.parse(localStorage.getItem('lib_issues')) || [];
let history = JSON.parse(localStorage.getItem('lib_history')) || [];

let currentDept = "COMPUTER ENG";
let currentYear = "First Year";

// Auth logic
function checkLogin() {
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;
    
    if(user === 'Final-Project' && pass === 'ARBJP-pass123') {
        document.getElementById('login-section').style.display = 'none';
        document.getElementById('app-container').style.display = 'block';
        document.getElementById('main-nav').style.display = 'flex';
        updateDashboard();
        showNotice("Login Successful");
    } else {
        showNotice("Invalid Credentials", "error");
    }
}

// Navigation
function showSection(id) {
    document.querySelectorAll('.page-view').forEach(s => s.style.display = 'none');
    document.getElementById(id).style.display = 'block';
    
    if(id === 'students') renderStudents();
    if(id === 'inventory') renderBooks();
    if(id === 'transactions') renderIssues();
    if(id === 'history-section') renderHistory();
}

// Student Management
function addStudent() {
    let s = {
        name: document.getElementById('s-name').value,
        enroll: document.getElementById('s-enroll').value,
        dept: document.getElementById('s-dept-reg').value,
        year: document.getElementById('s-year-reg').value,
        phone: document.getElementById('s-phone').value
    };
    
    if(!s.name || !s.enroll) return showNotice("Fill all fields", "error");
    
    students.push(s);
    saveData();
    renderStudents();
    updateDashboard();
    showNotice("Student Registered!");
    
    // Clear inputs
    document.getElementById('s-name').value = '';
    document.getElementById('s-enroll').value = '';
    document.getElementById('s-phone').value = '';
}

function renderStudents() {
    document.getElementById('view-title').innerText = `${currentDept} - ${currentYear}`;
    let filtered = students.filter(s => s.dept === currentDept && s.year === currentYear);
    
    let html = filtered.map(s => `
        <tr>
            <td>${s.enroll}</td>
            <td>${s.name}</td>
            <td>${s.phone}</td>
            <td><button onclick="deleteStudent('${s.enroll}')" style="color:#f87171; border:none; background:none; cursor:pointer;">Delete</button></td>
        </tr>
    `).join('');
    
    document.getElementById('student-list-body').innerHTML = html || '<tr><td colspan="4" style="text-align:center">No records found</td></tr>';
}

function switchDept(dept, btn) {
    currentDept = dept;
    document.querySelectorAll('.dept-side-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderStudents();
}

function switchYear(year, btn) {
    currentYear = year;
    document.querySelectorAll('.year-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderStudents();
}

function deleteStudent(id) {
    students = students.filter(s => s.enroll !== id);
    saveData();
    renderStudents();
    updateDashboard();
    showNotice("Student Deleted", "error");
}

// Book Management
function addBook() {
    let b = {
        title: document.getElementById('b-title').value,
        id: document.getElementById('b-id').value,
        dept: document.getElementById('b-dept').value
    };
    if(!b.title || !b.id) return showNotice("Fill all fields", "error");
    
    books.push(b);
    saveData();
    renderBooks();
    updateDashboard();
    showNotice("Book added to vault!");
}

function renderBooks() {
    document.getElementById('b-list').innerHTML = books.map(b => `
        <tr>
            <td>${b.id}</td>
            <td>${b.title}</td>
            <td>${b.dept}</td>
            <td><span style="color:#10b981">Available</span></td>
            <td><button onclick="deleteBook('${b.id}')" style="background:none; border:none; cursor:pointer;">🗑️</button></td>
        </tr>
    `).join('');
}

function deleteBook(id) {
    books = books.filter(b => b.id !== id);
    saveData();
    renderBooks();
    updateDashboard();
    showNotice("Book Removed", "error");
}

// Issue/Return
function issueBook() {
    const enroll = document.getElementById('i-enroll').value;
    const bookId = document.getElementById('i-book').value;
    
    let s = students.find(x => x.enroll === enroll);
    let b = books.find(x => x.id === bookId);
    
    if(s && b) {
        issues.push({ 
            sName: s.name, 
            bTitle: b.title, 
            due: document.getElementById('i-due').value,
            enroll: enroll,
            date: new Date().toLocaleDateString()
        });
        saveData();
        renderIssues();
        updateDashboard();
        showNotice("Book Issued!");
    } else {
        showNotice("Student or Book not found", "error");
    }
}

function renderIssues() {
    document.getElementById('active-issues').innerHTML = issues.map((i, index) => `
        <tr>
            <td>${i.sName}</td>
            <td>${i.bTitle}</td>
            <td>${i.due}</td>
            <td><button onclick="returnBook(${index})" class="primary-btn" style="padding:5px 10px;">Return</button></td>
        </tr>
    `).join('');
}

function returnBook(index) {
    let returned = issues.splice(index, 1)[0];
    history.push({ ...returned, retDate: new Date().toLocaleDateString() });
    saveData();
    renderIssues();
    updateDashboard();
    showNotice("Book Returned!");
}

function renderHistory() {
    document.getElementById('history-list').innerHTML = history.map(h => `
        <tr><td>${h.enroll}</td><td>${h.sName}</td><td>${h.bTitle}</td><td>${h.retDate || h.date}</td></tr>
    `).join('');
}

// Helpers
function saveData() {
    localStorage.setItem('lib_students', JSON.stringify(students));
    localStorage.setItem('lib_books', JSON.stringify(books));
    localStorage.setItem('lib_issues', JSON.stringify(issues));
    localStorage.setItem('lib_history', JSON.stringify(history));
}

function updateDashboard() {
    document.getElementById('count-books').innerText = books.length;
    document.getElementById('count-students').innerText = students.length;
    document.getElementById('count-issued').innerText = issues.length;
    document.getElementById('count-history').innerText = history.length;
}

function showNotice(msg, type='success') {
    const sound = document.getElementById('notif-sound');
    if(sound) sound.play().catch(() => {});
    
    const alert = document.createElement('div');
    alert.className = 'custom-alert show';
    alert.style.background = type === 'error' ? '#ef4444' : '#6366f1';
    alert.innerText = msg;
    document.body.appendChild(alert);
    setTimeout(() => alert.remove(), 3000);
}

function logout() { location.reload(); }
function generateReport() { 
    const element = document.getElementById('pdf-area');
    html2pdf().from(element).save('Library_Report.pdf'); 
}

// For Issue Live Check
function liveCheck() {
    const sId = document.getElementById('i-enroll').value;
    const bId = document.getElementById('i-book').value;
    const s = students.find(x => x.enroll === sId);
    const b = books.find(x => x.id === bId);
    document.getElementById('live-s').innerText = s ? `🟢 ${s.name}` : "";
    document.getElementById('live-b').innerText = b ? `📖 ${b.title}` : "";
}