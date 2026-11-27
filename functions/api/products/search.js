export async function onRequest({ request }) {
  const url = new URL(request.url);
  const query = url.searchParams.get("q");

  if (!query || query.trim().length < 2) {
    return Response.json({
      success: false,
      message: "Введи название продукта"
    }, { status: 400 });
  }

  const params = new URLSearchParams({
    search_terms: query.trim(),
    search_simple: "1",
    action: "process",
    json: "1",
    page_size: "5",
    fields: "code,product_name,brands,quantity,nutriments,countries_tags"
  });

  try {
    const response = await fetch(
      `https://world.openfoodfacts.org/cgi/search.pl?${params}`,
      {
        headers: {
          "User-Agent": "MoiaLegkost/0.1"
        }
      }
    );

    if (!response.ok) {
      throw new Error("Open Food Facts недоступен");
    }

    const data = await response.json();

    return Response.json({
      success: true,
      count: data.count || 0,
      products: (data.products || []).map(product => ({
        barcode: product.code,
        name: product.product_name,
        brand: product.brands,
        quantity: product.quantity,
        calories: product.nutriments?.["energy-kcal_100g"],
        protein: product.nutriments?.proteins_100g,
        fat: product.nutriments?.fat_100g,
        carbs: product.nutriments?.carbohydrates_100g,
        source: "Open Food Facts"
      }))
    });
  } catch (error) {
    return Response.json({
      success: false,
      message: "Не удалось получить данные о продуктах"
    }, { status: 502 });
  }
}
