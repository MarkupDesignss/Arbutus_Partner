import React, { useRef, useEffect } from "react";

const isNumber = (value) =>
  typeof value === "number" && Number.isFinite(value);

const formatPercent = (value) =>
  isNumber(value) ? `${value.toFixed(2)}%` : "—";

export const ScatterTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const p = payload[0]?.payload;
  if (!p) return null;

  return (
    <div
      style={{
        background: "#1e293b",
        color: "#fff",
        padding: "10px 14px",
        borderRadius: 8,
        fontSize: 13,
        border: "1px solid #475569",
        pointerEvents: "none",
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 4 }}>
        {p.fund_name || "Fund"}
      </div>
      <div>Risk: {Number(p.x).toFixed(2)}</div>
      <div>Return: {Number(p.y).toFixed(2)}%</div>
      {p.type === "current" && (
        <div style={{ color: "#fde68a", marginTop: 4, fontWeight: 600 }}>
          Current Fund
        </div>
      )}
      {p.type === "avg" && (
        <div style={{ color: "#93c5fd", marginTop: 4 }}>Category Average</div>
      )}
    </div>
  );
};

export const ScatterDot = (props) => {
  const { cx, cy, payload } = props;
  if (cx == null || cy == null) return null;

  const styleMap = {
    current: { fill: "#c8483f", r: 9, fillOpacity: 1 },
    avg: { fill: "#3b82f6", r: 7, fillOpacity: 0.65 },
    other: { fill: "#9aa3ad", r: 6, fillOpacity: 0.75 },
  };

  const s = styleMap[payload?.type] ?? styleMap.other;
  return <circle cx={cx} cy={cy} r={s.r} fill={s.fill} fillOpacity={s.fillOpacity} />;
};

export const BarTooltipBox = ({
  visible,
  x,
  y,
  period,
  mean,
  fund,
  band,
  containerWidth,
  containerHeight,
}) => {
  if (!visible) return null;

  const availableWidth = containerWidth || window.innerWidth;
  const availableHeight = containerHeight || 340;
  const TOOLTIP_WIDTH = Math.min(210, Math.max(0, availableWidth - 16));
  const hasBand = band && ["min", "q1", "q2", "q3", "max"].some(
    (key) => isNumber(band[key])
  );
  const estimatedHeight = hasBand ? 240 : 100;

  let left = x + 14;
  if (left + TOOLTIP_WIDTH > availableWidth) {
    left = x - TOOLTIP_WIDTH - 14;
  }
  left = Math.max(8, Math.min(left, availableWidth - TOOLTIP_WIDTH - 8));
  const top = Math.max(
    8,
    Math.min(y + 12, availableHeight - estimatedHeight - 8)
  );

  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: TOOLTIP_WIDTH,
        boxSizing: "border-box",
        background: "#172033",
        color: "#fff",
        borderRadius: 10,
        padding: "14px 16px",
        pointerEvents: "none",
        zIndex: 999999,
        whiteSpace: "nowrap",
      }}
    >
      <div
        style={{
          fontSize: 18,
          fontWeight: 700,
          marginBottom: 10,
        }}
      >
        {period}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 5,
        }}
      >
        <span
          style={{
            width: 14,
            height: 14,
            borderRadius: 4,
            background: "#7dd3fc",
          }}
        />
        <span style={{ fontSize: 14 }}>
          Mean : {formatPercent(mean)}
        </span>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <span
          style={{
            width: 14,
            height: 14,
            borderRadius: "50%",
            background: "#d84d42",
          }}
        />
        <span style={{ fontSize: 14 }}>
          Fund : {formatPercent(fund)}
        </span>
      </div>
      {hasBand && (
        <div
          style={{
            marginTop: 10,
            paddingTop: 8,
            borderTop: "1px solid #475569",
            fontSize: 12,
            lineHeight: 1.7,
          }}
        >
          {[
            ["Min", "min"],
            ["Q1 (25%)", "q1"],
            ["Median (Q2)", "q2"],
            ["Q3 (75%)", "q3"],
            ["Max", "max"],
          ].map(([label, key]) => (
            <div key={key} style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <span>{label}</span>
              <span>{formatPercent(band[key])}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const AnnualizedReturnCanvas = ({
  barData,
  quartileBands,
  yMin,
  yMax,
  yTickInterval,
}) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1 });

  const [tooltip, setTooltip] = React.useState({
    visible: false,
    x: 0,
    y: 0,
    period: "",
    mean: null,
    fund: null,
  });

  const hitRectsRef = useRef([]);

  // Padding configuration
  const PADDING = { top: 28, right: 18, bottom: 50, left: 66 };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { w: W, h: H, dpr } = sizeRef.current;
    if (!W || !H) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    ctx.imageSmoothingEnabled = true;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const chartW = W - PADDING.left - PADDING.right;
    const chartH = H - PADDING.top - PADDING.bottom;

    const n = barData.length;
    hitRectsRef.current = [];
    if (!n || chartW <= 0 || chartH <= 0) return;

    // yMin should be 0 or close to 0 for bars to start from axis
    const effectiveYMin = Math.min(0, yMin);
    const effectiveYMax = Math.max(yMax, 0);
    const yRange = effectiveYMax - effectiveYMin || 1;

    const toY = (val) => PADDING.top + chartH - ((val - effectiveYMin) / yRange) * chartH;
    const axisY = toY(0); // Y position of the x-axis (where y=0)
    const chartBottomY = PADDING.top + chartH; // bottom of the plotting area

    const colW = chartW / n;
    const barW = colW * 0.42;

    // ── Y axis labels ──────────────────────────────────────────────────
    const step = Number(yTickInterval) > 0 ? Number(yTickInterval) : 5;
    ctx.font = "11px sans-serif";
    ctx.fillStyle = "#64748b";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    // Show labels from effectiveYMin to effectiveYMax
    for (let v = effectiveYMin; v <= effectiveYMax; v += step) {
      const py = toY(v);
      ctx.fillText(`${Number(v).toFixed(0)}%`, PADDING.left - 8, py);
    }

    // ── X axis line at y=0 ────────────────────────────────────────────
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PADDING.left, axisY);
    ctx.lineTo(W - PADDING.right, axisY);
    ctx.stroke();

    // ── Y axis line ────────────────────────────────────────────────────
    ctx.beginPath();
    ctx.moveTo(PADDING.left, PADDING.top);
    ctx.lineTo(PADDING.left, PADDING.top + chartH);
    ctx.stroke();

    // ── Quartile boxes ────────────────────────────────────────────────
    barData.forEach((item, i) => {
      const cx = PADDING.left + (i + 0.5) * colW;
      const q = quartileBands[item.period] || {};
      const bLeft = cx - barW / 2;

      // Draw each quartile from its actual API values, including negatives.
      // The fund return and the zero axis must not determine box boundaries.
      const { min, q1, q2, q3, max } = q;

      const hasRange = isNumber(min) && isNumber(max) && min <= max;
      const hasIQR = isNumber(q1) && isNumber(q3) && q1 <= q3;

      // Light full-range box: category minimum to category maximum.
      if (hasRange) {
        const top = toY(max);
        const bottom = toY(min);
        const height = bottom - top;

        ctx.fillStyle = "rgba(173,216,230,0.25)";
        ctx.strokeStyle = "#93c8d8";
        ctx.lineWidth = 0.8;
        if (height > 0) ctx.fillRect(bLeft, top, barW, height);
        ctx.strokeRect(bLeft, top, barW, height);

        // Minimum and maximum end caps.
        ctx.strokeStyle = "#7ab8cc";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx - barW / 4, top);
        ctx.lineTo(cx + barW / 4, top);
        ctx.moveTo(cx - barW / 4, bottom);
        ctx.lineTo(cx + barW / 4, bottom);
        ctx.stroke();
      }

      // Darker interquartile box: 25th to 75th percentile.
      if (hasIQR) {
        const top = toY(q3);
        const bottom = toY(q1);
        const height = bottom - top;

        ctx.fillStyle = "rgba(135,200,218,0.45)";
        ctx.strokeStyle = "#6aafca";
        ctx.lineWidth = 0.8;
        if (height > 0) ctx.fillRect(bLeft, top, barW, height);
        ctx.strokeRect(bLeft, top, barW, height);
      }

      // Q2 is the median, not the category mean.
      if (isNumber(q2)) {
        const medianY = toY(q2);
        ctx.strokeStyle = "#3a95af";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bLeft, medianY);
        ctx.lineTo(bLeft + barW, medianY);
        ctx.stroke();
      }

      // Tooltip hit area
      hitRectsRef.current.push({
        x1: bLeft,
        x2: bLeft + barW,
        y1: PADDING.top,
        y2: PADDING.top + chartH,
        period: item.period,
        mean: item.mean,
        fund: item.fund,
        band: q,
      });

      // ✅ X axis label — placed at the bottom of the chart so it never
      // overlaps with bars / red dots that go below zero.
      ctx.fillStyle = "#0f172a";
      ctx.font = "12px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(item.period, cx, chartBottomY + 8);
    });

    // ── Mean connecting line ──────────────────────────────────────────
    ctx.strokeStyle = "#2a9d8f";
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    ctx.beginPath();
    let previousMeanAvailable = false;
    barData.forEach((item, i) => {
      if (!isNumber(item.mean)) {
        previousMeanAvailable = false;
        return;
      }
      const cx = PADDING.left + (i + 0.5) * colW;
      const py = toY(item.mean);
      if (!previousMeanAvailable) ctx.moveTo(cx, py);
      else ctx.lineTo(cx, py);
      previousMeanAvailable = true;
    });
    ctx.stroke();

    // Mean dots
    barData.forEach((item, i) => {
      if (!isNumber(item.mean)) return;
      const cx = PADDING.left + (i + 0.5) * colW;
      const py = toY(item.mean);
      ctx.beginPath();
      ctx.arc(cx, py, 3, 0, Math.PI * 2);
      ctx.fillStyle = "#2a9d8f";
      ctx.fill();
    });

    // Red fund dots
    barData.forEach((item, i) => {
      if (!isNumber(item.fund)) return;
      const cx = PADDING.left + (i + 0.5) * colW;
      const py = toY(item.fund);
      ctx.beginPath();
      ctx.arc(cx, py, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#c8483f";
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
  };

  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const w = container.clientWidth;
      const h = container.clientHeight;
      const dpr = window.devicePixelRatio || 1;

      sizeRef.current = { w, h, dpr };

      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);

      draw();
    };

    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [barData, quartileBands, yMin, yMax, yTickInterval]);

  const handleMouseMove = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    const hit = hitRectsRef.current.find(
      (r) => mx >= r.x1 && mx <= r.x2 && my >= r.y1 && my <= r.y2
    );

    if (hit) {
      setTooltip({
        visible: true,
        x: mx,
        y: my,
        period: hit.period,
        mean: hit.mean,
        fund: hit.fund,
        band: hit.band,
      });
    } else {
      setTooltip((t) => ({ ...t, visible: false }));
    }
  };

  const handleMouseLeave = () =>
    setTooltip((t) => ({ ...t, visible: false }));

  return (
    <div
      ref={containerRef}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "visible",
        zIndex: 9999,
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ display: "block", width: "100%", height: "100%" }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        role="img"
        aria-label="Annualized return chart showing quartile boxes, fund dots, and mean line"
      />
      <BarTooltipBox
        {...tooltip}
        containerWidth={sizeRef.current.w}
        containerHeight={sizeRef.current.h}
      />
    </div>
  );
};