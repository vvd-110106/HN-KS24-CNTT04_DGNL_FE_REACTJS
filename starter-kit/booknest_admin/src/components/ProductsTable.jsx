import React from 'react'
import { categoryNames } from '../data/sample';
import Price from '../utils/Price';

export default function PageTableRow({ products }) {
  return (
      <tr className="table-row">
        <td>{products.name}</td>
        <td>{products.sku}</td>
        <td>{categoryNames[products.category]}</td>
        <td>{<Price amount={products.price} />}</td>
        <td>{products.stock}</td>
        <td>{products.status}</td>
        <td>
            <button className = "btn-edit"> Sửa</button>
            <button className = "btn-delete">Xóa</button>
        </td>
    </tr>
  );
}
