import sqlite3
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)
DB_NAME = "students.db"

def get_db():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with get_db() as conn:
        with open("schema.sql", "r") as f:
            conn.executescript(f.read())

@app.route("/")
def index():
    return render_template("index.html")

# READ: Fetch all students
@app.route("/api/students", methods=["GET"])
def get_students():
    conn = get_db()
    students = conn.execute("SELECT * FROM students ORDER BY id DESC").fetchall()
    conn.close()
    return jsonify([dict(row) for row in students])

# CREATE: Add a new student
@app.route("/api/students", methods=["POST"])
def add_student():
    data = request.json
    try:
        conn = get_db()
        conn.execute(
            "INSERT INTO students (roll_no, full_name, email, department, gpa) VALUES (?, ?, ?, ?, ?)",
            (data["roll_no"], data["full_name"], data["email"], data["department"], float(data["gpa"]))
        )
        conn.commit()
        conn.close()
        return jsonify({"message": "Student added successfully!"}), 201
    except sqlite3.IntegrityError:
        return jsonify({"error": "Roll Number or Email already exists."}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 400

# DELETE: Remove a student
@app.route("/api/students/<int:student_id>", methods=["DELETE"])
def delete_student(student_id):
    conn = get_db()
    conn.execute("DELETE FROM students WHERE id = ?", (student_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "Student deleted."})

if __name__ == "__main__":
    init_db()
    app.run(debug=True)