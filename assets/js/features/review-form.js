// Form ulasan di halaman detail produk
(function () {
  AppUtils.onReady(() => {
    const form = document.getElementById("formUlasanProduk");
    const statusBox = document.getElementById("pesanResponUlasan");
    if (!form || !statusBox) return;

    const inputUlasan = document.getElementById("inputUlasanTeks");
    const inputNama = document.getElementById("inputNamaPengulas");
    const inputEmail = document.getElementById("inputEmailPengulas");
    const errRating = document.getElementById("errorRating");
    const errUlasan = document.getElementById("errorUlasan");
    const errNama = document.getElementById("errorNama");
    const errEmail = document.getElementById("errorEmail");
    const spinner = document.getElementById("spinnerKirimUlasan");

    function showMessage(type, text) {
      statusBox.classList.add("tampil");
      statusBox.classList.remove("pesan-ulasan-sukses", "pesan-ulasan-gagal");
      statusBox.classList.add(type === "sukses" ? "pesan-ulasan-sukses" : "pesan-ulasan-gagal");
      statusBox.textContent = text;
    }

    function hideMessage() {
      statusBox.classList.remove("tampil", "pesan-ulasan-sukses", "pesan-ulasan-gagal");
      statusBox.textContent = "";
    }

    function toggleError(el, show) {
      if (el) el.classList.toggle("tampil", Boolean(show));
    }

    function getRating() {
      const radio = form.querySelector('input[name="ratingBintang"]:checked');
      return radio ? radio.value : "";
    }

    function clearErrors() {
      [errRating, errUlasan, errNama, errEmail].forEach((el) => toggleError(el, false));
    }

    function clearFields() {
      if (inputUlasan) inputUlasan.value = "";
      if (inputNama) inputNama.value = "";
      if (inputEmail) inputEmail.value = "";
      const checked = form.querySelector('input[name="ratingBintang"]:checked');
      if (checked) checked.checked = false;
    }

    function validate() {
      const ratingOk = Boolean(getRating());
      const ulasanOk = Boolean(inputUlasan?.value.trim());
      const namaOk = Boolean(inputNama?.value.trim());
      const emailOk = AppUtils.isValidEmail(inputEmail?.value);

      toggleError(errRating, !ratingOk);
      toggleError(errUlasan, !ulasanOk);
      toggleError(errNama, !namaOk);
      toggleError(errEmail, !emailOk);

      return ratingOk && ulasanOk && namaOk && emailOk;
    }

    form.addEventListener("reset", () => {
      hideMessage();
      clearErrors();
      if (spinner) spinner.classList.add("d-none");
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      hideMessage();

      if (!validate()) {
        showMessage("gagal", "One or more fields have an error. Please check and try again.");
        return;
      }

      if (spinner) spinner.classList.remove("d-none");
      await AppUtils.delay(900);
      if (spinner) spinner.classList.add("d-none");

      showMessage("sukses", "Thank you for your review. It has been sent.");
      clearFields();
      clearErrors();
    });
  });
})();
