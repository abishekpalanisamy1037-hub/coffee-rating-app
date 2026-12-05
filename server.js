
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Database connection
const db = new sqlite3.Database(
    path.join(__dirname, "coffee_rating.db"),
    (err) => {
        if (err) {
            console.error("Database connection failed:", err.message);
        } else {
            console.log("SQLite Database Connected!");
        }
    }
);

db.serialize(() => {

    db.run(`
        CREATE TABLE IF NOT EXISTS coffees (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT,
            votes INTEGER DEFAULT 0
        )
    `);

    db.run(`
        INSERT OR IGNORE INTO coffees
        (id, name, description, votes)
        VALUES
        (1, 'Espresso', 'Strong and rich coffee', 0),
        (2, 'Cappuccino', 'Coffee with steamed milk foam', 0),
        (3, 'Latte', 'Smooth and creamy coffee', 0)
    `);

});

// Get all coffees
app.get("/api/coffees", (req, res) => {
    db.all("SELECT * FROM coffees", [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// Vote for a coffee
app.post("/api/vote/:id", (req, res) => {
    const id = req.params.id;

    db.run(
        "UPDATE coffees SET votes = votes + 1 WHERE id = ?",
        [id],
        function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (this.changes === 0) {
                return res.status(404).json({ error: "Coffee not found" });
            }

            db.get(
                "SELECT * FROM coffees WHERE id = ?",
                [id],
                (err, coffee) => {
                    if (err) {
                        return res.status(500).json({ error: err.message });
                    }
                    res.json(coffee);
                }
            );
        }
    );
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
