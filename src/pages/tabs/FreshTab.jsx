import { useProducts } from "../../context/ProductsContext";
import { tabCatalogs } from "../../data";
import StorefrontTabPage from "../../components/StorefrontTabPage";
import { mergeCatalogItems } from "../../utils/catalog";

export default function FreshTab({ searchQuery, setPage }) {
  const { products } = useProducts();
  const config = {
    ...tabCatalogs.fresh,
    items: mergeCatalogItems(
      products.filter((product) => ["fruits", "dairy", "meat"].includes(product.cat)),
      tabCatalogs.fresh.items,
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
