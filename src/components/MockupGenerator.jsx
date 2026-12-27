import React, { useEffect, useRef, useState } from "react";

const CATEGORIES = [
  { id: "women", label: "نسائية" },
  { id: "men", label: "رجالية" },
  { id: "boys", label: "أطفال ذكور" },
  { id: "girls", label: "أطفال بنات" }
];

export default function MockupGenerator() {
  const [templates, setTemplates] = useState([]);
  const [selectedCats, setSelectedCats] = useState(["women", "men", "boys", "girls"]);
  const [activeId, setActiveId] = useState("");
  const [checkedIds, setCheckedIds] = useState(new Set());
  const [placements, setPlacements] = useState({});
  const [watermarkText, setWatermarkText] = useState("NAHTAS PREVIEW");
  const [watermarkEnabled, setWatermarkEnabled] = useState(true);
  const [exportsList, setExportsList] = useState([]);
  const [status, setStatus] = useState("");

  const canvasRef = useRef(null);
  const designImgRef = useRef(null);
  const loadedImagesRef = useRef({});
  const dragStateRef = useRef({ dragging: false, offsetX: 0, offsetY: 0 });

  useEffect(() => {
    fetch("/mockups/mockupTemplates.json")
      .then((res) => res.json())
      .then((data) => {
        if (!Array.isArray(data) || data.length === 0) return;
        setTemplates(data);
        setActiveId(data[0].id);
        setCheckedIds(new Set(data.map((t) => t.id)));
        const initialPlacements = {};
        data.forEach((t) => {
          initialPlacements[t.id] = { ...(t.box || { x: 0.5, y: 0.5, scale: 0.36, rot: 0 }) };
        });
        setPlacements(initialPlacements);
      })
      .catch(() => setStatus("تعذر قراءة mockupTemplates.json"));
  }, []);

  const filteredTemplates = templates.filter((t) => selectedCats.includes(t.category));
  const activeTemplate = templates.find((t) => t.id === activeId) || filteredTemplates[0];
  const activePlacement = activeTemplate
    ? placements[activeTemplate.id] || { x: 0.5, y: 0.5, scale: 0.36, rot: 0 }
    : { x: 0.5, y: 0.5, scale: 0.36, rot: 0 };

  function loadImage(src) {
    if (loadedImagesRef.current[src]) return Promise.resolve(loadedImagesRef.current[src]);
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        loadedImagesRef.current[src] = img;
        resolve(img);
      };
      img.onerror = reject;
      img.src = src;
    });
  }

  function drawWatermark(ctx, w, h) {
    if (!watermarkEnabled || !watermarkText.trim()) return;
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold ${Math.round(w * 0.045)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-Math.PI / 6);
    for (let y = -h; y <= h; y += w * 0.22) {
      for (let x = -w; x <= w; x += w * 0.45) {
        ctx.fillText(watermarkText, x, y);
      }
    }
    ctx.restore();
  }

  async function drawScene(ctx, w, h, tplId) {
    const tpl = templates.find((t) => t.id === tplId);
    if (!tpl) return;
    ctx.clearRect(0, 0, w, h);

    try {
      const bg = await loadImage(tpl.src);
      ctx.drawImage(bg, 0, 0, w, h);
    } catch {
      ctx.fillStyle = tpl.id.includes("white") ? "#e2e8f0" : "#1e293b";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = tpl.id.includes("white") ? "#334155" : "#94a3b8";
      ctx.font = "bold 28px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`ضع الصورة في: ${tpl.src}`, w / 2, h / 2);
    }

    if (designImgRef.current) {
      const p = placements[tpl.id] || tpl.box || { x: 0.5, y: 0.5, scale: 0.36, rot: 0 };
      const drawW = w * p.scale;
      const drawH = drawW * (designImgRef.current.height / designImgRef.current.width);
      ctx.save();
      ctx.globalCompositeOperation = tpl.blend || "source-over";
      ctx.translate(w * p.x, h * p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.drawImage(designImgRef.current, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    }

    drawWatermark(ctx, w, h);
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !activeTemplate) return;
    const ctx = canvas.getContext("2d");
    drawScene(ctx, canvas.width, canvas.height, activeTemplate.id);
  }, [templates, activeTemplate, placements, watermarkText, watermarkEnabled]);

  function handleDesignUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        designImgRef.current = img;
        const canvas = canvasRef.current;
        if (canvas && activeTemplate) {
          drawScene(canvas.getContext("2d"), canvas.width, canvas.height, activeTemplate.id);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function handlePointerDown(e) {
    if (!designImgRef.current || !activeTemplate) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    dragStateRef.current = {
      dragging: true,
      offsetX: activePlacement.x - nx,
      offsetY: activePlacement.y - ny
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e) {
    if (!dragStateRef.current.dragging || !activeTemplate) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const x = Math.min(0.9, Math.max(0.1, nx + dragStateRef.current.offsetX));
    const y = Math.min(0.9, Math.max(0.1, ny + dragStateRef.current.offsetY));
    setPlacements((prev) => ({
      ...prev,
      [activeTemplate.id]: { ...activePlacement, x, y }
    }));
  }

  function handlePointerUp() {
    dragStateRef.current.dragging = false;
  }

  function applyToChecked() {
    if (!activeTemplate) return;
    setPlacements((prev) => {
      const next = { ...prev };
      checkedIds.forEach((id) => {
        next[id] = { ...activePlacement };
      });
      return next;
    });
    setStatus("تم تطبيق المقاس والزاوية على القوالب المحددة.");
  }

  async function handleExportAll() {
    if (!designImgRef.current) {
      setStatus("ارفع ملف PNG أولاً.");
      return;
    }
    const targets = templates.filter((t) => checkedIds.has(t.id));
    const off = document.createElement("canvas");
    off.width = 1600;
    off.height = 1600;
    const offCtx = off.getContext("2d");
    const results = [];

    for (let i = 0; i < targets.length; i++) {
      const t = targets[i];
      setStatus(`جاري التوليد (${i + 1}/${targets.length})...`);
      await drawScene(offCtx, off.width, off.height, t.id);
      results.push({
        id: t.id,
        name: t.name,
        url: off.toDataURL("image/png"),
        filename: `nahtas-${t.id}-preview.png`
      });
    }

    setExportsList(results);
    setStatus(`اكتمل توليد ${results.length} صور.`);
  }

  return (
    <div dir="rtl" style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: 20, padding: 20 }}>
      <aside style={{ background: "#1e293b", color: "#f8fafc", padding: 16, borderRadius: 12 }}>
        <h2 style={{ marginTop: 0 }}>مولّد الموكاب - NAHTAS</h2>

        <div style={{ marginBottom: 12 }}>
          <label>1. ارفع التصميم (PNG)</label>
          <input type="file" accept="image/png,image/webp" onChange={handleDesignUpload} />
        </div>

        <div style={{ marginBottom: 12 }}>
          <div>2. الفئات</div>
          {CATEGORIES.map((c) => (
            <label key={c.id} style={{ display: "inline-flex", gap: 6, marginLeft: 12 }}>
              <input
                type="checkbox"
                checked={selectedCats.includes(c.id)}
                onChange={(e) =>
                  setSelectedCats((prev) =>
                    e.target.checked ? [...prev, c.id] : prev.filter((x) => x !== c.id)
                  )
                }
              />
              {c.label}
            </label>
          ))}
        </div>

        <div style={{ marginBottom: 12, maxHeight: 220, overflow: "auto" }}>
          {filteredTemplates.map((t) => (
            <div
              key={t.id}
              onClick={() => setActiveId(t.id)}
              style={{
                padding: 8,
                marginBottom: 6,
                borderRadius: 8,
                cursor: "pointer",
                background: activeTemplate?.id === t.id ? "#334155" : "#0f172a",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <span>{t.name}</span>
              <input
                type="checkbox"
                checked={checkedIds.has(t.id)}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) =>
                  setCheckedIds((prev) => {
                    const next = new Set(prev);
                    e.target.checked ? next.add(t.id) : next.delete(t.id);
                    return next;
                  })
                }
              />
            </div>
          ))}
        </div>

        <div style={{ marginBottom: 12 }}>
          <div>الحجم: {Math.round(activePlacement.scale * 100)}%</div>
          <input
            type="range"
            min="15"
            max="90"
            value={Math.round(activePlacement.scale * 100)}
            onChange={(e) =>
              activeTemplate &&
              setPlacements((prev) => ({
                ...prev,
                [activeTemplate.id]: { ...activePlacement, scale: Number(e.target.value) / 100 }
              }))
            }
          />
          <div>الدوران: {activePlacement.rot}°</div>
          <input
            type="range"
            min="-45"
            max="45"
            value={activePlacement.rot}
            onChange={(e) =>
              activeTemplate &&
              setPlacements((prev) => ({
                ...prev,
                [activeTemplate.id]: { ...activePlacement, rot: Number(e.target.value) }
              }))
            }
          />
        </div>

        <div style={{ marginBottom: 12 }}>
          <input
            type="text"
            value={watermarkText}
            onChange={(e) => setWatermarkText(e.target.value)}
            style={{ width: "100%", padding: 8, borderRadius: 6, marginBottom: 6 }}
          />
          <label style={{ display: "flex", gap: 6 }}>
            <input
              type="checkbox"
              checked={watermarkEnabled}
              onChange={(e) => setWatermarkEnabled(e.target.checked)}
            />
            تفعيل العلامة المائية
          </label>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" onClick={applyToChecked} style={{ flex: 1, padding: 10 }}>
            تطبيق على المحددة
          </button>
          <button type="button" onClick={handleExportAll} style={{ flex: 1, padding: 10 }}>
            تصدير الكل
          </button>
        </div>

        {status && <div style={{ marginTop: 10, fontSize: 13 }}>{status}</div>}
      </aside>

      <main>
        <canvas
          ref={canvasRef}
          width={900}
          height={900}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          style={{ width: "100%", maxWidth: 700, borderRadius: 12, background: "#0f172a", cursor: "grab" }}
        />

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 12, marginTop: 16 }}>
          {exportsList.map((item) => (
            <div key={item.id} style={{ background: "#1e293b", padding: 8, borderRadius: 8, textAlign: "center" }}>
              <img src={item.url} alt={item.name} style={{ width: "100%", borderRadius: 6 }} />
              <a href={item.url} download={item.filename} style={{ color: "#38bdf8", fontSize: 12 }}>
                تحميل {item.name}
              </a>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}