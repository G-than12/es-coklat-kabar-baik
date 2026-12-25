import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useStore } from "../../context/StoreContext";
import { formatIDR } from "../../data/products";
import type { Product } from "../../types/store";

const MAX_FILE_SIZE_MB = 5;

export function MenuTab() {
  const {
    products,
    toggleProductAvailability,
    updateProduct,
    deleteProduct,
    addProduct,
    uploadMenuImage,
  } = useStore();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  function startEdit(product: Product) {
    setEditingId(product.id);
    setName(product.name);
    setPrice(String(product.price));
    setShortDesc(product.shortDescription);
    setImageUrl(product.image);
    setImageName(product.name);
    setFeedback(null);
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setPrice("");
    setShortDesc("");
    setImageUrl(null);
    setImageName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    setFeedback(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFeedback({ type: "err", text: "Pilih file gambar (JPG, PNG, WebP)." });
      e.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setFeedback({
        type: "err",
        text: `Ukuran gambar maksimal ${MAX_FILE_SIZE_MB} MB.`,
      });
      e.target.value = "";
      return;
    }

    try {
      setUploading(true);
      const uploaded = await uploadMenuImage(file);
      setImageUrl(uploaded.url);
      setImageName(
        uploaded.storage === "supabase"
          ? `${file.name} (Supabase Storage)`
          : file.name
      );
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal mengunggah gambar.",
      });
    } finally {
      setUploading(false);
    }
  }

  function clearImage() {
    setImageUrl(null);
    setImageName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const parsedPrice = Number(price);
    if (!name.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFeedback({ type: "err", text: "Isi nama menu dan harga yang valid." });
      return;
    }
    if (!imageUrl) {
      setFeedback({ type: "err", text: "Upload foto menu terlebih dahulu." });
      return;
    }

    setSaving(true);
    const res = editingId
      ? await updateProduct(editingId, {
          name,
          price: parsedPrice,
          shortDescription: shortDesc,
          image: imageUrl,
        })
      : await addProduct({
          name,
          price: parsedPrice,
          category: "Signature Menu",
          shortDescription: shortDesc,
          image: imageUrl,
        });
    setSaving(false);

    if (!res.ok) {
      setFeedback({
        type: "err",
        text: res.message || "Gagal menyimpan menu.",
      });
      return;
    }

    const msg = editingId
      ? "Perubahan menu berhasil disimpan."
      : "Menu baru berhasil ditambahkan.";
    resetForm();
    setFeedback({ type: "ok", text: msg });
  }

  async function handleDelete(product: Product) {
    setFeedback(null);
    if (!window.confirm(`Hapus menu "${product.name}"?`)) return;

    const res = await deleteProduct(product.id);
    if (!res.ok) {
      setFeedback({ type: "err", text: res.message || "Gagal menghapus menu." });
      return;
    }
    if (editingId === product.id) resetForm();
    setFeedback({ type: "ok", text: `Menu "${product.name}" telah dihapus.` });
  }

  return (
    <div className="row g-4">
      <div className="col-lg-8">
        <div className="admin-panel-card">
          <h3 className="admin-section-title mb-3">Daftar Menu</h3>
          <div className="table-responsive">
            <table className="table admin-table align-middle mb-0">
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Harga</th>
                  <th>Status</th>
                  <th className="text-end">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr
                    key={product.id}
                    className={editingId === product.id ? "table-warning bg-opacity-25" : ""}
                  >
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="admin-menu-thumb"
                        />
                        <div>
                          <div className="fw-bold text-dark">{product.name}</div>
                          <small className="text-muted d-block">
                            {product.shortDescription.slice(0, 48)}
                            {product.shortDescription.length > 48 ? "…" : ""}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td className="text-nowrap">{formatIDR(product.price)}</td>
                    <td>
                      <button
                        type="button"
                        className={`admin-status-toggle ${
                          product.available ? "tersedia" : "habis"
                        }`}
                        onClick={() => toggleProductAvailability(product.id)}
                      >
                        {product.available ? "Tersedia" : "Habis"}
                      </button>
                    </td>
                    <td className="text-end text-nowrap">
                      <div className="d-inline-flex gap-1">
                        <button
                          type="button"
                          className="admin-btn-outline"
                          onClick={() => startEdit(product)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-btn-danger"
                          aria-label={`Hapus ${product.name}`}
                          onClick={() => handleDelete(product)}
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="col-lg-4">
        <div className="admin-panel-card">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3 className="admin-section-title mb-0">
              {editingId ? "Edit Menu" : "Tambah Menu"}
            </h3>
            {editingId && (
              <button
                type="button"
                className="btn btn-link p-0 admin-back-link text-decoration-none"
                onClick={resetForm}
              >
                Batal
              </button>
            )}
          </div>

          {feedback && (
            <div
              className={
                feedback.type === "ok"
                  ? "admin-demo-hint mb-3"
                  : "admin-alert-error mb-3"
              }
            >
              {feedback.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="label-form" htmlFor="newMenuImage">
                Foto Menu
              </label>
              <input
                ref={fileInputRef}
                id="newMenuImage"
                type="file"
                accept="image/*"
                className="d-none"
                onChange={handleFileChange}
              />

              {imageUrl ? (
                <div className="admin-upload-preview">
                  <img src={imageUrl} alt="Preview menu" />
                  <div className="admin-upload-preview-bar">
                    <span className="admin-upload-filename">{imageName}</span>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        className="admin-btn-outline"
                        disabled={uploading}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {uploading ? "..." : "Ganti"}
                      </button>
                      <button
                        type="button"
                        className="admin-btn-danger"
                        onClick={clearImage}
                        aria-label="Hapus gambar"
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="admin-upload-dropzone"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                >
                  <i className="bi bi-cloud-arrow-up" />
                  <strong>
                    {uploading ? "Mengunggah foto..." : "Upload Foto Menu"}
                  </strong>
                  <span>JPG, PNG, atau WebP (maks. 5 MB)</span>
                </button>
              )}
            </div>

            <div className="mb-3">
              <label className="label-form" htmlFor="newMenuName">
                Nama Menu
              </label>
              <input
                id="newMenuName"
                className="input-form"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Mis. Matcha Chocolate"
                required
              />
            </div>
            <div className="mb-3">
              <label className="label-form" htmlFor="newMenuPrice">
                Harga (IDR)
              </label>
              <input
                id="newMenuPrice"
                type="number"
                className="input-form"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="16000"
                required
              />
            </div>
            <div className="mb-3">
              <label className="label-form" htmlFor="newMenuDesc">
                Deskripsi Singkat
              </label>
              <textarea
                id="newMenuDesc"
                className="input-form"
                rows={3}
                value={shortDesc}
                onChange={(e) => setShortDesc(e.target.value)}
                placeholder="Rasa manis seimbang..."
              />
            </div>
            <button
              type="submit"
              className="tombol-utama tombol-solid tombol-lebar"
              disabled={uploading || saving}
            >
              {saving
                ? "Menyimpan..."
                : editingId
                  ? "Simpan Perubahan"
                  : "Tambah Menu"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
