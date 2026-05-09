import mysql from 'mysql2/promise';
import  dotenv  from 'dotenv';
dotenv.config();

// Create the connection to database
const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    database: process.env.DB_NAME || "db_laporin",
    password: process.env.DB_PASS || "",
    port: process.env.DB_PORT || 3306
});

export default connection
