
import { useState, useEffect } from 'react'
import {
  Routes,
  Route,
  Link,
  Navigate,
  useParams,
  useNavigate
} from 'react-router-dom'
import './App.css'

// Страница со списком товаров
function ProductsPage() {
  const [products, setProducts] = useState([])
  const [limit, setLimit] = useState(8)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true)
      setError('')

      try {
        const response = await fetch(
          `https://dummyjson.com/products?limit=${limit}`
        )

        if (!response.ok) {
          throw new Error('Ошибка загрузки')
        }

        const data = await response.json()
        setProducts(data.products)
      } catch (error) {
        setError('Не удалось загрузить товары')
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [limit])

  return (
    <main className="container main-content">
      <div className="page-heading">
        <div>
          <h2>Каталог товаров</h2>
          <p>Управление товарами и просмотр каталога</p>
        </div>

        <Link to="/products/create" className="add-button">
          + Добавить товар
        </Link>
      </div>

      <div className="content-card">
        <div className="products-heading">
          <h3>Товары из API</h3>

          <div className="limit-buttons">
            <button
              className={limit === 8 ? 'limit-button active' : 'limit-button'}
              onClick={() => setLimit(8)}
            >
              8
            </button>

            <button
              className={limit === 16 ? 'limit-button active' : 'limit-button'}
              onClick={() => setLimit(16)}
            >
              16
            </button>

            <button
              className={limit === 20 ? 'limit-button active' : 'limit-button'}
              onClick={() => setLimit(20)}
            >
              Все (20)
            </button>
          </div>
        </div>

        {loading && (
          <p className="status-message">Загрузка товаров...</p>
        )}

        {error && (
          <p className="error-message">{error}</p>
        )}

        {!loading && !error && (
          <div className="products-grid">
            {products.map((product) => (
              <Link
                to={`/products/${product.id}`}
                className="product-card"
                key={product.id}
              >
                <img
                  src={product.thumbnail}
                  alt={product.title}
                  className="product-image"
                />

                <div className="product-info">
                  <h4>{product.title}</h4>
                  <p className="product-price">
                    {product.price} $
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

// Страница подробной информации о товаре
function ProductDetail() {
  const { id } = useParams()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchProduct() {
      setLoading(true)
      setError('')
      setProduct(null)

      try {
        const response = await fetch(
          `https://dummyjson.com/products/${id}`
        )

        if (!response.ok) {
          throw new Error('Товар не найден')
        }

        const data = await response.json()
        setProduct(data)
      } catch (error) {
        setError('Не удалось загрузить товар')
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [id])

  if (loading) {
    return (
      <main className="container main-content">
        <p>Загрузка товара...</p>
      </main>
    )
  }

  if (error || !product) {
    return (
      <main className="container main-content">
        <p className="error-message">{error || 'Товар не найден'}</p>
        <Link to="/products" className="back-link">
          Вернуться к каталогу
        </Link>
      </main>
    )
  }

  return (
    <main className="container main-content">
      <Link to="/products" className="back-link">
        ← Вернуться к каталогу
      </Link>

      <div className="detail-card">
        <div className="detail-main">
          <div className="detail-image">
            <img src={product.thumbnail} alt={product.title} />
          </div>

          <div className="detail-info">
            <span className="detail-category">
              {product.category}
            </span>

            <h2>{product.title}</h2>

            <p className="detail-brand">
              Бренд: {product.brand || 'Не указан'}
            </p>

            <p className="detail-price">{product.price} $</p>

            <p className="detail-description">
              {product.description}
            </p>

            <p><strong>Рейтинг:</strong> ⭐ {product.rating}</p>
            <p><strong>В наличии:</strong> {product.stock} шт.</p>
          </div>
        </div>

        <div className="reviews-section">
          <h3>Отзывы покупателей</h3>

          {product.reviews && product.reviews.length > 0 ? (
            product.reviews.map((review, index) => (
              <div className="review-card" key={index}>
                <div className="review-heading">
                  <strong>{review.reviewerName}</strong>
                  <span>⭐ {review.rating} / 5</span>
                </div>

                <p>{review.comment}</p>

                <small>
                  {new Date(review.date).toLocaleDateString('ru-RU')}
                </small>
              </div>
            ))
          ) : (
            <p>Отзывов пока нет.</p>
          )}
        </div>
      </div>
    </main>
  )
}


// Страница со списком собственных товаров
function MyProducts() {
  const [products, setProducts] = useState(() => {
    return JSON.parse(localStorage.getItem('myProducts') || '[]')
  })

  const [filter, setFilter] = useState('all')

  // Удаление товара
  function deleteProduct(id) {
    const confirmed = window.confirm(
      'Вы действительно хотите удалить этот товар?'
    )

    if (!confirmed) {
      return
    }

    const updatedProducts = products.filter(
      (product) => product.id !== id
    )

    setProducts(updatedProducts)

    localStorage.setItem(
      'myProducts',
      JSON.stringify(updatedProducts)
    )
  }

  // Фильтрация товаров
  const filteredProducts = products.filter((product) => {
    if (filter === 'published') {
      return product.published === true
    }

    if (filter === 'unpublished') {
      return product.published === false
    }

    return true
  })

  return (
    <main className="container main-content">
      <div className="page-heading">
        <div>
          <h2>Мои товары</h2>
          <p>Управление созданными товарами</p>
        </div>

        <Link to="/products/create" className="add-button">
          + Добавить товар
        </Link>
      </div>

      <div className="content-card">
        <div className="my-products-heading">
          <h3>Список созданных товаров</h3>

          <div className="filter-buttons">
            <button
              className={filter === 'all' ? 'filter-button active' : 'filter-button'}
              onClick={() => setFilter('all')}
            >
              Все
            </button>

            <button
              className={filter === 'published' ? 'filter-button active' : 'filter-button'}
              onClick={() => setFilter('published')}
            >
              Опубликованные
            </button>

            <button
              className={filter === 'unpublished' ? 'filter-button active' : 'filter-button'}
              onClick={() => setFilter('unpublished')}
            >
              Не опубликованные
            </button>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="empty-products">
            <h3>Товаров пока нет</h3>
            <p>
              {products.length === 0
                ? 'Создайте свой первый товар.'
                : 'В этой категории товаров нет.'}
            </p>

            {products.length === 0 && (
              <Link to="/products/create" className="add-button">
                Создать товар
              </Link>
            )}
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="products-table">
              <thead>
                <tr>
                  <th>Название</th>
                  <th>Цена</th>
                  <th>Описание</th>
                  <th>Дата создания</th>
                  <th>Опубликован</th>
                  <th>Действия</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td className="table-title">
                      {product.title}
                    </td>

                    <td>{product.price} $</td>

                    <td className="table-description">
                      {product.description}
                    </td>

                    <td>
                      {new Date(product.createdAt).toLocaleDateString('ru-RU')}
                    </td>

                    <td>
                      {product.published ? (
                        <span className="status-published">
                          Да
                        </span>
                      ) : (
                        <span className="status-unpublished">
                          Нет
                        </span>
                      )}
                    </td>

                    <td>
                      <div className="table-actions">
                        <Link
                          to={`/my-products/${product.id}`}
                          className="edit-button"
                        >
                          Редактировать
                        </Link>

                        <button
                          className="delete-button"
                          onClick={() => deleteProduct(product.id)}
                        >
                          Удалить
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  )
}


// Форма создания товара
function CreateProduct() {
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')
  const [published, setPublished] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()

    setLoading(true)
    setError('')

    const newProduct = {
      id: Date.now(),
      title: title.trim(),
      price: Number(price),
      description: description.trim(),
      published: published,
      createdAt: new Date().toISOString()
    }

    try {
      // Отправляем запрос на создание товара
      const response = await fetch('https://dummyjson.com/products/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: newProduct.title,
          price: newProduct.price,
          description: newProduct.description
        })
      })

      if (!response.ok) {
        throw new Error('Ошибка создания товара')
      }

      await response.json()

      // Получаем ранее сохранённые товары
      const savedProducts = JSON.parse(
        localStorage.getItem('myProducts') || '[]'
      )

      // Добавляем новый товар
      savedProducts.push(newProduct)

      // Сохраняем обновлённый список
      localStorage.setItem(
        'myProducts',
        JSON.stringify(savedProducts)
      )

      alert('Товар успешно создан!')

      navigate('/products')
    } catch (error) {
      setError('Не удалось создать товар. Попробуйте ещё раз.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="container main-content">
      <Link to="/products" className="back-link">
        ← Вернуться к каталогу
      </Link>

      <div className="form-card">
        <h2>Создание товара</h2>
        <p className="form-subtitle">
          Заполните информацию о новом товаре
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Название товара</label>

            <input
              id="title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Введите название товара"
              required
              minLength={2}
            />
          </div>

          <div className="form-group">
            <label htmlFor="price">Цена ($)</label>

            <input
              id="price"
              type="number"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              placeholder="Введите цену"
              required
              min="0.01"
              step="0.01"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Описание</label>

            <textarea
              id="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Введите описание товара"
              required
              minLength={5}
              rows="5"
            />
          </div>

          <label className="published-option">
            <input
              type="checkbox"
              checked={published}
              onChange={(event) => setPublished(event.target.checked)}
            />
            Опубликовать товар
          </label>

          {error && (
            <p className="error-message">{error}</p>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={() => navigate('/products')}
            >
              Отмена
            </button>

            <button
              type="submit"
              className="add-button"
              disabled={loading}
            >
              {loading ? 'Создание...' : 'Создать товар'}
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}


// Страница редактирования товара
function EditProduct() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Загружаем товар из localStorage
  useEffect(() => {
    const savedProducts = JSON.parse(
      localStorage.getItem('myProducts') || '[]'
    )

    const foundProduct = savedProducts.find(
      (item) => String(item.id) === id
    )

    if (foundProduct) {
      setProduct(foundProduct)
    } else {
      setError('Товар не найден')
    }

    setLoading(false)
  }, [id])

  // Изменяем данные товара в форме
  function handleChange(event) {
    const { name, value, type, checked } = event.target

    setProduct((previousProduct) => ({
      ...previousProduct,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  // Сохраняем изменения
  async function handleSubmit(event) {
    event.preventDefault()

    setSaving(true)
    setError('')

    try {
      const updatedProduct = {
        ...product,
        title: product.title.trim(),
        price: Number(product.price),
        description: product.description.trim()
      }

      // Отправляем запрос на обновление товара
      const response = await fetch(
        'https://dummyjson.com/products/1',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            title: updatedProduct.title,
            price: updatedProduct.price,
            description: updatedProduct.description
          })
        }
      )

      if (!response.ok) {
        throw new Error('Ошибка обновления товара')
      }

      await response.json()

      // Обновляем товар в localStorage
      const savedProducts = JSON.parse(
        localStorage.getItem('myProducts') || '[]'
      )

      const updatedProducts = savedProducts.map((item) =>
        String(item.id) === id ? updatedProduct : item
      )

      localStorage.setItem(
        'myProducts',
        JSON.stringify(updatedProducts)
      )

      alert('Товар успешно обновлён!')

      navigate('/my-products')
    } catch (error) {
      setError('Не удалось сохранить изменения. Попробуйте ещё раз.')
    } finally {
      setSaving(false)
    }
  }

  // Удаляем товар
  async function handleDelete() {
    const confirmed = window.confirm(
      'Вы действительно хотите удалить этот товар?'
    )

    if (!confirmed) {
      return
    }

    try {
      // Отправляем запрос на удаление
      const response = await fetch(
        'https://dummyjson.com/products/1',
        {
          method: 'DELETE'
        }
      )

      if (!response.ok) {
        throw new Error('Ошибка удаления товара')
      }

      // Удаляем товар из localStorage
      const savedProducts = JSON.parse(
        localStorage.getItem('myProducts') || '[]'
      )

      const updatedProducts = savedProducts.filter(
        (item) => String(item.id) !== id
      )

      localStorage.setItem(
        'myProducts',
        JSON.stringify(updatedProducts)
      )

      alert('Товар удалён!')

      navigate('/my-products')
    } catch (error) {
      setError('Не удалось удалить товар.')
    }
  }

  if (loading) {
    return (
      <main className="container main-content">
        <p>Загрузка товара...</p>
      </main>
    )
  }

  if (!product) {
    return (
      <main className="container main-content">
        <p className="error-message">{error}</p>

        <Link to="/my-products" className="back-link">
          Вернуться к списку товаров
        </Link>
      </main>
    )
  }

  return (
    <main className="container main-content">
      <Link to="/my-products" className="back-link">
        ← Вернуться к моим товарам
      </Link>

      <div className="form-card">
        <h2>Редактирование товара</h2>

        <p className="form-subtitle">
          Измените необходимые данные товара
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Название товара</label>

            <input
              id="title"
              name="title"
              type="text"
              value={product.title}
              onChange={handleChange}
              required
              minLength={2}
            />
          </div>

          <div className="form-group">
            <label htmlFor="price">Цена ($)</label>

            <input
              id="price"
              name="price"
              type="number"
              value={product.price}
              onChange={handleChange}
              required
              min="0.01"
              step="0.01"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Описание</label>

            <textarea
              id="description"
              name="description"
              value={product.description}
              onChange={handleChange}
              required
              minLength={5}
              rows="5"
            />
          </div>

          <label className="published-option">
            <input
              type="checkbox"
              name="published"
              checked={product.published}
              onChange={handleChange}
            />

            Опубликовать товар
          </label>

          <p className="created-date">
            Дата создания:{' '}
            {new Date(product.createdAt).toLocaleDateString('ru-RU')}
          </p>

          {error && (
            <p className="error-message">{error}</p>
          )}

          <div className="edit-form-actions">
            <button
              type="button"
              className="delete-button"
              onClick={handleDelete}
            >
              Удалить товар
            </button>

            <div className="form-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => navigate('/my-products')}
              >
                Отмена
              </button>

              <button
                type="submit"
                className="add-button"
                disabled={saving}
              >
                {saving ? 'Сохранение...' : 'Сохранить изменения'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>
  )
}


// Основное приложение
function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('isLoggedIn') === 'true'
  })

  const [showLogin, setShowLogin] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')

  // Авторизация
  function handleLogin(event) {
    event.preventDefault()

    if (username === 'admin' && password === '12345') {
      localStorage.setItem('isLoggedIn', 'true')

      setIsLoggedIn(true)
      setShowLogin(false)
      setLoginError('')
      setUsername('')
      setPassword('')
    } else {
      setLoginError('Неверный логин или пароль')
    }
  }

  // Выход из аккаунта
  function handleLogout() {
    localStorage.removeItem('isLoggedIn')
    setIsLoggedIn(false)
  }

  return (
    <div className="app">
      <header className="header">
        <div className="container header-content">
          <Link to="/products" className="logo">
            Product<span>Store</span>
          </Link>

          <nav className="navigation">
            <Link to="/products" className="nav-link">
              Товары из API
            </Link>

            <Link to="/my-products" className="nav-link">
              Мои товары
            </Link>
          </nav>

          {isLoggedIn ? (
            <button className="login-button" onClick={handleLogout}>
              Выйти
            </button>
          ) : (
            <button
              className="login-button"
              onClick={() => setShowLogin(true)}
            >
              Войти
            </button>
          )}
        </div>
      </header>

      <Routes>
        <Route path="/" element={<Navigate to="/products" replace />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/create" element={<CreateProduct />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/my-products" element={<MyProducts />} />
        <Route path="/my-products/:id" element={<EditProduct />} />
      </Routes>

      {showLogin && (
        <div className="modal-overlay">
          <div className="login-modal">
            <button
              className="modal-close"
              onClick={() => setShowLogin(false)}
            >
              ×
            </button>

            <h2>Авторизация</h2>
            <p>Войдите в свой аккаунт</p>

            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label htmlFor="username">Логин</label>

                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Введите логин"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Пароль</label>

                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Введите пароль"
                  required
                />
              </div>

              {loginError && (
                <p className="error-message">{loginError}</p>
              )}

              <button type="submit" className="add-button login-submit">
                Войти
              </button>
            </form>

            <div className="login-hint">
              Логин: admin<br />
              Пароль: 12345
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App

