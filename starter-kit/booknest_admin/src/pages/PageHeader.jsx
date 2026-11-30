import React from 'react'
import ProductsTable from '../components/ProductsTable';
import { products } from '../data/sample';

export default function PageHeader() {
  return (
    <>
    <div className= "page-header">
        <h2>Sản phẩm</h2>
        <button type= "button" className="btn-add">Thêm sản phẩm</button>
    </div>
    {/* <ProductsTable products = {products}/> */}
    
    </>
  );
}
