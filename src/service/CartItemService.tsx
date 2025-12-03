import SQLite, { SQLiteDatabase } from "react-native-sqlite-storage";
SQLite.enablePromise(true);

export type CartItem = {
  id: number;
  product_id: number;
  quantity: number;
  price: number;
  image?: string;
  name?: string;
  status?: string;
  payment_id?: number;
};

export const CartItemService = {
  async getCart(userId: number) {
    const db = await SQLite.openDatabase({ name: "clothing_app.db" });
    const result = await db.executeSql(
      `SELECT cart_items.id, products.name, products.image, products.price, cart_items.quantity, cart_items.status
       FROM cart_items
       JOIN products ON cart_items.product_id = products.id
       WHERE cart_items.user_id = ? AND cart_items.status = 'pending'`,
      [userId]
    );

    const rows = result[0].rows;
    const items: CartItem[] = [];
    for (let i = 0; i < rows.length; i++) items.push(rows.item(i));
    return items;
  },

  async increaseQty(cartId: number) {
    const db = await SQLite.openDatabase({ name: "clothing_app.db" });
    return db.executeSql(`UPDATE cart_items SET quantity = quantity + 1 WHERE id = ?`, [cartId]);
  },

  async decreaseQty(cartId: number) {
    const db = await SQLite.openDatabase({ name: "clothing_app.db" });
    return db.executeSql(
      `UPDATE cart_items SET quantity = CASE WHEN quantity > 1 THEN quantity - 1 ELSE 1 END WHERE id = ?`,
      [cartId]
    );
  },

  async deleteItem(cartId: number) {
    const db = await SQLite.openDatabase({ name: "clothing_app.db" });
    return db.executeSql(`DELETE FROM cart_items WHERE id = ?`, [cartId]);
  },

  async addToCart(userId: number, productId: number, quantity: number = 1) {
    const db = await SQLite.openDatabase({ name: "clothing_app.db" });
    const check = await db.executeSql(
      `SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ?`,
      [userId, productId]
    );

    const rows = check[0].rows;
    if (rows.length > 0) {
      const cartId = rows.item(0).id;
      await db.executeSql(`UPDATE cart_items SET quantity = quantity + ? WHERE id = ?`, [quantity, cartId]);
    } else {
      await db.executeSql(
        `INSERT INTO cart_items (user_id, product_id, quantity, status) VALUES (?, ?, ?, ?)`,
        [userId, productId, quantity, "pending"]
      );
    }
  },

  async createOrder(userId: number, paymentId: number) {
    const db: SQLiteDatabase = await SQLite.openDatabase({ name: "clothing_app.db" });

    const result = await db.executeSql(
      `SELECT * FROM cart_items WHERE user_id = ? AND status = 'pending'`,
      [userId]
    );

    const rows = result[0].rows;
    const items: CartItem[] = [];
    for (let i = 0; i < rows.length; i++) items.push(rows.item(i));

    if (items.length === 0) return { success: false, message: "No pending items" };

    // Cập nhật status = 'shipping' và thêm payment_id
    await db.executeSql(
      `UPDATE cart_items 
       SET status = 'shipping', payment_id = ? 
       WHERE user_id = ? AND status = 'pending'`,
      [paymentId, userId]
    );

    return { success: true, paymentId, items };
  },
};
