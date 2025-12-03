import { SQLiteDatabase } from "react-native-sqlite-storage";

const usersData: any = [
  {
    name: "Admin Kim Sa",
    email: "admin@example.com",
    phone: "0901234567",
    address: "123 Nguyen Huu Tho, Q7, HCM",
    avatar:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSoq7g5KpB2IVWaDpAZG02Fzpvp4JDCd1VUJw&s",
    password: "password123",
    role: "admin",
  },
  {
    name: "Ho Ly Kim Sa",
    email: "kimsa@example.com",
    phone: "0901234567",
    address: "Da Nang",
    avatar:
      "https://i.pinimg.com/1200x/60/cb/08/60cb08f12e3b6d3a20cfd95acd031aed.jpg",
    password: "password123",
    role: "user",
  },
  {
    name: "Hồ Đức Thiện",
    email: "ducthien@example.com",
    phone: "0912345678",
    address: "Hanoi",
    avatar:
      "https://i.pinimg.com/1200x/6f/a5/0f/6fa50f6c662e3b720d21c6cbbc7e83e7.jpg",
    password: "password123",
    role: "user",
  },
  {
    name: "Huỳnh Thị Mai Trâm",
    email: "thitram@example.com",
    phone: "0923456789",
    address: "HCMC",
    avatar:
      "https://i.pinimg.com/736x/c7/ed/23/c7ed239ea3854c7f63e9948c8d4d4d59.jpg",
    password: "password123",
    role: "user",
  },
];

export const createUserTable = async (db: SQLiteDatabase) => {
  await db.executeSql("DROP TABLE IF EXISTS users;");

  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT,
      address TEXT,
      avatar TEXT,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user'
    );
  `);

  console.log("User table created");
};

export const insertSampleUsers = async (db: SQLiteDatabase) => {
  await db.executeSql("DELETE FROM users;");

  for (const user of usersData) {
    await db.executeSql(
      `
      INSERT INTO users 
      (name, email, phone, address, avatar, password, role) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
      [
        user.name,
        user.email,
        user.phone,
        user.address,
        user.avatar,
        user.password,
        user.role,
      ]
    );
  }

  console.log("Sample users inserted");
};
