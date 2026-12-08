import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { api } from "@/lib/api";
import { getCurrentUser, logoutUser } from "@/service/authService";
import DefaultImage from "../../assets/DefaultImage.svg";

const INITIAL_PRODUCT_FORM = {
  product_name: "",
  price: "",
  stok: "0",
  description: "",
  category: "electronics",
  image: "",
};

const DEFAULT_PRODUCT_IMG = DefaultImage;
const resolveProductImage = (imageUrl) => {
  if (typeof imageUrl !== "string") return DEFAULT_PRODUCT_IMG;
  const trimmed = imageUrl.trim();
  if (!trimmed) return DEFAULT_PRODUCT_IMG;
  return trimmed;
};

function Dashboard() {
  const navigate = useNavigate();

  const [currentUser, setCurrentUser] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  const [products, setProducts] = useState([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const [formData, setFormData] = useState(INITIAL_PRODUCT_FORM);
  const [editingId, setEditingId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [pendingDeleteProduct, setPendingDeleteProduct] = useState(null);
  const [submitStatus, setSubmitStatus] = useState({ type: "", message: "" });

  const displayName =
    currentUser?.name || currentUser?.username || currentUser?.email || "User";
  const role = currentUser?.role || "user";
  const isAdmin = role === "admin";

  // 1. Verifikasi sesi aktif dari HttpOnly cookie via GET /api/auth/me
  useEffect(() => {
    let isMounted = true;

    const loadSession = async () => {
      try {
        setIsCheckingSession(true);
        const user = await getCurrentUser();
        if (!isMounted) return;
        setCurrentUser(user);
      } catch {
        if (!isMounted) return;
        setCurrentUser(null);
      } finally {
        if (isMounted) {
          setIsCheckingSession(false);
        }
      }
    };

    loadSession();

    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Load produk langsung dari backend Next.js (/api/products)
  const fetchProductsFromBackend = async () => {
    const { data } = await api.get("/api/products");
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.products)) return data.products;
    return [];
  };

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      try {
        setIsLoadingProducts(true);
        setFetchError("");

        const list = await fetchProductsFromBackend();
        if (!isMounted) return;
        setProducts(list);
      } catch (err) {
        if (!isMounted) return;
        const message =
          err.response?.data?.message ||
          err.message ||
          "Gagal mengambil daftar produk dari server.";
        setFetchError(message);
      } finally {
        if (isMounted) {
          setIsLoadingProducts(false);
        }
      }
    };

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  // ACTION GUARD: Fungsi penjaga di level eksekusi logic berbasis role sesi server
  const guardAdminAction = (actionName = "melakukan perubahan data") => {
    if (!currentUser || currentUser.role !== "admin") {
      setSubmitStatus({
        type: "error",
        message: `AKSES DITOLAK (403): Akun "${displayName}" tidak memiliki izin untuk ${actionName}.`,
      });
      return false;
    }
    return true;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleStartEdit = (product) => {
    if (!guardAdminAction("mengedit produk")) return;

    setSubmitStatus({ type: "", message: "" });
    setEditingId(product.id);
    setFormData({
      product_name: product.product_name || "",
      price: String(product.price ?? ""),
      stok: String(product.stok ?? 0),
      description: product.description || "",
      category: product.category || "electronics",
      image: product.image || "",
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData(INITIAL_PRODUCT_FORM);
    setSubmitStatus({ type: "", message: "" });
  };

  // 3. Tambah Produk Baru (POST) ATAU Update Produk (PUT) ke Backend
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSubmitStatus({ type: "", message: "" });

    const actionLabel = editingId ? "memperbarui produk" : "menambahkan produk";
    if (!guardAdminAction(actionLabel)) return;

    if (!formData.product_name.trim() || !formData.price) {
      setSubmitStatus({
        type: "error",
        message: "Nama produk dan harga wajib diisi!",
      });
      return;
    }

    const numericPrice = Number(formData.price);
    const numericStok = formData.stok === "" ? 0 : Number(formData.stok);

    const productPayload = {
      product_name: formData.product_name.trim(),
      price: numericPrice,
      stok: numericStok,
      description: formData.description.trim() || "Produk UMKM unggulan.",
      image: resolveProductImage(formData.image),
      category: formData.category,
    };

    try {
      setIsSubmitting(true);

      if (editingId) {
        const { data } = await api.put(
          `/api/products/${editingId}`,
          productPayload
        );
        const updatedItem = data?.data ?? data?.product ?? {
          ...productPayload,
          id: editingId,
        };

        setProducts((prev) =>
          prev.map((item) =>
            item.id === editingId ? { ...item, ...updatedItem } : item
          )
        );
        setEditingId(null);
        setFormData(INITIAL_PRODUCT_FORM);
        setSubmitStatus({
          type: "success",
          message: `Produk "${updatedItem.product_name || productPayload.product_name}" berhasil diperbarui!`,
        });
      } else {
        const { data } = await api.post("/api/products", productPayload);
        const createdItem = data?.data ?? data?.product ?? {
          ...productPayload,
          id: Date.now(),
        };

        setProducts((prev) => [createdItem, ...prev]);
        setFormData(INITIAL_PRODUCT_FORM);
        setSubmitStatus({
          type: "success",
          message: `Produk "${createdItem.product_name || productPayload.product_name}" berhasil ditambahkan!`,
        });
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Terjadi kesalahan saat menyimpan produk.";
      setSubmitStatus({
        type: "error",
        message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // 4. Delete Guard Modal Escape listener
  useEffect(() => {
    if (!pendingDeleteProduct) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !deletingId) {
        setPendingDeleteProduct(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pendingDeleteProduct, deletingId]);

  const handleOpenDeleteModal = (item) => {
    if (!guardAdminAction("menghapus produk")) return;
    setPendingDeleteProduct(item);
  };

  const handleDeleteProduct = async (productId, productName) => {
    if (!guardAdminAction("menghapus produk")) return;

    setSubmitStatus({ type: "", message: "" });
    try {
      setDeletingId(productId);

      await api.delete(`/api/products/${productId}`);

      setProducts((prev) => prev.filter((item) => item.id !== productId));

      if (editingId === productId) {
        setEditingId(null);
        setFormData(INITIAL_PRODUCT_FORM);
      }

      setSubmitStatus({
        type: "success",
        message: `Produk "${productName}" berhasil dihapus!`,
      });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Gagal menghapus produk.";
      setSubmitStatus({
        type: "error",
        message,
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDeleteProduct || deletingId) return;
    const { id, product_name } = pendingDeleteProduct;
    setPendingDeleteProduct(null);
    await handleDeleteProduct(id, product_name);
  };

  // Muat ulang data langsung dari backend
  const handleRefreshCatalog = async () => {
    try {
      setIsLoadingProducts(true);
      setFetchError("");
      const list = await fetchProductsFromBackend();
      setProducts(list);
      setEditingId(null);
      setFormData(INITIAL_PRODUCT_FORM);
      setSubmitStatus({
        type: "success",
        message: "Katalog berhasil dimuat ulang dari server.",
      });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Gagal memuat ulang katalog.";
      setSubmitStatus({
        type: "error",
        message,
      });
    } finally {
      setIsLoadingProducts(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch {
      // Tetap lanjut redirect ke halaman login meski request logout gagal
    } finally {
      setCurrentUser(null);
      navigate("/sign-in", { replace: true });
    }
  };

  return (
    <div
      style={{
        "--bg-cream": "#EFE8DD",
        "--text-charcoal": "#303841",
        "--accent-orange": "#FF5722",
        "--accent-teal": "#76ABAE",
        "--accent-mustard": "#E5A93B",
        "--accent-rust": "#A63D2F",
        "--font-h": "'Syne', sans-serif",
        "--font-body": "'Space Grotesk', sans-serif",
        backgroundColor: "var(--bg-cream)",
        color: "var(--text-charcoal)",
        fontFamily: "var(--font-body)",
      }}
      className="min-h-screen w-full px-4 py-6 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Top Retro Header Bar */}
        <header
          style={{
            backgroundColor: "var(--accent-mustard)",
            borderColor: "var(--text-charcoal)",
            boxShadow: "6px 6px 0px var(--text-charcoal)",
          }}
          className="flex flex-col justify-between gap-4 border-2 p-4 sm:flex-row sm:items-center"
        >
          <div>
            <div className="flex items-center gap-2">
              <span
                style={{
                  backgroundColor: "var(--text-charcoal)",
                  color: "var(--bg-cream)",
                }}
                className="inline-block px-2 py-0.5 text-[10px] font-bold tracking-widest uppercase"
              >
                DASHBOARD // OS_90
              </span>
              <span
                style={{
                  backgroundColor: isAdmin
                    ? "var(--accent-orange)"
                    : "var(--accent-teal)",
                  color: isAdmin ? "var(--bg-cream)" : "var(--text-charcoal)",
                  borderColor: "var(--text-charcoal)",
                }}
                className="inline-block border px-2 py-0.5 text-[10px] font-extrabold tracking-widest uppercase"
              >
                {isCheckingSession
                  ? "MEMERIKSA ROLE..."
                  : isAdmin
                  ? "ROLE: ADMIN (FULL ACCESS)"
                  : "ROLE: USER (VIEW ONLY)"}
              </span>
            </div>
            <h1
              style={{ fontFamily: "var(--font-h)" }}
              className="mt-1 text-xl font-extrabold uppercase sm:text-2xl"
            >
              Halo, {isCheckingSession ? "..." : displayName}!
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => navigate("/umkm-market")}
              style={{
                backgroundColor: "var(--bg-cream)",
                borderColor: "var(--text-charcoal)",
                boxShadow: "3px 3px 0px var(--text-charcoal)",
              }}
              className="cursor-pointer border-2 px-3 py-1.5 text-xs font-extrabold uppercase hover:bg-[#76ABAE]"
            >
              Lihat Market
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={handleRefreshCatalog}
                style={{
                  backgroundColor: "var(--bg-cream)",
                  borderColor: "var(--text-charcoal)",
                  boxShadow: "3px 3px 0px var(--text-charcoal)",
                }}
                className="cursor-pointer border-2 px-3 py-1.5 text-xs font-extrabold uppercase hover:bg-[#E5A93B]"
              >
                Refresh Data
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              style={{
                backgroundColor: "var(--accent-rust)",
                color: "var(--bg-cream)",
                borderColor: "var(--text-charcoal)",
                boxShadow: "3px 3px 0px var(--text-charcoal)",
              }}
              className="cursor-pointer border-2 px-3 py-1.5 text-xs font-extrabold uppercase hover:opacity-90"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Banner Notifikasi Status Global */}
        {submitStatus.message && (
          <div
            style={{
              backgroundColor:
                submitStatus.type === "success"
                  ? "var(--accent-teal)"
                  : "var(--accent-rust)",
              color:
                submitStatus.type === "success"
                  ? "var(--text-charcoal)"
                  : "var(--bg-cream)",
              borderColor: "var(--text-charcoal)",
              boxShadow: "4px 4px 0px var(--text-charcoal)",
            }}
            className="border-2 p-3 text-xs font-extrabold uppercase"
          >
            {submitStatus.message}
          </div>
        )}

        {/* Grid Utama: Form (Kiri) & Daftar Produk (Kanan) */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Kolom Kiri: Form Tambah/Edit (Khusus Admin) atau Info Read-Only (User Biasa) */}
          <section className="lg:col-span-5">
            <div
              style={{
                backgroundColor: "#F7F2E9",
                borderColor: "var(--text-charcoal)",
                boxShadow: "6px 6px 0px var(--text-charcoal)",
              }}
              className="border-2 p-5 sm:p-6"
            >
              {isCheckingSession ? (
                <p className="py-6 text-center text-sm font-bold">
                  Memuat hak akses akun...
                </p>
              ) : isAdmin ? (
                <>
                  <div className="mb-4 flex items-center justify-between border-b-2 border-dashed border-[#303841] pb-2">
                    <h2
                      style={{ fontFamily: "var(--font-h)" }}
                      className="text-lg font-extrabold uppercase"
                    >
                      {editingId ? "✎ Edit Produk" : "+ Tambah Produk Baru"}
                    </h2>
                    {editingId && (
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="cursor-pointer bg-[#303841] px-2 py-0.5 text-[10px] font-bold text-[#EFE8DD] uppercase"
                      >
                        Batal Edit
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSaveProduct} className="space-y-4">
                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase">
                        Nama Produk *
                      </label>
                      <input
                        type="text"
                        name="product_name"
                        value={formData.product_name}
                        onChange={handleChange}
                        placeholder="Contoh: Kopi Robusta Semarang"
                        style={{
                          backgroundColor: "var(--bg-cream)",
                          borderColor: "var(--text-charcoal)",
                          boxShadow: "3px 3px 0px var(--text-charcoal)",
                        }}
                        className="w-full border-2 px-3 py-2 text-sm font-medium focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase">
                          Harga *
                        </label>
                        <input
                          type="number"
                          step="1"
                          min="1"
                          name="price"
                          value={formData.price}
                          onChange={handleChange}
                          placeholder="30000"
                          style={{
                            backgroundColor: "var(--bg-cream)",
                            borderColor: "var(--text-charcoal)",
                            boxShadow: "3px 3px 0px var(--text-charcoal)",
                          }}
                          className="w-full border-2 px-3 py-2 text-sm font-medium focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold uppercase">
                          Stok
                        </label>
                        <input
                          type="number"
                          step="1"
                          min="0"
                          name="stok"
                          value={formData.stok}
                          onChange={handleChange}
                          placeholder="0"
                          style={{
                            backgroundColor: "var(--bg-cream)",
                            borderColor: "var(--text-charcoal)",
                            boxShadow: "3px 3px 0px var(--text-charcoal)",
                          }}
                          className="w-full border-2 px-3 py-2 text-sm font-medium focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase">
                        Kategori
                      </label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        style={{
                          backgroundColor: "var(--bg-cream)",
                          borderColor: "var(--text-charcoal)",
                          boxShadow: "3px 3px 0px var(--text-charcoal)",
                        }}
                        className="w-full border-2 px-2.5 py-2 text-sm font-medium focus:outline-none"
                      >
                        <option value="electronics">Electronics</option>
                        <option value="jewelery">Jewelery</option>
                        <option value="men's clothing">Men&apos;s Clothing</option>
                        <option value="women's clothing">Women&apos;s Clothing</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase">
                        URL Gambar
                      </label>
                      <input
                        type="url"
                        name="image"
                        value={formData.image}
                        onChange={handleChange}
                        placeholder="https://..."
                        style={{
                          backgroundColor: "var(--bg-cream)",
                          borderColor: "var(--text-charcoal)",
                          boxShadow: "3px 3px 0px var(--text-charcoal)",
                        }}
                        className="w-full border-2 px-3 py-2 text-sm font-medium focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase">
                        Deskripsi Singkat
                      </label>
                      <textarea
                        name="description"
                        rows="3"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Deskripsi produk..."
                        style={{
                          backgroundColor: "var(--bg-cream)",
                          borderColor: "var(--text-charcoal)",
                          boxShadow: "3px 3px 0px var(--text-charcoal)",
                        }}
                        className="w-full border-2 px-3 py-2 text-sm font-medium focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      style={{
                        backgroundColor: editingId
                          ? "var(--accent-teal)"
                          : "var(--accent-orange)",
                        color: editingId ? "var(--text-charcoal)" : "var(--bg-cream)",
                        borderColor: "var(--text-charcoal)",
                        boxShadow: "4px 4px 0px var(--text-charcoal)",
                        fontFamily: "var(--font-h)",
                      }}
                      className="w-full cursor-pointer border-2 py-2.5 text-sm font-extrabold uppercase transition-transform active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-60"
                    >
                      {isSubmitting
                        ? "Memproses..."
                        : editingId
                        ? "Simpan Perubahan (Update)"
                        : "Simpan Produk Baru"}
                    </button>
                  </form>
                </>
              ) : (
                <div className="space-y-3 py-4">
                  <span
                    style={{
                      backgroundColor: "var(--accent-teal)",
                      borderColor: "var(--text-charcoal)",
                    }}
                    className="inline-block border px-2 py-0.5 text-[10px] font-extrabold uppercase"
                  >
                    MODE BACA (READ-ONLY)
                  </span>
                  <h2
                    style={{ fontFamily: "var(--font-h)" }}
                    className="text-lg font-extrabold uppercase"
                  >
                    Akses Terbatas
                  </h2>
                  <p className="text-sm leading-relaxed font-medium">
                    Anda masuk sebagai <strong>{displayName}</strong> (User Biasa).
                    Anda dapat melihat seluruh katalog produk di samping, tetapi fitur{" "}
                    <strong>Tambah, Edit, Update, dan Hapus</strong> hanya tersedia
                    untuk akun dengan role <strong>Admin</strong>.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Kolom Kanan: Daftar Produk */}
          <section className="lg:col-span-7">
            <div
              style={{
                backgroundColor: "#F7F2E9",
                borderColor: "var(--text-charcoal)",
                boxShadow: "6px 6px 0px var(--text-charcoal)",
              }}
              className="border-2 p-5 sm:p-6"
            >
              <div className="mb-4 flex items-center justify-between border-b-2 border-dashed border-[#303841] pb-2">
                <h2
                  style={{ fontFamily: "var(--font-h)" }}
                  className="text-lg font-extrabold uppercase"
                >
                  Katalog Produk ({products.length})
                </h2>
                <span
                  style={{
                    backgroundColor: "var(--accent-teal)",
                    borderColor: "var(--text-charcoal)",
                  }}
                  className="border px-2 py-0.5 text-xs font-bold uppercase"
                >
                  Backend API
                </span>
              </div>

              {isLoadingProducts ? (
                <p className="py-8 text-center text-sm font-bold">
                  Memuat data produk dari server...
                </p>
              ) : fetchError ? (
                <p className="py-8 text-center text-sm font-bold text-red-700">
                  {fetchError}
                </p>
              ) : products.length === 0 ? (
                <p className="py-8 text-center text-sm font-bold">
                  Belum ada produk di katalog.
                </p>
              ) : (
                <div className="max-h-[540px] space-y-3 overflow-y-auto pr-1">
                  {products.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        backgroundColor:
                          editingId === item.id ? "#E5A93B33" : "var(--bg-cream)",
                        borderColor: "var(--text-charcoal)",
                      }}
                      className="flex items-center justify-between gap-3 border-2 p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                        <img
                          src={resolveProductImage(item.image)}
                          alt={item.product_name}
                          onError={(e) => {
                            if (e.currentTarget.src !== DEFAULT_PRODUCT_IMG) {
                              e.currentTarget.src = DEFAULT_PRODUCT_IMG;
                            }
                          }}
                          className="h-14 w-14 shrink-0 border border-[#303841] bg-white object-contain p-1"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="inline-block bg-[#E5A93B] px-1.5 py-0.5 text-[10px] font-bold uppercase">
                            {item.category}
                          </span>
                          <h3 className="mt-1 truncate text-sm font-extrabold">
                            {item.product_name}
                          </h3>
                          <p className="text-xs font-bold text-[#A63D2F]">
                            Rp {Number(item.price).toLocaleString("id-ID")} · Stok:{" "}
                            {Number(item.stok ?? 0)}
                          </p>
                        </div>
                      </div>

                      {isAdmin ? (
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(item)}
                            style={{
                              backgroundColor: "var(--accent-mustard)",
                              color: "var(--text-charcoal)",
                              borderColor: "var(--text-charcoal)",
                              boxShadow: "2px 2px 0px var(--text-charcoal)",
                            }}
                            className="cursor-pointer border-2 px-2.5 py-1.5 text-xs font-extrabold uppercase transition-transform active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === item.id}
                            onClick={() => handleOpenDeleteModal(item)}
                            style={{
                              backgroundColor: "var(--accent-rust)",
                              color: "var(--bg-cream)",
                              borderColor: "var(--text-charcoal)",
                              boxShadow: "2px 2px 0px var(--text-charcoal)",
                            }}
                            className="cursor-pointer border-2 px-2.5 py-1.5 text-xs font-extrabold uppercase transition-transform active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-50"
                          >
                            {deletingId === item.id ? "..." : "Delete"}
                          </button>
                        </div>
                      ) : (
                        <span className="shrink-0 border border-[#303841] bg-[#EFE8DD] px-2 py-1 text-[10px] font-bold uppercase opacity-75">
                          View Only
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Modal Delete Guard (Hanya bisa dirender jika isAdmin bernilai true) */}
      {isAdmin && pendingDeleteProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-guard-title"
          onClick={() => {
            if (!deletingId) setPendingDeleteProduct(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "#F7F2E9",
              borderColor: "var(--text-charcoal)",
              boxShadow: "6px 6px 0px var(--text-charcoal)",
            }}
            className="w-full max-w-md space-y-4 border-2 p-5 sm:p-6"
          >
            <div className="border-b-2 border-dashed border-[#303841] pb-2">
              <span
                style={{
                  backgroundColor: "var(--accent-rust)",
                  color: "var(--bg-cream)",
                }}
                className="inline-block px-2 py-0.5 text-[10px] font-bold tracking-widest uppercase"
              >
                PERINGATAN // DELETE GUARD
              </span>
              <h3
                id="delete-guard-title"
                style={{ fontFamily: "var(--font-h)" }}
                className="mt-1 text-lg font-extrabold uppercase"
              >
                Hapus Produk Ini?
              </h3>
            </div>

            <p className="text-sm leading-relaxed font-medium">
              Apakah Anda benar-benar mau menghapus{" "}
              <span className="font-extrabold">
                &ldquo;{pendingDeleteProduct.product_name}&rdquo;
              </span>
              ? Produk akan dihapus dari katalog di server.
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPendingDeleteProduct(null)}
                style={{
                  backgroundColor: "var(--bg-cream)",
                  borderColor: "var(--text-charcoal)",
                  boxShadow: "3px 3px 0px var(--text-charcoal)",
                }}
                className="cursor-pointer border-2 px-4 py-2 text-xs font-extrabold uppercase hover:bg-[#E5A93B]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                style={{
                  backgroundColor: "var(--accent-rust)",
                  color: "var(--bg-cream)",
                  borderColor: "var(--text-charcoal)",
                  boxShadow: "3px 3px 0px var(--text-charcoal)",
                }}
                className="cursor-pointer border-2 px-4 py-2 text-xs font-extrabold uppercase hover:opacity-90"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;