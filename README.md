# C3S Business School – Attendance Management System

This is a simple multipage front-end attendance system built with HTML, CSS, and JavaScript.

Features
- Exactly 5 HTML pages: `index.html`, `attendance.html`, `records.html`, `students.html`, `contact.html`
- Uses `localStorage` to save attendance records (no backend)
- Fetches student data from `https://jsonplaceholder.typicode.com/users` using `fetch()`
- Responsive, professional design with blue/white/grey colour scheme
- Well-commented, beginner-friendly code

Quick testing checklist
1. Open `index.html` in your browser (double-click or use a local server like Live Server).
2. Visit `Students` page — it should show a list of students loaded from the public API (shows loading and error states).
3. Go to `Attendance` page — select a student, choose course/date/status, then "Save Record".
4. Check `Records` page — saved records should be visible and filterable.
5. Refresh pages — attendance records persist using `localStorage`.
6. Test contact form validation on `Contact` page.

Notes
- All JS logic is in `app.js`. Student fetching and localStorage management are clearly commented.
- The site has no backend. Records are stored only in the browser where they were created.

If you'd like, I can add sample test data, more courses, CSV export/import, or a print-friendly layout. ✨