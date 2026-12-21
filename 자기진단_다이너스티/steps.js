/* 버튼 누르는 순서. 한 단계 = 지금 화면(screen)에서 key를 누른다.
   공통(켜기~차종 66) → 장치별(ECS·ABS·A/T) → 커넥터 확인 */
(function () {
  const st = (screen, key, say, extra) => Object.assign({ screen, key, say }, extra || {});
  const CAR = "뉴다이너스티";   // 실습차: 66번 (ECS·ABS·A/T 모두)

  // 목록에서 ▼로 내려가기
  function downs(from, to, make, say) {
    const a = [];
    for (let c = from; c < to; c++)
      a.push(st(make(c), "DOWN", say, { fast: c > from, count: (c - from + 1) + "/" + (to - from) }));
    return a;
  }
  const system = cur => ({ t: "system", car: CAR, cur });

  const common = [
    st({ t: "off" }, "PWR", "케이블 연결 · 키 ON → 왼쪽 아래 버튼", { ask: "진단기를 켜 보세요", cue: { title: "케이블 연결 · 키 ON" } }),
    st({ t: "func" }, "ENT", "01. 차량통신"),
    st({ t: "maker" }, "ENT", "01. 현대자동차"),
    st({ t: "cars", first: true }, "PGDN", "61~80번 목록이 나올 때까지 쪽을 넘깁니다")
  ].concat(
    downs(61, 66, c => ({ t: "cars", cur: c }), "66. " + CAR + "까지 내려갑니다"),
    st({ t: "cars", cur: 66 }, "ENT", "66. " + CAR),
    st(system(0), null, "여기까지 셋 다 같습니다. 이제 제어장치를 고릅니다")
  );

  function pickSystem(idx, name) {
    return downs(0, idx, system, name + "까지 내려갑니다").concat(st(system(idx), "ENT", name));
  }
  const diag = (sys, cur) => ({ t: "diag", car: CAR, sys, cur });

  const ECS = "전자제어서스펜션";
  const ecsCodes = { t: "codes", set: "ecs" };
  const sen = (cur, pin) => ({ t: "sensors", cur, pin: pin || [] });

  // 자기진단 → 센서출력으로 넘어가는 세 번 (화면 위에 표시)
  const toSensor = n => ({ cue: { title: "센서출력 보러 갑니다", path: ["ESC 뒤로", "▼ 02번", "ENT 선택"], at: n } });

  // ECS: 자기진단 → 이어서 센서값
  const ecsSelf = pickSystem(5, "06. 전자제어서스펜션").concat(st(diag(ECS, 0), "ENT", "01. 자기진단"));
  const ecsSensor = [
    st(ecsCodes, "ESC", "고장 4개 확인. 뒤로 나와 센서값을 봅니다", toSensor(0)),
    st(diag(ECS, 0), "DOWN", "02. 센서출력으로 내려갑니다", toSensor(1)),
    st(diag(ECS, 1), "ENT", "02. 센서출력", toSensor(2)),
    st(sen(0), "F1", "F1 = 고정. 볼 센서를 위에 붙잡아 둡니다", { ask: "11번 센서를 위에 고정해 보세요" })
  ].concat(
    downs(1, 9, c => sen(c, [0]), "22. 앞차고센서까지 내려갑니다"),
    st(sen(9, [0]), "F1", "22번 고정", { ask: "22번 센서를 고정해 보세요" }),
    st(sen(10, [0, 9]), "F1", "23번 고정", { ask: "23번 센서를 고정해 보세요" }),
    st(sen(11, [0, 9, 10]), "DOWN", "25번으로 내려갑니다"),
    st(sen(12, [0, 9, 10]), "F1", "25번 고정", { ask: "25번 센서를 고정해 보세요" }),
    st(sen(13, [0, 9, 10, 12]), null, "0.0V · 0000 · 5.0V → 커넥터 탈거로 판단합니다")
  );

  const abs = pickSystem(3, "04. 제동제어").concat(
    st({ t: "spec", car: CAR }, "ENT", "차 만든 날짜에 맞춰 고릅니다 (사진은 ~2003.04)", { cue: { title: "차 만든 날짜에 맞춰 고릅니다" } }),
    st(diag("제동제어", 0), "ENT", "01. 자기진단"),
    st({ t: "codes", set: "abs" }, null, "어느 바퀴인지 읽고 → 커넥터를 확인합니다")
  );

  const at = pickSystem(2, "03. 자동변속").concat(
    st(diag("자동변속", 0), "ENT", "01. 자기진단"),
    st({ t: "codes", set: "at" }, null, "SCSV-A → A/T 솔레노이드 커넥터를 확인합니다")
  );

  // next = 끝에서 '다음 순서'를 누르면 갈 탭, part = 커넥터 확인에서 먼저 보여 줄 부품
  window.FLOWS = [
    { name: "공통", steps: common, next: 1 },
    { name: "ECS", steps: ecsSelf.concat(ecsSensor), next: 4, part: "g",
      confirm: "이상 뜬 센서가 탈거인지 센서값으로 확인합니다",
      sections: [{ name: "① 자기진단", at: 0 }, { name: "② 센서값", at: ecsSelf.length }] },
    { name: "ABS", steps: abs, next: 4, part: "abs", confirm: "코드에 뜬 바퀴의 커넥터를 확인합니다" },
    { name: "A/T", steps: at, next: 4, part: "at", confirm: "A/T 솔레노이드 커넥터를 확인합니다" },
    { name: "커넥터", check: true }
  ];
})();
