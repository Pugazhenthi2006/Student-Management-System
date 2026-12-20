
const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// GET - Get all students
app.get("/students", (req, res) => {
    db.query("SELECT * FROM students", (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(result);
    });
});

// POST - Add a student
app.post("/students", (req, res) => {
    const { name, department, email } = req.body;

    if (!name || !department) {
        return res.status(400).json({
            message: "Name and department are required"
        });
    }

    const sql = `
        INSERT INTO students (name, department, email)
        VALUES (?, ?, ?)
    `;

    db.query(sql, [name, department, email || null], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.status(201).json({
            message: "Student added successfully!",
            studentId: result.insertId
        });
    });
});

// PUT - Update student details
app.put("/students/:id", (req, res) => {
    const { id } = req.params;
    const { name, department, email } = req.body;

    if (!name || !department) {
        return res.status(400).json({
            message: "Name and department are required"
        });
    }

    const sql = `
        UPDATE students
        SET name = ?, department = ?, email = ?
        WHERE id = ?
    `;

    db.query(sql, [name, department, email || null, id], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({ message: "Student updated successfully!" });
    });
});

// DELETE - Remove a student
app.delete("/students/:id", (req, res) => {
    const { id } = req.params;

    db.query("DELETE FROM students WHERE id = ?", [id], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({ message: "Student deleted successfully!" });
    });
});

// Start server AFTER defining routes
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
