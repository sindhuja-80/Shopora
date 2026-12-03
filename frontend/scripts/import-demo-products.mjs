import { readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const help = process.argv.includes("--help");
const sourceRoot =
  process.env.SHOPORA_ARCHIVE_PRODUCTS ??
  path.join(os.homedir(), "Downloads", "archive", "ecommerce products");
const apiBaseUrl = (
  process.env.REACT_APP_API_BASE_URL ?? "http://localhost:8080"
).replace(/\/+$/, "");
const cloudName = process.env.CLOUDINARY_CLOUD_NAME ?? "djb6wi76j";
const uploadPreset =
  process.env.CLOUDINARY_UPLOAD_PRESET ?? "shopora_products";

const products = [
  {
    folder: "jeans",
    image: "jeans.jpg",
    title: "Archive Demo Jeans",
    description: "Demo jeans product imported from the local image archive.",
    category: "women",
    category2: "women_western_wear",
    category3: "women_jeans",
    mrpPrice: 2499,
    sellingPrice: 1499,
    quantity: 20,
    color: "Blue",
    sizes: "S,M,L,XL",
  },
  {
    folder: "tshirt",
    image: "tshirt.jpg",
    title: "Archive Demo T-Shirt",
    description: "Demo t-shirt product imported from the local image archive.",
    category: "men",
    category2: "men_topwere",
    category3: "men_t_shirts",
    mrpPrice: 1299,
    sellingPrice: 799,
    quantity: 30,
    color: "White",
    sizes: "S,M,L,XL",
  },
  {
    folder: "sofa",
    image: "sofa.jpg",
    title: "Archive Demo Sofa",
    description: "Demo sofa product imported from the local image archive.",
    category: "home_furniture",
    category2: "home_furniture_living",
    category3: "home_sofas_and_sectionals",
    mrpPrice: 49999,
    sellingPrice: 39999,
    quantity: 5,
    color: "Blue",
    sizes: "",
  },
  {
    folder: "tv",
    image: "tv.jpg",
    title: "Archive Demo Television",
    description: "Demo television product imported from the local image archive.",
    category: "electronics",
    category2: "electronics_tvs_and_appliances",
    category3: "electronics_televisions",
    mrpPrice: 34999,
    sellingPrice: 29999,
    quantity: 8,
    color: "Black",
    sizes: "",
  },
];

if (help) {
  console.log(
    "Set SHOPORA_SELLER_TOKEN, then run node scripts/import-demo-products.mjs. " +
      "Optional: SHOPORA_ARCHIVE_PRODUCTS, REACT_APP_API_BASE_URL, " +
    "CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET."
  );
  process.exit(0);
}

const token = process.env.SHOPORA_SELLER_TOKEN;
if (!token) {
  throw new Error("Set SHOPORA_SELLER_TOKEN to a signed-in seller access token.");
}

const headers = { Authorization: `Bearer ${token}`, Accept: "application/json" };
const existingResponse = await fetch(`${apiBaseUrl}/sellers/products`, {
  headers,
  signal: AbortSignal.timeout(15000),
});
if (!existingResponse.ok) {
  throw new Error(
    `Could not load seller products (${existingResponse.status}). Check the backend and seller token.`
  );
}
const existingProducts = await existingResponse.json();
if (!Array.isArray(existingProducts)) {
  throw new Error("The seller products endpoint returned an unexpected response.");
}

for (const product of products) {
  if (existingProducts.some((existing) => existing.title === product.title)) {
    console.log(`Skipped existing product: ${product.title}`);
    continue;
  }

  const image = await readFile(path.join(sourceRoot, product.folder, "1.jpg"));
  const imageForm = new FormData();
  imageForm.append("file", new Blob([image], { type: "image/jpeg" }), product.image);
  imageForm.append("upload_preset", uploadPreset);

  const imageResponse = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: imageForm,
      signal: AbortSignal.timeout(30000),
    }
  );
  const imageResult = await imageResponse.json();
  const imageUrl =
    imageResult && typeof imageResult.secure_url === "string"
      ? imageResult.secure_url
      : undefined;
  if (!imageResponse.ok || !imageUrl?.startsWith("https://")) {
    throw new Error(
      `Could not upload ${product.image}: ${
        imageResult?.error?.message ??
        `Cloudinary returned ${imageResponse.status} or an invalid image URL.`
      }`
    );
  }

  const response = await fetch(`${apiBaseUrl}/sellers/products`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      title: product.title,
      description: product.description,
      category: product.category,
      category2: product.category2,
      category3: product.category3,
      mrpPrice: product.mrpPrice,
      sellingPrice: product.sellingPrice,
      quantity: product.quantity,
      color: product.color,
      sizes: product.sizes,
      images: [imageUrl],
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    const responseBody = await response.text();
    throw new Error(
      `Could not create ${product.title} (${response.status}): ${responseBody.slice(0, 500)}`
    );
  }
  console.log(`Added ${product.title}`);
}
