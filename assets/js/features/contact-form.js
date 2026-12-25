// Form kontak di halaman landing
(function () {
  AppUtils.onReady(() => {
    const form = document.getElementById("formKontak");
    const statusBox = document.getElementById("pesanResponForm");
    if (!form || !statusBox) return;

    const spinner = document.getElementById("spinnerKirim");
    const submitText = document.getElementById("teksTombolKirim");
    const fields = {
      name: document.getElementById("inputNama"),
      email: document.getElementById("inputEmail"),
      subject: document.getElementById("inputSubjek"),
      message: document.getElementById("inputPesan"),
    };

    let isAutoReset = false;

    function showStatus(type, text) {
      statusBox.classList.remove("d-none", "pesan-sukses", "pesan-gagal");
      statusBox.classList.add(type === "sukses" ? "pesan-sukses" : "pesan-gagal");
      statusBox.textContent = text;
    }

    function hideStatus() {
      statusBox.classList.add("d-none");
      statusBox.classList.remove("pesan-sukses", "pesan-gagal");
      statusBox.textContent = "";
    }

    function setError(input, show) {
      const errorEl = input?.parentElement?.querySelector(".teks-error");
      if (errorEl) errorEl.classList.toggle("d-none", !show);
    }

    function clearErrors() {
      Object.values(fields).forEach((el) => setError(el, false));
    }

    function setLoading(active) {
      if (spinner) spinner.classList.toggle("d-none", !active);
      if (submitText) submitText.textContent = active ? "Sending..." : "Submit";
    }

    function validate() {
      clearErrors();
      let valid = true;

      if (!fields.name?.value.trim()) {
        setError(fields.name, true);
        valid = false;
      }
      if (!AppUtils.isValidEmail(fields.email?.value)) {
        setError(fields.email, true);
        valid = false;
      }
      if (!fields.subject?.value.trim()) {
        setError(fields.subject, true);
        valid = false;
      }
      if (!fields.message?.value.trim()) {
        setError(fields.message, true);
        valid = false;
      }

      return valid;
    }

    form.addEventListener("reset", () => {
      if (!isAutoReset) hideStatus();
      clearErrors();
      setLoading(false);
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      hideStatus();

      if (!validate()) {
        showStatus("gagal", "One or more fields have an error. Please check and try again.");
        return;
      }

      setLoading(true);
      await AppUtils.delay(900);
      setLoading(false);

      showStatus("sukses", "Thank you for your message. It has been sent.");
      isAutoReset = true;
      form.reset();
      isAutoReset = false;
    });
  });
})();
