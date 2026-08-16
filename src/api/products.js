export async function getProducts() {
  const response = await fetch("/api/products");
  if (!response.ok) {
    throw new Error(`Unable to fetch products: ${response.status}`);
  }
  return response.json();
}
