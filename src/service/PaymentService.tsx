import SQLite, { SQLiteDatabase } from "react-native-sqlite-storage";
import { CartItem } from "./CartItemService";

SQLite.enablePromise(true);

export type OrderData = {
  fullName: string;
  phone: string;
  address: string;
  note?: string;
  paymentMethod: "cod" | "bank" | "wallet" | "momo";
};

export const PaymentService = {
  async getDb(): Promise<SQLiteDatabase> {
    return SQLite.openDatabase({ name: "clothing_app.db" });
  },

  async createPaymentTable(db?: SQLiteDatabase) {
    const database = db || (await this.getDb());
    await database.executeSql(`DROP TABLE IF EXISTS payments;`);
    await database.executeSql(`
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
  },

  async createPayment(userId: number, total: number, orderData: OrderData) {
    const db = await this.getDb();
    const result = await db.executeSql(
      `INSERT INTO payments (user_id, fullName, phone, address, note, method, total)
       VALUES (?, ?, ?, ?, ?, ?, ?);`,
      [
        userId,
        orderData.fullName,
        orderData.phone,
        orderData.address,
        orderData.note || "",
        orderData.paymentMethod,
        total,
      ]
    );
    const insertId = result[0].insertId;
    return insertId;
  },

  async createOrder(items: CartItem[], total: number, orderData: OrderData, userId: number) {
    const paymentId = await this.createPayment(userId, total, orderData);
    const db = await this.getDb();
    for (const item of items) {
      await db.executeSql(
        `UPDATE cart_items SET payment_id = ? WHERE id = ?;`,
        [paymentId, item.id]
      );
    }
    return paymentId;
  },

  async getOrders(userId?: number) {
    const db = await this.getDb();
    const query = userId
      ? `SELECT * FROM payments WHERE user_id = ? ORDER BY id DESC;`
      : `SELECT * FROM payments ORDER BY id DESC;`;
    const params = userId ? [userId] : [];
    const result = await db.executeSql(query, params);

    const rows = result[0].rows;
    const orders: any[] = [];

    for (let i = 0; i < rows.length; i++) {
      const payment = rows.item(i);
      const itemsResult = await db.executeSql(
        `SELECT cart_items.*, products.name, products.image, products.price
         FROM cart_items 
         JOIN products ON cart_items.product_id = products.id
         WHERE cart_items.payment_id = ?;`,
        [payment.id]
      );
      const itemRows = itemsResult[0].rows;
      const orderItems: CartItem[] = [];
      for (let j = 0; j < itemRows.length; j++) orderItems.push(itemRows.item(j));

      orders.push({ ...payment, items: orderItems });
    }

    return orders;
  },

  async updateItemStatus(itemId: number, newStatus: string) {
    const db = await this.getDb();
    await db.executeSql(`UPDATE cart_items SET status = ? WHERE id = ?;`, [newStatus, itemId]);
    console.log(`Item ${itemId} status updated to ${newStatus}`);
  },

  async updatePaymentStatus(paymentId: number, newStatus: string) {
    const db = await this.getDb();
    // Cập nhật tất cả items của đơn hàng
    await db.executeSql(`UPDATE cart_items SET status = ? WHERE payment_id = ?;`, [
      newStatus,
      paymentId,
    ]);
    console.log(`Payment ${paymentId} items status updated to ${newStatus}`);
  },
};
