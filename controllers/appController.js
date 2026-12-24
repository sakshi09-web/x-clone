const { users, posts, notifications } = require('../data/store');

// --- AUTH & ONBOARDING ---
exports.signup = (req, res) => {
  const { username, password } = req.body;
  if (users.find(u => u.username === username)) return res.status(400).json({ error: 'Username exists' });

  const newUser = {
    id: 'u' + (users.length + 1),
    username,
    password,
    handle: '@' + username.toLowerCase(),
    name: username,
    bio: '',
    following: [],
    onboarded: false
  };
  users.push(newUser);
  res.json(newUser);
};

exports.login = (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return res.status(401).json({ error: 'Wrong username or password' });
  res.json(user);
};

exports.onboarding = (req, res) => {
  const user = users.find(u => u.id === req.headers['x-user-id']);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const { name, handle, bio } = req.body;
  if (name) user.name = name;
  if (handle) user.handle = handle.startsWith('@') ? handle : '@' + handle;
  if (bio !== undefined) user.bio = bio;
  user.onboarded = true;
  res.json(user);
};

// --- USERS & FOLLOW ---
exports.getProfile = (req, res) => {
  const target = users.find(u => u.handle === req.params.handle);
  if (!target) return res.status(404).json({ error: 'User not found' });
  const userPosts = posts.filter(p => p.userId === target.id);
  res.json({ user: target, posts: userPosts });
};

exports.toggleFollow = (req, res) => {
  const me = users.find(u => u.id === req.headers['x-user-id']);
  const targetId = req.params.id;
  if (!me || me.id === targetId) return res.status(400).json({ error: 'Invalid follow' });

  if (me.following.includes(targetId)) {
    me.following = me.following.filter(id => id !== targetId);
  } else {
    me.following.push(targetId);
    notifications.push({ toUserId: targetId, text: `${me.handle} followed you` });
  }
  res.json(me);
};

// --- POSTS & FEED ---
exports.getFeed = (req, res) => {
  const me = users.find(u => u.id === req.headers['x-user-id']);
  const tab = req.query.tab;

  let result = [...posts].reverse();
  if (tab === 'following' && me) {
    result = result.filter(p => me.following.includes(p.userId) || p.userId === me.id);
  }
  res.json(result);
};

exports.createPost = (req, res) => {
  const me = users.find(u => u.id === req.headers['x-user-id']);
  if (!me) return res.status(401).json({ error: 'Unauthorized' });

  const newPost = {
    id: 'p' + (posts.length + 1),
    userId: me.id,
    authorName: me.name,
    authorHandle: me.handle,
    content: req.body.content,
    likes: [],
    reposts: [],
    bookmarks: [],
    replies: [],
    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
  posts.push(newPost);
  res.json(newPost);
};

exports.deletePost = (req, res) => {
  const index = posts.findIndex(p => p.id === req.params.id && p.userId === req.headers['x-user-id']);
  if (index === -1) return res.status(403).json({ error: 'Cannot delete post' });
  posts.splice(index, 1);
  res.json({ success: true });
};

// --- INTERACTIONS (LIKE, REPOST, BOOKMARK, REPLY) ---
exports.interactPost = (req, res) => {
  const me = users.find(u => u.id === req.headers['x-user-id']);
  const post = posts.find(p => p.id === req.params.id);
  if (!me || !post) return res.status(404).json({ error: 'Not found' });

  const action = req.params.action;
  const list = post[action + 's'];

  if (list.includes(me.id)) {
    post[action + 's'] = list.filter(id => id !== me.id);
  } else {
    list.push(me.id);
    if (post.userId !== me.id) {
      notifications.push({ toUserId: post.userId, text: `${me.handle} ${action}ed your post` });
    }
  }
  res.json(post);
};

exports.replyPost = (req, res) => {
  const me = users.find(u => u.id === req.headers['x-user-id']);
  const post = posts.find(p => p.id === req.params.id);
  if (!me || !post) return res.status(404).json({ error: 'Not found' });

  post.replies.push({ authorHandle: me.handle, content: req.body.content });
  if (post.userId !== me.id) {
    notifications.push({ toUserId: post.userId, text: `${me.handle} replied: "${req.body.content}"` });
  }
  res.json(post);
};

// --- SEARCH & NOTIFICATIONS ---
exports.search = (req, res) => {
  const q = (req.query.q || '').toLowerCase();
  const matchedPosts = posts.filter(p => p.content.toLowerCase().includes(q));
  const matchedUsers = users.filter(u => u.handle.toLowerCase().includes(q) || u.name.toLowerCase().includes(q));
  res.json({ posts: matchedPosts, users: matchedUsers });
};

exports.getNotifications = (req, res) => {
  const myNotifs = notifications.filter(n => n.toUserId === req.headers['x-user-id']).reverse();
  res.json(myNotifs);
};
