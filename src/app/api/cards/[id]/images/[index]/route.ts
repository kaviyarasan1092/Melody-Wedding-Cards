import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";

const DATA_URI = /^data:(image\/[a-z0-9.+-]+);base64,(.*)$/i;

/** Serves one card image (stored as a data URI in MongoDB) as a real file. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; index: string }> },
) {
  const { id, index } = await params;
  const n = Number(index);
  if (!ObjectId.isValid(id) || !Number.isInteger(n) || n < 0) {
    return new Response("Not found", { status: 404 });
  }

  const db = await getDb();
  const doc = await db
    .collection("cards")
    .findOne({ _id: new ObjectId(id) }, { projection: { images: { $slice: [n, 1] } } });

  const match = DATA_URI.exec(doc?.images?.[0] ?? "");
  if (!match) return new Response("Not found", { status: 404 });

  return new Response(Buffer.from(match[2], "base64"), {
    headers: {
      "Content-Type": match[1],
      // URLs carry a ?v= version that changes on edit, so they never go stale.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      // If an SVG is opened directly, it can't run scripts or load anything.
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox",
    },
  });
}
