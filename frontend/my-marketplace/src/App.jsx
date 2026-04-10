import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProductFeed from './pages/ProductFeed';
import ProductPage from './pages/ProductPage';
import CatalogPage from './pages/CatalogPage';
import CartPage from './pages/CartPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout><ProductFeed /></Layout>} />
        <Route path="/catalog" element={<Layout><CatalogPage /></Layout>} />
        <Route path="/product/:id" element={<Layout><ProductPage /></Layout>} />
        <Route path="/cart" element={<Layout><CartPage /></Layout>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
