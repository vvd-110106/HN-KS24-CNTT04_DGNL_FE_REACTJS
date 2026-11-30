import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';

const PAGE_SIZE = 8;

function readPage(value) {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export default function PageHeader() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [listError, setListError] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState('');
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const lastQuery = useRef(searchParams.get('q') || '');
  const queryChangedAt = useRef(0);

  const params = {
    q: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    status: searchParams.get('status') || '',
    page: readPage(searchParams.get('page')),
    limit: PAGE_SIZE,
  };
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  useEffect(() => {
    if (lastQuery.current !== params.q) {
      lastQuery.current = params.q;
      queryChangedAt.current = Date.now();
    }

    setLoading(true);
    setError('');
    const delay = queryChangedAt.current === 0
      ? 0
      : Math.max(0, 500 - (Date.now() - queryChangedAt.current));

    const timer = window.setTimeout(async () => {
      try {
        const response = await api.get('/products', { params });
        setData(response.data.data);
        setTotal(response.data.total);
      } catch (requestError) {
        setError(requestError.response?.data?.message || requestError.message);
      } finally {
        setLoading(false);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [params.q, params.category, params.status, params.page, params.limit, reloadKey]);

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
  }, []);

  useEffect(() => {
    if (location.state?.toast) {
      setToast(location.state.toast);
      navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
    }
  }, [location.pathname, location.search, location.state, navigate]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!loading && !error && total > 0 && params.page > totalPages) {
      updateParams({ page: String(totalPages) }, true);
    }
  }, [loading, error, total, totalPages, params.page]);

  function updateParams(changes, replace = false) {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    setSearchParams(next, { replace });
  }

  function updateFilter(key, value) {
    updateParams({ [key]: value, page: null }, key === 'q');
  }

  async function confirmDelete() {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    setListError('');
    try {
      await api.delete(`/products/${pendingDelete.id}`);
      setPendingDelete(null);
      setToast('Đã xóa sản phẩm');
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      setListError(requestError.response?.data?.message || requestError.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          className="btn-add"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      <div className="filters">
        <input
          type="search"
          data-testid="search-input"
          aria-label="Tìm kiếm theo tên hoặc SKU"
          placeholder="Tìm theo tên hoặc SKU"
          value={params.q}
          onChange={(event) => updateFilter('q', event.target.value)}
        />
        <select
          data-testid="category-filter"
          aria-label="Lọc theo danh mục"
          value={params.category}
          onChange={(event) => updateFilter('category', event.target.value)}
        >
          <option value="">Tất cả</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
        <select
          data-testid="status-filter"
          aria-label="Lọc theo trạng thái"
          value={params.status}
          onChange={(event) => updateFilter('status', event.target.value)}
        >
          <option value="">Tất cả</option>
          <option value="active">Đang phát hành</option>
          <option value="inactive">Ngừng phát hành</option>
        </select>
      </div>

      {categoryError && (
        <div className="error-message" role="alert">
          Không tải được danh mục: {categoryError}
        </div>
      )}
      {listError && !pendingDelete && <div className="error-message" role="alert">{listError}</div>}
      {error && (
        <div className="error-message" data-testid="error-message" role="alert">
          {error}
          <button type="button" data-testid="retry-button" onClick={() => setReloadKey((key) => key + 1)}>
            Thử lại
          </button>
        </div>
      )}
      {loading && <div className="loading-state" role="status">Đang tải sản phẩm...</div>}
      {!loading && !error && data.length === 0 && (
        <div className="empty-state" data-testid="empty-state">Không có sản phẩm nào.</div>
      )}
      {!loading && !error && data.length > 0 && (
        <ProductTable
          products={data}
          onEdit={(product) => navigate(`/products/${product.id}/edit`)}
          onDelete={setPendingDelete}
        />
      )}

      <nav className="pagination" aria-label="Phân trang sản phẩm">
        <button
          type="button"
          data-testid="page-prev"
          disabled={params.page <= 1 || loading}
          onClick={() => updateParams({ page: String(params.page - 1) })}
        >
          Trước
        </button>
        <span data-testid="page-current">{params.page} / {totalPages}</span>
        <button
          type="button"
          data-testid="page-next"
          disabled={params.page >= totalPages || loading}
          onClick={() => updateParams({ page: String(params.page + 1) })}
        >
          Sau
        </button>
      </nav>

      {toast && <div className="toast" role="status">{toast}</div>}

      {pendingDelete && (
        <div className="dialog-backdrop">
          <section
            className="confirm-dialog"
            data-testid="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
          >
            <h2 id="confirm-title">Xóa sản phẩm?</h2>
            <p>Bạn có chắc muốn xóa “{pendingDelete.name}” không?</p>
            {listError && <div className="field-error" role="alert">{listError}</div>}
            <div className="form-actions">
              <button
                type="button"
                className="btn"
                data-testid="confirm-no"
                disabled={deleting}
                onClick={() => {
                  setPendingDelete(null);
                  setListError('');
                }}
              >
                Hủy
              </button>
              <button
                type="button"
                className="btn btn-danger"
                data-testid="confirm-yes"
                disabled={deleting}
                onClick={confirmDelete}
              >
                {deleting ? 'Đang xóa...' : 'Đồng ý'}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
