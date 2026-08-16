import { useProducts } from "../../context/ProductsContext";
import { tabCatalogs } from "../../data";
import StorefrontTabPage from "../../components/StorefrontTabPage";
import { mergeCatalogItems } from "../../utils/catalog";

export default function FashionTab({ searchQuery, setPage }) {
  const { products } = useProducts();
  const config = {
    ...tabCatalogs.fashion,
    items: mergeCatalogItems(
      products.filter((product) => product.cat === "fashion"),
      tabCatalogs.fashion.items,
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
