const express = require("express");
const cors = require("cors");

const db = require("./db");
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// テーブル作成
db.run(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    status TEXT
  )
`);

// 初回データ挿入
db.run(`
  INSERT INTO tasks (title, status)
  SELECT 'sample task', 'todo'
  WHERE NOT EXISTS (SELECT 1 FROM tasks)
`);

// GET（一覧取得）
app.get("/todos", (req, res) => {
  db.all("SELECT * FROM tasks", [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// POST（追加）
app.post("/todos", (req, res) => {
  const { title } = req.body;

  db.run(
    "INSERT INTO tasks(title, status) VALUES(?, 'todo')",
    [title],
    function (err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, title, status: "todo" });
    }
  );
});

// DELETE（削除）
app.delete("/todos/:id", (req, res) => {
  db.run("DELETE FROM tasks WHERE id=?", [req.params.id], function (err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: "deleted" });
  });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});