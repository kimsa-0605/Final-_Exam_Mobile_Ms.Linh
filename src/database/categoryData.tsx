import { SQLiteDatabase } from "react-native-sqlite-storage";

const sampleCategories = [
  { name: "Vintage Tee Dress" },
  { name: "Retro Long Dress" },
  { name: "Vintage Skirts" },
  { name: "Vintage Shorts" }
];

export const createCategoryTable = async (db: SQLiteDatabase) => {
  console.log("Creating table categories...");
  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    );
  `);
};

export const insertSampleCategories = async (db: SQLiteDatabase) => {
  console.log("Checking category table...");

  const results = await db.executeSql("SELECT COUNT(*) as count FROM categories;");
  const count = results[0].rows.item(0).count;

  if (count > 0) {
    console.log("Categories already exist → Skip inserting sample data.");
    return;
  }

  console.log("Inserting sample categories...");
  for (const element of sampleCategories) {
    await db.executeSql(
      "INSERT INTO categories (name) VALUES (?)",
      [element.name]
    );
  }

  console.log("Sample categories inserted 🚀");
};