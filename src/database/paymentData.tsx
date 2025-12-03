import { SQLiteDatabase } from "react-native-sqlite-storage";

export const createPaymentTable = async (db: SQLiteDatabase) => {
  await db.executeSql('DROP TABLE IF EXISTS payments;');
  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      fullName TEXT,
      phone TEXT,
      address TEXT,
      note TEXT,
      method TEXT,
      total REAL,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );
  `);
  console.log("Payment table created");
};

export const samplePayments = [
  {
    user_id: 1,
    fullName: "Nguyen Van A",
    phone: "0901234567",
    address: "Da Nang",
    note: "",
    method: "cod",
    total: 0,
  },
  {
    user_id: 2,
    fullName: "Le Thi B",
    phone: "0912345678",
    address: "Hanoi",
    note: "Giao giờ hành chính",
    method: "momo",
    total: 0,
  },
];

export const insertSamplePayments = async (db: SQLiteDatabase) => {
  try {
    for (const payment of samplePayments) {
      const { user_id, fullName, phone, address, note, method, total } = payment;
      await db.executeSql(
        `INSERT INTO payments (user_id, fullName, phone, address, note, method, total)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [user_id, fullName, phone, address, note, method, total]
      );
    }
    console.log("Sample payments inserted successfully");
  } catch (error) {
    console.error("Error inserting sample payments:", error);
  }
};
