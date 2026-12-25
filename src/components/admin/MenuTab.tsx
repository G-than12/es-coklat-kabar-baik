import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useStore } from "../../context/StoreContext";
import { formatIDR } from "../../data/products";

const MAX_FILE_SIZE_MB = 5;
const MAX_IMAGE_DIM = 900;

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("File bukan gambar yang valid."));
      img.onload = () => {
        let { width, height } = img;
        if (width > MAX_IMAGE_DIM || height > MAX_IMAGE_DIM) {
          const ratio = Math.min(MAX_IMAGE_DIM / width, MAX_IMAGE_DIM / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function MenuTab() {
  const {
    products,
    toggleProductAvailability,
    updateProductPrice,
    addProduct,
  } = useStore();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  async function savePrice(productId: string) {
    const parsed = Number(priceDraft);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    await updateProductPrice(productId, parsed);
    setEditingId(null);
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
      const dataUrl = await compressImageToDataUrl(file);
      setImagePreview(dataUrl);
      setImageName(file.name);
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal memproses gambar.",
      });
    } finally {
      setUploading(false);
    }
  }

  function clearImage() {
    setImagePreview(null);
    setImageName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const parsedPrice = Number(price);
    if (!name.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFeedback({ type: "err", text: "Isi nama menu dan harga yang valid." });
      return;
    }
    if (!imagePreview) {
      setFeedback({ type: "err", text: "Upload gambar menu terlebih dahulu." });
      return;
    }

    const res = await addProduct({
      name,
      price: parsedPrice,
      category: "Signature Menu",
      shortDescription: shortDesc,
      image: imagePreview,
    });
    if (!res.ok) {
      setFeedback({
        type: "err",
        text: res.message || "Gagal menambah menu.",
      });
      return;
    }
    setName("");
    setPrice("");
    setShortDesc("");
    clearImage();
    setFeedback({ type: "ok", text: "Menu baru berhasil ditambahkan." });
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
                  <tr key={product.id}>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="admin-menu-thumb"
                        />
                        <div>
                          <div className="fw-bold text-dark">{product.name}</div>
                          <small className="text-muted">
                            {product.category}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>
                      {editingId === product.id ? (
                        <div className="d-flex gap-1 align-items-center">
                          <input
                            type="number"
                            className="form-control form-control-sm"
                            style={{ width: 110 }}
                            value={priceDraft}
                            onChange={(e) => setPriceDraft(e.target.value)}
                          />
                          <button
                            type="button"
                            className="admin-btn-primary"
                            onClick={() => savePrice(product.id)}
                          >
                            Simpan
                          </button>
                        </div>
                      ) : (
                        <span>{formatIDR(product.price)}</span>
                      )}
                    </td>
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
                    <td className="text-end">
                      <button
                        type="button"
                        className="admin-btn-outline"
                        onClick={() => {
                          setEditingId(product.id);
                          setPriceDraft(String(product.price));
                        }}
                      >
                        Edit Harga
                      </button>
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
          <h3 className="admin-section-title mb-3">Tambah Menu</h3>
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
          <form onSubmit={handleAdd}>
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

              {imagePreview ? (
                <div className="admin-upload-preview">
                  <img src={imagePreview} alt="Preview menu baru" />
                  <div className="admin-upload-preview-bar">
                    <span className="admin-upload-filename">{imageName}</span>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        className="admin-btn-outline"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Ganti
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
                    {uploading ? "Memproses gambar..." : "Upload Foto Menu"}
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
                rows={2}
                value={shortDesc}
                onChange={(e) => setShortDesc(e.target.value)}
                placeholder="Rasa manis seimbang..."
              />
            </div>
            <button
              type="submit"
              className="tombol-utama tombol-solid tombol-lebar"
              disabled={uploading}
            >
              Tambah Menu
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
