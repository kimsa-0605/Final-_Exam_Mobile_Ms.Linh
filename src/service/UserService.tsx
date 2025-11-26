import { getDbConnection } from "../database/dbService";

export type User = {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  avatar?: string;
  password?: string;
};

export const getUserByEmail = async (email: string): Promise<User | null> => {
  const db = await getDbConnection();
  const results = await db.executeSql("SELECT * FROM users WHERE email = ?;", [email]);
  
  if (results[0].rows.length > 0) {
    return results[0].rows.item(0);
  } else {
    return null;
  }
};

export const createUser = async (user: {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  avatar?: string;
  password: string;
}): Promise<void> => {
  const db = await getDbConnection();
  await db.executeSql(
    "INSERT INTO users (name, email, phone, address, avatar, password) VALUES (?, ?, ?, ?, ?, ?);",
    [user.name, user.email, user.phone || "", user.address || "", user.avatar || "", user.password]
  );
};

export const getAllUsers = async (): Promise<User[]> => {
  const db = await getDbConnection();
  const results = await db.executeSql("SELECT * FROM users;");
  const users: User[] = [];

  results.forEach(result => {
    for (let i = 0; i < result.rows.length; i++) {
      users.push(result.rows.item(i));
    }
  });

  return users;
};

export const getUserById = async (id: number): Promise<User | null> => {
  const db = await getDbConnection();
  const results = await db.executeSql("SELECT * FROM users WHERE id = ?;", [id]);

  if (results[0].rows.length > 0) {
    return results[0].rows.item(0);
  } else {
    return null;
  }
};

export const loginUser = async (email: string, password: string): Promise<User | null> => {
  const db = await getDbConnection();
  const results = await db.executeSql(
    "SELECT * FROM users WHERE email = ? AND password = ?;",
    [email, password]
  );

  if (results[0].rows.length > 0) {
    return results[0].rows.item(0);
  } else {
    return null;
  }
};
