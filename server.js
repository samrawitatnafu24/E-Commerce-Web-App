const express = require('express');
const cors = require('cors');
const { body, validationResult } = require('express-validator');
const { JsonDB, Config } = require('node-json-db');

const app = express();
app.use(express.json());
app.use(cors());

// ============================================================
// 1. OFFLINE DATA STORE SETUP (No software/internet required)
// ============================================================
const db = new JsonDB(new Config("tms_offline_db", true, false, '/'));

// Seed default tasks on start if database is completely empty
async function initDb() {
    try {
        await db.getData("/tasks");
    } catch(error) {
        await db.push("/tasks", [
            { id: 1, title: "Review Lab Session 1", description: "Read through REST basics", status: "PENDING" },
            { id: 2, title: "Practice Validation", description: "Test input constraints", status: "PENDING" }
        ]);
    }
    console.log('Connected to Offline TMS Local Store Successfully!');
}
initDb();

// ============================================================
// 2. GET API (Module 1 & 3: List all tasks -> Status 200 OK)
// ============================================================
app.get('/api/tasks', async (req, res) => {
    try {
        const tasks = await db.getData("/tasks");
        res.status(200).json(tasks); 
    } catch (err) {
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// ============================================================
// 3. POST API (Module 2 & 3: Create task with Validation & Status 201)
// ============================================================
app.post('/api/tasks', [
    // Validation Rules (Blank checker & Size constraint)
    body('title').notEmpty().withMessage('Task title cannot be empty!')
                 .isLength({ min: 3, max: 50 }).withMessage('Title must be between 3 and 50 characters'),
    body('description').notEmpty().withMessage('Description is required!')
], async (req, res) => {
    
    // Check for validation errors (Business Rule Errors -> Status 400)
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const tasks = await db.getData("/tasks");
        const newTask = {
            id: Date.now(),
            title: req.body.title,
            description: req.body.description,
            status: 'PENDING'
        };
        
        tasks.push(newTask);
        await db.push("/tasks", tasks); // Save instantly to a local file
        
        res.status(201).json(newTask); // 201 Created
    } catch (err) {
        res.status(500).json({ message: "Could not save task" });
    }
});

// Start the Backend Server on Port 5000
app.listen(5000, () => console.log('TMS Backend Server is running on port 5000'));
