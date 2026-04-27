
const express = require('express');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken'); // 🔒 Imported JWT

const app = express();
const port = 3000;
const SECRET_KEY = "my_super_secret_portal_key"; // In production, this goes in a .env file!

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));



// Fetch Jobs Route
app.get('/api/jobs', (req, res) => {
    fs.readFile('jobs.json', 'utf8', (err, data) => {
        if (err) {
            res.status(500).send("Server Error");
            return;
        }
        res.send(JSON.parse(data));
    });
});

// Register Route
app.post('/api/register', (req, res) => {
    const newUser = req.body;
    
    fs.readFile('users.json', 'utf8', (err, data) => {
        let currentUsers = [];
        if (!err && data) {
            currentUsers = JSON.parse(data);
        }
        
        // Basic check to see if email already exists
        const userExists = currentUsers.find(user => user.email === newUser.email);
        if (userExists) {
            return res.status(400).send({ message: "Email already registered" });
        }

        currentUsers.push(newUser);
        
        fs.writeFile('users.json', JSON.stringify(currentUsers, null, 2), (writeErr) => {
            if (writeErr) {
                return res.status(500).send("Database Error");
            }
            res.status(201).send({ message: "Success" });
        });
    });
});

// 🔒 NEW: Login Route with JWT & RBAC
app.post('/api/login', (req, res) => {
    const { email, password, role } = req.body;

    fs.readFile('users.json', 'utf8', (err, data) => {
        if (err || !data) return res.status(500).send("Server Error");

        const users = JSON.parse(data);
        
        // Find user by email, password, AND their role
        const user = users.find(u => u.email === email && u.password === password && u.role === role);

        if (user) {
            // Generate a Token containing their identity and role
            const token = jwt.sign(
                { email: user.email, role: user.role, name: user.fullName }, 
                SECRET_KEY, 
                { expiresIn: '1h' }
            );
            
            res.json({ message: "Login successful", token: token });
        } else {
            res.status(401).send({ message: "Invalid credentials or wrong role selected" });
        }
    });
});

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).send({ message: "Access Denied" });
    }

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) {
            return res.status(403).send({ message: "Invalid Token" });
        }
        req.user = user;
        next();
    });
};

app.get('/api/profile', authenticateToken, (req, res) => {
    fs.readFile('users.json', 'utf8', (err, data) => {
        if (err || !data) return res.status(500).send("Server Error");

        const users = JSON.parse(data);
        const currentUser = users.find(u => u.email === req.user.email);

        if (currentUser) {
            const safeUserData = {
                fullName: currentUser.fullName,
                email: currentUser.email,
                role: currentUser.role
            };
            res.json(safeUserData);
        } else {
            res.status(404).send({ message: "User not found" });
        }
    });
});

// Secure Route to Submit an Application
app.post('/api/apply', authenticateToken, (req, res) => {
    const { jobId } = req.body;
    const studentEmail = req.user.email; // We get this securely from the JWT token!

    fs.readFile('applications.json', 'utf8', (err, data) => {
        let applications = [];
        if (!err && data) {
            applications = JSON.parse(data);
        }

        // Prevent applying for the same job twice
        const alreadyApplied = applications.find(app => app.jobId === jobId && app.studentEmail === studentEmail);
        if (alreadyApplied) {
            return res.status(400).send({ message: "You have already applied for this role." });
        }

        const newApplication = {
            applicationId: "app_" + Date.now(), // Generate a unique ID based on the timestamp
            jobId: jobId,
            studentEmail: studentEmail,
            status: "Pending",
            dateApplied: new Date().toISOString()
        };

        applications.push(newApplication);

        fs.writeFile('applications.json', JSON.stringify(applications, null, 2), (writeErr) => {
            if (writeErr) return res.status(500).send("Database Error");
            res.status(201).send({ message: "Application submitted successfully!" });
        });
    });
});

const multer = require('multer'); // Import multer middleware

// 1. Configure Multer Storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/') // Save files in the 'uploads' folder
    },
    filename: function (req, file, cb) {
        // Name the file securely using the user's email and a timestamp
        const safeEmail = req.user.email.replace(/[^a-zA-Z0-9]/g, '_');
        cb(null, safeEmail + '-' + Date.now() + '.pdf'); 
    }
});

// Create the upload middleware (accepting PDFs only for safety)
const upload = multer({ 
    storage: storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(new Error('Only PDF files are allowed!'), false);
        }
    }
});

// 2. Create the Upload Route (Protected by JWT)
app.post('/api/upload-resume', authenticateToken, upload.single('resume'), (req, res) => {
    if (!req.file) {
        return res.status(400).send({ message: "No file uploaded or invalid format." });
    }

    // Now, save this file path to the user's profile in users.json
    fs.readFile('users.json', 'utf8', (err, data) => {
        if (err) return res.status(500).send("Server Error");

        const users = JSON.parse(data);
        const userIndex = users.findIndex(u => u.email === req.user.email);

        if (userIndex !== -1) {
            // Update the user's record with the new file path
            users[userIndex].resumePath = req.file.path;

            fs.writeFile('users.json', JSON.stringify(users, null, 2), (writeErr) => {
                if (writeErr) return res.status(500).send("Database Error");
                res.status(200).send({ message: "Resume uploaded successfully!", path: req.file.path });
            });
        } else {
            res.status(404).send({ message: "User not found" });
        }
    });
});

app.listen(port, () => {
    console.log("Secure Server running on http://localhost:3000");
});