const express = require('express');
const multer = require('multer');
const db = require('../connection');   // import connection
const router = express.Router();

const upload = multer({ dest: 'upload/' });

router.post('/productsumit', upload.single('image'), (req, res) => {

  const name = req.body.name;
  const price = req.body.price;
  const description = req.body.description;
  const image = req.file.filename;
   console.log(name);
  db.query(
    'INSERT INTO products (name, price, description, image) VALUES (?, ?, ?, ?)',
    [name, price, description, image],
    (err, result) => {
      if (err) return  res.send(err.message);;
      res.send('Product saved to database!');
    }
  );
});

router.get('/products', (req, res) => {

  db.query('SELECT * FROM products', (err, results) => {

    if (err) return res.send('Database error');
    
    res.render('displayp', { products: results });
  // simple output (array of objects)

  });

});
router.get('/', (req, res) => {

  // 🔐 Check Login
  if (!req.session.userId) {
    return res.redirect('/login');
  }

  const images = [
    '/image/a.png',
    '/image/f.jfif',
    '/image/g.jfif',
    '/image/ff.jfif',
    '/image/b.jfif'
  ];

  db.query('SELECT * FROM products', (err, results) => {
    if (err) return res.send('Database error');

    res.render('index', { 
      images: images, 
      products: results,
      session: req.session   // send session to EJS (optional)
    });
  });

});

router.post('/signup', (req, res) => {
  const { first_name, last_name, email, password } = req.body;

  const sql = `
    INSERT INTO users (first_name, last_name, email, password)
    VALUES (?, ?, ?, ?)
  `;

  db.query(sql, [first_name, last_name, email, password], (err, result) => {
    if (err) {
      return res.send("User already exists!");
    }

    req.session.userId = result.insertId;
    req.session.userName = first_name; // store name for navbar

    res.redirect('/');
  });
});
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  // Query user from database
  const sql = "SELECT * FROM users WHERE email = ?";

  db.query(sql, [email], (err, results) => {
    if (err) {
      return res.send("Database error");
    }

    if (results.length === 0) {
      return res.send("User not found! Please signup first.");
    }

    const user = results[0];

    // Check if password matches
    if (user.password !== password) {
      return res.send("Wrong password!");
    }

    // Login successful → create session
    req.session.userId = user.id;
    req.session.userName = user.first_name; // you can use first name for navbar

    res.redirect('/');
  });
});

// router.get('/classrooms', (req, res) => {
//   res.send('Classroom route is working!');
// });

// GET classrooms page
router.get('/classrooms', (req, res) => {
  const userId = req.session.userId;
  if (!userId) return res.send('You must be logged in.');

  let isAdmin = false;

  // Check user role
  db.query('SELECT * FROM users WHERE id = ?', [userId], (err, userResults) => {
    if (err) return res.send('Database error');
    if (userResults.length === 0) return res.send('User not found');

    if (userResults[0].role === 'admin') isAdmin = true;

    // Get all classrooms
    db.query('SELECT * FROM classrooms', (err, classrooms) => {
      if (err) return res.send('Database error');

      let html = `<h2>All Classrooms</h2>`;

      if (classrooms.length === 0) {
        html += '<p>No classrooms found.</p>';
      } else {
  html += `<table style="border-collapse: collapse; width: 100%; font-family: Arial, sans-serif; margin-bottom: 30px;">
    <thead>
      <tr style="background-color: #d2691e; color: white; text-align: left;">
        <th style="padding: 12px; border: 1px solid #ddd;">Name</th>
        <th style="padding: 12px; border: 1px solid #ddd;">Capacity</th>
        <th style="padding: 12px; border: 1px solid #ddd;">Availability</th>
        <th style="padding: 12px; border: 1px solid #ddd;">Description</th>
        <th style="padding: 12px; border: 1px solid #ddd;">Image</th>
      </tr>
    </thead>
    <tbody>`;

  classrooms.forEach(c => {
    html += `<tr style="border-bottom: 1px solid #ddd; background-color: #f9f9f9;">
      <td style="padding: 12px; border: 1px solid #ddd;">${c.name}</td>
      <td style="padding: 12px; border: 1px solid #ddd;">${c.capacity}</td>
      <td style="padding: 12px; border: 1px solid #ddd;">${c.availability}</td>
      <td style="padding: 12px; border: 1px solid #ddd;">${c.description || 'N/A'}</td>
      <td style="padding: 12px; border: 1px solid #ddd;">${c.image ? `<img src="${c.image}" width="100" style="border-radius: 5px;">` : 'N/A'}</td>
    </tr>`;
  });

  html += `</tbody></table>`;
}

// Show form only if admin
if (isAdmin) {
  html += `
    <h2 style="font-family: Arial, sans-serif; color: #d2691e; margin-bottom: 15px;">Add Classroom</h2>
    <form action="/add" method="POST" style="font-family: Arial, sans-serif; max-width: 500px;">
      <input type="text" name="name" placeholder="Classroom Name" required style="width: 100%; padding: 10px; margin-bottom: 10px; border-radius: 5px; border: 1px solid #ccc;"><br>
      <input type="number" name="capacity" placeholder="Capacity" required style="width: 100%; padding: 10px; margin-bottom: 10px; border-radius: 5px; border: 1px solid #ccc;"><br>
      <input type="text" name="availability" placeholder="Availability" value="Available" style="width: 100%; padding: 10px; margin-bottom: 10px; border-radius: 5px; border: 1px solid #ccc;"><br>
      <textarea name="description" placeholder="Description" style="width: 100%; padding: 10px; margin-bottom: 10px; border-radius: 5px; border: 1px solid #ccc;"></textarea><br>
      <input type="text" name="image" placeholder="Image URL" style="width: 100%; padding: 10px; margin-bottom: 10px; border-radius: 5px; border: 1px solid #ccc;"><br>
      <button type="submit" style="padding: 12px 20px; background-color: #d2691e; color: white; border: none; border-radius: 5px; cursor: pointer;">Add Classroom</button>
    </form>
  `;
} else {
  html += `<p style="font-family: Arial, sans-serif; color: red;"><em>You are not admin. Only admins can add classrooms.</em></p>`;
}
      res.send(html);
    });
  });
});

// POST add classroom (callback style, no async/await)
router.post('/add', (req, res) => {
  const userId = req.session.userId;
  if (!userId) return res.send('You must be logged in.');

  // Check user role
  db.query('SELECT * FROM users WHERE id = ?', [userId], (err, userResults) => {
    if (err) return res.send('Database error');
    if (userResults.length === 0 || userResults[0].role !== 'admin') return res.send('You are not admin.');

    const { name, capacity, availability, description, image } = req.body;

    // Insert classroom
    db.query(
      'INSERT INTO classrooms (name, capacity, availability, description, image) VALUES (?, ?, ?, ?, ?)',
      [name, capacity, availability || 'Available', description || '', image || ''],
      (err) => {
        if (err) return res.send('Database error inserting classroom');

        // Redirect back to classrooms page to see updated table
        res.redirect('/classrooms');
      }
    );
  });
});


// GET /labs - view all labs and add form if admin
router.get('/labs', (req, res) => {
  const userId = req.session.userId;
  if (!userId) return res.send('You must be logged in.');

  let isAdmin = false;

  // Check user role
  db.query('SELECT * FROM users WHERE id = ?', [userId], (err, userResults) => {
    if (err) return res.send('Database error');
    if (userResults.length === 0) return res.send('User not found');

    if (userResults[0].role === 'admin') isAdmin = true;

    // Get all labs
    db.query('SELECT * FROM labs', (err, labs) => {
      if (err) return res.send('Database error');

      let html = `<h2>All Labs</h2>`;

      if (labs.length === 0) {
        html += '<p>No labs found.</p>';
      } else {
        html += `<table style="border-collapse: collapse; width: 100%; font-family: Arial, sans-serif; margin-bottom: 30px;">
          <thead>
            <tr style="background-color: #d2691e; color: white; text-align: left;">
              <th style="padding: 12px; border: 1px solid #ddd;">Lab Name</th>
              <th style="padding: 12px; border: 1px solid #ddd;">Capacity</th>
              <th style="padding: 12px; border: 1px solid #ddd;">Availability</th>
              <th style="padding: 12px; border: 1px solid #ddd;">Description</th>
            </tr>
          </thead>
          <tbody>`;

        labs.forEach(l => {
          html += `<tr style="border-bottom: 1px solid #ddd; background-color: #f9f9f9;">
            <td style="padding: 12px; border: 1px solid #ddd;">${l.name}</td>
            <td style="padding: 12px; border: 1px solid #ddd;">${l.capacity}</td>
            <td style="padding: 12px; border: 1px solid #ddd;">${l.availability}</td>
            <td style="padding: 12px; border: 1px solid #ddd;">${l.description || 'N/A'}</td>
          </tr>`;
        });

        html += `</tbody></table>`;
      }

      // Show form only if admin
      if (isAdmin) {
        html += `
          <h2 style="font-family: Arial, sans-serif; color: #d2691e; margin-bottom: 15px;">Add Lab</h2>
          <form action="/labs/add" method="POST" style="font-family: Arial, sans-serif; max-width: 500px;">
            <input type="text" name="name" placeholder="Lab Name" required style="width: 100%; padding: 10px; margin-bottom: 10px; border-radius: 5px; border: 1px solid #ccc;"><br>
            <input type="number" name="capacity" placeholder="Capacity" required style="width: 100%; padding: 10px; margin-bottom: 10px; border-radius: 5px; border: 1px solid #ccc;"><br>
            <input type="text" name="availability" placeholder="Availability" value="Available" style="width: 100%; padding: 10px; margin-bottom: 10px; border-radius: 5px; border: 1px solid #ccc;"><br>
            <textarea name="description" placeholder="Description" style="width: 100%; padding: 10px; margin-bottom: 10px; border-radius: 5px; border: 1px solid #ccc;"></textarea><br>
            <button type="submit" style="padding: 12px 20px; background-color: #d2691e; color: white; border: none; border-radius: 5px; cursor: pointer;">Add Lab</button>
          </form>
        `;
      } else {
        html += `<p style="font-family: Arial, sans-serif; color: red;"><em>You are not admin. Only admins can add labs.</em></p>`;
      }

      res.send(html);
    });
  });
});

// POST /labs/add - insert lab
router.post('/labs/add', (req, res) => {
  const userId = req.session.userId;
  if (!userId) return res.send('You must be logged in.');

  // Check user role
  db.query('SELECT * FROM users WHERE id = ?', [userId], (err, userResults) => {
    if (err) return res.send('Database error');
    if (userResults.length === 0 || userResults[0].role !== 'admin') return res.send('You are not admin.');

    const { name, capacity, availability, description } = req.body;

    db.query(
      'INSERT INTO labs (name, capacity, availability, description) VALUES (?, ?, ?, ?)',
      [name, capacity, availability || 'Available', description || ''],
      (err) => {
        if (err) return res.send('Database error inserting lab');

        res.redirect('/labs');
      }
    );
  });
});


// GET /students - view all students and add form if admin
router.get('/students', (req, res) => {
  const userId = req.session.userId;
  if (!userId) return res.send('You must be logged in.');

  let isAdmin = false;

  // Check user role
  db.query('SELECT * FROM users WHERE id = ?', [userId], (err, userResults) => {
    if (err) return res.send('Database error');
    if (userResults.length === 0) return res.send('User not found');

    if (userResults[0].role === 'admin') isAdmin = true;

    // Get all students
    db.query('SELECT * FROM students', (err, students) => {
      if (err) return res.send('Database error');

      let html = `<h2>All Students</h2>`;

      if (students.length === 0) {
        html += '<p>No students found.</p>';
      } else {
        html += `<table style="border-collapse: collapse; width: 100%; font-family: Arial, sans-serif; margin-bottom: 30px;">
          <thead>
            <tr style="background-color: #d2691e; color: white; text-align: left;">
              <th style="padding: 12px; border: 1px solid #ddd;">Name</th>
              <th style="padding: 12px; border: 1px solid #ddd;">Email</th>
              <th style="padding: 12px; border: 1px solid #ddd;">Grade</th>
            </tr>
          </thead>
          <tbody>`;

        students.forEach(s => {
          html += `<tr style="border-bottom: 1px solid #ddd; background-color: #f9f9f9;">
            <td style="padding: 12px; border: 1px solid #ddd;">${s.name}</td>
            <td style="padding: 12px; border: 1px solid #ddd;">${s.email}</td>
            <td style="padding: 12px; border: 1px solid #ddd;">${s.grade || 'N/A'}</td>
          </tr>`;
        });

        html += `</tbody></table>`;
      }

      // Show form only if admin
      if (isAdmin) {
        html += `
          <h2 style="font-family: Arial, sans-serif; color: #d2691e; margin-bottom: 15px;">Add Student</h2>
          <form action="/students/add" method="POST" style="font-family: Arial, sans-serif; max-width: 500px;">
            <input type="text" name="name" placeholder="Student Name" required style="width: 100%; padding: 10px; margin-bottom: 10px; border-radius: 5px; border: 1px solid #ccc;"><br>
            <input type="email" name="email" placeholder="Email" required style="width: 100%; padding: 10px; margin-bottom: 10px; border-radius: 5px; border: 1px solid #ccc;"><br>
            <input type="text" name="grade" placeholder="Grade" style="width: 100%; padding: 10px; margin-bottom: 10px; border-radius: 5px; border: 1px solid #ccc;"><br>
            <button type="submit" style="padding: 12px 20px; background-color: #d2691e; color: white; border: none; border-radius: 5px; cursor: pointer;">Add Student</button>
          </form>
        `;
      } else {
        html += `<p style="font-family: Arial, sans-serif; color: red;"><em>You are not admin. Only admins can add students.</em></p>`;
      }

      res.send(html);
    });
  });
});

// POST /students/add - insert new student
router.post('/students/add', (req, res) => {
  const userId = req.session.userId;
  if (!userId) return res.send('You must be logged in.');

  // Check user role
  db.query('SELECT * FROM users WHERE id = ?', [userId], (err, userResults) => {
    if (err) return res.send('Database error');
    if (userResults.length === 0 || userResults[0].role !== 'admin') return res.send('You are not admin.');

    const { name, email, grade } = req.body;

    db.query(
      'INSERT INTO students (name, email, grade) VALUES (?, ?, ?)',
      [name, email, grade || ''],
      (err) => {
        if (err) return res.send('Database error inserting student');

        res.redirect('/students'); // redirect to same page to see updated table
      }
    );
  });
});

router.get('/product/:id', (req, res) => {
  const productId = req.params.id;
  db.query(
    'SELECT * FROM products WHERE id = ?',
    [productId],
    (err, result) => {
      if (err)  return res.send('Database error');
      res.render('productDetail', { product: result[0] });
    }
  );
});

router.get('/cart', (req, res) => {
  const userId = 1;

  db.query(
    `SELECT c.id, p.name, p.price, c.quantity
     FROM cart c
     JOIN products p ON c.product_id = p.id
     WHERE c.user_id = ?`,
    [userId],
    (err, results) => {
      res.render('cart', { cartItems: results });
    }
  );
});

router.post('/add-to-cart', (req, res) => {
  const userId = 1; // temporary user
  const { productId, quantity } = req.body;

  // Insert or update quantity if already exists
  db.query(
    `INSERT INTO cart (user_id, product_id, quantity)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE quantity = quantity + ?`,
    [userId, productId, quantity, quantity],
    () => {
      // Fetch cart items after insert/update
      db.query(
        `SELECT c.id, p.name, p.price, c.quantity
         FROM cart c
         JOIN products p ON c.product_id = p.id
         WHERE c.user_id = ?`,
        [userId],
        (err, results) => {
          // Simply render cart
          res.render('cart', { cartItems: results });
        }
      );
    }
  );
});

// Checkout
router.post('/checkout', upload.single('screenshot'), (req,res)=>{

  const userId = 1;

  const {
    customerName,
    contactNumber,
    transactionId
  } = req.body;

  const screenshot = req.file ? req.file.filename : null;

  db.query(
    `INSERT INTO orders
    (user_id,customer_name,contact_number,transaction_id,screenshot,status,payment_status)
    VALUES (?,?,?,?,?,'pending','pending')`,
    [userId,customerName,contactNumber,transactionId,screenshot],
    ()=>{
       res.render('thank', { customerName, userId});
    }
  );

});
router.post('/subscribe', (req, res) => {
    const { email, shilajit_type } = req.body;

    // Insert into database
    db.query(
        "INSERT INTO newsletter (email, shilajit_type) VALUES (?, ?)",
        [email, shilajit_type]
    );

    res.redirect('/');
});


module.exports = router;
