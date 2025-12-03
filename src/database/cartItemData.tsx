import { SQLiteDatabase } from "react-native-sqlite-storage";

export const createCartItemTable = async (db: SQLiteDatabase) => {
  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      status TEXT DEFAULT 'pending',
      payment_id INTEGER,
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(product_id) REFERENCES products(id),
      FOREIGN KEY(payment_id) REFERENCES payments(id)
    );
  `);
  console.log("CartItem table created");
};

const sampleCartItems = [
  {
    user_id: 1,
    product_id: 1,
    quantity: 2,
    status: "pending",
    payment_id: 1,
  },
  {
    user_id: 1,
    product_id: 3,
    quantity: 1,
    status: "done",
    payment_id: 1,
  },
  {
    user_id: 2, 
    product_id: 5,
    quantity: 1,
    status: "shipping",
    payment_id: 2,
  },
  {
    user_id: 3,
    product_id: 9,
    quantity: 1,
    status: "pending",
    payment_id: 3,
  },
];

export const insertSampleCartItems = async (db: SQLiteDatabase) => {
  await db.executeSql("DELETE FROM cart_items;");

  for (const item of sampleCartItems) {
    await db.executeSql(
      `INSERT INTO cart_items (user_id, product_id, quantity, status, payment_id)
       VALUES (?, ?, ?, ?, ?);`,
      [
        item.user_id,
        item.product_id,
        item.quantity,
        item.status,
        item.payment_id,
      ]
    );
  }

  console.log("Sample cart items inserted");
};