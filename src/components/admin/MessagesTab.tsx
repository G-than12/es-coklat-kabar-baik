import { useStore } from "../../context/StoreContext";

export function MessagesTab() {
  const { messages, markMessageRead, deleteMessage, refreshMessages } =
    useStore();

  return (
    <div>
      <div className="admin-toolbar">
        <h3 className="admin-section-title mb-0">
          Pesan Masuk ({messages.length})
        </h3>
        <button
          type="button"
          className="admin-btn-outline"
          onClick={refreshMessages}
        >
          <i className="bi bi-arrow-clockwise" /> Refresh
        </button>
      </div>

      {messages.length === 0 ? (
        <div className="admin-empty">
          <i className="bi bi-envelope" />
          <p className="mb-0">Belum ada pesan dari form Contact.</p>
        </div>
      ) : (
        <div className="d-grid gap-3">
          {messages.map((msg) => (
            <div
              className={`admin-order-card ${!msg.isRead ? "pesan-baru" : ""}`}
              key={msg.id}
            >
              <div className="admin-order-head">
                <div>
                  <div className="admin-order-code">
                    {msg.subject}
                    {!msg.isRead && (
                      <span className="admin-source-tag online">Baru</span>
                    )}
                  </div>
                  <div className="admin-order-meta">
                    {msg.name} ({msg.email}) •{" "}
                    {new Date(msg.createdAt).toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </div>
                </div>
              </div>

              <p className="mt-3 mb-3 text-dark" style={{ whiteSpace: "pre-line" }}>
                {msg.message}
              </p>

              <div className="admin-order-foot">
                <a
                  href={`mailto:${msg.email}?subject=${encodeURIComponent(
                    `Re: ${msg.subject}`
                  )}`}
                  className="admin-btn-outline text-decoration-none"
                >
                  <i className="bi bi-reply" /> Balas Email
                </a>
                <div className="admin-order-actions">
                  {!msg.isRead && (
                    <button
                      type="button"
                      className="admin-btn-primary"
                      onClick={() => markMessageRead(msg.id)}
                    >
                      Tandai Dibaca
                    </button>
                  )}
                  <button
                    type="button"
                    className="admin-btn-danger"
                    onClick={() => deleteMessage(msg.id)}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
