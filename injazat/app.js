(function () {
  "use strict";

  var CFG = window.INJAZ_CONFIG || {};
  var BASE = CFG.base || "./"; // مسار مجلد injazat نسبةً للصفحة
  var ROOT = CFG.root || "../"; // جذر الموقع نسبةً للصفحة
  var PLATFORM = CFG.platform || "maali";
  var SCHOOL = "الثانوية الثانية للبنات بتربة";
  var OFFICE = "الإدارة العامة للتعليم بمحافظة الطائف";
  var PRINCIPAL = "أ. منال فهم راجح البقمي";

  // صور التوقيع والختم: تُفعَّل فقط إذا وُضعت مساراتها هنا.
  var SIGNATURE_IMG = CFG.signatureImg || "";
  var STAMP_IMG = CFG.stampImg || "";

  var PREFIXES = [
    { v: "الطالبة", g: "f" },
    { v: "المعلمة", g: "f" },
    { v: "الأستاذة", g: "f" },
    { v: "الإدارية", g: "f" },
    { v: "ولية الأمر", g: "f" },
    { v: "ولي الأمر", g: "m" },
    { v: "الأستاذ", g: "m" },
    { v: "", g: "f", label: "بدون صفة" }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  function hijriToday() {
    try {
      var s = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-latn", {
        day: "numeric", month: "long", year: "numeric"
      }).format(new Date());
      return s.replace(/\s*هـ$/, "") + "هـ";
    } catch (e) { return ""; }
  }

  function genderOf(prefix) {
    for (var i = 0; i < PREFIXES.length; i++) if (PREFIXES[i].v === prefix) return PREFIXES[i].g;
    return "f";
  }

  function defaultThanks(title, g, custom) {
    var h = g === "m" ? "ه" : "ها";
    var t = (title || "").trim();
    var core;
    if (custom) {
      core = custom;
      if (g === "m") core = core.replace(/ها(?=[\s،.]|$)/g, "ه").replace(/قدّمته/g, "قدّمه").replace(/قدمته/g, "قدمه");
    } else {
      core = "نظير جهود" + h + " المتميزة وإسهام" + h + " في " + (t ? "«" + t + "»" : "إنجاز الوحدة") + "،";
    }
    return core.replace(/[،.\s]*$/, "") + "، سائلين الله ل" + h + " دوام التوفيق والسداد.";
  }

  // ===== حالة النموذج =====
  var state = { textEdited: false, customThanks: "", page: 0 };

  function names() {
    return $("f-names").value.split(/\n|،|,/).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function values() {
    var prefix = $("f-prefix").value;
    return {
      unit: $("f-unit").value.trim(),
      title: $("f-title").value.trim(),
      prefix: prefix,
      g: genderOf(prefix),
      text: $("f-text").value.trim(),
      date: $("f-date").value.trim(),
      signer: $("f-signer").value.trim(),
      signerRole: $("f-signer-role").value.trim() || "منسقة الوحدة"
    };
  }

  function refreshText() {
    if (state.textEdited) return;
    var v = values();
    $("f-text").value = defaultThanks(v.title, v.g, state.customThanks);
  }

  // ===== رسم الشهادة =====
  var CORNER = '<svg class="corner CLS" viewBox="0 0 64 64" aria-hidden="true"><path d="M2 62V22C2 10 10 2 22 2h40" fill="none" stroke="#B08D57" stroke-width="2"/><path d="M12 62V28c0-9 7-16 16-16h34" fill="none" stroke="#A24B6E" stroke-width="1.5" opacity=".5"/><circle cx="22" cy="22" r="5" fill="#A24B6E"/><path d="M22 10l2.4 7.2h7.6l-6 4.6 2.3 7.2-6.3-4.5-6.3 4.5 2.3-7.2-6-4.6h7.6z" fill="#D27F9E" opacity=".0"/></svg>';
  var ORN = '<svg class="orn" viewBox="0 0 260 14" aria-hidden="true"><path d="M0 7h104M156 7h104" stroke="#B08D57" stroke-width="1.5"/><path d="M130 1l6 6-6 6-6-6z" fill="#A24B6E"/><circle cx="114" cy="7" r="2.5" fill="#B08D57"/><circle cx="146" cy="7" r="2.5" fill="#B08D57"/></svg>';

  function certHTML(v, name) {
    var platName = PLATFORM === "ataa" ? "منصة عطاء للتطوع والشراكة" : "منصة مَعالي";
    var corners = ["c1", "c2", "c3", "c4"].map(function (c) { return CORNER.replace("CLS", c); }).join("");
    var prefix = v.prefix ? "<small>" + esc(v.prefix) + "</small>" : "";
    var signerBlock = v.signer
      ? '<div class="sig"><span class="role">' + esc(v.signerRole) + '</span><span class="who">' + esc(v.signer) + '</span><span class="line">التوقيع</span></div>'
      : "<div></div>";
    var principalSig = SIGNATURE_IMG
      ? '<div class="img"><img src="' + esc(SIGNATURE_IMG) + '" alt=""></div>'
      : '<span class="line">التوقيع</span>';
    var stamp = STAMP_IMG ? '<img src="' + esc(STAMP_IMG) + '" alt="">' : "الختم";
    return (
      '<div class="cert">' +
        '<div class="bg"></div><div class="frame"></div><div class="frame2"></div>' + corners +
        '<div class="body">' +
          '<div class="head">' +
            '<div class="gov">المملكة العربية السعودية<br>وزارة التعليم<br>' + OFFICE + "<br>" + SCHOOL + "</div>" +
            '<img class="emblem" src="' + ROOT + 'assets/emblem-sa-B0LufAJQ.webp" alt="">' +
            '<div class="plat" style="justify-self:end"><img src="' + ROOT + 'logo-mark.webp" alt="">' + platName + "</div>" +
          "</div>" +
          '<div class="title">شهادة شكر وتقدير</div>' + ORN +
          '<div class="lead">تتقدّم إدارة ' + SCHOOL + " بخالص الشكر والتقدير إلى</div>" +
          '<div class="name">' + prefix + esc(name || "الاسم") + "</div>" +
          '<div class="text">' + esc(v.text) + "</div>" +
          (v.unit ? '<div class="unit">' + esc(v.unit) + (v.title ? " · " + esc(v.title) : "") + "</div>" : "") +
          '<div class="foot">' +
            signerBlock +
            '<div class="stampbox"><div class="ring">' + stamp + '</div><span class="d">' + esc(v.date) + "</span></div>" +
            '<div class="sig"><span class="role">مديرة المدرسة</span><span class="who">' + PRINCIPAL + "</span>" + principalSig + "</div>" +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  function render() {
    var v = values();
    var list = names();
    var total = Math.max(list.length, 1);
    if (state.page >= total) state.page = total - 1;
    $("stage-inner").innerHTML = certHTML(v, list[state.page] || "");
    $("pg").textContent = (state.page + 1) + " / " + total;
    $("count").textContent = list.length > 1 ? list.length + " شهادات" : "شهادة واحدة";
    fit();
  }

  function fit() {
    var stage = $("stage");
    var k = stage.clientWidth / 1123;
    $("stage-inner").style.transform = "scale(" + k + ")";
    stage.style.height = 794 * k + "px";
  }

  function validate() {
    var v = values();
    if (!names().length) { flash("اكتبي اسم المكرَّمة أولًا."); $("f-names").focus(); return false; }
    if (!v.text) { flash("نص الشكر فارغ."); $("f-text").focus(); return false; }
    return true;
  }

  function flash(msg) { $("status").textContent = msg; }

  // ===== طباعة =====
  function doPrint() {
    if (!validate()) return;
    var v = values();
    $("print-area").innerHTML = names().map(function (n) { return certHTML(v, n); }).join("");
    waitImages($("print-area")).then(function () { window.print(); });
  }

  function waitImages(root) {
    var imgs = Array.prototype.slice.call(root.querySelectorAll("img"));
    var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    return Promise.all([fonts].concat(imgs.map(function (im) {
      return im.complete ? Promise.resolve() : new Promise(function (r) { im.onload = im.onerror = r; });
    })));
  }

  // ===== PDF =====
  function doPdf() {
    if (!validate()) return;
    if (!window.jspdf || !window.htmlToImage) { flash("تعذّر تحميل أداة PDF. استخدمي «طباعة» ثم «حفظ بصيغة PDF»."); return; }
    var v = values();
    var list = names();
    var btn = $("btn-pdf");
    btn.disabled = true;
    flash("جارٍ تجهيز الملف…");
    var holder = document.createElement("div");
    holder.className = "offscreen";
    document.body.appendChild(holder);
    var pdf = new window.jspdf.jsPDF({ orientation: "landscape", unit: "mm", format: "a4", compress: true });
    var i = 0;
    function next() {
      if (i >= list.length) {
        var fname = list.length === 1 ? "شهادة شكر - " + list[0] + ".pdf" : "شهادات شكر - " + (v.title || v.unit || "الإنجاز") + ".pdf";
        pdf.save(fname.replace(/[\\/:*?"<>|]/g, ""));
        return Promise.resolve();
      }
      holder.innerHTML = certHTML(v, list[i]);
      var node = holder.firstChild;
      return waitImages(holder)
        .then(function () { return window.htmlToImage.toJpeg(node, { quality: 0.95, pixelRatio: 2, width: 1123, height: 794, backgroundColor: "#ffffff" }); })
        .then(function (data) {
          if (i > 0) pdf.addPage("a4", "landscape");
          pdf.addImage(data, "JPEG", 0, 0, 297, 210);
          i++;
          flash("جارٍ تجهيز الملف… " + i + " / " + list.length);
          return next();
        });
    }
    next()
      .then(function () { flash(list.length > 1 ? "تم تنزيل " + list.length + " شهادات في ملف واحد." : "تم تنزيل الشهادة."); })
      .catch(function (e) { console.error(e); flash("تعذّر إنشاء PDF. استخدمي «طباعة» ثم «حفظ بصيغة PDF»."); })
      .then(function () { btn.disabled = false; holder.remove(); });
  }

  // ===== قائمة الإنجازات =====
  function renderList() {
    var data = (window.INJAZ_DATA || []).filter(function (a) { return a.platform === "both" || a.platform === PLATFORM; });
    var box = $("list");
    if (!data.length) { $("list-wrap").hidden = true; return; }
    box.innerHTML = data.map(function (a, idx) {
      return '<article class="card"><span class="tag">' + esc(a.unit) + "</span><h3>" + esc(a.title) + "</h3>" +
        (a.date ? '<span class="date">' + esc(a.date) + "</span>" : "") +
        (a.summary ? "<p>" + esc(a.summary) + "</p>" : "<p></p>") +
        '<button class="btn btn-soft" data-i="' + idx + '" type="button">إصدار شهادة شكر</button></article>';
    }).join("");
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-i]");
      if (!b) return;
      var a = data[+b.getAttribute("data-i")];
      $("f-unit").value = a.unit || "";
      $("f-title").value = a.title || "";
      state.customThanks = a.thanks || "";
      state.textEdited = false;
      refreshText();
      render();
      $("maker").scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(function () { $("f-names").focus(); }, 400);
    });
  }

  // ===== تهيئة =====
  function init() {
    var sel = $("f-prefix");
    sel.innerHTML = PREFIXES.map(function (p) { return '<option value="' + p.v + '">' + (p.label || p.v) + "</option>"; }).join("");
    $("f-date").value = hijriToday();
    if (CFG.defaultUnit) $("f-unit").value = CFG.defaultUnit;
    refreshText();

    ["f-unit", "f-names", "f-date", "f-signer", "f-signer-role"].forEach(function (id) { $(id).addEventListener("input", render); });
    $("f-title").addEventListener("input", function () { refreshText(); render(); });
    $("f-prefix").addEventListener("change", function () { refreshText(); render(); });
    $("f-text").addEventListener("input", function () { state.textEdited = true; render(); });
    $("btn-reset-text").addEventListener("click", function () { state.textEdited = false; refreshText(); render(); });
    $("btn-print").addEventListener("click", doPrint);
    $("btn-pdf").addEventListener("click", doPdf);
    $("prev").addEventListener("click", function () { if (state.page > 0) { state.page--; render(); } });
    $("next").addEventListener("click", function () { if (state.page < names().length - 1) { state.page++; render(); } });
    window.addEventListener("resize", fit);

    renderList();
    render();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
