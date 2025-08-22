// Application state
const state = {
    currentUser: null,
    isAdmin: false,
    subjects: [
        "Mathematics", "English Language", "Physics", "Chemistry", "Biology",
        "Further Mathematics", "Agricultural Science", "Economics", "Commerce",
        "Government", "Literature in English", "History", "Geography", 
        "Christian Religious Studies", "Islamic Religious Studies", "Hausa", 
        "Yoruba", "Igbo", "French"
    ],
    selectedSubjects: [],
    currentExam: null,
    currentQuestionIndex: 0,
    answers: {},
    examTime: 30 * 60, // 30 minutes in seconds
    timerInterval: null,
    apiBaseUrl: 'http://localhost:3000/api'
};

// DOM Elements
const pages = {
    login: document.getElementById('login-page'),
    registration: document.getElementById('registration-page'),
    exam: document.getElementById('exam-page'),
    results: document.getElementById('results-page'),
    adminLogin: document.getElementById('admin-login-page')
};

// Initialize the application
function init() {
    renderSubjects();
    checkIfLoggedIn();
}

// Render subject selection grid
function renderSubjects() {
    const container = document.getElementById('subject-selection');
    container.innerHTML = '';
    
    state.subjects.forEach(subject => {
        const card = document.createElement('div');
        card.className = 'subject-card';
        card.textContent = subject;
        card.addEventListener('click', () => toggleSubjectSelection(subject, card));
        container.appendChild(card);
    });
}

// Toggle subject selection
function toggleSubjectSelection(subject, element) {
    const index = state.selectedSubjects.indexOf(subject);
    
    if (index === -1) {
        if (state.selectedSubjects.length >= 11) {
            document.getElementById('subject-error').textContent = 'You can only select 11 subjects';
            return;
        }
        state.selectedSubjects.push(subject);
        element.classList.add('selected');
    } else {
        state.selectedSubjects.splice(index, 1);
        element.classList.remove('selected');
    }
    
    document.getElementById('subject-error').textContent = '';
}

// Show a specific page
function showPage(pageId) {
    Object.values(pages).forEach(page => {
        page.classList.remove('active');
    });
    pages[pageId].classList.add('active');
}

// Student login
async function login() {
    const studentId = document.getElementById('student-id').value;
    const password = document.getElementById('password').value;
    
    if (!studentId || !password) {
        document.getElementById('login-error').textContent = 'Please enter both student ID and password';
        return;
    }
    
    try {
        const response = await fetch(`${state.apiBaseUrl}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ studentId, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            state.currentUser = data.user;
            document.getElementById('user-info').textContent = `Welcome, ${state.currentUser.name}`;
            showPage('exam');
            loadUserExams();
        } else {
            document.getElementById('login-error').textContent = data.error || 'Login failed';
        }
    } catch (error) {
        document.getElementById('login-error').textContent = 'Network error. Please try again.';
    }
}

// Student registration
async function register() {
    const studentId = document.getElementById('reg-student-id').value;
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    
    if (!studentId || !name || !email || !password) {
        alert('Please fill all fields');
        return;
    }
    
    if (state.selectedSubjects.length !== 11) {
        document.getElementById('subject-error').textContent = 'Please select exactly 11 subjects';
        return;
    }
    
    try {
        const response = await fetch(`${state.apiBaseUrl}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                studentId, 
                name, 
                email, 
                password, 
                subjects: state.selectedSubjects 
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Registration successful! You can now login.');
            showPage('login');
        } else {
            alert(data.error || 'Registration failed');
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
}

// Load user's exams
async function loadUserExams() {
    try {
        const response = await fetch(`${state.apiBaseUrl}/exams`, {
            headers: {
                'Authorization': `Bearer ${state.currentUser.token}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // For demo, we'll use the first exam
            if (data.exams && data.exams.length > 0) {
                startExam(data.exams[0]);
            } else {
                alert('No exams available for your selected subjects.');
                logout();
            }
        } else {
            alert(data.error || 'Failed to load exams');
            logout();
        }
    } catch (error) {
        alert('Network error. Please try again.');
        logout();
    }
}

// Start exam
function startExam(exam) {
    state.currentExam = exam;
    state.currentQuestionIndex = 0;
    state.answers = {};
    state.examTime = exam.duration * 60; // Convert minutes to seconds
    
    // Start timer
    startTimer();
    
    // Render first question
    renderQuestion();
    renderQuestionNavigation();
}

// Render current question
function renderQuestion() {
    if (!state.currentExam || !state.currentExam.questions.length) return;
    
    document.getElementById('exam-subject').textContent = `Subject: ${state.currentExam.subject}`;
    
    const question = state.currentExam.questions[state.currentQuestionIndex];
    document.getElementById('question-text').textContent = `${state.currentQuestionIndex + 1}. ${question.text}`;
    
    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = '';
    
    question.options.forEach((option, index) => {
        const optionElement = document.createElement('div');
        optionElement.className = 'option';
        if (state.answers[question.id] === index) {
            optionElement.classList.add('selected');
        }
        optionElement.textContent = option;
        optionElement.addEventListener('click', () => selectAnswer(index));
        optionsContainer.appendChild(optionElement);
    });
    
    // Update navigation buttons
    document.getElementById('prev-btn').disabled = state.currentQuestionIndex === 0;
    document.getElementById('next-btn').disabled = state.currentQuestionIndex === state.currentExam.questions.length - 1;
}

// Render question navigation
function renderQuestionNavigation() {
    const navContainer = document.getElementById('question-nav');
    navContainer.innerHTML = '';
    
    state.currentExam.questions.forEach((question, index) => {
        const navBtn = document.createElement('div');
        navBtn.className = 'nav-btn';
        if (index === state.currentQuestionIndex) {
            navBtn.classList.add('active');
        }
        if (state.answers[question.id] !== undefined) {
            navBtn.classList.add('answered');
        }
        navBtn.textContent = index + 1;
        navBtn.addEventListener('click', () => {
            state.currentQuestionIndex = index;
            renderQuestion();
            renderQuestionNavigation();
        });
        navContainer.appendChild(navBtn);
    });
}

// Select answer
function selectAnswer(optionIndex) {
    const question = state.currentExam.questions[state.currentQuestionIndex];
    state.answers[question.id] = optionIndex;
    
    // Update UI
    const options = document.querySelectorAll('.option');
    options.forEach((option, index) => {
        if (index === optionIndex) {
            option.classList.add('selected');
        } else {
            option.classList.remove('selected');
        }
    });
    
    // Update navigation
    renderQuestionNavigation();
}

// Navigate between questions
function navigateQuestion(direction) {
    const newIndex = state.currentQuestionIndex + direction;
    if (newIndex >= 0 && newIndex < state.currentExam.questions.length) {
        state.currentQuestionIndex = newIndex;
        renderQuestion();
        renderQuestionNavigation();
    }
}

// Start exam timer
function startTimer() {
    clearInterval(state.timerInterval);
    
    updateTimerDisplay();
    
    state.timerInterval = setInterval(() => {
        state.examTime--;
        
        if (state.examTime <= 0) {
            clearInterval(state.timerInterval);
            finishExam();
            return;
        }
        
        updateTimerDisplay();
    }, 1000);
}

// Update timer display
function updateTimerDisplay() {
    const minutes = Math.floor(state.examTime / 60);
    const seconds = state.examTime % 60;
    document.getElementById('timer').textContent = 
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
    // Change color when time is running out
    if (state.examTime < 300) { // Less than 5 minutes
        document.getElementById('timer').style.color = 'var(--danger)';
    }
}

// Finish exam
async function finishExam() {
    clearInterval(state.timerInterval);
    
    // Calculate score
    let score = 0;
    state.currentExam.questions.forEach(question => {
        if (state.answers[question.id] === question.correctAnswer) {
            score++;
        }
    });
    
    const percentage = (score / state.currentExam.questions.length) * 100;
    
    try {
        const response = await fetch(`${state.apiBaseUrl}/results`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${state.currentUser.token}`
            },
            body: JSON.stringify({
                studentId: state.currentUser.studentId,
                subject: state.currentExam.subject,
                score,
                total: state.currentExam.questions.length,
                percentage: percentage.toFixed(2)
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert(`Exam finished! Your score: ${score}/${state.currentExam.questions.length} (${percentage.toFixed(2)}%)`);
        } else {
            alert(data.error || 'Failed to submit results');
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
    
    // For demo, go back to login
    logout();
}

// Admin login
async function adminLogin() {
    const username = document.getElementById('admin-username').value;
    const password = document.getElementById('admin-password').value;
    
    try {
        const response = await fetch(`${state.apiBaseUrl}/admin/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            state.isAdmin = true;
            state.currentUser = { token: data.token };
            showPage('results');
            loadResults();
        } else {
            document.getElementById('admin-login-error').textContent = data.error || 'Login failed';
        }
    } catch (error) {
        document.getElementById('admin-login-error').textContent = 'Network error. Please try again.';
    }
}

// Load results (admin only)
async function loadResults() {
    try {
        const response = await fetch(`${state.apiBaseUrl}/admin/results`, {
            headers: {
                'Authorization': `Bearer ${state.currentUser.token}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            const tbody = document.querySelector('#results-table tbody');
            tbody.innerHTML = '';
            
            data.results.forEach(result => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${result.studentId}</td>
                    <td>${result.name}</td>
                    <td>${result.subject}</td>
                    <td>${result.score}/${result.total}</td>
                    <td>${result.percentage}%</td>
                    <td>${new Date(result.date).toLocaleDateString()}</td>
                `;
                tbody.appendChild(row);
            });
        } else {
            alert(data.error || 'Failed to load results');
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
}

// Export results to Excel
async function exportResults() {
    try {
        const response = await fetch(`${state.apiBaseUrl}/admin/export-results`, {
            headers: {
                'Authorization': `Bearer ${state.currentUser.token}`
            }
        });
        
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'exam-results.xlsx';
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } else {
            alert('Failed to export results');
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
}

// Print results
function printResults() {
    window.print();
}

// Logout
function logout() {
    state.currentUser = null;
    state.isAdmin = false;
    document.getElementById('user-info').textContent = '';
    showPage('login-page');
    
    // Clear form fields
    document.getElementById('student-id').value = '';
    document.getElementById('password').value = '';
    document.getElementById('admin-username').value = '';
    document.getElementById('admin-password').value = '';
}

// Check if user is logged in
function checkIfLoggedIn() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        state.currentUser = JSON.parse(savedUser);
        document.getElementById('user-info').textContent = `Welcome, ${state.currentUser.name}`;
        showPage('exam');
        loadUserExams();
    }
}

// Initialize the app when the page loads
window.onload = init;;