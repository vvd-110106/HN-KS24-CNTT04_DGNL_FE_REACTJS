// HOAN_THIEN: dựng bố cục trang và khai báo các route theo đề (Mục 4.1, 4.2, 4.3).

import { Navigate,Route, Routes } from "react-router-dom";
import PageHeader from "./pages/PageHeader";
import ProductForm from "./pages/ProductForm";

// Xoá đoạn return bên dưới khi bắt đầu làm bài.
export default function App() {
  return (
    <>
      <header className="header">BookNest Admin</header>
      <main className="main">
        <Routes>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route path="/products" element={<PageHeader />} />
          <Route path="/products/new" element={<ProductForm />} />
          <Route path="/products/:id/edit" element={<ProductForm />} />
          <Route path="*" element={<Navigate to="/products" replace />} />
        </Routes>
      </main>
    </>
  );
}
