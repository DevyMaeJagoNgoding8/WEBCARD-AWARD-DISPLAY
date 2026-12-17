/*
 * PATCH UNTUK KODE.JS YANG SUDAH ADA
 * 1) Tambahkan blok API di bagian PALING AWAL doGet(e), sebelum membuat template Index.
 * 2) Tambahkan dua fungsi di bawah ini di bagian paling bawah Kode.js.
 * 3) Jangan mengganti fungsi lain atau menghapus data/sheet.
 */

// === TAMBAHKAN DI AWAL doGet(e), SEBELUM BARIS createTemplateFromFile("Index") ===
// const api = e && e.parameter ? String(e.parameter.api || "") : "";
// if (api === "awardData") return servePublicAwardData_(e);

// === TAMBAHKAN DI BAGIAN PALING BAWAH KODE.JS ===
function getPublicAwardData() {
  const announced = PropertiesService.getScriptProperties()
    .getProperty("HASIL_DIUMUMKAN") === "true";

  if (!announced) {
    return { success: true, announced: false, winners: [] };
  }

  // Hanya mengirim informasi yang memang dibutuhkan layar publik.
  const winners = getWinners_().map(function (w) {
    return {
      place: String(w.place || ""),
      name: String(w.name || ""),
      institution: String(w.institution || ""),
      title: String(w.title || "")
    };
  });

  return { success: true, announced: true, winners: winners };
}

function servePublicAwardData_(e) {
  const callback = String((e && e.parameter && e.parameter.callback) || "");
  // Batasi callback agar tidak dapat menyisipkan kode JavaScript.
  if (!/^[A-Za-z_$][0-9A-Za-z_$\.]{0,100}$/.test(callback)) {
    return ContentService.createTextOutput("/* invalid callback */")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  const payload = JSON.stringify(getPublicAwardData())
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");

  return ContentService.createTextOutput(callback + "(" + payload + ");")
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}

function setAwardAnnouncement(token, publish) {
  requireUser_(token, ["ADMIN_UTAMA"]);

  const value = publish === true || String(publish) === "true";
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const props = PropertiesService.getScriptProperties();

    if (value) {
      const winners = getWinners_();
      if (!winners || winners.length === 0) {
        throw new Error("Belum ada juara yang ditetapkan. Tetapkan juara terlebih dahulu.");
      }
      props.setProperty("HASIL_DIUMUMKAN", "true");
      props.setProperty("HASIL_DIUMUMKAN_PADA", new Date().toISOString());
      return {
        success: true,
        announced: true,
        message: "Pengumuman juara berhasil diterbitkan."
      };
    }

    props.setProperty("HASIL_DIUMUMKAN", "false");
    return {
      success: true,
      announced: false,
      message: "Pengumuman juara berhasil ditarik kembali."
    };
  } finally {
    lock.releaseLock();
  }
}

/*
 * PENTING: fungsi setAwardAnnouncement(token, publish) adalah fungsi server.
 * Nanti tombol Terbitkan/Tarik Pengumuman pada dashboard admin perlu memanggilnya
 * menggunakan token sesi ADMIN_UTAMA. Jangan menaruh token admin di website publik.
 */
