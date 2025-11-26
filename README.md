# EMS Backend (Employee Management System API)

Node.js + Express REST API for Employee Management System with MongoDB Atlas.  
Admins can manage employees and tasks, and employees can view/update their assigned tasks.

---

## 🚀 Features

- Admin Authentication (JWT)
- Employee Authentication (JWT)
- Create / Update / Delete Employees
- Assign tasks to employees
- Employees update their task status (Not Started / In Progress / Completed)
- Employees add feedback to tasks
- Full role-based auth (admin vs. employee)
- MongoDB Atlas integration
- Secure password hashing with bcrypt

---

## 📦 Requirements

- **Node.js v16+**
- **npm**
- **MongoDB Atlas Cluster**

---

## 🛠️ Setup Instructions

### 1️⃣ Install Dependencies
cd ems-backend
npm install
2️⃣ Create .env File
Create a .env in the root of ems-backend:

PORT=5001
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/emsdb?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
⚠️ Important

Replace MONGO_URI with your real Atlas URI.

Replace JWT_SECRET with a long random string.

🧩 Add Admin User Manually (Required Before Login)
Because the backend protects admin creation, you must insert an admin manually into MongoDB Atlas.

Step 1 — Generate bcrypt hash (ONE-LINE COMMAND)
Run this inside your terminal:
bash
Copy code
node -e "console.log(require('bcryptjs').hashSync('AdminPassword123', 10))"
Example output:

javascript
Copy code
$2a$10$8d3hf9ueu.... (bcrypt hash)

Copy this output — this is your admin password hash.

Step 2 — Insert Admin JSON into Atlas
Go to:
MongoDB Atlas → Collections → your database → admin/users collection

Insert this document:

json
{
  "name": "Super Admin",
  "email": "admin@example.com",
  "password": "<PUT_BCRYPT_HASH_HERE>",
  "role": "admin",
  "createdAt": { "$date": { "$numberLong": "1700000000000" } }
}
✔ Replace "password" with the hash generated in Step 1.
✔ "role" must be "admin".

▶️ Start Backend Server
Development (nodemon)
npm run dev

http://localhost:5001/api
