/* 탈거 판단 파트 (웹과 PDF가 같이 씀)
   byValue = true: 센서값을 읽어서 판단 (ECS). false: 커넥터를 눈으로 보고 판단 (ABS·A/T).
   ok = 연결된 것으로 보는 상태, ng = 탈거로 보는 상태 */
(function () {
  const byValue = (ok, ng) => ({ byValue: true, ok, ng, ask: "센서값이 어떻게 나오나요?" });
  const byLook = () => ({ byValue: false, ok: "✓ 꽂혀 있음", ng: "✕ 빠져 있음", ask: "커넥터가 꽂혀 있나요?" });
  const part = (base, how, extra) => Object.assign(base, how, extra || {});

  window.PARTS = [
    part({ id: "g", tab: "G-센서", name: "G-센서", img: "chk_g", where: "운전석 쪽 엔진룸 · 헤드램프 뒤",
      code: "11.G-센서이상", hint: "좌우 기울기에 따라 값이 다름" }, byValue("0 V가 아님", "0 V")),
    part({ id: "front", tab: "앞차고", name: "앞차고 센서", img: "chk_front", where: "오른쪽 앞 (조수석 쪽 엔진룸)",
      code: "22.앞차고센서이상" }, byValue("NH1101처럼", "ERR · EL0000")),
    part({ id: "rear", tab: "뒤차고", name: "뒤차고 센서", img: "chk_rear", where: "왼쪽 뒤 바퀴 안쪽",
      code: "23.뒤차고센서이상" }, byValue("높이 글자+숫자", "ERR0000")),
    part({ id: "press", tab: "뒤압력", name: "뒤압력 센서", img: "chk_press", where: "트렁크 안",
      code: "25.뒤압력센서이상" }, byValue("1.6 V처럼", "5 V")),
    part({ id: "steer", tab: "조향휠", name: "조향휠센서", img: null, where: "핸들 안쪽 · 클록스프링 부근",
      code: "21.조향휠센서1:2 (센서출력)" }, byValue("ON/OFF가 바뀜", "안 바뀜"), { ask: "핸들을 돌리면 21번 값이 바뀌나요?" }),
    part({ id: "abs", tab: "ABS 휠", name: "앞 우측 휠센서", img: "chk_wheel", where: "바퀴 안쪽 (코드에 뜬 바퀴)",
      code: "ABS 자기진단의 휠센서 코드", hint: "이름 앞에는 코드에 뜬 바퀴를 적습니다 (여기는 앞 우측 예)" }, byLook()),
    part({ id: "at", tab: "A/T", name: "A/T 솔레노이드", img: "chk_at", where: "엔진룸 · 노란 커넥터",
      code: "83.SCSV-A 이상 / 41.SCSV-A 단선" }, byLook())
  ];
})();

/* 시험 답안 네 칸. on = 연결돼 있음 */
window.answerOf = function (p, on) {
  return [
    ["이상 부위", on ? p.name : p.name + " 커넥터"],
    ["내용 및 상태", on ? "고장기억 미소거" : p.name + " 커넥터 탈거"],
    ["판정", "불량"],
    ["정비 및 조치", on ? "고장기억 소거 후 재점검" : p.name + " 커넥터 연결 후 고장기억 소거 후 재점검"]
  ];
};
