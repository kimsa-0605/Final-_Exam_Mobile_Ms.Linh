import { SQLiteDatabase } from "react-native-sqlite-storage";

const usersData: any = [
  {
    name: "Admin Kim Sa",
    email: "admin@example.com",
    phone: "0901234567",
    address: "123 Nguyen Huu Tho, Q7, HCM",
    avatar: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSoq7g5KpB2IVWaDpAZG02Fzpvp4JDCd1VUJw&s",
    password: "password123",
  },
  {
    name: "Ho Ly Kim Sa",
    email: "kimsa@example.com",
    phone: "0901234567",
    address: "123 Nguyen Huu Tho, Q7, HCM",
    avatar: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSoq7g5KpB2IVWaDpAZG02Fzpvp4JDCd1VUJw&s",
    password: "password123",
  },
  {
    name: "Nguyen Van A",
    email: "vana@example.com",
    phone: "0912345678",
    address: "456 Le Lai, Q1, HCM",
    avatar: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSoq7g5KpB2IVWaDpAZG02Fzpvp4JDCd1VUJw&s",
    password: "password123",
  },
  {
    name: "Tran Thi B",
    email: "thib@example.com",
    phone: "0923456789",
    address: "789 Vo Van Tan, Q3, HCM",
    avatar: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSoq7g5KpB2IVWaDpAZG02Fzpvp4JDCd1VUJw&s",
    password: "password123",
  },
];

export const createUserTable = async (db: SQLiteDatabase) => {
  await db.executeSql('DROP TABLE IF EXISTS users;');
  await db.executeSql(
    `CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        address TEXT,
        avatar TEXT,
        password TEXT
    );`
  );
  console.log("User table created or exists already");
};

export const insertSampleUsers = async (db: SQLiteDatabase) => {
  await db.executeSql("DELETE FROM users;");

  for (const user of usersData) {
    await db.executeSql(
      "INSERT INTO users (name, email, phone, address, avatar, password) VALUES (?, ?, ?, ?, ?, ?)",
      [user.name, user.email, user.phone, user.address, user.avatar, user.password]
    );
  }

  console.log("Sample users inserted");
};