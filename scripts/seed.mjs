// Sets up MongoDB indexes and seeds starter categories.
// Run with: npm run seed (dev DB) or npm run seed:prod (production DB)
import nextEnv from "@next/env";
import { MongoClient } from "mongodb";

// Load .env.development / .env.production the same way Next.js does.
const isDev = process.env.NODE_ENV !== "production";
nextEnv.loadEnvConfig(process.cwd(), isDev);

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not set");

const STARTER_CATEGORIES = [
  {
    name: "Wedding Invitations",
    slug: "wedding-invitations",
    description: "Traditional and modern wedding card designs",
  },
  {
    name: "Engagement & Save the Date",
    slug: "engagement-save-the-date",
    description: "Engagement ceremony and save-the-date cards",
  },
  {
    name: "Birthday & Anniversary",
    slug: "birthday-anniversary",
    description: "Birthday, anniversary and other celebration invites",
  },
  {
    name: "Festival & Religious",
    slug: "festival-religious",
    description: "Housewarming, naming ceremony and religious invites",
  },
];

async function main() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db();

  console.log(`Connected to ${uri.replace(/\/\/[^@]*@/, "//***@")}`);

  await db.collection("categories").createIndex({ slug: 1 }, { unique: true });
  await db.collection("cards").createIndex({ category_id: 1 });
  await db.collection("cards").createIndex({ is_featured: 1 });
  await db
    .collection("otps")
    .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  await db.collection("otps").createIndex({ email: 1 });
  console.log("Indexes created.");

  for (const category of STARTER_CATEGORIES) {
    await db.collection("categories").updateOne(
      { slug: category.slug },
      {
        $setOnInsert: {
          ...category,
          cover_image_url: null,
          created_at: new Date(),
        },
      },
      { upsert: true },
    );
  }
  console.log(`Seeded ${STARTER_CATEGORIES.length} starter categories.`);

  await client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
