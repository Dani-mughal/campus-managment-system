const express = require('express');
const app = express();
const path = require('path');
app.use('/upload', express.static('upload'));
app.set('view engine', 'ejs');
app.use(express.json()); // for JSON data (from fetch/ajax)
app.use(express.urlencoded({ extended: true })); // for HTML forms
const session = require('express-session');
const mysql = require('mysql2/promise'); // <- promise wrapper!
app.use(session({
  secret: 'mysecretkey',
  resave: false,
  saveUninitialized: false
}));
function isAuthenticated(req, res, next) {
  if (req.session.userId) {
    next();
  } else {
    res.redirect('/login');
  }
}
app.set('view engine', 'ejs'); // Make sure EJS is set
app.set('views', path.join(__dirname, 'views')); // optional if views/ is default
// server.js

const productRoutes = require('./routes/products');
app.use('/', productRoutes);

app.use(express.static('public')); // for css, js, images
app.get('/login', (req, res) => {
  res.render('login');
});


app.get('/signup', (req, res) => {
  res.render('signup');
});



const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log("Server running on port " + PORT);
});






