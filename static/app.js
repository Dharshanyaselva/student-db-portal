let allStudents = [];

document.addEventListener("DOMContentLoaded", () => {
    fetchStudents();

    document.getElementById("studentForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const payload = {
            roll_no: document.getElementById("roll_no").value.trim(),
            full_name: document.getElementById("full_name").value.trim(),
            email: document.getElementById("email").value.trim(),
            department: document.getElementById("department").value,
            gpa: document.getElementById("gpa").value
        };

        const res = await fetch("/api/students", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await res.json();
        const statusMsg = document.getElementById("statusMsg");
        statusMsg.classList.remove("hidden", "text-red-600", "text-emerald-600");

        if (res.ok) {
            statusMsg.textContent = data.message;
            statusMsg.classList.add("text-emerald-600");
            e.target.reset();
            fetchStudents();
        } else {
            statusMsg.textContent = data.error;
            statusMsg.classList.add("text-red-600");
        }
    });

    document.getElementById("searchInput").addEventListener("input", (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = allStudents.filter(s =>
            s.full_name.toLowerCase().includes(term) ||
            s.roll_no.toLowerCase().includes(term) ||
            s.department.toLowerCase().includes(term)
        );
        renderTable(filtered);
    });
});

async function fetchStudents() {
    const res = await fetch("/api/students");
    allStudents = await res.json();
    document.getElementById("studentCount").textContent = `${allStudents.length} Students`;
    renderTable(allStudents);
}

function renderTable(students) {
    const tbody = document.getElementById("studentTableBody");
    if (students.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="py-6 text-center text-slate-400">No student records found.</td></tr>`;
        return;
    }

    tbody.innerHTML = students.map(s => `
        <tr class="hover:bg-slate-50 transition">
            <td class="py-3 px-4 font-medium text-indigo-600">${s.roll_no}</td>
            <td class="py-3 px-4">
                <div class="font-medium text-slate-800">${s.full_name}</div>
                <div class="text-xs text-slate-400">${s.email}</div>
            </td>
            <td class="py-3 px-4"><span class="px-2 py-1 text-xs font-medium bg-slate-100 rounded">${s.department}</span></td>
            <td class="py-3 px-4 font-semibold">${Number(s.gpa).toFixed(2)}</td>
            <td class="py-3 px-4 text-right">
                <button onclick="deleteStudent(${s.id})" class="text-red-500 hover:text-red-700 text-xs font-medium">Delete</button>
            </td>
        </tr>
    `).join("");
}

async function deleteStudent(id) {
    if (!confirm("Remove this student record?")) return;
    await fetch(`/api/students/${id}`, { method: "DELETE" });
    fetchStudents();
}