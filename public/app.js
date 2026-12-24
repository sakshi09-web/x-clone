let me = null;
let currentTab = 'foryou';

const api = (url, method = 'GET', body = null) => {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (me) opts.headers['x-user-id'] = me.id;
  if (body) opts.body = JSON.stringify(body);
  return fetch('/api' + url, opts).then(r => r.json());
};

async function handleAuth(type) {
  const username = document.getElementById('auth-user').value.trim();
  const password = document.getElementById('auth-pass').value.trim();
  const res = await api(`/auth/${type}`, 'POST', { username, password });
  if (res.error) return alert(res.error);

  me = res;
  document.getElementById('auth-view').classList.add('hidden');
  if (!me.onboarded) {
    document.getElementById('onboard-view').classList.remove('hidden');
  } else {
    startApp();
  }
}

async function saveOnboarding() {
  me = await api('/users/onboarding', 'PUT', {
    name: document.getElementById('ob-name').value,
    handle: document.getElementById('ob-handle').value,
    bio: document.getElementById('ob-bio').value
  });
  document.getElementById('onboard-view').classList.add('hidden');
  startApp();
}

function startApp() {
  document.getElementById('main-view').classList.remove('hidden');
  document.getElementById('me-badge').innerHTML = `<strong>${me.name}</strong><br>${me.handle}`;
  loadFeed();
}

function switchView(view) {
  ['home', 'notifications', 'bookmarks', 'profile'].forEach(v => {
    document.getElementById('view-' + v).classList.add('hidden');
  });
  document.getElementById('view-' + view).classList.remove('hidden');

  if (view === 'home') loadFeed();
  if (view === 'notifications') loadNotifications();
  if (view === 'bookmarks') loadBookmarks();
}

function setFeedTab(tab) {
  currentTab = tab;
  document.getElementById('tab-foryou').classList.toggle('active', tab === 'foryou');
  document.getElementById('tab-following').classList.toggle('active', tab === 'following');
  loadFeed();
}

async function loadFeed() {
  const posts = await api(`/posts/feed?tab=${currentTab}`);
  renderPosts(posts, 'feed-container');
}

async function loadBookmarks() {
  const posts = await api('/posts/feed?tab=foryou');
  const saved = posts.filter(p => p.bookmarks.includes(me.id));
  renderPosts(saved, 'bookmark-container');
}

function renderPosts(posts, containerId) {
  document.getElementById(containerId).innerHTML = posts.map(p => `
    <div class="post">
      <div style="font-size:14px; color:#536471;">
        <strong style="color:#0F1419; cursor:pointer;" onclick="openProfile('${p.authorHandle}')">${p.authorName}</strong>
        ${p.authorHandle} · ${p.createdAt}
        ${p.userId === me.id ? `<button class="btn-ghost" style="float:right; color:red;" onclick="delPost('${p.id}')">Delete</button>` : ''}
      </div>
      <p style="margin:8px 0;">${p.content}</p>
      <div>
        <button class="btn-ghost" onclick="interact('${p.id}', 'like')">❤️ ${p.likes.length}</button>
        <button class="btn-ghost" onclick="interact('${p.id}', 'repost')">🔁 ${p.reposts.length}</button>
        <button class="btn-ghost" onclick="interact('${p.id}', 'bookmark')">🔖 ${p.bookmarks.length}</button>
        <button class="btn-ghost" onclick="replyTo('${p.id}')">💬 ${p.replies.length}</button>
      </div>
      ${p.replies.map(r => `<div class="reply-box"><strong>${r.authorHandle}:</strong> ${r.content}</div>`).join('')}
    </div>
  `).join('');
}

async function submitPost() {
  const box = document.getElementById('post-text');
  if (!box.value.trim()) return;
  await api('/posts', 'POST', { content: box.value });
  box.value = '';
  loadFeed();
}

async function interact(id, action) {
  await api(`/posts/${id}/${action}`, 'POST');
  loadFeed();
}

async function replyTo(id) {
  const text = prompt('Write your reply:');
  if (!text) return;
  await api(`/posts/${id}/reply`, 'POST', { content: text });
  loadFeed();
}

async function delPost(id) {
  await api(`/posts/${id}`, 'DELETE');
  loadFeed();
}

async function openProfile(handle) {
  switchView('profile');
  const data = await api(`/users/${handle}`);
  const isFollowing = me.following.includes(data.user.id);
  document.getElementById('profile-header').innerHTML = `
    <h3 style="margin:0;">${data.user.name}</h3>
    <p style="color:#536471; margin:4px 0;">${data.user.handle}</p>
    <p>${data.user.bio || 'No bio yet'}</p>
    ${data.user.id !== me.id ? `<button onclick="toggleFollow('${data.user.id}', '${handle}')">${isFollowing ? 'Unfollow' : 'Follow'}</button>` : ''}
  `;
  renderPosts(data.posts, 'profile-posts');
}

async function toggleFollow(targetId, handle) {
  me = await api(`/users/${targetId}/follow`, 'POST');
  openProfile(handle);
}

async function loadNotifications() {
  const list = await api('/notifications');
  document.getElementById('notif-container').innerHTML = list.length
    ? list.map(n => `<div class="post">${n.text}</div>`).join('')
    : '<p style="padding:15px; color:#536471;">No notifications yet.</p>';
}

async function runSearch() {
  const q = document.getElementById('search-box').value.trim();
  if (!q) return (document.getElementById('search-results').innerHTML = '');
  const res = await api(`/search?q=${encodeURIComponent(q)}`);
  document.getElementById('search-results').innerHTML = `
    <div class="card">
      <strong>Users:</strong> ${res.users.map(u => `<span style="color:#1D9BF0; cursor:pointer;" onclick="openProfile('${u.handle}')">${u.handle}</span>`).join(', ') || 'None'}<br><br>
      <strong>Posts matched:</strong> ${res.posts.length}
    </div>
  `;
}
