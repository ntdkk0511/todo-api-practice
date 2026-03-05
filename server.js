
const express = require("express");
const cors = require("cors");

const db = require("./db");
const app = express();

app.use(cors());
app.use(express.json());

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

//get
app.get("/todos", (req, res) => {
  db.all("SELECT * FROM todos", [], (err, rows) => {
    res.json(rows);
  });
});

//post
app.post("/todos", (req, res) => {
  const { title } = req.body;

  db.run(
    "INSERT INTO todos(title) VALUES(?)",
    [title],
    function (err) {
      res.json({ id: this.lastID, title });
    }
  );
});

//delete
app.delete("/todos/:id", (req, res) => {
  db.run("DELETE FROM todos WHERE id=?", [req.params.id], () => {
    res.json({ message: "deleted" });
  });
});


app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});