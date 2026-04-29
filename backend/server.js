const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve static files (css, js, images)
app.use(express.static(path.join(__dirname, '..', 'public')));

// Path to HTML folder
const htmlPath = path.join(__dirname, '..', 'public', 'html');


// ================= HOME =================
app.get('/', (req, res) => {
  res.sendFile(path.join(htmlPath, 'index.html'));
});


// ================= DYNAMIC PAGE LOADER =================
// This loads pages like:
// /login -> login.html
// /dashboard -> dashboard.html
// /profile -> profile.html

app.get('/:page', (req, res) => {

  let page = req.params.page;

  // remove ".html" if user typed it
  if (page.endsWith('.html')) {
    page = page.replace('.html', '');
  }

  const filePath = path.join(htmlPath, `${page}.html`);

  res.sendFile(filePath, (err) => {
    if (err) {
      console.log("File not found:", filePath);
      res.status(404).send("Page not found");
    }
  });

});


// ================= SIGNUP =================
app.post('/signup', (req, res) => {
  res.redirect('/dashboard');
});


// ================= LOGIN =================
app.post('/login', (req, res) => {
  res.redirect('/dashboard');
});


// ================= LOGOUT =================
// Firebase logout happens in frontend,
// this route only redirects user to login page

app.get('/logout', (req, res) => {
  res.redirect('/login');
});


// ================= START SERVER =================
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});