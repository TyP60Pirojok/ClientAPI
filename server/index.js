import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = 4000;
const SECRET = 'dev-secret';

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

const users = [
  { id: 1, username: 'admin', password: 'admin123', name: 'Администратор' }
];

let posts = [
  { id: 1, title: 'Первый пост', body: 'Текст первого поста' },
  { id: 2, title: 'Второй пост', body: 'Текст второго поста' }
];

let nextPostId = 3;

function createToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username },
    SECRET,
    { expiresIn: '15m' }
  );
}

function auth(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Требуется авторизация' });
    return;
  }

  const token = header.slice(7);

  try {
    const payload = jwt.verify(token, SECRET);
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ message: 'Сессия истекла' });
  }
}

app.post('/auth/login', (req, res) => {
  const { username, password } = req.body;

  const user = users.find(
    (item) => item.username === username && item.password === password
  );

  if (!user) {
    res.status(401).json({ message: 'Неверный логин или пароль' });
    return;
  }

  res.json({
    token: createToken(user),
    user: {
      id: user.id,
      username: user.username,
      name: user.name
    }
  });
});

app.get('/api/posts', auth, (req, res) => {
  res.json(posts);
});

app.get('/api/posts/:id', auth, (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find((item) => item.id === id);

  if (!post) {
    res.status(404).json({ message: 'Пост не найден' });
    return;
  }

  res.json(post);
});

app.post('/api/posts', auth, (req, res) => {
  const { title, body } = req.body;

  if (
    typeof title !== 'string' ||
    typeof body !== 'string' ||
    !title.trim() ||
    !body.trim()
  ) {
    res.status(400).json({ message: 'Заполните title и body' });
    return;
  }

  const post = {
    id: nextPostId,
    title: title.trim(),
    body: body.trim()
  };

  nextPostId += 1;
  posts.push(post);
  res.status(201).json(post);
});

app.put('/api/posts/:id', auth, (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find((item) => item.id === id);

  if (!post) {
    res.status(404).json({ message: 'Пост не найден' });
    return;
  }

  const { title, body } = req.body;

  if (
    typeof title !== 'string' ||
    typeof body !== 'string' ||
    !title.trim() ||
    !body.trim()
  ) {
    res.status(400).json({ message: 'Заполните title и body' });
    return;
  }

  post.title = title.trim();
  post.body = body.trim();
  res.json(post);
});

app.delete('/api/posts/:id', auth, (req, res) => {
  const id = Number(req.params.id);
  const index = posts.findIndex((item) => item.id === id);

  if (index === -1) {
    res.status(404).json({ message: 'Пост не найден' });
    return;
  }

  posts.splice(index, 1);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`API server started on http://localhost:${PORT}`);
});