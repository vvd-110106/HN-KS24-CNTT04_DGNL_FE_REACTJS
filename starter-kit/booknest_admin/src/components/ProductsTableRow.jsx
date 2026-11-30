import React from 'react'
import ProductsTableRow from './ProductsTableRow';
import { sampleProducts } from '../data/sample';

export default function PageTable(products) {
  return (
    <div className="pageTable">
      <table className="table">
        <thead className="table-header">
          <tr className="table-row">
            <th>Tên sản phẩm</th>
            <th>SKU</th>
            <th>Loại</th>
            <th>Giá</th>
            <th>Số lượng</th>
            <th>Trạng thái</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody className="table-body">
          {products.map((product) => (
            <ProductsTableRow key={product.id} products={product} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
