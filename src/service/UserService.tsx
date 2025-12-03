import { getDbConnection } from "../database/dbService";

export type User = {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  avatar?: string;
  role?: string;      // 👈 Thêm role
  password?: string;  // Không show ra UI
};

/** ===============================
 *  GET USER BY EMAIL
 *  =============================== */
export const getUserByEmail = async (email: string): Promise<User | null> => {
  const db = await getDbConnection();
  const results = await db.executeSql(
    "SELECT id, name, email, phone, address, avatar, role FROM users WHERE email = ?;",
    [email]
  );

  if (results[0].rows.length > 0) {
    return results[0].rows.item(0);
  } else {
    return null;
  }
};

/** ===============================
 *  CREATE USER
 *  =============================== */
export const createUser = async (user: {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  avatar?: string;
  password: string;
  role?: string;
}): Promise<void> => {
  const db = await getDbConnection();
  await db.executeSql(
    `INSERT INTO users (name, email, phone, address, avatar, password, role)
     VALUES (?, ?, ?, ?, ?, ?, ?);`,
    [
      user.name,
      user.email,
      user.phone || "",
      user.address || "",
      user.avatar || "",
      user.password,
      user.role || "user", // 👈 mặc định user
    ]
  );
};

/** ===============================
 *  GET ALL USERS (ẩn password)
 *  =============================== */
export const getAllUsers = async (): Promise<User[]> => {
  const db = await getDbConnection();
  const results = await db.executeSql(
    `SELECT id, name, email, phone, address, avatar, role FROM users;`
  );

  const users: User[] = [];
  results.forEach((result) => {
    for (let i = 0; i < result.rows.length; i++) {
      users.push(result.rows.item(i));
    }
  });

  return users;
};

/** ===============================
 *  GET USER BY ID
 *  =============================== */
export const getUserById = async (id: number): Promise<User | null> => {
  const db = await getDbConnection();
  const results = await db.executeSql(
    `SELECT id, name, email, phone, address, avatar, role FROM users WHERE id = ?;`,
    [id]
  );

  if (results[0].rows.length > 0) {
    return results[0].rows.item(0);
  } else {
    return null;
  }
};

/** ===============================
 *  LOGIN USER (có trả role, không trả password)
 *  =============================== */
export const loginUser = async (
  email: string,
  password: string
): Promise<User | null> => {
  const db = await getDbConnection();
  const results = await db.executeSql(
    `SELECT id, name, email, phone, address, avatar, role
     FROM users WHERE email = ? AND password = ?;`,
    [email, password]
  );

  if (results[0].rows.length > 0) {
    return results[0].rows.item(0);
  } else {
    return null;
  }
};

/** ===============================
 *  UPDATE USER 
 *  (cho phép update role, không bắt buộc đổi password)
 *  =============================== */
export const updateUser = async (
  id: number,
  data: {
    name: string;
    phone: string;
    address: string;
    avatar: string;
    role?: string;
    password?: string;  // password optional
  }
): Promise<void> => {
  if (!data.name || !data.phone || !data.address) {
    throw new Error("Không được để trống dữ liệu");
  }

  const db = await getDbConnection();

  // 🧠 Build query động (nếu không đổi password thì không update)
  const fields: string[] = [
    "name = ?",
    "phone = ?",
    "address = ?",
    "avatar = ?",
    "role = ?",
  ];
  const values: any[] = [
    data.name,
    data.phone,
    data.address,
    data.avatar,
    data.role || "user",
  ];

  if (data.password) {
    fields.push("password = ?");
    values.push(data.password);
  }

  values.push(id);

  await db.executeSql(
    `
      UPDATE users 
      SET ${fields.join(", ")}
      WHERE id = ?;
    `,
    values
  );
};
