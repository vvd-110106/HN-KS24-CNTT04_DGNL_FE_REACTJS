import { categoryNames } from '../data/sample.js';
import { formatPrice } from '../utils/formatPrice.jsx';

export default function ProductRow({ product, onEdit, onDelete }) {
  const isActive = product.status === 'active';

  return (
    <tr data-testid="product-row">
      <td data-label="Tên"><span className="cell-value">{product.name}</span></td>
      <td data-label="SKU"><span className="cell-value">{product.sku}</span></td>
      <td data-label="Danh mục"><span className="cell-value">{categoryNames[product.category]}</span></td>
      <td data-label="Giá"><span className="cell-value">{formatPrice(product.price)}</span></td>
      <td data-label="Tồn kho">
        <span className={product.stock === 0 ? 'cell-value out-of-stock' : 'cell-value'}>
          {product.stock === 0 ? 'Hết sách' : product.stock}
        </span>
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={isActive ? 'badge badge-active' : 'badge badge-inactive'}
        >
          {isActive ? 'Đang phát hành' : 'Ngừng phát hành'}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="row-actions">
          <button type="button" className="btn" data-testid="edit-button" onClick={() => onEdit?.(product)}>Sửa</button>
          <button type="button" className="btn btn-danger" data-testid="delete-button" onClick={() => onDelete?.(product)}>Xoá</button>
        </div>
      </td>
    </tr>
  );
}