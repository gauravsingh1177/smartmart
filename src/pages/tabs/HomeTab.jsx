import { useProducts } from "../../context/ProductsContext";
import { tabCatalogs } from "../../data";
import StorefrontTabPage from "../../components/StorefrontTabPage";
import { mergeCatalogItems } from "../../utils/catalog";

export default function HomeTab({ searchQuery, setPage }) {
  const { products } = useProducts();
  const config = {
    ...tabCatalogs.home,
    items: mergeCatalogItems(
      products.filter((product) => product.cat === "home"),
      tabCatalogs.home.items,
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
