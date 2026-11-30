// HOAN_THIEN: dựng bố cục trang và khai báo các route theo đề (Mục 4.1, 4.2, 4.3).

import { Route, Routes } from "react-router-dom";
import PageHeader from "./pages/PageHeader";

// Xoá đoạn return bên dưới khi bắt đầu làm bài.
export default function App() {
  return (
    <>
    <div className="header">
      <h1>BookNest Admin</h1>
    </div>
    <main>
      <Routes>
        <Route path="/" element= {<Navigation to = "/products" />}></Route>
        <Route path="/products" element={<PageHeader/>}></Route>
      </Routes>
    </main>
    </>
  );
}
