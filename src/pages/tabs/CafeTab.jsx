import { useProducts } from "../../context/ProductsContext";
import { tabCatalogs } from "../../data";
import StorefrontTabPage from "../../components/StorefrontTabPage";
import { matchesCategoryAliases, mergeCatalogItems } from "../../utils/catalog";

export default function CafeTab({ searchQuery, setPage }) {
  const { products } = useProducts();
  const config = {
    ...tabCatalogs.cafe,
    items: mergeCatalogItems(
      products.filter((product) =>
        matchesCategoryAliases(product, ["cafe", "beverages", "breakfast"]),
      ),
      tabCatalogs.cafe.items,
    ),
  };

  return (
    <StorefrontTabPage
      config={config}
      searchQuery={searchQuery}
      onBack={() => setPage?.("home")}
    />
  );
}
