// ============================================
// QUIZ MASTER — APP.JS
// ============================================

const API = 'api/';
let currentUser = null;
let currentQuiz = { questions: [], answers: {}, current: 0, categoryId: null, startTime: null, timerInterval: null };
let categories = [];

// ===== UTILS =====
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const page = document.getElementById(pageId);
    if (page) {
        page.classList.add('active');
        window.scrollTo(0, 0);
    }
    updateNav();

    // Load data for specific pages
    if (pageId === 'page-user-dashboard') loadUserDashboard();
    if (pageId === 'page-admin-dashboard') loadAdminDashboard();
    if (pageId === 'page-my-results') loadMyResults();
}

function updateNav() {
    const nav = document.getElementById('navLinks');
    nav.innerHTML = '';

    if (!currentUser) {
        nav.innerHTML = `
            <button class="nav-btn" onclick="showPage('page-home')">Home</button>
            <button class="nav-btn" onclick="showPage('page-login')">Sign In</button>
            <button class="nav-btn-accent" onclick="showPage('page-register')">Get Started</button>
        `;
    } else if (currentUser.role === 'admin') {
        nav.innerHTML = `
            <button class="nav-btn" onclick="showPage('page-admin-dashboard')">Dashboard</button>
            <span style="color:var(--text-muted);font-size:.85rem;padding:8px 12px">👋 ${currentUser.username}</span>
            <button class="nav-btn-accent" onclick="logout()">Logout</button>
        `;
    } else {
        nav.innerHTML = `
            <button class="nav-btn" onclick="showPage('page-user-dashboard')">Dashboard</button>
            <button class="nav-btn" onclick="showPage('page-my-results')">My Results</button>
            <span style="color:var(--text-muted);font-size:.85rem;padding:8px 12px">👋 ${currentUser.username}</span>
            <button class="nav-btn-accent" onclick="logout()">Logout</button>
        `;
    }
}

function showToast(msg, type = 'info') {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.style.borderColor = type === 'success' ? 'var(--success)' : type === 'error' ? 'var(--error)' : 'var(--accent)';
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3000);
}

function showAlert(id, msg, type = 'error') {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.className = `alert alert-${type}`;
    el.classList.remove('hidden');
    setTimeout(() => el.classList.add('hidden'), 5000);
}

async function apiCall(endpoint, method = 'GET', data = null) {
    const opts = { method, credentials: 'include' };

    if (data && method === 'POST') {
        const form = new FormData();
        Object.entries(data).forEach(([k, v]) => form.append(k, v));
        opts.body = form;
        // No Content-Type header — let browser set it for FormData
    }

    const url = data && method === 'GET'
        ? API + endpoint + '?' + new URLSearchParams(data)
        : API + endpoint;

    const res = await fetch(url, opts);
    return res.json();
}
// ===== AUTH =====
async function login() {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!username || !password) {
        showAlert('loginError', 'Please fill in all fields');
        return;
    }

    try {
        const data = await apiCall('auth.php', 'POST', { action: 'login', username, password });
        if (data.success) {
            currentUser = data.user;
            showToast(`Welcome back, ${currentUser.username}! 🎉`, 'success');
            if (currentUser.role === 'admin') {
                showPage('page-admin-dashboard');
            } else {
                showPage('page-user-dashboard');
            }
        } else {
            showAlert('loginError', data.message || 'Login failed');
        }
    } catch (e) {
        showAlert('loginError', 'Connection error. Make sure backend is running.');
    }
}

async function register() {
    const username = document.getElementById('regUsername').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;

    if (!username || !email || !password) {
        showAlert('registerMsg', 'Please fill in all fields');
        return;
    }

    try {
        const data = await apiCall('auth.php', 'POST', { action: 'register', username, email, password });
        if (data.success) {
            showAlert('registerMsg', data.message, 'success');
            setTimeout(() => showPage('page-login'), 1500);
        } else {
            showAlert('registerMsg', data.message || 'Registration failed');
        }
    } catch (e) {
        showAlert('registerMsg', 'Connection error. Make sure backend is running.');
    }
}

async function logout() {
    try {
        await apiCall('auth.php', 'POST', { action: 'logout' });
    } catch (e) {}
    currentUser = null;
    showPage('page-home');
    showToast('Logged out successfully', 'success');
}

async function checkSession() {
    try {
        const data = await apiCall('auth.php', 'GET', { action: 'check' });
        if (data.success && data.logged_in) {
            currentUser = data.user;
            if (currentUser.role === 'admin') showPage('page-admin-dashboard');
            else showPage('page-user-dashboard');
        }
    } catch (e) {
        // Not connected to backend, show home
    }
}

// ===== USER DASHBOARD =====
async function loadUserDashboard() {
    document.getElementById('userGreeting').textContent = currentUser?.username || 'User';

    // Load categories
    try {
        const data = await apiCall('quiz.php', 'GET', { action: 'get_categories' });
        if (data.success) {
            categories = data.categories;
            renderCategories();
        }
    } catch (e) {
        document.getElementById('categoriesGrid').innerHTML = `<p style="color:var(--text-muted)">Could not load categories. Check backend connection.</p>`;
    }

    // Load user stats
    try {
        const data = await apiCall('quiz.php', 'GET', { action: 'get_user_results' });
        if (data.success && data.results.length > 0) {
            const total = data.results.length;
            const avg = (data.results.reduce((s, r) => s + parseFloat(r.score), 0) / total).toFixed(1);
            const best = Math.max(...data.results.map(r => parseFloat(r.score))).toFixed(0);
            document.getElementById('userStats').innerHTML = `
                <div class="stat-pill"><span class="stat-pill-val">${total}</span><span class="stat-pill-label">Quizzes</span></div>
                <div class="stat-pill"><span class="stat-pill-val">${avg}%</span><span class="stat-pill-label">Avg Score</span></div>
                <div class="stat-pill"><span class="stat-pill-val">${best}%</span><span class="stat-pill-label">Best</span></div>
            `;
        }
    } catch (e) {}
}

const catEmojis = ['📚', '🔬', '➗', '🌍', '💻', '🎨', '🎭', '🏆', '🌿', '⚗️'];
const catColors = ['#7c6aff', '#ff6a9e', '#6affb8', '#ffd06a', '#6acdff'];

function renderCategories() {
    const grid = document.getElementById('categoriesGrid');
    if (!categories.length) {
        grid.innerHTML = `<p style="color:var(--text-muted)">No categories yet.</p>`;
        return;
    }
    grid.innerHTML = categories.map((cat, i) => `
        <div class="category-card" onclick="startQuiz(${cat.id}, '${escHtml(cat.name)}')" style="animation-delay:${i * 0.07}s">
            <span class="cat-emoji">${catEmojis[i % catEmojis.length]}</span>
            <div class="cat-name">${escHtml(cat.name)}</div>
            <div class="cat-desc">${escHtml(cat.description || 'Test your knowledge!')}</div>
            <div class="cat-count">${cat.question_count} Questions</div>
        </div>
    `).join('');
}

// ===== QUIZ =====
async function startQuiz(categoryId, categoryName) {
    try {
        const data = await apiCall('quiz.php', 'GET', { action: 'get_questions', category_id: categoryId });
        if (!data.success || !data.questions.length) {
            showToast('No questions in this category yet!', 'error');
            return;
        }

        currentQuiz = {
            questions: data.questions,
            answers: {},
            current: 0,
            categoryId,
            categoryName,
            startTime: Date.now(),
            timerInterval: null
        };

        showPage('page-quiz');
        document.getElementById('quizCategoryName').textContent = categoryName;
        startTimer();
        renderQuestion();
    } catch (e) {
        showToast('Failed to load quiz. Check backend.', 'error');
    }
}

function startTimer() {
    if (currentQuiz.timerInterval) clearInterval(currentQuiz.timerInterval);
    currentQuiz.timerInterval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - currentQuiz.startTime) / 1000);
        const m = Math.floor(elapsed / 60).toString().padStart(2, '0');
        const s = (elapsed % 60).toString().padStart(2, '0');
        document.getElementById('quizTimer').textContent = `⏱ ${m}:${s}`;
    }, 1000);
}

function renderQuestion() {
    const q = currentQuiz.questions[currentQuiz.current];
    const total = currentQuiz.questions.length;
    const idx = currentQuiz.current;

    document.getElementById('quizProgress').textContent = `Question ${idx + 1} of ${total}`;
    document.getElementById('questionNumber').textContent = `Q${idx + 1}`;
    document.getElementById('questionText').textContent = q.question;
    document.getElementById('quizProgressFill').style.width = `${((idx + 1) / total) * 100}%`;

    const opts = ['A', 'B', 'C', 'D'];
    const optTexts = [q.option_a, q.option_b, q.option_c, q.option_d];
    const selected = currentQuiz.answers[idx];

    document.getElementById('optionsGrid').innerHTML = opts.map((letter, i) => `
        <button class="option-btn ${selected === letter ? 'selected' : ''}"
            onclick="selectAnswer('${letter}')" ${selected !== undefined ? 'disabled' : ''}>
            <span class="option-letter">${letter}</span>
            ${escHtml(optTexts[i])}
        </button>
    `).join('');

    document.getElementById('prevBtn').disabled = idx === 0;
    const isLast = idx === total - 1;
    const nextBtn = document.getElementById('nextBtn');
    nextBtn.textContent = isLast ? 'Submit Quiz ✓' : 'Next →';
    nextBtn.onclick = isLast ? submitQuiz : nextQuestion;
}

function selectAnswer(letter) {
    const idx = currentQuiz.current;
    const q = currentQuiz.questions[idx];
    currentQuiz.answers[idx] = letter;

    // Show correct/wrong
    const opts = ['A', 'B', 'C', 'D'];
    const btns = document.querySelectorAll('.option-btn');
    btns.forEach((btn, i) => {
        btn.disabled = true;
        const optLetter = opts[i];
        if (optLetter === q.correct_answer) btn.classList.add('correct');
        else if (optLetter === letter && letter !== q.correct_answer) btn.classList.add('wrong');
    });
}

function nextQuestion() {
    if (currentQuiz.current < currentQuiz.questions.length - 1) {
        currentQuiz.current++;
        renderQuestion();
    }
}

function prevQuestion() {
    if (currentQuiz.current > 0) {
        currentQuiz.current--;
        renderQuestion();
    }
}

async function submitQuiz() {
    clearInterval(currentQuiz.timerInterval);
    const timeTaken = Math.floor((Date.now() - currentQuiz.startTime) / 1000);

    // Calculate score
    let correct = 0;
    currentQuiz.questions.forEach((q, i) => {
        if (currentQuiz.answers[i] === q.correct_answer) correct++;
    });

    const total = currentQuiz.questions.length;
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;

    // Save to backend
    try {
        await apiCall('quiz.php', 'POST', {
            action: 'submit_result',
            category_id: currentQuiz.categoryId,
            total_questions: total,
            correct_answers: correct,
            time_taken: timeTaken
        });
    } catch (e) {}

    // Show result
    showResult(score, correct, total, timeTaken);
}

function showResult(score, correct, total, timeTaken) {
    showPage('page-quiz-result');

    const wrong = total - correct;
    document.getElementById('resultScore').textContent = score + '%';
    document.getElementById('resultCorrect').textContent = correct;
    document.getElementById('resultWrong').textContent = wrong;
    document.getElementById('resultTime').textContent = timeTaken < 60 ? timeTaken + 's' : Math.floor(timeTaken / 60) + 'm ' + (timeTaken % 60) + 's';

    // Animate circle
    const circumference = 339.3;
    const offset = circumference - (score / 100) * circumference;
    setTimeout(() => {
        document.getElementById('scoreCircle').style.transition = 'stroke-dashoffset 1s ease';
        document.getElementById('scoreCircle').style.strokeDashoffset = offset;
    }, 100);

    // Result icon & message
    let icon, title, msg;
    if (score >= 80) {
        icon = '🏆'; title = 'Excellent!';
        msg = `Outstanding performance! You got ${correct} out of ${total} correct. Keep it up!`;
        document.getElementById('scoreCircle').style.stroke = 'var(--success)';
        document.getElementById('resultScore').style.color = 'var(--success)';
    } else if (score >= 60) {
        icon = '👍'; title = 'Good Job!';
        msg = `Solid effort! You got ${correct} out of ${total} correct. A little more practice and you'll ace it!`;
        document.getElementById('scoreCircle').style.stroke = 'var(--warning)';
        document.getElementById('resultScore').style.color = 'var(--warning)';
    } else {
        icon = '📖'; title = 'Keep Practicing!';
        msg = `You got ${correct} out of ${total} correct. Review the material and try again — you'll improve!`;
        document.getElementById('scoreCircle').style.stroke = 'var(--error)';
        document.getElementById('resultScore').style.color = 'var(--error)';
    }

    document.getElementById('resultIcon').textContent = icon;
    document.getElementById('resultTitle').textContent = title;
    document.getElementById('resultMessage').textContent = msg;
}

// ===== MY RESULTS =====
async function loadMyResults() {
    try {
        const data = await apiCall('quiz.php', 'GET', { action: 'get_user_results' });
        const tbody = document.getElementById('myResultsBody');
        if (!data.success || !data.results.length) {
            tbody.innerHTML = `<tr><td colspan="7" class="loading-row">No quiz results yet. Take a quiz!</td></tr>`;
            return;
        }
        tbody.innerHTML = data.results.map((r, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${escHtml(r.category_name || 'Unknown')}</td>
                <td><span class="score-badge-table ${scoreClass(r.score)}">${r.score}%</span></td>
                <td>${r.correct_answers}</td>
                <td>${r.total_questions}</td>
                <td>${formatTime(r.time_taken)}</td>
                <td>${formatDate(r.taken_at)}</td>
            </tr>
        `).join('');
    } catch (e) {
        document.getElementById('myResultsBody').innerHTML = `<tr><td colspan="7" class="loading-row">Failed to load results.</td></tr>`;
    }
}

// ===== ADMIN DASHBOARD =====
async function loadAdminDashboard() {
    await Promise.all([loadAdminStats(), loadAdminQuestions(), loadAllResults(), loadCategoriesForAdmin()]);
}

async function loadAdminStats() {
    try {
        const data = await apiCall('quiz.php', 'GET', { action: 'get_all_results' });
        if (data.success) {
            const s = data.stats;
            document.getElementById('adminStats').innerHTML = `
                <div class="admin-stat-card"><div class="admin-stat-label">Total Users</div><div class="admin-stat-value">${s.total_users || 0}</div></div>
                <div class="admin-stat-card"><div class="admin-stat-label">Quiz Attempts</div><div class="admin-stat-value">${s.total_attempts || 0}</div></div>
                <div class="admin-stat-card"><div class="admin-stat-label">Avg Score</div><div class="admin-stat-value">${s.avg_score ? parseFloat(s.avg_score).toFixed(1) + '%' : 'N/A'}</div></div>
                <div class="admin-stat-card"><div class="admin-stat-label">Categories</div><div class="admin-stat-value">${categories.length || '...'}</div></div>
            `;
        }
    } catch (e) {}
}

async function loadAdminQuestions() {
    const catFilter = document.getElementById('filterCategory')?.value || '';
    try {
        const params = { action: 'get_questions' };
        if (catFilter) params.category_id = catFilter;
        const data = await apiCall('quiz.php', 'GET', params);
        const tbody = document.getElementById('adminQuestionsBody');
        if (!data.success || !data.questions.length) {
            tbody.innerHTML = `<tr><td colspan="6" class="loading-row">No questions found.</td></tr>`;
            return;
        }
        tbody.innerHTML = data.questions.map((q, i) => `
            <tr>
                <td>${i + 1}</td>
                <td style="max-width:280px;white-space:normal">${escHtml(q.question)}</td>
                <td>${escHtml(q.category_name || 'None')}</td>
                <td><span class="diff-badge diff-${q.difficulty}">${q.difficulty}</span></td>
                <td><strong style="color:var(--accent)">${q.correct_answer}</strong></td>
                <td><button class="btn-delete" onclick="deleteQuestion(${q.id})">Delete</button></td>
            </tr>
        `).join('');
    } catch (e) {
        document.getElementById('adminQuestionsBody').innerHTML = `<tr><td colspan="6" class="loading-row">Failed to load.</td></tr>`;
    }
}

async function loadAllResults() {
    try {
        const data = await apiCall('quiz.php', 'GET', { action: 'get_all_results' });
        const tbody = document.getElementById('allResultsBody');
        if (!data.success || !data.results.length) {
            tbody.innerHTML = `<tr><td colspan="7" class="loading-row">No quiz results yet.</td></tr>`;
            return;
        }
        tbody.innerHTML = data.results.map((r, i) => `
            <tr>
                <td>${i + 1}</td>
                <td><strong>${escHtml(r.username)}</strong><br><span style="color:var(--text-muted);font-size:.8rem">${escHtml(r.email)}</span></td>
                <td>${escHtml(r.category_name || 'Unknown')}</td>
                <td><span class="score-badge-table ${scoreClass(r.score)}">${r.score}%</span></td>
                <td>${r.correct_answers}/${r.total_questions}</td>
                <td>${formatTime(r.time_taken)}</td>
                <td>${formatDate(r.taken_at)}</td>
            </tr>
        `).join('');
    } catch (e) {}
}

async function loadCategoriesForAdmin() {
    try {
        const data = await apiCall('quiz.php', 'GET', { action: 'get_categories' });
        if (data.success) {
            categories = data.categories;
            // Populate filter
            const filter = document.getElementById('filterCategory');
            if (filter) {
                filter.innerHTML = '<option value="">All Categories</option>' +
                    categories.map(c => `<option value="${c.id}">${escHtml(c.name)}</option>`).join('');
            }
            // Populate add question category
            const addCat = document.getElementById('addCategory');
            if (addCat) {
                addCat.innerHTML = '<option value="">Select Category</option>' +
                    categories.map(c => `<option value="${c.id}">${escHtml(c.name)}</option>`).join('');
            }
        }
    } catch (e) {}
}

async function addQuestion() {
    const category_id = document.getElementById('addCategory').value;
    const question = document.getElementById('addQuestion').value.trim();
    const option_a = document.getElementById('addOptA').value.trim();
    const option_b = document.getElementById('addOptB').value.trim();
    const option_c = document.getElementById('addOptC').value.trim();
    const option_d = document.getElementById('addOptD').value.trim();
    const correct_answer = document.getElementById('addCorrect').value;
    const difficulty = document.getElementById('addDifficulty').value;

    if (!question || !option_a || !option_b || !option_c || !option_d) {
        showAlert('addQuestionMsg', 'Please fill in all fields');
        return;
    }

    try {
        const data = await apiCall('quiz.php', 'POST', {
            action: 'add_question', category_id, question, option_a, option_b,
            option_c, option_d, correct_answer, difficulty
        });
        if (data.success) {
            showAlert('addQuestionMsg', data.message, 'success');
            // Clear form
            ['addQuestion', 'addOptA', 'addOptB', 'addOptC', 'addOptD'].forEach(id => document.getElementById(id).value = '');
            loadAdminQuestions();
        } else {
            showAlert('addQuestionMsg', data.message);
        }
    } catch (e) {
        showAlert('addQuestionMsg', 'Failed to add question. Check backend connection.');
    }
}

async function deleteQuestion(id) {
    if (!confirm('Delete this question?')) return;
    try {
        const data = await apiCall('quiz.php', 'POST', { action: 'delete_question', id });
        if (data.success) {
            showToast('Question deleted', 'success');
            loadAdminQuestions();
        }
    } catch (e) {}
}

async function addCategory() {
    const name = document.getElementById('newCatName').value.trim();
    const description = document.getElementById('newCatDesc').value.trim();
    if (!name) { showAlert('addCatMsg', 'Category name is required'); return; }

    try {
        const data = await apiCall('quiz.php', 'POST', { action: 'add_category', name, description });
        if (data.success) {
            showAlert('addCatMsg', data.message, 'success');
            document.getElementById('newCatName').value = '';
            document.getElementById('newCatDesc').value = '';
            loadCategoriesForAdmin();
        } else {
            showAlert('addCatMsg', data.message);
        }
    } catch (e) {}
}

function showAddCategoryForm() {
    const form = document.getElementById('addCategoryForm');
    form.classList.toggle('hidden');
}

// ===== TABS =====
function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    event.target.classList.add('active');

    if (tabId === 'tab-questions') loadAdminQuestions();
    if (tabId === 'tab-results') loadAllResults();
}

// ===== HELPERS =====
function escHtml(str) {
    const d = document.createElement('div');
    d.textContent = str || '';
    return d.innerHTML;
}

function scoreClass(score) {
    if (score >= 80) return 'score-high';
    if (score >= 50) return 'score-mid';
    return 'score-low';
}

function formatTime(seconds) {
    if (!seconds) return '0s';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function formatDate(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    updateNav();
    checkSession();
});
