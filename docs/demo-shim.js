// Client-side fetch interceptor for static GitHub Pages Demo (zero backend required)
(function () {
  const nativeFetch = window.fetch.bind(window);
  let dataPromise = null;
  let scannerActive = false;

  function loadData() {
    if (!dataPromise) {
      dataPromise = nativeFetch("./demo-data.json").then((r) => r.json());
    }
    return dataPromise;
  }

  function jsonResponse(obj, status = 200) {
    return new Response(JSON.stringify(obj), {
      status,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  }

  window.fetch = async function (input, init = {}) {
    const urlStr = typeof input === "string" ? input : (input && input.url) || "";
    let parsed;
    try {
      parsed = new URL(urlStr, window.location.href);
    } catch {
      return nativeFetch(input, init);
    }

    const path = parsed.pathname;
    if (!path.startsWith("/api/")) {
      return nativeFetch(input, init);
    }

    const db = await loadData();
    const method = ((init && init.method) || "GET").toUpperCase();

    if (method === "GET") {
      if (path === "/api/applications/file") {
        const slug = (parsed.searchParams.get("slug") || "").replace(/^\/+|\/+$/g, "");
        const name = (parsed.searchParams.get("name") || "").replace(/^\/+|\/+$/g, "");
        const hit = (db.app_files || {})[`${slug}/${name}`];
        return jsonResponse(hit || { ok: false, filename: name, content: "Sample file preview." });
      }
      if (db.get && db.get[path] !== undefined) {
        return jsonResponse(db.get[path]);
      }
      return jsonResponse({ ok: true, demo_mode: true });
    }

    // POST handlers
    let body = {};
    try {
      body = init && init.body ? JSON.parse(init.body) : {};
    } catch {
      body = {};
    }

    if (path === "/api/tracker/update" || path === "/api/tracker/add") {
      const tracker = db.get["/api/tracker"] || [];
      const comp = (body.company || "").trim();
      const role = (body.role || "").trim();
      const idx = tracker.findIndex(
        (r) => (r.company || "").toLowerCase() === comp.toLowerCase() && (r.role || "").toLowerCase() === role.toLowerCase()
      );
      const row = {
        company: comp || "Demo Company",
        role: role || "Senior Product Manager",
        status: body.status || "shortlisted",
        applied_date: new Date().toISOString().slice(0, 10),
        follow_up_date: body.follow_up_date || "",
        notes: body.notes || "",
        link: body.link || "",
        location: body.location || "Remote",
        sponsorship: body.sponsorship || "Unknown",
        score: body.score || "8.5",
      };
      if (idx >= 0) tracker[idx] = { ...tracker[idx], ...row };
      else tracker.unshift(row);
      db.get["/api/tracker"] = tracker;
      return jsonResponse({ status: "success", tracker });
    }

    if (path === "/api/watchlist/add" || path === "/api/watchlist/remove") {
      const wl = db.get["/api/watchlist"] || { companies: [], jobs: [] };
      const comp = (body.company || "").trim();
      if (path.endsWith("/add") && comp && !wl.companies.includes(comp)) {
        wl.companies.push(comp);
      } else if (path.endsWith("/remove")) {
        wl.companies = wl.companies.filter((c) => c.toLowerCase() !== comp.toLowerCase());
      }
      db.get["/api/watchlist"] = wl;
      return jsonResponse({ ok: true, companies: wl.companies, jobs: wl.jobs });
    }

    if (path === "/api/profile") {
      const prof = { ...(db.get["/api/profile"] || {}), ...body, updated_at: new Date().toISOString() };
      db.get["/api/profile"] = prof;
      return jsonResponse({ ok: true, profile: prof });
    }

    if (path === "/api/scanner/toggle") {
      scannerActive = !scannerActive;
      return jsonResponse({ scanner_active: scannerActive });
    }

    if (path.startsWith("/api/integrations/")) {
      return jsonResponse({
        ok: false,
        success: false,
        demo_mode: true,
        status: "disabled",
        message: "Disabled in Static GitHub Pages Demo (synthetic data only).",
      });
    }

    if (path === "/api/jobs/score" || path === "/api/jobs/scrutinize") {
      const base = JSON.parse(JSON.stringify(db.post[path] || {}));
      if (body.company) base.company = body.company;
      if (body.role) base.role = body.role;
      if (body.jd_text) base.jd_text = body.jd_text;
      return jsonResponse(base);
    }

    if (db.post && db.post[path] !== undefined) {
      return jsonResponse(db.post[path]);
    }

    return jsonResponse({
      ok: true,
      demo_mode: true,
      message: "Interactive preview response in Static GitHub Pages Demo.",
    });
  };
})();
