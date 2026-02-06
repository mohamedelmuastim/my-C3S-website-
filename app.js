/* app.js - Core JS for C3S Attendance System
   Responsibilities:
   - Fetch students from https://jsonplaceholder.typicode.com/users
   - Populate student list and dropdowns
   - Store/retrieve attendance records from localStorage
   - Provide filter/search on records page
   - Simple form validation for contact page
*/

// Utility: safely parse JSON from localStorage
function loadRecords(){
  try{
    return JSON.parse(localStorage.getItem('attendanceRecords')) || [];
  }catch(e){
    console.error('Failed to parse attendance records', e);
    return [];
  }
}
function saveRecords(records){
  localStorage.setItem('attendanceRecords', JSON.stringify(records));
}

// Format yyyy-mm-dd -> readable date
function formatDate(dateStr){
  if(!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString();
}

// ========= Fetch Students (public API) =========
async function fetchStudents(){
  const stateEl = document.getElementById('studentsState');
  const grid = document.getElementById('studentsGrid');
  const select = document.getElementById('studentSelect');
  if(stateEl) stateEl.textContent = 'Loading students...';

  // Use fetch() to retrieve student data and handle loading/errors
  try{
    const res = await fetch('https://jsonplaceholder.typicode.com/users');
    if(!res.ok) throw new Error('Network response not ok');
    const students = await res.json();

    // Populate Students page (cards)
    if(grid){
      grid.innerHTML = '';
      students.forEach(s => {
        const card = document.createElement('div');
        card.className = 'student-card';
        card.innerHTML = `<h3>${s.name}</h3>
                          <p><strong>Username:</strong> ${s.username}</p>
                          <p><strong>Email:</strong> ${s.email}</p>
                          <p class="muted">${s.company.name}</p>`;
        grid.appendChild(card);
      });
    }

    // Populate Attendance student select
    if(select){
      select.innerHTML = '<option value="">Select student</option>';
      students.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.id; // use API id as student id
        opt.textContent = `${s.name} (${s.username})`;
        opt.dataset.username = s.username;
        select.appendChild(opt);
      });
      if(stateEl) stateEl.textContent = '';
    }

    return students;
  }catch(err){
    console.error('Error fetching students:', err);
    if(stateEl) stateEl.textContent = 'Failed to load students.';
    if(select){
      select.innerHTML = '<option value="">Failed to load students</option>';
    }
    return [];
  }
}

// ========= Attendance page logic =========
function initAttendancePage(){
  const form = document.getElementById('attendanceForm');
  const studentSelect = document.getElementById('studentSelect');
  const studentIdInput = document.getElementById('studentId');
  const dateInput = document.getElementById('attendanceDate');
  const tableBody = document.querySelector('#attendanceTable tbody');
  const noRecords = document.getElementById('noRecords');
  const clearBtn = document.getElementById('clearForm');

  // Set today's date as default
  if(dateInput){
    const today = new Date().toISOString().slice(0,10);
    dateInput.value = today;
  }

  // When student is selected, prefill student ID input with API id
  if(studentSelect && studentIdInput){
    studentSelect.addEventListener('change', ()=>{
      studentIdInput.value = studentSelect.value || '';
    });
  }

  // Render table
  function renderTable(){
    const records = loadRecords();
    tableBody.innerHTML = '';
    if(records.length === 0){
      noRecords.style.display = 'block';
      return;
    }
    noRecords.style.display = 'none';
    records.slice().reverse().forEach(rec => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${rec.studentName}</td>
        <td>${rec.studentId}</td>
        <td>${rec.course}</td>
        <td>${formatDate(rec.date)}</td>
        <td>${rec.status}</td>
        <td><button class="btn" data-id="${rec.id}">Delete</button></td>
      `;
      // Delete button
      tr.querySelector('button').addEventListener('click',()=>{
        const id = rec.id;
        const filtered = loadRecords().filter(r=>r.id!==id);
        saveRecords(filtered);
        renderTable();
      });
      tableBody.appendChild(tr);
    });
  }

  if(form){
    form.addEventListener('submit',(e)=>{
      e.preventDefault();
      const studentName = studentSelect.options[studentSelect.selectedIndex]?.text || '';
      const studentId = document.getElementById('studentId').value.trim();
      const course = document.getElementById('courseName').value.trim();
      const date = document.getElementById('attendanceDate').value;
      const status = document.getElementById('status').value;

      if(!studentName || !studentId || !course || !date){
        alert('Please complete all fields');
        return;
      }

      // Create record and persist to localStorage
      const records = loadRecords();
      records.push({
        id: Date.now(),
        studentName, studentId, course, date, status
      });
      saveRecords(records);
      form.reset();
      // reset date and clear student select
      const today = new Date().toISOString().slice(0,10);
      if(dateInput) dateInput.value = today;
      if(studentSelect) studentSelect.selectedIndex = 0;
      renderTable();
    });
  }

  // Clear form
  if(clearBtn){
    clearBtn.addEventListener('click',()=>{
      form.reset();
      const today = new Date().toISOString().slice(0,10);
      if(dateInput) dateInput.value = today;
    });
  }

  renderTable();
}

// ========= Records page logic (filters) =========
function initRecordsPage(){
  const courseFilter = document.getElementById('filterCourse');
  const dateFilter = document.getElementById('filterDate');
  const applyBtn = document.getElementById('applyFilters');
  const clearBtn = document.getElementById('clearFilters');
  const tableBody = document.querySelector('#recordsTable tbody');
  const noMsg = document.getElementById('noRecordsMsg');

  function render(filters){
    const records = loadRecords();
    let out = records;
    if(filters.course) out = out.filter(r=>r.course === filters.course);
    if(filters.date) out = out.filter(r=>r.date === filters.date);
    tableBody.innerHTML = '';
    if(out.length === 0){
      noMsg.style.display = 'block';
      return;
    }
    noMsg.style.display = 'none';
    out.slice().reverse().forEach(rec =>{
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${rec.studentName}</td>
                      <td>${rec.studentId}</td>
                      <td>${rec.course}</td>
                      <td>${formatDate(rec.date)}</td>
                      <td>${rec.status}</td>`;
      tableBody.appendChild(tr);
    });
  }

  if(applyBtn){
    applyBtn.addEventListener('click', ()=>{
      render({course: courseFilter.value, date: dateFilter.value});
    });
  }
  if(clearBtn){
    clearBtn.addEventListener('click', ()=>{
      courseFilter.value = '';
      dateFilter.value = '';
      render({});
    });
  }

  // initial render
  render({});
}

// ========= Contact form logic (front-end validation only) =========
function initContactPage(){
  const form = document.getElementById('contactForm');
  const result = document.getElementById('contactResult');
  if(!form) return;
  form.addEventListener('submit',(e)=>{
    e.preventDefault();
    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const subject = document.getElementById('contactSubject').value.trim();
    const message = document.getElementById('contactMessage').value.trim();
    const emailRegex = /\S+@\S+\.\S+/;
    if(!name || !email || !subject || !message){
      result.textContent = 'Please complete all fields.';
      return;
    }
    if(!emailRegex.test(email)){
      result.textContent = 'Please enter a valid email address.';
      return;
    }
    // No backend — just display confirmation
    result.textContent = 'Thank you! Your message has been saved locally (no server).';
    form.reset();
  });
}

// ========= Shared utilities =========
// Toggle mobile nav
function initNavToggle(){
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('mainNav');
  if(toggle && nav){
    toggle.addEventListener('click', ()=> nav.classList.toggle('show'));
  }
}

// ========= Random Quote / Advice (Advice Slip API) =========
async function fetchRandomQuote(){
  const quoteTextEl = document.getElementById('quoteText');
  const quoteAuthorEl = document.getElementById('quoteAuthor');
  if(!quoteTextEl && !quoteAuthorEl) return;

  try{
    if(quoteTextEl) quoteTextEl.textContent = 'Loading advice...';
    if(quoteAuthorEl){
      quoteAuthorEl.textContent = '';
      quoteAuthorEl.style.display = 'none';
    }

    // Advice Slip API returns: { slip: { id:..., advice: '...' } }
    const res = await fetch('https://api.adviceslip.com/advice', { cache: 'no-store' });
    if(!res.ok) throw new Error('Network response was not ok');
    const data = await res.json();

    if(data && data.slip && data.slip.advice){
      if(quoteTextEl) quoteTextEl.textContent = data.slip.advice;
    }else{
      const fallback = 'No advice available.';
      if(quoteTextEl) quoteTextEl.textContent = fallback;
    }
  }catch(err){
    console.error('Failed to fetch advice (Advice Slip):', err);
    const fallback = 'Could not load advice. Please try again later.';
    if(quoteTextEl) quoteTextEl.textContent = fallback;
    if(quoteAuthorEl) quoteAuthorEl.textContent = '';
  }
}



// Initialize page-specific code when DOM is ready
document.addEventListener('DOMContentLoaded', ()=>{
  initNavToggle();
  fetchStudents(); // try to fetch students on pages where needed
  fetchRandomQuote(); // fetch one random quote for pages that include quoteText/quoteAuthor
  // Page initializers (safe: will check for element existence)
  if(document.getElementById('attendanceForm')) initAttendancePage();
  if(document.getElementById('recordsTable')) initRecordsPage();
  if(document.getElementById('contactForm')) initContactPage();
});

// End of app.js
