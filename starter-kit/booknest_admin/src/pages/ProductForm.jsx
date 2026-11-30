import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';

const initialForm = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

function validate(values) {
  const errors = {};
  const name = values.name.trim();

  if (name.length < 3 || name.length > 100) {
    errors.name = 'Tên sản phẩm phải dài từ 3 đến 100 ký tự.';
  }
  if (!/^[A-Z]{2}-\d{5}$/.test(values.sku)) {
    errors.sku = 'SKU phải có dạng AB-12345, gồm 2 chữ in hoa và 5 chữ số.';
  }
  if (!values.category) {
    errors.category = 'Vui lòng chọn danh mục.';
  }
  if (values.price === '' || !Number.isFinite(Number(values.price)) || Number(values.price) <= 0) {
    errors.price = 'Giá phải là số lớn hơn 0.';
  }
  if (values.stock === '' || !Number.isInteger(Number(values.stock)) || Number(values.stock) < 0) {
    errors.stock = 'Tồn kho phải là số nguyên không âm.';
  }

  return errors;
}

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loadingProduct, setLoadingProduct] = useState(Boolean(id));
  const [categoryError, setCategoryError] = useState('');
  const [categoryRetry, setCategoryRetry] = useState(0);
  const [saving, setSaving] = useState(false);
  const submitting = useRef(false);

  useEffect(() => {
    let active = true;
    api.get('/categories')
      .then((response) => {
        if (active) {
          setCategories(response.data);
          setCategoryError('');
        }
      })
      .catch((requestError) => {
        if (active) {
          setCategoryError(requestError.response?.data?.message || requestError.message);
        }
      });
    return () => {
      active = false;
    };
  }, [categoryRetry]);

  useEffect(() => {
    let active = true;
    if (id) {
      setLoadingProduct(true);
      api.get(`/products/${id}`)
        .then((response) => {
          if (!active) return;
          const product = response.data;
          setForm({
            name: product.name ?? '',
            sku: product.sku ?? '',
            category: product.category ?? '',
            price: String(product.price ?? ''),
            stock: String(product.stock ?? ''),
            status: product.status ?? 'active',
          });
          setFormError('');
        })
        .catch((requestError) => {
          if (active) {
            setFormError(
              requestError.response?.status === 404
                ? 'Không tìm thấy sản phẩm'
                : requestError.response?.data?.message || requestError.message,
            );
          }
        })
        .finally(() => {
          if (active) setLoadingProduct(false);
        });
    } else {
      setForm(initialForm);
      setLoadingProduct(false);
    }

    return () => {
      active = false;
    };
  }, [id]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setFormError('');
  }

  async function submit(event) {
    event.preventDefault();
    if (submitting.current || loadingProduct) return;

    const validationErrors = validate(form);
    setErrors(validationErrors);
    setFormError('');
    if (Object.keys(validationErrors).length > 0) return;

    submitting.current = true;
    setSaving(true);
    const body = {
      ...form,
      name: form.name.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
    };

    try {
      if (id) await api.put(`/products/${id}`, body);
      else await api.post('/products', body);
      navigate('/products', {
        state: { toast: id ? 'Đã cập nhật sản phẩm' : 'Đã thêm sản phẩm' },
      });
    } catch (requestError) {
      if (requestError.response?.status === 404 && id) {
        setFormError('Không tìm thấy sản phẩm');
      } else if (requestError.response?.status === 409) {
        setErrors((current) => ({
          ...current,
          sku: requestError.response.data?.message || 'SKU đã tồn tại.',
        }));
      } else {
        const field = requestError.response?.data?.field;
        const message = requestError.response?.data?.message || requestError.message;
        if (field && ['name', 'sku', 'category', 'price', 'stock', 'status'].includes(field)) {
          setErrors((current) => ({ ...current, [field]: message }));
        } else {
          setFormError(message);
        }
      }
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  }

  if (loadingProduct) {
    return <div className="loading-state" role="status">Đang tải sản phẩm...</div>;
  }

  return (
    <section className="form-page">
      <h1>{id ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
      {formError && <div className="error-message" data-testid="error-message" role="alert">{formError}</div>}
      {categoryError && (
        <div className="error-message" role="alert">
          Không tải được danh mục: {categoryError}
          <button type="button" className="btn" onClick={() => setCategoryRetry((retry) => retry + 1)}>Thử lại</button>
        </div>
      )}
      {formError === 'Không tìm thấy sản phẩm' ? (
        <button type="button" className="btn" onClick={() => navigate('/products')}>Quay lại danh sách</button>
      ) : (
        <form className="product-form" data-testid="product-form" onSubmit={submit} noValidate>
          <label htmlFor="product-name">Tên sản phẩm</label>
          <input
            id="product-name"
            name="name"
            value={form.name}
            onChange={updateField}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'field-error-name' : undefined}
          />
          {errors.name && <span className="field-error" id="field-error-name" data-testid="field-error-name">{errors.name}</span>}

          <label htmlFor="product-sku">SKU</label>
          <input
            id="product-sku"
            name="sku"
            value={form.sku}
            onChange={updateField}
            aria-invalid={Boolean(errors.sku)}
            aria-describedby={errors.sku ? 'field-error-sku' : undefined}
          />
          {errors.sku && <span className="field-error" id="field-error-sku" data-testid="field-error-sku">{errors.sku}</span>}

          <label htmlFor="product-category">Danh mục</label>
          <select
            id="product-category"
            name="category"
            value={form.category}
            onChange={updateField}
            aria-invalid={Boolean(errors.category)}
            aria-describedby={errors.category ? 'field-error-category' : undefined}
          >
            <option value="">Chọn danh mục</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
          {errors.category && <span className="field-error" id="field-error-category" data-testid="field-error-category">{errors.category}</span>}

          <label htmlFor="product-price">Giá</label>
          <input
            id="product-price"
            name="price"
            type="number"
            step="any"
            value={form.price}
            onChange={updateField}
            aria-invalid={Boolean(errors.price)}
            aria-describedby={errors.price ? 'field-error-price' : undefined}
          />
          {errors.price && <span className="field-error" id="field-error-price" data-testid="field-error-price">{errors.price}</span>}

          <label htmlFor="product-stock">Tồn kho</label>
          <input
            id="product-stock"
            name="stock"
            type="number"
            step="1"
            value={form.stock}
            onChange={updateField}
            aria-invalid={Boolean(errors.stock)}
            aria-describedby={errors.stock ? 'field-error-stock' : undefined}
          />
          {errors.stock && <span className="field-error" id="field-error-stock" data-testid="field-error-stock">{errors.stock}</span>}

          <label htmlFor="product-status">Trạng thái</label>
          <select id="product-status" name="status" value={form.status} onChange={updateField}>
            <option value="active">Đang phát hành</option>
            <option value="inactive">Ngừng phát hành</option>
          </select>

          <div className="form-actions">
            <button type="button" className="btn" onClick={() => navigate('/products')}>Hủy</button>
            <button
              type="submit"
              className="btn-add"
              data-testid="submit-button"
              disabled={saving || loadingProduct}
            >
              {saving ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
