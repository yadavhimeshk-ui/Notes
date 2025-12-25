// Base notes data (default notes)
const baseNotesData = {
    "Python Programming": {
        "Chapter 1: Basics": [
            { type: "heading", content: "What is Python?" },
            { type: "text", content: "Python is a high-level programming language known for its simplicity and readability." },
            { type: "bullet", content: "Easy to learn for beginners." },
            { type: "bullet", content: "Used in web development, data science, and automation." },
            { type: "code", content: "print('Hello, World!')" }
        ],
        "Chapter 2: Variables and Data Types": [
            { type: "heading", content: "Variables" },
            { type: "text", content: "Variables store data values." },
            { type: "code", content: "name = 'Alice'\nage = 25\nprint(name, age)" },
            { type: "bullet", content: "Common data types: int, float, str, bool." }
        ]
    },
    "Engineering Mathematics – I": {
        "Chapter 1: Differential Calculus": [
            { type: "heading", content: "Limits and Continuity" },
            { type: "text", content: "Limits describe the behavior of a function as it approaches a point." },
            { type: "bullet", content: "A function is continuous if its limit equals its value at that point." },
            { type: "text", content: "Example: lim(x->0) sin(x)/x = 1" }
        ],
        "Chapter 2: Integral Calculus": [
            { type: "heading", content: "Definite Integrals" },
            { type: "text", content: "Definite integrals calculate the area under a curve." },
            { type: "bullet", content: "Formula: ∫_a^b f(x) dx" },
            { type: "text", content: "Example: ∫_0^1 x^2 dx = 1/3" }
        ]
    }
};

// Function to merge base notes with user-submitted notes from localStorage
function getNotesData(userEmail) {
    const mergedData = JSON.parse(JSON.stringify(baseNotesData)); // Deep copy base data
    if (userEmail) {
        const userNotes = JSON.parse(localStorage.getItem(`userNotes_${userEmail}`)) || {};
        for (const subject in userNotes) {
            if (!mergedData[subject]) mergedData[subject] = {};
            for (const chapter in userNotes[subject]) {
                if (!mergedData[subject][chapter]) mergedData[subject][chapter] = [];
                mergedData[subject][chapter] = mergedData[subject][chapter].concat(userNotes[subject][chapter]);
            }
        }
    }
    return mergedData;
}

// DOM elements
const tabs = document.querySelectorAll('.tab-button');
const notesDisplay = document.getElementById('notes-display');
const searchInput = document.getElementById('search');
const themeToggle = document.getElementById('theme-toggle');
const submitToggle = document.getElementById('submit-toggle');
const submitForm = document.getElementById('submit-form');
const noteForm = document.getElementById('note-form');
const userEmailInput = document.getElementById('user-email');
const loadNotesBtn = document.getElementById('load-notes');
const submitEmailInput = document.getElementById('submit-email');

// Current subject and user email
let currentSubject = 'Python Programming';
let currentUserEmail = '';

// Function to render notes for a subject
function renderNotes(subject, searchTerm = '') {
    const notesData = getNotesData(currentUserEmail);
    const subjectData = notesData[subject];
    if (!subjectData) return;

    let html = '';
    for (const chapter in subjectData) {
        const notes = subjectData[chapter];
        let chapterHtml = `<h2>${chapter}</h2>`;
        let hasVisibleNotes = false;

        notes.forEach(note => {
            const content = note.content.toLowerCase();
            if (!searchTerm || content.includes(searchTerm.toLowerCase())) {
                hasVisibleNotes = true;
                if (note.type === 'heading') {
                    chapterHtml += `<div class="note-item note-heading">${note.content}</div>`;
                } else if (note.type === 'text') {
                    chapterHtml += `<div class="note-item note-text">${note.content}</div>`;
                } else if (note.type === 'bullet') {
                    chapterHtml += `<div class="note-item note-text">• ${note.content}</div>`;
                } else if (note.type === 'code') {
                    chapterHtml += `<div class="note-item note-code">${note.content}</div>`;
                }
            }
        });

        if (hasVisibleNotes) {
            html += chapterHtml;
        }
    }
    notesDisplay.innerHTML = html || '<p>No notes found.</p>';
}

// Load notes for user
loadNotesBtn.addEventListener('click', () => {
    const email = userEmailInput.value.trim();
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
        alert('Please enter a valid email address.');
        return;
    }
    currentUserEmail = email;
    submitEmailInput.value = email; // Pre-fill in form
    renderNotes(currentSubject, searchInput.value);
    alert(`Notes loaded for ${email}. You can now view and submit notes.`);
});

// Tab click handler
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentSubject = tab.dataset.subject;
        renderNotes(currentSubject, searchInput.value);
    });
});

// Search handler
searchInput.addEventListener('input', () => {
    renderNotes(currentSubject, searchInput.value);
});

// Theme toggle handler
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

// Submit form toggle
submitToggle.addEventListener('click', () => {
    submitForm.style.display = submitForm.style.display === 'none' ? 'block' : 'none';
});

// Form submission handler
noteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = submitEmailInput.value.trim();
    const subject = document.getElementById('submit-subject').value;
    const chapter = document.getElementById('submit-chapter').value.trim();
    const type = document.getElementById('submit-type').value;
    const content = document.getElementById('submit-content').value.trim();

    if (!email || !/\S+@\S+\.\S+/.test(email)) {
        alert('Please enter a valid email.');
        return;
    }
    if (!chapter || !content) {
        alert('Please fill in all required fields.');
        return;
    }

    // Store in localStorage
    const userKey = `userNotes_${email}`;
    const userNotes = JSON.parse(localStorage.getItem(userKey)) || {};
    if (!userNotes[subject]) userNotes[subject] = {};
    if (!userNotes[subject][chapter]) userNotes[subject][chapter] = [];
    userNotes[subject][chapter].push({ type, content });
    localStorage.setItem(userKey, JSON.stringify(userNotes));

    // Reset form and refresh
    noteForm.reset();
    submitEmailInput.value = email;
    currentUserEmail = email;
    renderNotes(currentSubject, searchInput.value);
    alert('Note submitted successfully! It has been added to your notes.');
});

// Load theme on page load
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
}

// Initial render
renderNotes(currentSubject);