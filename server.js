const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'passwords.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helper to read passwords
function readPasswords() {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error("Error reading passwords", err);
        return {};
    }
}

// Helper to write passwords
function writePasswords(passwords) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(passwords, null, 2));
}

// Login route: checks password
app.post('/api/login', (req, res) => {
    const { password } = req.body;
    if (!password) {
        return res.status(400).json({ success: false, message: "Password is required" });
    }

    const passwords = readPasswords();
    const entry = passwords[password];

    if (!entry) {
        return res.status(401).json({ success: false, message: "Invalid password" });
    }

    if (entry.used) {
        return res.status(403).json({ success: false, message: "Password has already been used" });
    }

    // Mark as used
    passwords[password].used = true;
    writePasswords(passwords);

    return res.json({ success: true, message: "Access granted" });
});

// Admin reset route: resets a password to unused
app.post('/api/reset', (req, res) => {
    const { password } = req.body;
    if (!password) {
        return res.status(400).json({ success: false, message: "Password is required to reset" });
    }

    const passwords = readPasswords();
    if (!passwords[password]) {
        // Option to create if it doesn't exist
        passwords[password] = { used: false };
    } else {
        passwords[password].used = false;
    }

    writePasswords(passwords);
    return res.json({ success: true, message: "Password reset/created successfully" });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
