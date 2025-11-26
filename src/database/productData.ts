import { SQLiteDatabase } from "react-native-sqlite-storage";

const productsData: any = [
  {
    name: 'Floral Midi',
    price: 50,
    image: 'https://bizweb.dktcdn.net/100/445/950/files/phoi-do-cung-ao-hoa-tiet.jpg?v=1678329207879',
    category_id: 1,
    description:
      'A charming floral midi dress designed with lightweight fabric that provides comfort and elegance. Its floral pattern brings a soft, romantic feel suitable for spring and summer outings, dates, or weekend strolls. Pair it with sandals or heels for a perfect effortless look.'
  },
  {
    name: 'Vintage Long Dress',
    price: 10,
    image: 'https://i.pinimg.com/originals/11/65/d1/1165d19d84c4bff2f9414662579af7f9.jpg',
    category_id: 2,
    description:
      'This vintage-inspired long dress features a timeless silhouette with carefully crafted seams that enhance feminine elegance. Designed for women who appreciate classic beauty, the dress suits both formal occasions and casual settings, offering a refined yet comfortable appearance.'
  },
  {
    name: 'Puff Sleeve Dress',
    price: 30,
    image: 'https://i.pinimg.com/736x/fe/97/b0/fe97b042090213e75b183cdc0a3d206a.jpg',
    category_id: 2,
    description:
      'Stylish and modern, the puff sleeve dress introduces a trendy youthful aesthetic while maintaining sophistication. Its structured sleeves add visual interest and enhance shoulder shape, making it a great choice for coffee dates, parties, or confident everyday wear.'
  },
  {
    name: 'Denim Skirt',
    price: 60,
    image: 'https://img.kwcdn.com/product/open/401bfada76154d8bb64e80bd01e666f9-goods.jpeg',
    category_id: 3,
    description:
      'A durable and versatile denim skirt made from premium material that offers freedom of movement. Its classic cut makes it easy to pair with t-shirts, shirts, or crop tops, suitable for school, work, or casual street style.'
  },
  {
    name: 'A-Line Denim',
    price: 200,
    image: 'https://i.pinimg.com/736x/ca/80/ac/ca80ac0462096bc38eb2aa0a5e5cd951.jpg',
    category_id: 3,
    description:
      'This high-quality A-line denim skirt is designed to flatter the waistline and elongate the figure. Thoughtfully constructed with reinforced stitching and sturdy fabric, it brings both style and durability for women seeking a confident, dynamic look.'
  },
  {
    name: 'Vintage Tee Dress',
    price: 80,
    image: 'https://img4.dhresource.com/webp/m/0x0/f3/albu/jc/j/10/754925f9-adf8-482f-adb9-4da4ce8b02b1.jpg',
    category_id: 1,
    description:
      'A comfortable t-shirt dress with subtle vintage influences, offering a relaxed silhouette suitable for everyday wear. Its breathable fabric keeps you at ease throughout the day while maintaining a modern casual style without sacrificing personality.'
  },
  {
    name: 'Check Dress',
    price: 55,
    image: 'https://images2.thanhnien.vn/528068263637045248/2024/4/7/anh-3-2-171250288827263311702.jpg',
    category_id: 2,
    description:
      'This youthful check-pattern dress channels playful yet elegant schoolgirl vibes. Its fitted structure highlights body shape while still remaining comfortable, making it perfect for picnics, school events, casual outings, or weekend activities.'
  },
  {
    name: 'Paris Dress',
    price: 100,
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRQesUoom1Q93lSTLE-wlMRhEFe-iiO0Dpo9jx8Ya5a_frLfTEbkuVnHwy23t4Ff-H8ozI&usqp=CAU',
    category_id: 2,
    description:
      'A chic Parisian-inspired dress blending modern elegance with European minimalism. Designed for confident and stylish women, the dress fits well for work, dinner dates, travel, or any moment where you want to leave a lasting impression effortlessly.'
  },
  {
    name: 'Cotton Dress',
    price: 130,
    image: 'https://i.pinimg.com/736x/89/76/31/897631f244c1e5846b3545a2b70c0db4.jpg',
    category_id: 1,
    description:
      'Crafted from soft and breathable high-grade cotton, this dress is ideal for hot and humid weather. Its flowy structure brings comfort without compromising on aesthetics, making it a dependable choice for everyday wear, office outfits, or outdoor gatherings.'
  },
  {
    name: 'High-Waist Shorts',
    price: 90,
    image: 'https://avatars.mds.yandex.net/i?id=0c8bd32ad7d4068b5d997238197fb20706f0bffb-5413570-images-thumbs&n=13',
    category_id: 4,
    description:
      'High-waist shorts designed to enhance body proportions by emphasizing the waistline and lengthening the legs. Their simple yet modern style makes them easy to pair with both casual and dressy tops, suitable for travel, urban fashion, or daily activities.'
  },
  {
    name: 'Pleated Shorts',
    price: 70,
    image: 'https://i.pinimg.com/236x/95/bb/1b/95bb1be9950f8f6aad0f2ab1134ba6b5.jpg',
    category_id: 4,
    description:
      'Elegant pleated shorts designed with a refined silhouette that offers both comfort and sophistication. Perfect for office outfits, café meet-ups, or weekend shopping trips, they help create outfits that are polished yet relaxed.'
  },
];

export const createProductTable = async (db: SQLiteDatabase) => {
  await db.executeSql('DROP TABLE IF EXISTS products;');
  await db.executeSql(
    `CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price DOUBLE NOT NULL,
        image TEXT NOT NULL,
        category_id INTEGER,
        description TEXT,
        FOREIGN KEY(category_id) REFERENCES categories(id)
    );`
  );
  console.log("Product table created or exists already");
}

export const insertSampleProducts = async (db: SQLiteDatabase) => {
  await db.executeSql('DELETE FROM products;');

  for (const element of productsData) {
    await db.executeSql(
      'INSERT INTO products (name, price, image, category_id, description) VALUES (?, ?, ?, ?, ?)',
      [element.name, element.price, element.image, element.category_id, element.description]
    );
  }

  console.log("Sample products inserted");
}
