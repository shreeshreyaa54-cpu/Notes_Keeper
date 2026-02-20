/* ═══════════════════════════════════════════════════════════
   Notes Keeper — Frontend Logic v2
   Features: CRUD, search, stats, expand/collapse, custom modal
   ═══════════════════════════════════════════════════════════ */

const API_URL = '/notes';

// ─── DOM Elements ──────────────────────────────────────────
const noteForm = document.getElementById('note-form');
const noteIdInput = document.getElementById('note-id');
const titleInput = document.getElementById('note-title');
const contentInput = document.getElementById('note-content');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const formTitle = document.getElementById('form-title');
const notesGrid = document.getElementById('notes-grid');
const notesCount = document.getElementById('notes-count');
const emptyState = document.getElementById('empty-state');
const noResults = document.getElementById('no-results');
const toastContainer = document.getElementById('toast-container');
const skeletonGrid = document.getElementById('skeleton-grid');
const searchInput = document.getElementById('search-input');
const searchClear = document.getElementById('search-clear');
const modalOverlay = document.getElementById('modal-overlay');
const modalConfirm = document.getElementById('modal-confirm');
const modalCancel = document.getElementById('modal-cancel');
const titleCount = document.getElementById('title-count');
const contentCount = document.getElementById('content-count');
const statTotal = document.getElementById('stat-total');
const statToday = document.getElementById('stat-today');
const statChars = document.getElementById('stat-chars');

// ─── State ─────────────────────────────────────────────────
let allNotes = [];
let isEditing = false;
let deleteTargetId = null;

// Card accent gradients (cycled per note)
const ACCENTS = [
    'linear-gradient(135deg, #8b5cf6, #6366f1)',
    'linear-gradient(135deg, #3b82f6, #06b6d4)',
    'linear-gradient(135deg, #f59e0b, #ef4444)',
    'linear-gradient(135deg, #22c55e, #14b8a6)',
    'linear-gradient(135deg, #ec4899, #8b5cf6)',
    'linear-gradient(135deg, #f97316, #eab308)',
    'linear-gradient(135deg, #14b8a6, #3b82f6)',
];

// ─── Initialize ────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    fetchNotes();
    setupCharCounters();
    setupSearch();
    setupModal();
});

// ─── Character Counters ────────────────────────────────────
function setupCharCounters() {
    titleInput.addEventListener('input', () => {
        titleCount.textContent = titleInput.value.length;
    });
    contentInput.addEventListener('input', () => {
        contentCount.textContent = contentInput.value.length;
    });
}

// ─── Search ────────────────────────────────────────────────
function setupSearch() {
    searchInput.addEventListener('input', () => {
        const query = searchInput.value.trim().toLowerCase();
        searchClear.style.display = query ? 'block' : 'none';
        filterNotes(query);
    });
    searchClear.addEventListener('click', () => {
        searchInput.value = '';
        searchClear.style.display = 'none';
        filterNotes('');
    });
}

function filterNotes(query) {
    if (!query) {
        renderNotes(allNotes);
        return;
    }
    const filtered = allNotes.filter(
        (n) =>
            n.title.toLowerCase().includes(query) ||
            n.content.toLowerCase().includes(query)
    );
    renderNotes(filtered, true);
}

// ─── Modal ─────────────────────────────────────────────────
function setupModal() {
    modalCancel.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });
    modalConfirm.addEventListener('click', async () => {
        if (deleteTargetId) {
            await performDelete(deleteTargetId);
            deleteTargetId = null;
        }
        closeModal();
    });
}

function openModal(id) {
    deleteTargetId = id;
    modalOverlay.classList.add('active');
}

function closeModal() {
    modalOverlay.classList.remove('active');
    deleteTargetId = null;
}

// ─── Stats ─────────────────────────────────────────────────
function updateStats(notes) {
    const total = notes.length;
    const todayStr = new Date().toISOString().slice(0, 10);
    const today = notes.filter((n) => n.created_at.slice(0, 10) === todayStr).length;
    const chars = notes.reduce((sum, n) => sum + n.title.length + n.content.length, 0);

    animateCounter(statTotal, total);
    animateCounter(statToday, today);
    animateCounter(statChars, chars);
}

function animateCounter(el, target) {
    const current = parseInt(el.textContent) || 0;
    if (current === target) return;
    const diff = target - current;
    const steps = Math.min(Math.abs(diff), 20);
    const stepVal = diff / steps;
    let step = 0;
    const interval = setInterval(() => {
        step++;
        el.textContent = Math.round(current + stepVal * step);
        if (step >= steps) {
            el.textContent = target;
            clearInterval(interval);
        }
    }, 30);
}

// ─── Fetch All Notes ───────────────────────────────────────
async function fetchNotes() {
    try {
        skeletonGrid.style.display = 'grid';
        notesGrid.style.display = 'none';

        const res = await fetch(API_URL);
        const json = await res.json();

        // Small delay to let skeleton feel natural
        await new Promise((r) => setTimeout(r, 400));
        skeletonGrid.style.display = 'none';

        if (json.success) {
            allNotes = json.data;
            renderNotes(allNotes);
            updateStats(allNotes);
        } else {
            showToast('Failed to load notes', 'error');
        }
    } catch (err) {
        console.error('Fetch error:', err);
        skeletonGrid.style.display = 'none';
        showToast('Could not connect to server', 'error');
    }
}

// ─── Render Notes ──────────────────────────────────────────
function renderNotes(notes, isSearch = false) {
    notesGrid.innerHTML = '';

    if (notes.length === 0) {
        notesGrid.style.display = 'none';
        if (isSearch) {
            noResults.style.display = 'block';
            emptyState.style.display = 'none';
        } else {
            emptyState.style.display = 'block';
            noResults.style.display = 'none';
        }
    } else {
        notesGrid.style.display = 'grid';
        emptyState.style.display = 'none';
        noResults.style.display = 'none';
    }

    notesCount.textContent = `${notes.length} note${notes.length !== 1 ? 's' : ''}`;

    notes.forEach((note, i) => {
        const card = document.createElement('div');
        card.className = 'note-card';
        card.dataset.id = note.id;
        card.style.animationDelay = `${i * 0.06}s`;

        const accent = ACCENTS[i % ACCENTS.length];
        const isShort = note.content.length < 180;

        const date = new Date(note.updated_at).toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });

        card.innerHTML = `
      <div class="note-card__accent" style="background:${accent};"></div>
      <div class="note-card__body">
        <h3 class="note-card__title">
          <span class="note-card__title-text">${escapeHtml(note.title)}</span>
        </h3>
        <p class="note-card__content ${isShort ? 'short' : ''}" id="content-${note.id}">${escapeHtml(note.content)}</p>
        ${!isShort ? `<button class="note-card__expand" onclick="toggleExpand('${note.id}')">Show more ▾</button>` : ''}
        <div class="note-card__meta">
          <span class="note-card__date">🕒 ${date}</span>
          <div class="note-card__actions">
            <button class="btn btn-sm btn-edit" onclick="editNote('${note.id}')">✏️ Edit</button>
            <button class="btn btn-sm btn-danger" onclick="openModal('${note.id}')">🗑️ Delete</button>
          </div>
        </div>
      </div>
    `;

        notesGrid.appendChild(card);
    });
}

// ─── Toggle Expand / Collapse ──────────────────────────────
function toggleExpand(id) {
    const content = document.getElementById(`content-${id}`);
    const btn = content.nextElementSibling;
    if (content.classList.contains('expanded')) {
        content.classList.remove('expanded');
        btn.textContent = 'Show more ▾';
    } else {
        content.classList.add('expanded');
        btn.textContent = 'Show less ▴';
    }
}

// ─── Create / Update Note (Form Submit) ────────────────────
noteForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if (!title || !content) {
        showToast('Please fill in both title and content', 'error');
        return;
    }

    submitBtn.disabled = true;
    submitBtn.style.opacity = '0.6';

    try {
        let res;
        if (isEditing) {
            const id = noteIdInput.value;
            res = await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, content }),
            });
        } else {
            res = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, content }),
            });
        }

        const json = await res.json();

        if (json.success) {
            showToast(isEditing ? 'Note updated! ✨' : 'Note created! 🎉', 'success');
            resetForm();
            fetchNotes();
        } else {
            showToast(json.message || 'Something went wrong', 'error');
        }
    } catch (err) {
        console.error('Save error:', err);
        showToast('Failed to save note', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.style.opacity = '1';
    }
});

// ─── Edit Note ─────────────────────────────────────────────
function editNote(id) {
    const note = allNotes.find((n) => n.id === id);
    if (!note) {
        showToast('Note not found', 'error');
        return;
    }

    noteIdInput.value = note.id;
    titleInput.value = note.title;
    contentInput.value = note.content;
    titleCount.textContent = note.title.length;
    contentCount.textContent = note.content.length;

    isEditing = true;
    formTitle.innerHTML = '<span class="form-card__title-icon">✏️</span> Edit Note';
    submitBtn.innerHTML = '<span class="btn__icon">💾</span> Save Changes';
    cancelBtn.style.display = 'inline-flex';

    document.getElementById('form-section').scrollIntoView({ behavior: 'smooth' });
    titleInput.focus();
}

// ─── Delete Note ───────────────────────────────────────────
async function performDelete(id) {
    try {
        const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        const json = await res.json();

        if (json.success) {
            const card = document.querySelector(`.note-card[data-id="${id}"]`);
            if (card) {
                card.style.transition = 'all 0.4s cubic-bezier(0.22, 1, 0.36, 1)';
                card.style.opacity = '0';
                card.style.transform = 'scale(0.85) translateY(16px)';
                setTimeout(() => fetchNotes(), 400);
            } else {
                fetchNotes();
            }
            showToast('Note deleted 🗑️', 'info');
        } else {
            showToast(json.message || 'Failed to delete', 'error');
        }
    } catch (err) {
        console.error('Delete error:', err);
        showToast('Failed to delete note', 'error');
    }
}

// ─── Cancel Edit ───────────────────────────────────────────
cancelBtn.addEventListener('click', () => {
    resetForm();
    showToast('Edit cancelled', 'info');
});

// ─── Reset Form ────────────────────────────────────────────
function resetForm() {
    noteForm.reset();
    noteIdInput.value = '';
    isEditing = false;
    titleCount.textContent = '0';
    contentCount.textContent = '0';
    formTitle.innerHTML = '<span class="form-card__title-icon">✨</span> Add a New Note';
    submitBtn.innerHTML = '<span class="btn__icon">➕</span> Add Note';
    cancelBtn.style.display = 'none';
}

// ─── Toast Notification ────────────────────────────────────
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'toastOut 0.3s ease-in forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ─── Escape HTML ───────────────────────────────────────────
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// ─── Expose to global scope for inline onclick handlers ────
window.editNote = editNote;
window.openModal = openModal;
window.toggleExpand = toggleExpand;
