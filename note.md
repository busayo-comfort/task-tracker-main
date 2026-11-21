# I used Claude to explore the code and this was my prompt
You are a senior enginner and the you're about to do a code review, go through the code in the zip file, explain to me as a developer in intermediate level, what each part of the code in the folder does and ways to improve the code, but do not alter the code and do not use too many words, show loopholes in the code as snippets and improved version as snippets too.

# I  used Github copilot to check if number 2 and 3 are actually true claims by claude and it was so.

# Loopholes in the code 

1. The API accepts anything (empty titles, bad priority, bad dates). No validation is been done

# const { title, priority, due_date } = req.body;
# const id = run("INSERT INTO tasks ...", [title, priority, due_date]);

2. PUT overwrites missing fields and returns an empty body for unknown IDs.

# server.js
# run("UPDATE tasks SET title = ?, ... WHERE id = ?", [title, priority, due_date, done ? 1 : 0, req.params.id]);
# res.json(all("SELECT * FROM tasks WHERE id = ?", [req.params.id])[0]); 

3. The whole database is rewritten on every change, not atomically. It's better to work on this because a crash mid-write can corrupt tasks.db.

# export function save() {
#  fs.mkdirSync(DB_DIR, { recursive: true });
#  fs.writeFileSync(DB_FILE, Buffer.from(db.export()));
}#

4. Failed requests are treated as success. The client never checks res.ok, so a 400 or 500 silently leaves the UI out of sync with the database.

#  useEffect(() => {
#    fetch("/api/tasks")
#      .then((res) => res.json())
#      .then((data) => setTasks(data));
#  }, []);

5. Blank tasks can be added. The form in app.jsx has no required and addTask() doesn’t check the title.