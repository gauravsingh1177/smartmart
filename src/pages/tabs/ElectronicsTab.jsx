import { useProducts } from "../../context/ProductsContext";
import { tabCatalogs } from "../../data";
import StorefrontTabPage from "../../components/StorefrontTabPage";
import { mergeCatalogItems } from "../../utils/catalog";

export default function ElectronicsTab({ searchQuery, setPage }) {
  const { products } = useProducts();
  const config = {
    ...tabCatalogs.electronics,
    items: mergeCatalogItems(
      products.filter((product) => product.cat === "electronics"),
      tabCatalogs.electronics.items,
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
