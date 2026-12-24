const users = [
  { id: 'u1', username: 'alice', password: '123', handle: '@alice', name: 'Alice', bio: 'First year coder', following: ['u2'], onboarded: true },
  { id: 'u2', username: 'campus_news', password: '123', handle: '@campus', name: 'Campus Updates', bio: 'Official updates', following: [], onboarded: true }
];

const posts = [
  { id: 'p1', userId: 'u2', authorName: 'Campus Updates', authorHandle: '@campus', content: 'Welcome to the Coding Club recruitment task! #IITG #coding', likes: ['u1'], reposts: [], bookmarks: [], replies: [], createdAt: '10:00 AM' },
  { id: 'p2', userId: 'u1', authorName: 'Alice', authorHandle: '@alice', content: 'Building my first Express backend today!', likes: [], reposts: [], bookmarks: [], replies: [], createdAt: '10:15 AM' }
];

const notifications = [];

module.exports = { users, posts, notifications };
