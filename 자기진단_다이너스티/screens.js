/* Hi-DS 스캐너 화면 그리기 (웹 애니메이션과 PDF가 같이 씀)
   화면 글자·값은 실습 때 찍은 진단기 사진 그대로. */
(function () {
  const SENSORS = [
    ["11.G-센서", "0.0", "V"], ["12.발전기L단자", "LOW", ""], ["13.저압스위치", "ON", ""],
    ["14.스로틀위치센서", "0", "mV"], ["15.고압스위치", "ON", ""], ["16.점화스위치", "ON", ""],
    ["17.매뉴얼스위치", "5.0", "V"], ["18.헤드램프스위치", "OFF", ""], ["21.조향휠센서1:2", "ON : ON", ""],
    ["22.앞차고센서", "EL0000", ""], ["23.뒤차고센서", "ERR0000", ""], ["24.차속센서", "0", "Km/h"],
    ["25.뒤압력센서", "5.0", "V"], ["26.정지등스위치", "OFF", ""], ["31.변속레버 R", "OFF", ""],
    ["33.도어스위치", "ON", ""], ["34.악셀스위치", "ON", ""]
  ];
  const CODES = {
    ecs: ["11.G-센서이상", "22.앞차고센서이상", "23.뒤차고센서이상", "25.뒤압력센서이상"],
    abs: ["66.앞좌측휠센서단락", "67.앞우측휠센서단락", "56.배터리전압낮음", "34.뒤우측휠속도센서(AIR-GAP)",
          "77.ABS제어장치이상", "64.뒤좌측휠센서단선/단락(BATT)", "62.앞좌측휠센서단선/단락(BATT)"],
    at: ["83.SCSV-A 이상", "41.SCSV-A 단선"]
  };
  const CARS_L = ["61. 에쿠스", "62. 에쿠스(VI)", "63. 에쿠스리무진VI", "64. 에쿠스(VI F/L)", "65. 에쿠스리무진FL",
                  "66. 뉴다이너스티", "67. 다이너스티", "68. 아슬란(AG)", "69. EQ900(HI)", "70. G70(IK)"];
  const CARS_R = ["71. G80(DH)", "72. 제네시스(DH)", "73. 제네시스", "74. 뉴그랜져", "75. 그랜져",
                  "76. 그레이스", "77. 리베로", "78. 포터 II", "79. 뉴-포터", "80. 스타렉스"];
  const SYSTEMS = ["01. 엔진제어 가솔린", "02. 엔진제어 LPG", "03. 자동변속", "04. 제동제어", "05. 에어백",
                   "06. 전자제어서스펜션", "07. 트랙션제어", "08. 오토에어콘"];
  const DIAG = ["01. 자기진단", "02. 센서출력", "03. 액츄에이터 검사", "04. 센서출력 & 자기진단",
                "05. 센서출력 & 액츄에이터", "06. 센서출력 & 미터/출력", "07. 주행데이터 검색"];

  const el = (cls, text, style) => {
    const d = document.createElement("div");
    d.className = cls;
    if (text != null) d.textContent = text;
    if (style) Object.assign(d.style, style);
    return d;
  };
  const at = (top, extra) => Object.assign({ top: top + "%" }, extra || {});

  function title(box, text, page) {
    box.appendChild(el("s-title", text));
    if (page) box.appendChild(el("s-page", page));
  }
  function softkeys(box, keys) {
    const bar = el("s-keys");
    keys.forEach(k => bar.appendChild(el(k ? "s-key" : "s-key empty", k)));
    box.appendChild(bar);
  }
  function row(box, top, text, on, left, width) {
    box.appendChild(el(on ? "s-row on" : "s-row", text, at(top, { left: left + "%", width: width + "%" })));
  }

  const draw = {
    off() {},
    result(box) { title(box, "자기진단"); },
    func(box, s) {
      title(box, "기능 선택", "1/1");
      ["01. 차량통신", "02. 스코프/미터/출력", "03. KOBD 차량진단기능", "04. 주행 데이터 검색", "05. PC통신", "06. 환경설정"]
        .forEach((t, i) => row(box, 16 + i * 7.8, t, i === (s.cur || 0), 20, 60));
    },
    maker(box, s) {
      title(box, "제조회사 선택");
      ["01. 현대자동차", "02. 기아자동차", "03. GM  대우차", "04. 쌍용자동차", "05. 르노삼성차"]
        .forEach((t, i) => row(box, 18 + i * 7.8, t, i === (s.cur || 0), 21, 58));
    },
    cars(box, s) {
      if (s.first) {
        title(box, "차종 선택", "·/99");
        box.appendChild(el("s-center", "(1번부터 차종 목록)", at(42)));
        return;
      }
      title(box, "차종 선택", s.cur + "/99");
      box.classList.add("is-cars");
      CARS_L.forEach((t, i) => row(box, 13 + i * 8.3, t, 61 + i === s.cur, 1, 49));
      CARS_R.forEach((t, i) => row(box, 13 + i * 8.3, t, 71 + i === s.cur, 51, 48));
    },
    system(box, s) {
      title(box, "제어장치 선택", (s.cur + 1) + "/9");
      box.appendChild(el("s-row", "차    종 : " + s.car, at(13.5, { left: "17%", width: "80%" })));
      SYSTEMS.forEach((t, i) => row(box, 24 + i * 7.8, t, i === s.cur, 17, 66));
    },
    spec(box, s) {
      title(box, "사양 선택", "1/2");
      box.appendChild(el("s-row", "차    종 : " + s.car, at(14, { left: "18%", width: "80%" })));
      box.appendChild(el("s-row", "제어장치 : 제동제어", at(22, { left: "18%", width: "80%" })));
      ["01. ~2003.04", "02. 2003.05~"].forEach((t, i) => row(box, 32 + i * 7.8, t, i === 0, 13, 74));
    },
    diag(box, s) {
      title(box, "진단기능 선택", (s.cur + 1) + "/8");
      box.appendChild(el("s-row", "차    종 : " + s.car, at(14, { left: "12%", width: "85%" })));
      box.appendChild(el("s-row", "제어장치 : " + s.sys, at(22, { left: "12%", width: "85%" })));
      DIAG.forEach((t, i) => row(box, 37 + i * 8.2, t, i === s.cur, 12, 80));
    },
    codes(box, s) {
      title(box, "자기진단");
      CODES[s.set].forEach((t, i) => row(box, 11 + i * 8, t, i === 0, 2, 96));
      box.appendChild(el("s-count", "고장코드 갯수 :    " + CODES[s.set].length + "  개"));
      softkeys(box, ["소거", "", "", "", "", "도움"]);
    },
    sensors(box, s) {
      const pin = s.pin || [];
      const rest = SENSORS.map((_, i) => i).filter(i => !pin.includes(i));
      const room = 10 - pin.length;
      let start = 0;
      const pos = rest.indexOf(s.cur);
      if (pos >= room) start = pos - room + 1;
      const shown = pin.concat(rest.slice(start, start + room));
      title(box, "센서출력", (s.cur + 1) + "/17");
      shown.forEach((idx, i) => {
        const [n, v, u] = SENSORS[idx];
        let cls = "s-sen";
        if (pin.includes(idx)) cls += " pin";
        if (i === pin.length - 1) cls += " last";   // 고정한 것과 나머지를 나누는 선
        if (idx === s.cur) cls += " on";
        const r = el(cls, null, at(10.6 + i * 7.9));
        r.appendChild(el("tick", pin.includes(idx) ? "✓" : ""));
        r.appendChild(el("nm", n));
        r.appendChild(el("val", v));
        r.appendChild(el("unit", u));
        box.appendChild(r);
      });
      softkeys(box, ["고정", "분할", "전체", "파형", "기록", "도움"]);
    }
  };

  window.drawScreen = function (box, s) {
    box.textContent = "";
    box.classList.remove("is-cars");
    box.classList.toggle("off", s.t === "off");
    draw[s.t](box, s);
    if (s.note) box.appendChild(el("s-note", s.note));
  };
  window.SENSOR_COUNT = SENSORS.length;
})();
