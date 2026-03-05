const mysql = require("mysql2");

const connection = mysql.createPool({
  host: "localhost",    
  user: "root",         
  password: "anila",   
  database: "wazir",    
  port:3309,
   ssl: {
    rejectUnauthorized: false   
  }   ,  
  
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0 
});

connection.query('SELECT 1', (err) => {
  if (err) {
    console.log("Database connection failed ❌");
    console.error("Error code:", err.code);
    console.error("Error message:", err.sqlMessage);
  } else {
    console.log("Database connected ✅");
  }
});

module.exports = connection;
