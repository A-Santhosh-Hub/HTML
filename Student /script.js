let students = JSON.parse(localStorage.getItem('students')) || [];

const form = document.getElementById('studentForm');
const table = document.querySelector('#studentTable tbody');
const search = document.getElementById('search');
let editingId = null; // ID of the student being edited

// Show user text as plain text, not as HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function saveAndRender() {
  localStorage.setItem('students', JSON.stringify(students));
  renderTable();
}

function renderTable() {
  table.innerHTML = '';
  document.getElementById('count').textContent = students.length;
  const query = search.value.trim().toLowerCase();
  students.forEach((student, index) => {
    const text = `${student.id} ${student.name} ${student.course}`.toLowerCase();
    if (!text.includes(query)) return;
    let row = table.insertRow();
    row.innerHTML = `
      <td>${escapeHtml(student.id)}</td>
      <td>${escapeHtml(student.name)}</td>
      <td>${escapeHtml(student.course)}</td>
      <td>${escapeHtml(student.age)}</td>
      <td>
        <button onclick="editStudent(${index})">✏️</button>
        <button class="delete-btn" onclick="deleteStudent(${index})">🗑️</button>
      </td>
    `;
  });
}

function deleteStudent(index) {
  if (confirm("Are you sure you want to delete this student?")) {
    if (students[index].id === editingId) editingId = null;
    students.splice(index, 1);
    saveAndRender();
  }
}

function editStudent(index) {
  const s = students[index];
  editingId = s.id;
  document.getElementById('id').value = s.id;
  document.getElementById('name').value = s.name;
  document.getElementById('course').value = s.course;
  document.getElementById('age').value = s.age;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const id = form.id.value.trim();
  const name = form.name.value.trim();
  const course = form.course.value.trim();
  const age = form.age.value.trim();

  // When the ID itself is changed, update the same student and do not add a copy
  if (editingId !== null && id !== editingId && students.some(s => s.id === id)) {
    alert('Another student already has this ID');
    return;
  }
  const existingIndex = students.findIndex(s => s.id === (editingId ?? id));
  if (existingIndex !== -1) {
    students[existingIndex] = { id, name, course, age };
  } else {
    students.push({ id, name, course, age });
  }

  editingId = null;
  form.reset();
  saveAndRender();
});

search.addEventListener('input', renderTable);

renderTable();
