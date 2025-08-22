const express = require('express');
const bodyParser = require('body-parser');
const excel = require('exceljs');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Import routes
const authRoutes = require('./server/routes/auth');
const examRoutes = require('./server/routes/exam');
const adminRoutes = require('./server/routes/admin');

// Use routes
app.use('/api', authRoutes);
app.use('/api', examRoutes);
app.use('/api/admin', adminRoutes);

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    
    // Create data directory if it doesn't exist
    const dataDir = path.join(__dirname, 'server', 'data');
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
    
    // Create sample Excel files if they don't exist
    createSampleExcelFiles();
});

// Function to create sample Excel files
function createSampleExcelFiles() {
    const questionsPath = path.join(__dirname, 'server', 'data', 'questions.xlsx');
    const resultsPath = path.join(__dirname, 'server', 'data', 'results.xlsx');
    const usersPath = path.join(__dirname, 'server', 'data', 'users.xlsx');
    
    // Create questions file if it doesn't exist
    if (!fs.existsSync(questionsPath)) {
        const workbook = new excel.Workbook();
        const worksheet = workbook.addWorksheet('Questions');
        
        worksheet.columns = [
            { header: 'ID', key: 'id', width: 10 },
            { header: 'Subject', key: 'subject', width: 20 },
            { header: 'Question', key: 'question', width: 50 },
            { header: 'Option1', key: 'option1', width: 30 },
            { header: 'Option2', key: 'option2', width: 30 },
            { header: 'Option3', key: 'option3', width: 30 },
            { header: 'Option4', key: 'option4', width: 30 },
            { header: 'CorrectAnswer', key: 'correctAnswer', width: 15 }
        ];
        
        // Add sample questions
        const sampleQuestions = [
            {
                id: 1,
                subject: 'Mathematics',
                question: 'What is 2 + 2?',
                option1: '3',
                option2: '4',
                option3: '5',
                option4: '6',
                correctAnswer: 1
            },
            {
                id: 2,
                subject: 'Mathematics',
                question: 'What is the square root of 16?',
                option1: '2',
                option2: '4',
                option3: '6',
                option4: '8',
                correctAnswer: 1
            },
            {
                id: 3,
                subject: 'English Language',
                question: 'Which of these is a noun?',
                option1: 'Run',
                option2: 'Beautiful',
                option3: 'Happiness',
                option4: 'Quickly',
                correctAnswer: 2
            }
        ];
        
        sampleQuestions.forEach(q => worksheet.addRow(q));
        
        workbook.xlsx.writeFile(questionsPath)
            .then(() => console.log('Sample questions file created'))
            .catch(err => console.error('Error creating questions file:', err));
    }
    
    // Create results file if it doesn't exist
    if (!fs.existsSync(resultsPath)) {
        const workbook = new excel.Workbook();
        const worksheet = workbook.addWorksheet('Results');
        
        worksheet.columns = [
            { header: 'StudentID', key: 'studentId', width: 15 },
            { header: 'Name', key: 'name', width: 20 },
            { header: 'Subject', key: 'subject', width: 20 },
            { header: 'Score', key: 'score', width: 10 },
            { header: 'Total', key: 'total', width: 10 },
            { header: 'Percentage', key: 'percentage', width: 15 },
            { header: 'Date', key: 'date', width: 15 }
        ];
        
        workbook.xlsx.writeFile(resultsPath)
            .then(() => console.log('Results file created'))
            .catch(err => console.error('Error creating results file:', err));
    }
    
    // Create users file if it doesn't exist
    if (!fs.existsSync(usersPath)) {
        const workbook = new excel.Workbook();
        const worksheet = workbook.addWorksheet('Users');
        
        worksheet.columns = [
            { header: 'StudentID', key: 'studentId', width: 15 },
            { header: 'Name', key: 'name', width: 20 },
            { header: 'Email', key: 'email', width: 25 },
            { header: 'Password', key: 'password', width: 20 },
            { header: 'Subjects', key: 'subjects', width: 40 }
        ];
        
        // Add admin user
        worksheet.addRow({
            studentId: 'admin',
            name: 'Administrator',
            email: 'admin@eduexam.com',
            password: 'admin123',
            subjects: 'ALL'
        });
        
        workbook.xlsx.writeFile(usersPath)
            .then(() => console.log('Users file created'))
            .catch(err => console.error('Error creating users file:', err));
    }
}