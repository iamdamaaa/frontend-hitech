import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Hero from '../../components/user/umkmmarket/Hero.jsx';
import ProductCard from '../../components/user/umkmmarket/ProductCard.jsx';
import DetailCard from '../../components/user/umkmmarket/DetailCard.jsx';
import DefaultImage from '../../assets/DefaultImage.svg';

const MOBILE_PAGE_SIZE = 4;
const DESKTOP_PAGE_SIZE = 8;
const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

function normalizeCategory(category) {
  return typeof category === 'string' ? category.trim().toLowerCase() : '';
}

function formatCategoryLabel(category) {
  if (category === 'all') return 'All';
  return category
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function sanitizeImageSrc(value) {
  if (typeof value !== 'string') return DefaultImage;
  const trimmed = value.trim();
  if (!trimmed) return DefaultImage;

  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('../') ||
    trimmed.startsWith('data:image/')
  ) {
    return !trimmed.startsWith('data:image/svg+xml') ||
      trimmed.startsWith('data:image/svg+xml;utf8,')
      ? trimmed
      : DefaultImage;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
      ? trimmed
      : DefaultImage;
  } catch {
    return DefaultImage;
  }
}

function normalizeProduct(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const productName =
    typeof raw.product_name === 'string'
      ? raw.product_name.trim()
      : typeof raw.productName === 'string'
        ? raw.productName.trim()
        : '';

  const price = Number(raw.price);
  if (!productName || !Number.isFinite(price) || price < 0) {
    return null;
  }

  const rawRating =
    raw.rating && typeof raw.rating === 'object' ? raw.rating : {};
  const rate = Number.isFinite(Number(rawRating.rate))
    ? Number(rawRating.rate)
    : 0;
  const count = Number.isFinite(Number(rawRating.count))
    ? Number(rawRating.count)
    : 0;

  const stok = Number.isFinite(Number(raw.stok)) ? Number(raw.stok) : 0;

  return {
    id: raw.id,
    product_name: productName,
    price,
    description:
      typeof raw.description === 'string' && raw.description.trim().length > 0
        ? raw.description.trim()
        : 'Deskripsi produk belum tersedia.',
    category:
      typeof raw.category === 'string' && raw.category.trim().length > 0
        ? raw.category.trim()
        : 'Umum',
    image: sanitizeImageSrc(raw.image),
    rating: { rate, count },
    stok,
    dibuat_pada: raw.dibuat_pada ?? null,
  };
}

function UmkmMarket({
  products: externalProducts,
  isLoading: externalLoading,
  error: externalError,
  onRetry: externalRetry,
}) {
  const isControlled = Array.isArray(externalProducts);

  const [internalProducts, setInternalProducts] = useState([]);
  const [internalLoading, setInternalLoading] = useState(!isControlled);
  const [internalError, setInternalError] = useState(null);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [cart, setCart] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const handleResize = () => setIsDesktop(mediaQuery.matches);

    handleResize();
    mediaQuery.addEventListener('change', handleResize);
    return () => mediaQuery.removeEventListener('change', handleResize);
  }, []);

  const fetchProducts = useCallback(
    async (signal) => {
      if (isControlled) return;

      try {
        setInternalLoading(true);
        setInternalError(null);

        const response = await fetch(`${API_BASE_URL}/api/products`, {
          signal,
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error(
            `Gagal memuat data produk dari server (Status: ${response.status})`
          );
        }

        const payload = await response.json();
        const rawList = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
            ? payload.data
            : Array.isArray(payload?.products)
              ? payload.products
              : [];

        const normalizedList = rawList
          .map(normalizeProduct)
          .filter(Boolean);

        setInternalProducts(normalizedList);
        setSelectedCategory('all');
        setActiveIndex(0);
        setCurrentPage(1);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setInternalError(
            err.message || 'Terjadi kesalahan saat mengambil data produk.'
          );
        }
      } finally {
        if (!signal?.aborted) {
          setInternalLoading(false);
        }
      }
    },
    [isControlled]
  );

  useEffect(() => {
    if (isControlled) return;

    const controller = new AbortController();
    fetchProducts(controller.signal);

    return () => controller.abort();
  }, [fetchProducts, isControlled]);

  const products = useMemo(() => {
    if (!isControlled) return internalProducts;
    return externalProducts.map(normalizeProduct).filter(Boolean);
  }, [isControlled, externalProducts, internalProducts]);

  const isLoading = isControlled ? Boolean(externalLoading) : internalLoading;
  const error = isControlled ? externalError ?? null : internalError;
  const handleRetry = isControlled ? externalRetry : () => fetchProducts();

  const categories = useMemo(() => {
    const unique = new Set();
    products.forEach((item) => {
      const cat = normalizeCategory(item?.category);
      if (cat) unique.add(cat);
    });
    return ['all', ...Array.from(unique)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'all') return products;
    return products.filter(
      (item) => normalizeCategory(item?.category) === selectedCategory
    );
  }, [products, selectedCategory]);

  const handleSelectCategory = useCallback((category) => {
    setSelectedCategory(category);
    setCurrentPage(1);
    setActiveIndex(0);
  }, []);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => {
      if (!filteredProducts.length) return 0;
      return prev === 0 ? filteredProducts.length - 1 : prev - 1;
    });
  }, [filteredProducts.length]);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => {
      if (!filteredProducts.length) return 0;
      return prev === filteredProducts.length - 1 ? 0 : prev + 1;
    });
  }, [filteredProducts.length]);

  const pageSize = isDesktop ? DESKTOP_PAGE_SIZE : MOBILE_PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));

  useEffect(() => {
    setCurrentPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, currentPage, pageSize]);

  const handleAddToCart = useCallback((product) => {
    if (!product?.id || product.stok <= 0) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        if (existing.qty >= product.stok) return prev;
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  }, []);

  const totalCartItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  return (
    <main className="min-h-screen bg-[#EFE8DD] text-[#303841] font-sans selection:bg-[#E5A93B] selection:text-[#303841] pb-16">
      <Hero
        product={filteredProducts[activeIndex] ?? products[activeIndex]}
        currentIndex={activeIndex}
        totalItems={filteredProducts.length}
        hasMultipleProducts={filteredProducts.length > 1}
        isLoading={isLoading}
        error={error}
        onPrev={handlePrev}
        onNext={handleNext}
        onRetry={handleRetry}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#303841] pb-3">
          <h2 className="text-xl sm:text-2xl font-black">Daftar Produk</h2>
          <span className="text-xs font-black px-2.5 py-1 bg-[#76ABAE] border-2 border-[#303841] shadow-[2px_2px_0px_#303841]">
            {filteredProducts.length} Item · Max {pageSize} / Hal
          </span>
        </div>

        {!isLoading && !error && categories.length > 1 && (
          <div
            role="group"
            aria-label="Filter kategori produk"
            className="flex flex-wrap items-center gap-2"
          >
            {categories.map((category) => {
              const isActive = selectedCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleSelectCategory(category)}
                  aria-pressed={isActive}
                  className={`px-3 py-1.5 text-xs sm:text-sm font-black border-2 border-[#303841] transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#FF5722] text-[#EFE8DD] shadow-none translate-x-[1px] translate-y-[1px]'
                      : 'bg-[#EFE8DD] text-[#303841] shadow-[3px_3px_0px_#303841] hover:bg-[#E5A93B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none'
                  }`}
                >
                  {formatCategoryLabel(category)}
                </button>
              );
            })}
          </div>
        )}

        {!isLoading && !error && paginatedProducts.length === 0 && (
          <div className="bg-[#EFE8DD] border-2 border-[#303841] shadow-[4px_4px_0px_#303841] p-6 text-center">
            <p className="text-sm sm:text-base font-black">
              Belum ada produk yang tersedia untuk kategori ini.
            </p>
          </div>
        )}

        {!isLoading && !error && paginatedProducts.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {paginatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onBuy={handleAddToCart}
                onDetail={(prod) => setSelectedProduct(prod)}
              />
            ))}
          </div>
        )}

        {!isLoading && !error && totalPages > 1 && (
          <div className="pt-2 flex items-center justify-center gap-2 flex-wrap">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 text-xs sm:text-sm font-black bg-[#EFE8DD] border-2 border-[#303841] shadow-[2px_2px_0px_#303841] disabled:opacity-40 cursor-pointer"
            >
              Prev
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`px-3 py-1.5 text-xs sm:text-sm font-black border-2 border-[#303841] shadow-[2px_2px_0px_#303841] cursor-pointer ${
                  currentPage === page
                    ? 'bg-[#FF5722] text-[#EFE8DD]'
                    : 'bg-[#E5A93B] text-[#303841]'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 text-xs sm:text-sm font-black bg-[#EFE8DD] border-2 border-[#303841] shadow-[2px_2px_0px_#303841] disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        )}

        {totalCartItems > 0 && (
          <div className="sticky bottom-4 z-40 flex justify-end pointer-events-none">
            <button
              type="button"
              aria-label="Keranjang Belanja"
              className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 bg-[#FF5722] text-[#EFE8DD] border-2 border-[#303841] shadow-[4px_4px_0px_#303841] hover:bg-[#A63D2F] transition-all cursor-pointer"
            >
              <span className="text-xs sm:text-sm font-black">Keranjang</span>
              <span className="px-2 py-0.5 text-xs font-black bg-[#E5A93B] text-[#303841] border border-[#303841]">
                {totalCartItems}
              </span>
            </button>
          </div>
        )}
      </section>

      <DetailCard
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onBuy={handleAddToCart}
      />
    </main>
  );
}

export default UmkmMarket;