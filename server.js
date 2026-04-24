// server.js - The backend of our application
// Purpose: Handles data storage and provides API endpoints for the frontend

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 4000;

// Middleware - helps parse incoming JSON data
app.use(express.json());
app.use(express.static('public'));

// Path to our JSON "database" file
const dataPath = path.join(__dirname, 'data', 'employees.json');

// Helper function: Read employees from the JSON file
function readEmployees() {
    try {
        const data = fs.readFileSync(dataPath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        // If file doesn't exist, return empty array
        return [];
    }
}

// Helper function: Save employees to the JSON file
function saveEmployees(employees) {
    // Create data directory if it doesn't exist
    const dataDir = path.join(__dirname, 'data');
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir);
    }
    fs.writeFileSync(dataPath, JSON.stringify(employees, null, 2));
}

// ========== API ENDPOINTS ==========
// Each endpoint has a specific purpose explained below

// GET /api/employees - Fetch all employees (for displaying the list)
app.get('/api/employees', (req, res) => {
    const employees = readEmployees();
    res.json(employees);
});

// POST /api/employees - Add a new employee
app.post('/api/employees', (req, res) => {
    const employees = readEmployees();
    const newEmployee = {
        id: Date.now(), // Use timestamp as unique ID
        ...req.body,
        attendance: [],
        leaves: [],
        performanceReviews: []
    };
    employees.push(newEmployee);
    saveEmployees(employees);
    res.status(201).json(newEmployee);
});

// DELETE /api/employees/:id - Remove an employee
app.delete('/api/employees/:id', (req, res) => {
    let employees = readEmployees();
    const id = parseInt(req.params.id);
    employees = employees.filter(emp => emp.id !== id);
    saveEmployees(employees);
    res.json({ message: 'Employee deleted' });
});

// POST /api/employees/:id/attendance - Mark attendance for an employee
app.post('/api/employees/:id/attendance', (req, res) => {
    const employees = readEmployees();
    const id = parseInt(req.params.id);
    const employee = employees.find(emp => emp.id === id);
    
    if (employee) {
        const attendanceRecord = {
            date: new Date().toISOString().split('T')[0],
            status: req.body.status // 'present' or 'absent'
        };
        employee.attendance.push(attendanceRecord);
        saveEmployees(employees);
        res.json(employee);
    } else {
        res.status(404).json({ error: 'Employee not found' });
    }
});

// POST /api/employees/:id/leaves - Request leave
app.post('/api/employees/:id/leaves', (req, res) => {
    const employees = readEmployees();
    const id = parseInt(req.params.id);
    const employee = employees.find(emp => emp.id === id);
    
    if (employee) {
        const leaveRequest = {
            id: Date.now(),
            startDate: req.body.startDate,
            endDate: req.body.endDate,
            reason: req.body.reason,
            status: 'pending'
        };
        employee.leaves.push(leaveRequest);
        saveEmployees(employees);
        res.json(employee);
    } else {
        res.status(404).json({ error: 'Employee not found' });
    }
});

// POST /api/employees/:id/reviews - Add performance review
app.post('/api/employees/:id/reviews', (req, res) => {
    const employees = readEmployees();
    const id = parseInt(req.params.id);
    const employee = employees.find(emp => emp.id === id);
    
    if (employee) {
        const review = {
            id: Date.now(),
            date: new Date().toISOString().split('T')[0],
            rating: req.body.rating,
            comments: req.body.comments,
            reviewer: req.body.reviewer
        };
        employee.performanceReviews.push(review);
        saveEmployees(employees);
        res.json(employee);
    } else {
        res.status(404).json({ error: 'Employee not found' });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`✅ Server running at http://localhost:${PORT}`);
    console.log('📁 Data will be saved in the /data folder');
});