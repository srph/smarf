// /canvas runtime. Reads <template data-frame> elements from the page and lays
// them out on a pan/zoom canvas with Pick menus, a minimap, and a frame list.
// Pages load it with <script type="module" src="runtime/canvas.js">.
import {
  React, createRoot, createPortal, ReactFlow, ReactFlowProvider, MiniMap, Controls,
  Panel, Handle, Position, useReactFlow, useNodesInitialized, htm,
} from "./vendor-xyflow.js";

const { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo } = React;
const html = htm.bind(React.createElement);

const GAP_X = 96;
const GAP_Y = 120;
const INTERACTIVE =
  "a, button, input, textarea, select, label, summary, [contenteditable], [tabindex], [role=button], [role=slider], [role=tab]";

const PROMPTS = {
  explore: (id, file) => `Explore from ${id} in ${file}`,
  remix: (id, file) => `Remix ${id} in ${file}: `,
  settle: (id, file) =>
    `Settle on ${id} in ${file}. Use it as target output and implementation reference. Build it in the codebase's conventions and tech stack.`,
};

const ACTIONS = [
  { verb: "explore", label: "Explore from this", hint: "More variations in this direction" },
  { verb: "remix", label: "Remix this", hint: "Fork it and apply your changes" },
  { verb: "settle", label: "Settle on this", hint: "Build it in the codebase" },
];

// ---------------------------------------------------------------- page data

function readPage() {
  const file =
    document.body.dataset.file || `.kier/canvas${decodeURIComponent(location.pathname)}`;
  const seen = new Set();
  const frames = [];
  for (const t of document.querySelectorAll("template[data-frame]")) {
    const id = t.dataset.frame;
    if (!id || seen.has(id)) {
      console.warn(`[canvas] skipping template with missing or duplicate data-frame "${id}"`);
      continue;
    }
    seen.add(id);
    const content = t.content.cloneNode(true);
    const notesEl = content.querySelector("[data-notes]");
    const notes = notesEl
      ? [...notesEl.querySelectorAll("li")].map((li) => ({
          bad: li.hasAttribute("data-bad"),
          text: li.textContent.trim(),
        }))
      : [];
    notesEl?.remove();
    const parent = t.dataset.parent && t.dataset.parent !== id ? t.dataset.parent : null;
    frames.push({
      id,
      name: t.dataset.name || "",
      parent,
      width: parseInt(t.dataset.width, 10) || 800,
      content,
      notes,
    });
  }
  // Drop parents that don't exist so the frame becomes a root instead of vanishing.
  for (const f of frames) if (f.parent && !seen.has(f.parent)) f.parent = null;
  return { file, frames };
}

// ------------------------------------------------------------------- layout

// Roots (Now, A, B, C) go left to right in page order. Each fork sits one row
// below its parent; siblings spread right. Rows share a y so they line up.
function layout(frames, size) {
  const kids = new Map(frames.map((f) => [f.id, []]));
  const roots = [];
  for (const f of frames) (f.parent ? kids.get(f.parent) : roots).push(f);

  const depth = new Map();
  const visit = (f, d) => {
    depth.set(f.id, d);
    kids.get(f.id).forEach((k) => visit(k, d + 1));
  };
  roots.forEach((r) => visit(r, 0));

  const rowH = [];
  for (const f of frames) {
    const d = depth.get(f.id);
    if (d === undefined) continue; // part of a parent cycle; ignored
    rowH[d] = Math.max(rowH[d] || 0, size(f.id).h);
  }
  const rowY = [];
  let y = 0;
  for (let d = 0; d < rowH.length; d++) {
    rowY[d] = y;
    y += (rowH[d] || 0) + GAP_Y;
  }

  const span = new Map();
  const spanOf = (f) => {
    if (span.has(f.id)) return span.get(f.id);
    const ks = kids.get(f.id);
    const kidsW = ks.reduce((s, k) => s + spanOf(k), 0) + GAP_X * Math.max(0, ks.length - 1);
    const w = Math.max(size(f.id).w, kidsW);
    span.set(f.id, w);
    return w;
  };

  const pos = {};
  const place = (f, x) => {
    pos[f.id] = { x, y: rowY[depth.get(f.id)] };
    let cx = x;
    for (const k of kids.get(f.id)) {
      place(k, cx);
      cx += spanOf(k) + GAP_X;
    }
  };
  let x = 0;
  for (const r of roots) {
    place(r, x);
    x += spanOf(r) + GAP_X;
  }
  // Anything left (a parent cycle) goes in a final row.
  let stray = 0;
  for (const f of frames) {
    if (pos[f.id]) continue;
    pos[f.id] = { x: stray, y };
    stray += size(f.id).w + GAP_X;
  }
  return pos;
}

// ---------------------------------------------------------------- clipboard

async function copyText(text, fallbackInput) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  // Plain http over a Tailscale IP is not a secure context, so the async
  // clipboard API is missing there. execCommand still works.
  if (!fallbackInput) return false;
  try {
    fallbackInput.focus();
    fallbackInput.select();
    return document.execCommand("copy");
  } catch {
    return false;
  }
}

// ------------------------------------------------------------------ frames

function FrameNode({ data }) {
  const { frame, openPick, isOpen } = data;
  const host = useRef(null);

  useLayoutEffect(() => {
    const el = host.current;
    if (!el || el.childNodes.length) return;
    el.appendChild(frame.content.cloneNode(true));
    // Let people click, type and select inside mockups without panning.
    el.querySelectorAll(INTERACTIVE).forEach((n) => n.classList.add("nopan", "nodrag"));
  }, [frame]);

  return html`
    <div class="x-frame" style=${{ width: frame.width + "px" }}>
      <${Handle} type="target" position=${Position.Top} isConnectable=${false} />
      <div class="x-frame-head">
        <span class="x-frame-id">${frame.id}</span>
        <span class="x-frame-name">${frame.name}</span>
        <button
          type="button"
          class=${"x-pick nopan nodrag" + (isOpen ? " is-open" : "")}
          aria-haspopup="menu"
          aria-expanded=${isOpen ? "true" : "false"}
          onClick=${(e) => openPick(frame.id, e.currentTarget)}
        >Pick</button>
      </div>
      <div class="app x-frame-body" data-frame=${frame.id} ref=${host}></div>
      ${frame.notes.length > 0 &&
      html`<ul class="x-notes">
        ${frame.notes.map(
          (n, i) => html`<li key=${i} class=${n.bad ? "is-bad" : "is-good"}>${n.text}</li>`
        )}
      </ul>`}
      <${Handle} type="source" position=${Position.Bottom} isConnectable=${false} />
    </div>
  `;
}

const nodeTypes = { frame: FrameNode };
// React Flow sets pointer-events: none on nodes that are neither selectable,
// draggable, nor handled. A no-op handler keeps mockups clickable.
const keepPointerEvents = () => {};

// -------------------------------------------------------------- pick menu

function PickMenu({ id, anchor, onChoose, onClose }) {
  const ref = useRef(null);
  const r = anchor.getBoundingClientRect();
  const left = Math.max(8, Math.min(r.right - 240, window.innerWidth - 248));
  const top = Math.min(r.bottom + 6, window.innerHeight - 180);

  useEffect(() => {
    ref.current?.querySelector("button")?.focus();
    const onDown = (e) => {
      if (!ref.current?.contains(e.target) && e.target !== anchor) onClose();
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, [anchor, onClose]);

  const onKey = (e) => {
    const items = [...ref.current.querySelectorAll("button")];
    const i = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown") items[(i + 1) % items.length].focus();
    else if (e.key === "ArrowUp") items[(i - 1 + items.length) % items.length].focus();
    else return;
    e.preventDefault();
  };

  return createPortal(
    html`<div class="x-menu" role="menu" ref=${ref} style=${{ left, top }} onKeyDown=${onKey}>
      ${ACTIONS.map(
        (a) => html`<button key=${a.verb} type="button" role="menuitem" onClick=${() => onChoose(id, a.verb)}>
          <span>${a.label}</span><small>${a.hint}</small>
        </button>`
      )}
    </div>`,
    document.body
  );
}

function Toast({ text, onClose }) {
  const input = useRef(null);
  const [copied, setCopied] = useState(null);

  useEffect(() => {
    let alive = true;
    copyText(text, input.current).then((ok) => {
      if (!alive) return;
      setCopied(ok);
      if (!ok) {
        input.current?.focus();
        input.current?.select();
      }
    });
    return () => {
      alive = false;
    };
  }, [text]);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(onClose, 6000);
    return () => clearTimeout(t);
  }, [copied, onClose]);

  return createPortal(
    html`<div class="x-toast" role="status">
      <span class=${"x-toast-label" + (copied === false ? " is-manual" : "")}>
        ${copied === false ? "Copy this prompt" : "Copied"}
      </span>
      <input ref=${input} readonly value=${text} onFocus=${(e) => e.target.select()} />
      <button type="button" aria-label="Dismiss" onClick=${onClose}>×</button>
    </div>`,
    document.body
  );
}

// -------------------------------------------------------------- frame list

function FrameList({ frames, active, onGo }) {
  const depthOf = useMemo(() => {
    const byId = new Map(frames.map((f) => [f.id, f]));
    const d = (f, n = 0) => (f.parent && n < 20 ? d(byId.get(f.parent), n + 1) : n);
    return new Map(frames.map((f) => [f.id, d(f)]));
  }, [frames]);

  return html`<nav class="x-list" aria-label="Frames">
    ${frames.map(
      (f) => html`<button
        key=${f.id}
        type="button"
        class=${f.id === active ? "is-active" : ""}
        style=${{ paddingLeft: 8 + depthOf.get(f.id) * 12 + "px" }}
        onClick=${() => onGo(f.id)}
      >
        <b>${f.id}</b> ${f.name}
      </button>`
    )}
  </nav>`;
}

// ------------------------------------------------------------------ canvas

function Canvas({ page }) {
  const rf = useReactFlow();
  const initialized = useNodesInitialized();
  const [ready, setReady] = useState(false);
  const [pick, setPick] = useState(null); // { id, anchor }
  const [toast, setToast] = useState(null);
  const [active, setActive] = useState(page.frames[0]?.id);
  const wrap = useRef(null);
  const relayoutQueued = useRef(false);

  const [pad, setPad] = useState(40);
  // Leave room for the frame list so fitting never tucks a frame behind it.
  const measurePad = useCallback(() => {
    const list = wrap.current?.querySelector(".x-list");
    const right = list && list.offsetParent ? list.offsetWidth + 48 : 40;
    const p = { top: "40px", left: "40px", bottom: "40px", right: right + "px" };
    setPad(p);
    return p;
  }, []);

  const closePick = useCallback(() => setPick(null), []);
  const closeToast = useCallback(() => setToast(null), []);
  const openPick = useCallback(
    (id, anchor) => setPick((p) => (p && p.id === id ? null : { id, anchor })),
    []
  );

  const defaultNodes = useMemo(
    () =>
      page.frames.map((f) => ({
        id: f.id,
        type: "frame",
        position: { x: 0, y: 0 },
        data: { frame: f, openPick, isOpen: false },
      })),
    [page, openPick]
  );
  const defaultEdges = useMemo(
    () =>
      page.frames
        .filter((f) => f.parent)
        .map((f) => ({
          id: `${f.parent}->${f.id}`,
          source: f.parent,
          target: f.id,
          type: "smoothstep",
          className: "x-fork",
          selectable: false,
          focusable: false,
        })),
    [page]
  );

  // Keep Pick state in node data so the open button can show it.
  useEffect(() => {
    rf.setNodes((ns) =>
      ns.map((n) => ({ ...n, data: { ...n.data, openPick, isOpen: pick?.id === n.id } }))
    );
  }, [pick, openPick, rf]);

  const applyLayout = useCallback(() => {
    const sizes = new Map(
      rf.getNodes().map((n) => [n.id, { w: n.measured?.width || 0, h: n.measured?.height || 0 }])
    );
    const pos = layout(page.frames, (id) => sizes.get(id) || { w: 0, h: 0 });
    rf.setNodes((ns) => ns.map((n) => ({ ...n, position: pos[n.id] || n.position })));
  }, [page, rf]);

  useEffect(() => {
    if (!initialized || ready) return;
    applyLayout();
    requestAnimationFrame(() => {
      rf.fitView({ padding: measurePad(), maxZoom: 1 });
      setReady(true);
      document.dispatchEvent(new CustomEvent("canvas:ready"));
    });
  }, [initialized, ready, applyLayout, rf, measurePad]);

  // A mockup that changes height (an expanded state, say) would overlap the
  // row below it, so re-run the layout. Viewport stays where it is.
  const onNodesChange = useCallback(
    (changes) => {
      if (!ready || relayoutQueued.current) return;
      if (!changes.some((c) => c.type === "dimensions")) return;
      relayoutQueued.current = true;
      requestAnimationFrame(() => {
        relayoutQueued.current = false;
        applyLayout();
      });
    },
    [ready, applyLayout]
  );

  const trackActive = useCallback(() => {
    const box = wrap.current?.getBoundingClientRect();
    if (!box) return;
    const c = rf.screenToFlowPosition({ x: box.left + box.width / 2, y: box.top + box.height / 2 });
    let best = null;
    let bestD = Infinity;
    for (const n of rf.getNodes()) {
      const w = n.measured?.width || 0;
      const h = n.measured?.height || 0;
      const dx = Math.max(n.position.x - c.x, 0, c.x - (n.position.x + w));
      const dy = Math.max(n.position.y - c.y, 0, c.y - (n.position.y + h));
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = n.id;
      }
    }
    if (best) setActive(best);
  }, [rf]);

  const goTo = useCallback(
    (id) => {
      setActive(id);
      rf.fitView({ nodes: [{ id }], padding: measurePad(), maxZoom: 1, duration: 400 });
    },
    [rf, measurePad]
  );

  const choose = useCallback(
    (id, verb) => {
      setPick(null);
      setToast({ text: PROMPTS[verb](id, page.file), key: Date.now() });
    },
    [page.file]
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setPick(null);
        setToast(null);
        return;
      }
      const typing = e.target.closest?.("input, textarea, select, [contenteditable]");
      if (typing) return;
      if (e.shiftKey && (e.key === "!" || e.code === "Digit1")) {
        e.preventDefault();
        rf.fitView({ padding: measurePad(), maxZoom: 1, duration: 300 });
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [rf, measurePad]);

  return html`<div class=${"x-canvas" + (ready ? " is-ready" : "")} ref=${wrap}>
    <${ReactFlow}
      defaultNodes=${defaultNodes}
      defaultEdges=${defaultEdges}
      nodeTypes=${nodeTypes}
      onNodesChange=${onNodesChange}
      onNodeClick=${keepPointerEvents}
      nodesDraggable=${false}
      nodesConnectable=${false}
      elementsSelectable=${false}
      nodesFocusable=${false}
      edgesFocusable=${false}
      panOnScroll=${true}
      zoomOnScroll=${false}
      zoomOnPinch=${true}
      zoomOnDoubleClick=${false}
      minZoom=${0.05}
      maxZoom=${2}
      colorMode="system"
      proOptions=${{ hideAttribution: true }}
      onMoveStart=${closePick}
      onMoveEnd=${trackActive}
    >
      <${Controls} position="bottom-left" showInteractive=${false} fitViewOptions=${{ padding: pad, maxZoom: 1, duration: 300 }} />
      <${MiniMap} position="bottom-right" pannable=${true} zoomable=${true} nodeBorderRadius=${4} />
      ${page.frames.length > 1 &&
      html`<${Panel} position="top-right"><${FrameList} frames=${page.frames} active=${active} onGo=${goTo} /></${Panel}>`}
    </${ReactFlow}>
    ${pick && html`<${PickMenu} id=${pick.id} anchor=${pick.anchor} onChoose=${choose} onClose=${closePick} />`}
    ${toast && html`<${Toast} key=${toast.key} text=${toast.text} onClose=${closeToast} />`}
  </div>`;
}

// -------------------------------------------------------------------- boot

const page = readPage();
const mount = document.createElement("div");
mount.className = "x-mount";
document.body.appendChild(mount);

if (!page.frames.length) {
  mount.innerHTML = '<p class="x-empty">No frames. Add &lt;template data-frame="A"&gt; elements to this page.</p>';
} else {
  createRoot(mount).render(html`<${ReactFlowProvider}><${Canvas} page=${page} /></${ReactFlowProvider}>`);
}
