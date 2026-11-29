import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import CatalogPage from "./pages/CatalogPage";
import ProductPage from "./pages/ProductPage";
import RecipeListPage from "./pages/RecipeListPage";
import RecipePage from "./pages/RecipePage";
import BusinessPage from "./pages/BusinessPage";
import KazakhHome from "./pages/KazakhHome";
import Seo from "./components/Seo";
import { getPageMetadata } from "./lib/page-metadata";
import { useLocation } from "react-router-dom";

const queryClient = new QueryClient();

function PageSeo() { return <Seo metadata={getPageMetadata(useLocation().pathname)} />; }

export const AppShell = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <PageSeo />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/kk/" element={<KazakhHome />} />
          <Route path="/products/" element={<CatalogPage />} />
          <Route path="/kk/products/" element={<CatalogPage />} />
          <Route path="/products/:slug/" element={<ProductPage />} />
          <Route path="/kk/products/:slug/" element={<ProductPage />} />
          <Route path="/recipes/" element={<RecipeListPage />} />
          <Route path="/kk/recipes/" element={<RecipeListPage />} />
          <Route path="/recipes/:slug/" element={<RecipePage />} />
          <Route path="/kk/recipes/:slug/" element={<RecipePage />} />
          <Route path="/business/" element={<BusinessPage />} />
          <Route path="/kk/business/" element={<BusinessPage />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
    </TooltipProvider>
  </QueryClientProvider>
);

const App = () => <BrowserRouter><AppShell /></BrowserRouter>;

export default App;
