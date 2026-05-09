import bcrypt from "bcrypt";

const password = "superAdmin123";
const hashed = await bcrypt.hash(password, 10);
console.log(hashed);