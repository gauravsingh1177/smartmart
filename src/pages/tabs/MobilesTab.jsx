import { useProducts } from "../../context/ProductsContext";
import { tabCatalogs } from "../../data";
import StorefrontTabPage from "../../components/StorefrontTabPage";
import { mergeCatalogItems } from "../../utils/catalog";

export default function MobilesTab({ searchQuery, setPage }) {
  const { products } = useProducts();
  const config = {
    ...tabCatalogs.mobiles,
    items: mergeCatalogItems(
      products.filter((product) => product.cat === "mobiles"),
      tabCatalogs.mobiles.items,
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
