(function () {
  if (!document.getElementById("pangram-style")) {
    const style = document.createElement("style");
    style.id = "pangram-style";
    style.textContent = [
      ".pangram-price{color:#157a32;font-weight:700;margin-left:.45em}",
      ".pangram-price.blink-price{animation:priceBlink .8s steps(2) infinite}",
      ".pangram-why{border:0;background:transparent;color:#157a32;cursor:pointer;font-weight:700;padding:0 .15em}",
      ".pangram-box{display:none;margin-left:.35em;padding:.15em .45em;border:1px solid #157a32;background:#f3faf4;color:#146b2e;font-size:.9em}",
      ".pangram-box.open{display:inline-block}",
      "@keyframes priceBlink{50%{opacity:.15}}",
    ].join("");
    document.head.appendChild(style);
  }

  function norm(p) {
    const raw = String(p || "");
    try {
      p = /^https?:/i.test(raw) ? new URL(raw).pathname : decodeURIComponent(raw);
    } catch {
      p = raw;
    }
    return String(p).split("?")[0].replace(/\.html$/i, "").replace(/\/$/, "").toLowerCase();
  }

  function normTitle(t) {
    return String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }

  function pct(n) {
    return Math.round((Number(n) || 0) * 100) + "%";
  }

  function paint(data) {
    const map = new Map();
    const byTitle = new Map();
    for (const row of data.articles || []) {
      if (row.priceUsdc == null) continue;
      map.set(norm(row.path), row);
      byTitle.set(normTitle(row.title), row);
    }
    document.querySelectorAll("main li a[href]").forEach((a) => {
      const row = map.get(norm(a.getAttribute("href"))) || byTitle.get(normTitle(a.textContent));
      const li = a.closest("li");
      if (!row || !li || li.querySelector(".pangram-price")) return;
      const price = Number(row.priceUsdc).toFixed(4);
      const split = "AI " + pct(row.fraction_ai) + " · human " + pct(row.fraction_human);

      const sup = document.createElement("sup");
      sup.className = "pangram-price";
      sup.dataset.path = norm(row.path);
      sup.dataset.price = price;
      sup.textContent = "$" + price;

      const info = document.createElement("button");
      info.type = "button";
      info.className = "pangram-why";
      info.textContent = "(i)";
      info.setAttribute("aria-label", split);

      const box = document.createElement("span");
      box.className = "pangram-box";
      box.textContent = split;
      info.addEventListener("click", (event) => {
        event.preventDefault();
        box.classList.toggle("open");
      });

      li.appendChild(document.createTextNode(" "));
      li.appendChild(sup);
      li.appendChild(document.createTextNode(" "));
      li.appendChild(info);
      li.appendChild(box);
    });
  }

  function pull() {
    fetch("/api/article-prices")
      .then((r) => r.json())
      .then((data) => {
        paint(data);
        if (data.status !== "ready" && data.status !== "error") setTimeout(pull, 1200);
      })
      .catch(() => setTimeout(pull, 2000));
  }

  pull();
})();
