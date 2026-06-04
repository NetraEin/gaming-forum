(function () {
    const theme = localStorage.getItem('theme');
    if (theme === 'light') {
        document.documentElement.classList.add('light-mode');
        document.body.classList.add('light-mode');
    }
})();

document.addEventListener('click', function (e) {
    if (e.target.classList.contains('toggle-btn')) {
        const isLight = document.body.classList.toggle('light-mode');
        document.documentElement.classList.toggle('light-mode', isLight);
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
    }
});

function updateHeader() {
    const loggedIn = localStorage.getItem('logged_in');
    const headerActions = document.getElementById('header-actions');
    if (!headerActions) return;

    if (loggedIn) {
        document.querySelectorAll('#register-btn, #sign-in-btn').forEach(btn => {
            const parent = btn.parentElement;
            if (parent && parent.tagName === 'A') {
                parent.style.display = 'none';
            } else {
                btn.style.display = 'none';
            }
        });

        const newThreadBtn = document.getElementById('new-thread-btn');
        if (newThreadBtn) newThreadBtn.style.display = '';

        if (!document.getElementById('username-display')) {
            const userSpan = document.createElement('span');
            userSpan.id = 'username-display';
            userSpan.textContent = loggedIn;

            const logoutBtn = document.createElement('button');
            logoutBtn.id = 'logout-btn';
            logoutBtn.textContent = 'Log out';
            logoutBtn.addEventListener('click', () => {
                localStorage.removeItem('logged_in');
                window.location.reload();
            });

            const toggleBtn = headerActions.querySelector('.toggle-btn');
            if (toggleBtn) {
                headerActions.insertBefore(logoutBtn, toggleBtn);
                headerActions.insertBefore(userSpan, logoutBtn);
            } else {
                headerActions.appendChild(userSpan);
                headerActions.appendChild(logoutBtn);
            }
        }
    }
}

function Register() {
    const registerForm = document.getElementById('register-form');
    if (!registerForm) return;
    registerForm.addEventListener('submit', event => {
        event.preventDefault();
        const username = document.getElementById('register-username').value.trim();
        const password = document.getElementById('register-password').value;
        const confirm = document.getElementById('register-confirm').value;
        if (!username) return alert('Please enter a username.');
        if (password !== confirm) return alert('Passwords do not match!');
        
        localStorage.setItem('user_username', username);
        localStorage.setItem('user_password', password);
        localStorage.setItem('logged_in', username);
        window.location.href = 'index.html';
    });
}

function Login() {
    const loginForm = document.getElementById('login-form');
    if (!loginForm) return;
    loginForm.addEventListener('submit', event => {
        event.preventDefault();
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;
        const savedUsername = localStorage.getItem('user_username');
        const savedPassword = localStorage.getItem('user_password');
        
        if (username === savedUsername && password === savedPassword) {
            localStorage.setItem('logged_in', username);
            window.location.href = 'index.html';
        } else {
            alert('Wrong username or password!');
        }
    });
}

function initReplyForm() {
    const replyForm = document.querySelector('.reply-form form');
    if (!replyForm) return;
    replyForm.addEventListener('submit', event => {
        event.preventDefault();
        const username = localStorage.getItem('logged_in') || prompt('Enter your username:');
        if (!username) return;
        const text = document.querySelector('.reply-form textarea').value;
        const newReply = document.createElement('article');
        newReply.classList.add('reply');
        newReply.innerHTML = `<p><strong>${username}</strong></p><p>${text}</p>`;
        const replies = document.querySelector('.replies');
        replies.insertBefore(newReply, replies.children[1]);
        document.querySelector('.reply-form textarea').value = '';
    });
}

function initCreateThread() {
    const modal = document.getElementById('create-thread-modal');
    const cancel = document.getElementById('modal-cancel');
    const submit = document.getElementById('modal-submit');
    const openBtn = document.getElementById('new-thread-btn');

    if (!modal || !cancel || !submit) return;

    if (openBtn) {
        openBtn.addEventListener('click', () => modal.classList.add('open'));
    }

    cancel.addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });

    submit.addEventListener('click', () => {
        const titleEl = document.getElementById('thread-title');
        const bodyEl = document.getElementById('thread-body');
        const title = titleEl.value.trim();
        const body = bodyEl.value.trim();

        if (!title) return alert('Please enter a title.');
        const username = localStorage.getItem('logged_in');
        if (!username) return alert('You must be logged in to post.');

        const thread = { title, body, username, id: Date.now() };
        let stored = JSON.parse(localStorage.getItem('user_threads') || '[]');
        stored.unshift(thread);
        localStorage.setItem('user_threads', JSON.stringify(stored));

        addThreadCard(thread);
        titleEl.value = '';
        bodyEl.value = '';
        modal.classList.remove('open');
    });
}

function deleteThread(id) {
    let stored = JSON.parse(localStorage.getItem('user_threads') || '[]');
    stored = stored.filter(t => t.id !== id);
    localStorage.setItem('user_threads', JSON.stringify(stored));
    location.reload();
}

function addThreadCard(thread) {
    const section = document.getElementById('latest-threads');
    if (!section) return;

    const template = document.getElementById('thread-template');
    const clone = template.content.cloneNode(true);

    clone.querySelector('.thread-title').textContent = thread.title;
    clone.querySelector('.thread-author').textContent = 'Posted by ' + thread.username;
    
    const deleteBtn = clone.querySelector('.delete-btn');
    if (localStorage.getItem('logged_in') === 'admin') {
        deleteBtn.style.display = 'block';
        deleteBtn.onclick = () => deleteThread(thread.id);
    }

    const card = clone.querySelector('.thread-card');
    card.onclick = () => {
        localStorage.setItem('viewing_thread', JSON.stringify(thread));
        window.location.href = 'thread-view.html';
    };

    section.appendChild(clone);
}

// Global Execution
updateHeader();
Register();
Login();
initReplyForm();
initCreateThread();
window.addEventListener('DOMContentLoaded', () => {
    const stored = JSON.parse(localStorage.getItem('user_threads') || '[]');
    stored.forEach(addThreadCard);
});