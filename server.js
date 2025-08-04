const express = require('express');
const fs = require('fs');
const path = require('path');
const { v4: uuid } = require('uuid');

const app = express();
const PORT = 3000;

app.use(express.static('public'));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));
app.use(express.json({ limit: '10mb' }));

app.post('/upload', (req, res) => {
  const imageData = req.body.image.replace(/^data:image\/png;base64,/, '');
  const filename = `${uuid()}.png`;
  const filepath = path.join(__dirname, 'public/uploads', filename);

  fs.writeFile(filepath, imageData, 'base64', err => {
    if (err) return res.status(500).json({ error: 'Failed to save image' });
    res.json({ status: 'saved', filename });
  });
});

app.get('/images', (req, res) => {
  const dir = path.join(__dirname, 'public/uploads');
  fs.readdir(dir, (err, files) => {
    if (err) return res.status(500).json([]);
    res.json(files.filter(f => f.endsWith('.png')));
  });
});

app.listen(PORT, () => {
  console.log(`📸 Server running at http://localhost:${PORT}`);
});
