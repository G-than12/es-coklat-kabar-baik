import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { GalleryLightbox } from "../components/GalleryLightbox";
import { QuickViewModal } from "../components/QuickViewModal";
import {
  GALLERY_ITEMS,
  STORE_INFO,
  TESTIMONIALS,
  isValidEmail,
} from "../data/products";
import { useStore } from "../context/StoreContext";
import { useRevealOnScroll } from "../hooks/useScrollEffects";
import type { Product } from "../types/store";

interface ContactErrors {
  name?: boolean;
  email?: boolean;
  subject?: boolean;
  message?: boolean;
}

export function HomePage() {
  const { products, submitContactMessage } = useStore();
  useRevealOnScroll("home");

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Contact form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [formStatus, setFormStatus] = useState<{
    type: "sukses" | "gagal";
    text: string;
  } | null>(null);

  function handleReset() {
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
    setErrors({});
    setFormStatus(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormStatus(null);

    const nextErrors: ContactErrors = {
      name: !name.trim(),
      email: !isValidEmail(email),
      subject: !subject.trim(),
      message: !message.trim(),
    };
    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) {
      setFormStatus({
        type: "gagal",
        text: "One or more fields have an error. Please check and try again.",
      });
      return;
    }

    setSubmitting(true);
    const res = await submitContactMessage({ name, email, subject, message });
    setSubmitting(false);

    if (!res.ok) {
      setFormStatus({
        type: "gagal",
        text: res.message || "Gagal mengirim pesan. Silakan coba lagi.",
      });
      return;
    }

    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
    setErrors({});
    setFormStatus({
      type: "sukses",
      text: "Thank you for your message. It has been sent.",
    });
  }

  return (
    <>
      {/* HERO */}
      <section id="beranda" className="hero-utama">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-5">
              <h1>
                Classic Taste,
                <br />
                Good News.
              </h1>
              <p>
                Enjoy an authentic chocolate drink made with a simple
                recipe—pure, smooth, and comforting.
              </p>
              <a href="#menu" className="tombol-utama">
                <i className="bi bi-cup-straw" /> View Menu
              </a>
            </div>
            <div className="col-lg-6 offset-lg-1">
              <img
                src="/images/1.svg"
                className="gambar-hero"
                alt="Chocolate drink"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="cerita" className="bagian bagian-latar">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8 text-center reveal">
              <div className="judul-bagian">
                <h2>Our Philosophy</h2>
                <div className="garis-judul" />
              </div>
              <p className="teks-filosofi">
                We believe a cup of chocolate is more than a drink—it’s a way to
                share good news. Made with carefully selected cocoa and no
                unnecessary extras, every sip feels calm and genuine.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SIGNATURE MENU */}
      <section id="menu" className="bagian">
        <div className="container">
          <div className="judul-bagian reveal">
            <h2>Signature Menu</h2>
            <div className="garis-judul" />
            <p className="mt-3 text-muted">Curated for true chocolate lovers.</p>
          </div>

          <div className="row g-4">
            {products.map((product, idx) => (
              <div className="col-md-4" key={product.id}>
                <div
                  className={`kartu-menu kartu-produk reveal delay-${
                    (idx % 3) + 1
                  } ${!product.available ? "produk-habis" : ""}`}
                >
                  <div className="bingkai-gambar">
                    {!product.available && (
                      <span className="label-habis">Sold Out</span>
                    )}
                    <Link
                      to={`/produk/${product.id}`}
                      aria-label={`Buka detail ${product.name}`}
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                      />
                    </Link>

                    <div className="lapisan-quickview">
                      <button
                        type="button"
                        className="tombol-quickview"
                        onClick={() => setQuickViewProduct(product)}
                      >
                        Quick View
                      </button>
                    </div>
                  </div>

                  <h3 className="nama-menu">{product.name}</h3>
                  <div className="harga-menu">{product.priceLabel}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section id="galeri" className="bagian bagian-latar">
        <div className="container">
          <div className="judul-bagian reveal">
            <h2>Gallery</h2>
            <div className="garis-judul" />
          </div>

          <div className="row g-4">
            {GALLERY_ITEMS.map((item, idx) => (
              <div
                className={idx < 2 ? "col-md-4 col-6" : "col-md-4 col-12"}
                key={item.id}
              >
                <div
                  className={`kartu-galeri reveal delay-${idx + 1}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`Perbesar foto ${item.alt}`}
                  onClick={() => setLightboxIndex(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setLightboxIndex(idx);
                    }
                  }}
                >
                  <img src={item.src} alt={item.alt} loading="lazy" />
                  <div className="overlay-galeri">
                    <div className="caption-galeri">
                      <strong>{item.title}</strong>
                      <span>{item.subtitle}</span>
                    </div>
                    <div className="ikon-zoom-galeri">
                      <i className="bi bi-arrows-fullscreen" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimoni" className="bagian">
        <div className="container">
          <div className="judul-bagian reveal">
            <h2>Testimonials</h2>
            <div className="garis-judul" />
            <p className="mt-3 text-muted">
              What customers say about our chocolate.
            </p>
          </div>

          <div className="row g-4">
            {TESTIMONIALS.map((item, idx) => (
              <div className="col-lg-4" key={item.id}>
                <div className={`kartu-testimoni reveal delay-${idx + 1}`}>
                  <div className="bintang">{"★".repeat(item.rating)}</div>
                  <p className="kutip">“{item.quote}”</p>
                  <div className="profil">
                    <div className="avatar">{item.initial}</div>
                    <div>
                      <div className="nama">{item.name}</div>
                      <div className="role">{item.role}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="kontak" className="bagian bagian-latar">
        <div className="container">
          <div className="judul-bagian reveal">
            <h2>Contact</h2>
            <div className="garis-judul" />
            <p className="mt-3 text-muted">Send us a message.</p>
          </div>

          <div className="kartu-form-kontak reveal">
            <div className="row g-0">
              <div className="col-lg-6 kolom-kiri-kontak">
                <h3 className="judul-kontak">Contact Us</h3>
                <p className="deskripsi-kontak">
                  Do you have questions, feedback or need support? We are here
                  for you. Please leave us a message on the following page. Your
                  request will be sent to our dedicated teams who will get back
                  to you as soon as possible.
                </p>

                <div className="daftar-info-kontak">
                  <div className="baris-info-kontak">
                    <div className="ikon-info-kontak">
                      <i className="bi bi-geo-alt" />
                    </div>
                    <div>
                      <div className="label-info-kontak">Outlet Pekalongan</div>
                      <div className="nilai-info-kontak">
                        {STORE_INFO.outletPekalongan}
                      </div>
                    </div>
                  </div>

                  <div className="baris-info-kontak">
                    <div className="ikon-info-kontak">
                      <i className="bi bi-geo-alt" />
                    </div>
                    <div>
                      <div className="label-info-kontak">Outlet Batang</div>
                      <div className="nilai-info-kontak">
                        {STORE_INFO.outletBatang}
                      </div>
                    </div>
                  </div>

                  <div className="baris-info-kontak info-span-2">
                    <div className="ikon-info-kontak">
                      <i className="bi bi-house-heart" />
                    </div>
                    <div>
                      <div className="label-info-kontak">Home Production</div>
                      <div className="nilai-info-kontak">
                        {STORE_INFO.homeProduction}
                      </div>
                    </div>
                  </div>

                  <div className="baris-info-kontak info-span-2">
                    <div className="ikon-info-kontak">
                      <i className="bi bi-envelope" />
                    </div>
                    <div>
                      <div className="label-info-kontak">E-mail</div>
                      <div className="nilai-info-kontak">
                        <a
                          className="tautan-kontak tautan-email"
                          href={`mailto:${STORE_INFO.email}`}
                        >
                          {STORE_INFO.email}
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="baris-info-kontak info-span-2">
                    <div className="ikon-info-kontak">
                      <i className="bi bi-telephone" />
                    </div>
                    <div>
                      <div className="label-info-kontak">WhatsApp / Phone</div>
                      <div className="nilai-info-kontak">
                        <a
                          className="tautan-kontak"
                          href={`tel:+${STORE_INFO.whatsappNumber}`}
                        >
                          {STORE_INFO.phoneDisplay}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-lg-6 kolom-kanan-kontak">
                <h3 className="judul-kontak">Ask a question</h3>

                {formStatus && (
                  <div
                    className={`pesan-form ${
                      formStatus.type === "sukses"
                        ? "pesan-sukses"
                        : "pesan-gagal"
                    }`}
                    role="alert"
                  >
                    {formStatus.text}
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                  <div className="mb-3">
                    <label className="label-form" htmlFor="inputNama">
                      Name
                    </label>
                    <input
                      className="input-form"
                      id="inputNama"
                      type="text"
                      placeholder="Your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                    {errors.name && (
                      <small className="teks-error">
                        Please enter your name.
                      </small>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="label-form" htmlFor="inputEmail">
                      Email
                    </label>
                    <input
                      className="input-form"
                      id="inputEmail"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    {errors.email && (
                      <small className="teks-error">
                        Please enter a valid email.
                      </small>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="label-form" htmlFor="inputSubjek">
                      Subject
                    </label>
                    <input
                      className="input-form"
                      id="inputSubjek"
                      type="text"
                      placeholder="Subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                    />
                    {errors.subject && (
                      <small className="teks-error">
                        Please enter a subject.
                      </small>
                    )}
                  </div>

                  <div className="mb-4">
                    <label className="label-form" htmlFor="inputPesan">
                      Message
                    </label>
                    <textarea
                      className="input-form"
                      id="inputPesan"
                      rows={5}
                      placeholder="Write your message..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                    {errors.message && (
                      <small className="teks-error">
                        Please write your message.
                      </small>
                    )}
                  </div>

                  <div className="baris-tombol-form">
                    <button
                      className="tombol-reset"
                      type="button"
                      onClick={handleReset}
                    >
                      Reset
                    </button>

                    <button
                      className="tombol-kirim"
                      type="submit"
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
          </div>
        </div>
      </section>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />

      <GalleryLightbox
        items={GALLERY_ITEMS}
        activeIndex={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </>
  );
}
