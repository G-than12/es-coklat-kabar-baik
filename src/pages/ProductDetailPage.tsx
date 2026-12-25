import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { QuickViewModal } from "../components/QuickViewModal";
import { useCart } from "../context/CartContext";
import { useStore } from "../context/StoreContext";
import { buildWhatsAppOrderUrl, isValidEmail } from "../data/products";
import type { Product } from "../types/store";

type TabKey = "description" | "info" | "reviews";

interface ReviewErrors {
  rating?: boolean;
  comment?: boolean;
  name?: boolean;
  email?: boolean;
}

export function ProductDetailPage() {
  const { slug } = useParams();
  const { products, reviews, getProduct, addReview } = useStore();
  const product = slug ? getProduct(slug) : undefined;
  const { addItem, totalItems, openDrawer } = useCart();

  const [mainImage, setMainImage] = useState("");
  const [zoomOrigin, setZoomOrigin] = useState("50% 50%");
  const [isZooming, setIsZooming] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("description");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviewerName, setReviewerName] = useState("");
  const [reviewerEmail, setReviewerEmail] = useState("");
  const [errors, setErrors] = useState<ReviewErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [reviewStatus, setReviewStatus] = useState<{
    type: "sukses" | "gagal";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (product) {
      setMainImage(product.image);
      setActiveTab("description");
      setReviewStatus(null);
      setErrors({});
    }
  }, [product]);

  if (!product) {
    return (
      <section className="bagian-halaman-produk">
        <div className="container text-center py-5">
          <h2 className="mb-3">Produk tidak ditemukan</h2>
          <Link to="/" className="tombol-utama">
            <i className="bi bi-arrow-left" /> Kembali ke Beranda
          </Link>
        </div>
      </section>
    );
  }

  const productReviews = reviews.filter((r) => r.productId === product.id);
  const relatedProducts = products.filter((p) => p.id !== product.id).slice(0, 3);
  const waUrl = buildWhatsAppOrderUrl(
    `Halo Es Coklat Kabar Baik, saya mau pesan ${product.name}`
  );

  function resetReviewForm() {
    setRating(0);
    setComment("");
    setReviewerName("");
    setReviewerEmail("");
    setErrors({});
    setReviewStatus(null);
  }

  async function handleReviewSubmit(e: FormEvent) {
    e.preventDefault();
    if (!product) return;
    setReviewStatus(null);

    const nextErrors: ReviewErrors = {
      rating: rating === 0,
      comment: !comment.trim(),
      name: !reviewerName.trim(),
      email: !isValidEmail(reviewerEmail),
    };
    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) {
      setReviewStatus({
        type: "gagal",
        text: "One or more fields have an error. Please check and try again.",
      });
      return;
    }

    setSubmitting(true);
    const res = await addReview({
      productId: product.id,
      name: reviewerName.trim(),
      email: reviewerEmail.trim(),
      rating,
      comment: comment.trim(),
    });
    setSubmitting(false);

    if (!res.ok) {
      setReviewStatus({
        type: "gagal",
        text: res.message || "Failed to send review.",
      });
      return;
    }

    setRating(0);
    setComment("");
    setReviewerName("");
    setReviewerEmail("");
    setErrors({});
    setReviewStatus({
      type: "sukses",
      text: "Thank you for your review. It has been sent.",
    });
  }

  return (
    <main className="bagian-halaman-produk">
      <div className="container">
        <div className="baris-atas-produk">
          <Link to="/#menu" className="tombol-utama">
            <i className="bi bi-arrow-left" /> Kembali
          </Link>
          <button
            type="button"
            className="tombol-keranjang-produk"
            onClick={openDrawer}
          >
            <i className="bi bi-bag" /> Order
            <span
              className={`badge-keranjang ${totalItems > 0 ? "tampil" : ""}`}
              aria-hidden="true"
            >
              {totalItems}
            </span>
          </button>
        </div>

        <div className="kartu-detail-produk">
          <div className="row g-4 align-items-start">
            <div className="col-lg-5">
              <div
                className="bingkai-gambar-utama"
                onMouseEnter={() => setIsZooming(true)}
                onMouseLeave={() => {
                  setIsZooming(false);
                  setZoomOrigin("50% 50%");
                }}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = ((e.clientX - rect.left) / rect.width) * 100;
                  const y = ((e.clientY - rect.top) / rect.height) * 100;
                  setZoomOrigin(`${x}% ${y}%`);
                }}
              >
                <img
                  className={`gambar-produk-utama ${isZooming ? "zoom" : ""}`}
                  style={{ transformOrigin: zoomOrigin }}
                  src={mainImage || product.image}
                  alt={product.name}
                />
              </div>

              <div className="baris-thumbnail-produk">
                {product.gallery.map((url, idx) => (
                  <img
                    key={url}
                    className={`thumbnail-produk ${
                      mainImage === url ? "aktif" : ""
                    }`}
                    src={url}
                    alt={`${product.name} ${idx + 1}`}
                    onClick={() => setMainImage(url)}
                  />
                ))}
              </div>
            </div>

            <div className="col-lg-7">
              <div className="label-kategori-produk">{product.category}</div>
              <h1 className="judul-produk-halaman">{product.name}</h1>

              <div className="daftar-detail-produk">
                <div className="baris-detail-produk">
                  <div className="judul-detail-produk">Harga</div>
                  <div className="nilai-detail-produk">{product.priceLabel}</div>
                </div>
                <div className="baris-detail-produk">
                  <div className="judul-detail-produk">Cocok untuk</div>
                  <div className="nilai-detail-produk">{product.bestFor}</div>
                </div>
                <div className="baris-detail-produk">
                  <div className="judul-detail-produk">Karakter rasa</div>
                  <div className="nilai-detail-produk">
                    {product.tasteProfile}
                  </div>
                </div>
              </div>

              <div className="mt-4 d-flex gap-2 flex-wrap">
                <button
                  type="button"
                  className="tombol-utama tombol-solid"
                  disabled={!product.available}
                  onClick={() => addItem(product.id)}
                >
                  <i className="bi bi-bag-plus" />{" "}
                  {product.available ? "Add to Order" : "Sold Out"}
                </button>
                <Link className="tombol-utama" to="/#kontak">
                  <i className="bi bi-chat-dots" /> Tanya Produk
                </Link>
                <a
                  className="tombol-utama"
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="bi bi-whatsapp" /> Order via WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* TABS */}
          <div className="mt-5">
            <ul className="nav nav-tabs" role="tablist">
              <li className="nav-item" role="presentation">
                <button
                  type="button"
                  className={`nav-link ${
                    activeTab === "description" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("description")}
                >
                  Description
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button
                  type="button"
                  className={`nav-link ${activeTab === "info" ? "active" : ""}`}
                  onClick={() => setActiveTab("info")}
                >
                  Additional Information
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button
                  type="button"
                  className={`nav-link ${
                    activeTab === "reviews" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("reviews")}
                >
                  Reviews ({productReviews.length})
                </button>
              </li>
            </ul>

            <div className="kotak-tab">
              {activeTab === "description" && (
                <p className="mb-0">{product.description}</p>
              )}

              {activeTab === "info" && (
                <div className="daftar-detail-produk mt-0">
                  <div className="baris-detail-produk">
                    <div className="judul-detail-produk">Ukuran</div>
                    <div className="nilai-detail-produk">{product.size}</div>
                  </div>
                  <div className="baris-detail-produk">
                    <div className="judul-detail-produk">Topping</div>
                    <div className="nilai-detail-produk">{product.topping}</div>
                  </div>
                  <div className="baris-detail-produk">
                    <div className="judul-detail-produk">Sajian</div>
                    <div className="nilai-detail-produk">{product.serving}</div>
                  </div>
                </div>
              )}

              {activeTab === "reviews" && (
                <div className="blok-ulasan">
                  <p className="mb-2">
                    <strong>Reviews</strong>
                  </p>

                  {productReviews.length === 0 ? (
                    <p className="mb-4 text-muted">There are no reviews yet.</p>
                  ) : (
                    <div className="daftar-ulasan-list mb-4">
                      {productReviews.map((rev) => (
                        <div className="item-ulasan" key={rev.id}>
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <strong>{rev.name}</strong>
                            <small className="text-muted">{rev.createdAt}</small>
                          </div>
                          <div className="bintang-ulasan mb-1">
                            {"★".repeat(rev.rating)}
                          </div>
                          <p className="mb-0">{rev.comment}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="border p-4 bingkai-form-ulasan">
                    <h5 className="judul-form-ulasan mb-3">
                      Be the first to review “{product.name}”
                    </h5>

                    {reviewStatus && (
                      <div
                        className={`pesan-respon-ulasan tampil ${
                          reviewStatus.type === "sukses"
                            ? "pesan-ulasan-sukses"
                            : "pesan-ulasan-gagal"
                        }`}
                        role="alert"
                      >
                        {reviewStatus.text}
                      </div>
                    )}

                    <form onSubmit={handleReviewSubmit} noValidate>
                      <div className="mb-3">
                        <label className="label-form-ulasan">Your rating *</label>
                        <div
                          className="baris-rating-bintang"
                          aria-label="Rating bintang 1 sampai 5"
                        >
                          {[5, 4, 3, 2, 1].map((star) => (
                            <span key={star}>
                              <input
                                className="input-rating-tersembunyi"
                                type="radio"
                                name="ratingBintang"
                                id={`rating${star}`}
                                value={star}
                                checked={rating === star}
                                onChange={() => setRating(star)}
                              />
                              <label
                                className="label-bintang"
                                htmlFor={`rating${star}`}
                                title={`${star} stars`}
                              >
                                ★
                              </label>
                            </span>
                          ))}
                        </div>
                        {errors.rating && (
                          <div className="teks-error-ulasan tampil">
                            Please select a rating.
                          </div>
                        )}
                      </div>

                      <div className="mb-3">
                        <label
                          className="label-form-ulasan"
                          htmlFor="inputUlasanTeks"
                        >
                          Your review *
                        </label>
                        <textarea
                          className="input-form-ulasan"
                          id="inputUlasanTeks"
                          rows={4}
                          placeholder="Write your review..."
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                        />
                        {errors.comment && (
                          <div className="teks-error-ulasan tampil">
                            Please write your review.
                          </div>
                        )}
                      </div>

                      <div className="row g-3 mb-4">
                        <div className="col-md-6">
                          <label
                            className="label-form-ulasan"
                            htmlFor="inputNamaPengulas"
                          >
                            Name *
                          </label>
                          <input
                            className="input-form-ulasan"
                            id="inputNamaPengulas"
                            type="text"
                            placeholder="Your name"
                            value={reviewerName}
                            onChange={(e) => setReviewerName(e.target.value)}
                          />
                          {errors.name && (
                            <div className="teks-error-ulasan tampil">
                              Please enter your name.
                            </div>
                          )}
                        </div>
                        <div className="col-md-6">
                          <label
                            className="label-form-ulasan"
                            htmlFor="inputEmailPengulas"
                          >
                            Email *
                          </label>
                          <input
                            className="input-form-ulasan"
                            id="inputEmailPengulas"
                            type="email"
                            placeholder="you@example.com"
                            value={reviewerEmail}
                            onChange={(e) => setReviewerEmail(e.target.value)}
                          />
                          {errors.email && (
                            <div className="teks-error-ulasan tampil">
                              Please enter a valid email.
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="d-flex gap-2 flex-wrap">
                        <button
                          type="button"
                          className="tombol-reset-ulasan"
                          onClick={resetReviewForm}
                        >
                          Reset
                        </button>
                        <button
                          type="submit"
                          className="tombol-submit-ulasan"
                          disabled={submitting}
                        >
                          <span>{submitting ? "Sending..." : "Submit"}</span>
                          {submitting && (
                            <span
                              className="spinner-border spinner-border-sm"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RELATED PRODUCTS */}
        <section className="mt-5">
          <h3 className="judul-related-produk mb-4">Related Products</h3>
          <div className="row g-4">
            {relatedProducts.map((rel) => (
              <div className="col-md-4 col-sm-6" key={rel.id}>
                <div className="kartu-produk">
                  <div className="bingkai-gambar-produk">
                    <Link to={`/produk/${rel.id}`}>
                      <img src={rel.image} alt={rel.name} loading="lazy" />
                    </Link>
                    <div className="lapisan-quick-view">
                      <button
                        type="button"
                        className="tombol-quick-view"
                        onClick={() => setQuickViewProduct(rel)}
                      >
                        Quick View
                      </button>
                    </div>
                  </div>
                  <h4 className="nama-produk-kartu">{rel.name}</h4>
                  <div className="harga-produk-kartu">{rel.priceLabel}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </main>
  );
}
