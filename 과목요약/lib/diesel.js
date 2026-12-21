const DIESEL_PARTS = [
  { id: "air", name: "공기청정기·공기량 센서" },
  { id: "comp", name: "압축기" },
  { id: "ic", name: "인터쿨러" },
  { id: "acv", name: "ACV" },
  { id: "bps", name: "BPS" },
  { id: "engine", name: "엔진" },
  { id: "exm", name: "배기 매니폴드" },
  { id: "egrv", name: "EGR 밸브" },
  { id: "egrc", name: "EGR 쿨러" },
  { id: "turb", name: "터빈" },
  { id: "vane", name: "베인" },
  { id: "out", name: "배기관" }
];

function dieselFrame(sec, S) {
  const ink = "#1d2330";
  const blue = "#2563eb";
  const purple = "#8b5cf6";
  const red = "#e0582b";
  const orange = "#f59e0b";
  const yellow = "#f2b705";
  const speed = 0.35 + S.turbo;
  const phase = (S.phase % (2 * Math.PI)) * 180 / Math.PI;
  const rows = [285, 345, 405, 465];

  function outline(id) {
    const active = id === S.hot;
    return `stroke="${active ? yellow : ink}" stroke-width="${active ? 6 : 3}"`;
  }

  function part(id, content) {
    return `<g data-part="${id}" style="cursor:pointer">${content}</g>`;
  }

  function label(x, y, value, anchor = "middle") {
    return `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${ink}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${value}</text>`;
  }

  function box(x, y, width, height, id, radius = 7) {
    return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="#fff" ${outline(id)}/>`;
  }

  function circle(x, y, radius, id) {
    return `<circle cx="${x}" cy="${y}" r="${radius}" fill="#fff" ${outline(id)}/>`;
  }

  function flow(points, color, offset = 0, opening = 1, spacing = 32, width = 22) {
    const segments = [];
    let length = 0;
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1];
      const [endX, endY] = points[i];
      const dx = endX - x;
      const dy = endY - y;
      const size = Math.hypot(dx, dy);
      segments.push({ x, y, dx, dy, size, start: length });
      length += size;
    }

    const track = `<polyline points="${points.map(point => point.join(",")).join(" ")}" fill="none" stroke="${color}" stroke-opacity=".19" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const count = Math.ceil(length / spacing * opening);
    if (count === 0) return track;

    let dots = "";
    for (let i = 0; i < count; i++) {
      const distance = (((S.dist!=null?S.dist:sec * 85 * speed) + offset + i * length / count) % length + length) % length;
      const segment = segments.find(item => distance < item.start + item.size);
      const fraction = (distance - segment.start) / segment.size;
      const x = segment.x + segment.dx * fraction;
      const y = segment.y + segment.dy * fraction;
      dots += `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="5.5"/>`;
    }
    return `${track}<g fill="${color}" opacity="${opening}">${dots}</g>`;
  }

  function rotor(id, x, color) {
    const blades = Array.from({ length: 7 }, (_, i) => (
      `<path d="M 7,-5 Q 20,-30 41,-23 Q 27,-13 13,5 Z" transform="rotate(${i * 360 / 7})"/>`
    )).join("");
    return part(id, `
      ${circle(x, 640, 58, id)}
      <g transform="translate(${x} 640) rotate(${phase})" fill="${color}" stroke="${ink}" stroke-width="1.5">
        ${blades}
        <circle r="9" fill="#fff"/>
      </g>
      ${id === "comp" ? label(150, 566, "압축기") : label(520, 551, "터빈")}
    `);
  }

  const branches = rows.map((y, i) => (
    flow([[180, y], [200, y]], blue, i * 7, 1, 32, 16) +
    flow([[400, y], [420, y]], red, i * 7, 1, 32, 16)
  )).join("");

  const cylinders = rows.map(y => (
    `<circle cx="300" cy="${y}" r="23" fill="#f1f4f8" stroke="${ink}" stroke-width="3"/>`
  )).join("");

  const coolerFins = Array.from({ length: 5 }, (_, i) => {
    const y = 355 + i * 20;
    return `<path d="M28 ${y}H45 M75 ${y}H92"/>`;
  }).join("");

  const vanes = Array.from({ length: 14 }, (_, i) => (
    `<g transform="rotate(${12 + i * 360 / 14}) translate(75 0)">
      <rect x="-12" y="-3.5" width="24" height="7" rx="3" transform="rotate(${86 - 86 * S.vane})" fill="${ink}" ${S.hot==="vane"?`stroke="${yellow}" stroke-width="4"`:""}/>
    </g>`
  )).join("");

  const egrGap = 14 * S.egr;
  const egrPlate = `<path d="M426 180H${440 - egrGap} M${440 + egrGap} 180H454" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>`;

  return `
    <rect width="600" height="800" fill="#fafbfc"/>
    <g font-family="system-ui, sans-serif" font-size="26" font-weight="700">
      ${flow([[92, 640], [60, 640], [60, 450]], purple)}
      ${flow([[60, 340], [60, 200], [160, 200], [160, 250]], blue, 14)}
      ${flow([[440, 250], [440, 120], [370, 120]], red, 0, S.egr)}
      ${flow([[230, 120], [160, 120], [160, 200]], orange, 15, S.egr)}
      ${flow([[440, 500], [440, 545], [450, 562], [450, 582]], red, 11)}
      ${branches}

      ${part("air", `
        <path d="M150 785V698" fill="none" stroke="${S.hot === "air" ? yellow : ink}" stroke-width="${S.hot === "air" ? 32 : 26}" stroke-linecap="round"/>
        <path d="M150 785V698" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/>
        ${flow([[150, 785], [150, 698]], blue, 10)}
        ${label(177, 742, "공기청정기·", "start")}
        ${label(177, 772, "공기량 센서 쪽", "start")}
      `)}
      ${part("out", `
        <path d="M450 698V785" fill="none" stroke="${S.hot === "out" ? yellow : ink}" stroke-width="${S.hot === "out" ? 32 : 26}" stroke-linecap="round"/>
        <path d="M450 698V785" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/>
        ${flow([[450, 698], [450, 785]], red, 7)}
        ${label(474, 742, "배기관", "start")}
        ${label(474, 772, "(DPF 쪽)", "start")}
      `)}

      ${box(140, 250, 40, 250)}
      ${flow([[160, 250], [160, 465]], blue, 4, 1, 34, 16)}
      ${label(160, 529, "흡기")}
      ${part("exm", `
        ${box(420, 250, 40, 250, "exm")}
        ${flow([[440, 285], [440, 500]], red, 8, 1, 34, 16)}
        ${label(473, 383, "배기", "start")}
      `)}
      ${part("engine", `
        ${box(200, 250, 200, 250, "engine")}
        ${cylinders}
        ${label(300, 234, "엔진")}
      `)}
      ${part("bps", `
        ${circle(160, 300, 11, "bps")}
        <circle cx="160" cy="300" r="3" fill="${ink}"/>
        ${label(130, 307, "BPS", "end")}
      `)}

      ${part("ic", `
        ${box(18, 340, 84, 110, "ic")}
        <g fill="none" stroke="${ink}" stroke-opacity=".4" stroke-width="2">${coolerFins}</g>
        ${flow([[60, 450], [60, 395]], purple, 9)}
        ${flow([[60, 395], [60, 340]], blue, 20)}
        ${label(78, 476, "인터", "start")}${label(78, 504, "쿨러", "start")}
      `)}
      ${part("acv", `
        ${circle(105, 200, 19, "acv")}
        <path d="M89 200H121" fill="none" stroke="${blue}" stroke-opacity=".2" stroke-width="16"/>
        <path d="M91 200H119" transform="rotate(${90 * (1 - S.acv)} 105 200)" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="105" cy="200" r="3" fill="${ink}"/>
        ${label(105, 168, "ACV")}
      `)}
      ${part("egrv", `
        ${circle(440, 180, 20, "egrv")}
        ${flow([[440, 194], [440, 166]], red, 12, S.egr, 32, 16)}
        ${egrPlate}
        ${label(470, 187, "EGR 밸브", "start")}
      `)}
      ${part("egrc", `
        ${box(230, 90, 140, 60, "egrc")}
        <path d="M245 101H355 M245 139H355" fill="none" stroke="${ink}" stroke-opacity=".4" stroke-width="2"/>
        ${flow([[370, 120], [300, 120]], red, 10, S.egr)}
        ${flow([[300, 120], [230, 120]], orange, 22, S.egr)}
        ${label(300, 73, "EGR 쿨러")}
      `)}

      <path d="M150 640H450" fill="none" stroke="${ink}" stroke-width="16" stroke-linecap="round"/>
      <path d="M150 640H450" fill="none" stroke="#aeb8c7" stroke-width="8" stroke-linecap="round"/>
      ${rotor("comp", 150, blue)}
      ${rotor("turb", 450, red)}
      ${part("vane", `
        <g transform="translate(450 640)">${vanes}</g>
        ${label(546, 650, "베인", "start")}
      `)}
    </g>
  `;
}
