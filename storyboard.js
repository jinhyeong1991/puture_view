"use strict";
/* ====================================================================
 * 🎞 스토리보드 쇼츠
 *  상품 URL → AI가 장면별 대본(후킹·자막·나레이션·그림 지시)을 쓰고
 *  → Puture View 이미지 엔진이 장면마다 9:16 일러스트를 그리고
 *  → 카메라 무빙·장면 전환·큰 자막·소리를 입혀 쇼츠 영상으로 만든다.
 *  app.js(이미지 생성·제품 보호·영상 API 함수)를 먼저 불러와 그대로 씁니다.
 * ==================================================================== */

const SRV = "http://127.0.0.1:8765";
const SB_W = 1080, SB_H = 1920, SB_FPS = 30, SB_XF = 0.45, SB_ASPECT = 9 / 16;

/* ---------- 이야기 구성 (대화형) : 등장인물 2명이 대사로 이야기를 끌고 간다 ---------- */
const STORY_STYLES = [
  { id: "couple", label: "부부 대화", note: "티격태격하다 \"오, 이거 좋네\" 납득", cast: [["아내", "female"], ["남편", "male"]],
    flow: "a married couple in their everyday setting. One is annoyed by a daily problem, the other already uses (or just installed) the product and shows it. Light bickering → curiosity → trying it → impressed. Ends with a satisfied, funny line." },
  { id: "friend", label: "친구한테 추천", note: "집들이 온 친구가 묻고, 쓰는 사람이 답하는 리뷰", cast: [["민지", "female"], ["수아", "female"]],
    flow: "a friend visits (housewarming / coffee). She notices the product and asks real questions; the owner answers from real daily use. The friend ends up wanting one." },
  { id: "family", label: "엄마와 아이", note: "아이 질문에 엄마가 답하는 따뜻한 대화", cast: [["엄마", "female"], ["아이", "child"]],
    flow: "a curious child asks simple questions while the parent uses the product in daily life. Warm, cute, a little funny. The parent explains benefits in easy words." },
  { id: "firstday", label: "설치 첫날 후기", note: "처음 써 보는 리얼 반응", cast: [["나", "female"], ["남편", "male"]],
    flow: "the first day after installation. They try each feature for the first time with honest, surprised reactions, discovering one benefit per cut." },
  { id: "month", label: "한 달 써 본 후기", note: "써 보니 달라진 점, 솔직 리뷰", cast: [["지훈", "male"], ["동료", "female"]],
    flow: "one month later, the user tells a coworker what changed in daily life. Some cuts are flashback scenes (before vs after)." },
  { id: "myth", label: "궁금증 대화", note: "\"~하면 안 되는 이유 알아?\" 묻고 답하기", cast: [["동생", "female"], ["언니", "female"]],
    flow: "cut 1 is a curiosity question spoken by one character (e.g. '~하면 안 되는 이유 알아?'). The other explains step by step, and the product turns out to be the answer." },
  { id: "empathy", label: "공감 일상", note: "\"맞아 이거 나만 불편해?\" 일상 공감", cast: [["아내", "female"], ["남편", "male"]],
    flow: "an everyday inconvenience most viewers instantly recognize. One character complains about it, the other shows how the product removes that exact annoyance. Relatable → relief → small funny closing line." },
  { id: "newlywed", label: "신혼 첫 살림", note: "살림 고르는 신혼부부의 현실 대화", cast: [["신혼 아내", "female"], ["신혼 남편", "male"]],
    flow: "newlyweds setting up their first home. They debate what is really needed, discover the product's convenience one cut at a time, and decide it was a smart pick." },
  { id: "selfliving", label: "자취 룸메 대화", note: "좁은 집 자취생의 꿀템 발견", cast: [["민지", "female"], ["수아", "female"]],
    flow: "two roommates in a small studio apartment. One shows how the product saves space and time in a one-person household; the other is surprised and wants it too." },
  { id: "parentsgift", label: "부모님 선물", note: "부모님께 드릴 걸 고르는 딸", cast: [["딸", "female"], ["엄마", "female"]],
    flow: "a daughter chooses or installs the product for her mother. The mother is hesitant ('뭘 이런 걸') then pleasantly surprised by how easy it is. Touching but light ending." },
  { id: "buying", label: "구매 고민 상담", note: "살까 말까 고민하는 친구와의 대화", cast: [["민지", "female"], ["지훈", "male"]],
    flow: "one character is torn about buying; the other, who already owns it, answers real doubts one by one (size, use, upkeep). Ends with the decision." },
  { id: "compare", label: "비교하다 선택한 이유", note: "여러 개 비교하다 이걸 고른 이유", cast: [["아내", "female"], ["남편", "male"]],
    flow: "a couple compared several options before choosing. They recall what they checked (not naming other brands) and explain why this one fit their home best." },
  { id: "unbox", label: "택배 개봉 첫인상", note: "박스 열고 바로 써 보는 리얼 반응", cast: [["나", "female"], ["친구", "female"]],
    flow: "the box has just arrived. They unbox it, check each part and try it right away with honest first impressions and small surprises." },
  { id: "moving", label: "이사·입주 준비", note: "이사 앞두고 챙기는 필수템", cast: [["신혼 아내", "female"], ["신혼 남편", "male"]],
    flow: "a couple preparing for a move or a new apartment. They run through a checklist of things to arrange and this product solves one of the biggest worries." },
  { id: "housewarm", label: "집들이 선물", note: "선물 받은 사람의 놀란 반응", cast: [["민지", "female"], ["수아", "female"]],
    flow: "one friend gives the product as a housewarming gift. The receiver is surprised, tries it, and explains why it is a gift she would not have bought herself." },
  { id: "business", label: "사장님과 직원", note: "매장·사무실에서 쓰는 현장 후기", cast: [["사장님", "male"], ["직원", "female"]],
    flow: "a small shop or office. The owner explains to a staff member why they brought the product in; the staff member tries it in daily work and agrees it makes the job easier." },
  { id: "grandma", label: "할머니와 손주", note: "할머니가 신기해하는 따뜻한 대화", cast: [["할머니", "female"], ["손주", "child"]],
    flow: "a grandmother is curious about the product and the grandchild shows her how to use it. Warm, funny, slow-paced; she ends up using it with confidence." },
  { id: "dadkid", label: "아빠와 아이", note: "아이 눈높이 질문에 답하는 아빠", cast: [["아빠", "male"], ["아이", "child"]],
    flow: "a father and a child at home. The child asks simple 'why' questions about the product and the father explains in easy words while using it." },
  { id: "teen", label: "엄마와 사춘기 딸", note: "퉁명스러운 딸도 인정한 순간", cast: [["엄마", "female"], ["딸", "female"]],
    flow: "a mother recommends the product and her teenage daughter is dismissive at first. After trying it she quietly admits it is actually good, with a funny short line." },
  { id: "siblings", label: "남매 티격태격", note: "투닥거리다 같이 인정하는 후기", cast: [["누나", "female"], ["동생", "male"]],
    flow: "a brother and sister bicker over who uses or controls the product, then both agree on how convenient it is. Cheerful, fast-paced banter." },
  { id: "season", label: "계절 대비 준비", note: "장마·한여름·겨울 전에 미리 챙기기", cast: [["언니", "female"], ["동생", "female"]],
    flow: "before a season change (rainy season, summer heat, winter cold) one character prepares the home. The product is the thing to get ready in advance; they show why." },
  { id: "beforeafter", label: "쓰기 전 vs 쓴 후", note: "불편했던 예전과 달라진 지금", cast: [["나", "female"], ["친구", "female"]],
    flow: "a clear before-and-after story. Some cuts are flashbacks of the old inconvenience; others show the same moment with the product. The friend asks what changed." },
  { id: "tips", label: "생활 꿀팁 전수", note: "알아두면 편한 사용 노하우", cast: [["언니", "female"], ["동생", "female"]],
    flow: "an experienced user teaches a beginner three practical tips for the product, one tip per cut, each shown in action. The beginner is impressed." },
  { id: "qna", label: "자주 묻는 질문 답하기", note: "댓글로 많이 물어보는 질문에 답변", cast: [["나", "female"], ["시청자", "male"]],
    flow: "the owner answers the questions viewers ask most (size, use, upkeep, installation) one by one, showing each answer in the scene. Friendly Q&A rhythm." },
  { id: "checklist", label: "구매 전 체크리스트", note: "살 때 이것만 확인하세요", cast: [["지훈", "male"], ["민지", "female"]],
    flow: "one character explains a short checklist to check before choosing this kind of product (space, usage, upkeep); the other asks clarifying questions. The product matches the checklist." },
  { id: "routine", label: "하루 루틴", note: "아침부터 밤까지 함께하는 하루", cast: [["아내", "female"], ["남편", "male"]],
    flow: "a day-in-the-life from morning to night. Each cut is a time of day where the product quietly makes things easier; the couple comments in short natural lines." },
  { id: "guest", label: "손님 맞이", note: "손님 오기 전 급하게 준비하는 순간", cast: [["엄마", "female"], ["딸", "female"]],
    flow: "guests are about to arrive. The household rushes to get ready and the product saves the situation; the visitor compliments the home." },
  { id: "pet", label: "반려동물 집사", note: "반려동물과 함께 사는 집의 고민", cast: [["민지", "female"], ["수아", "female"]],
    flow: "two friends who live with a pet. They talk about the daily hassles of pet life and show how the product fits that home, with the pet sometimes in frame. Light and cute." },
  { id: "senior", label: "시니어 부부", note: "부모님 세대도 쉽게 쓰는 이야기", cast: [["아내", "female"], ["남편", "male"]],
    flow: "an older couple at home. They are careful about new things, try the product together, find it simpler than expected and say so in a warm, humorous way." },
  { id: "honest", label: "솔직 장단점 후기", note: "좋은 점과 아쉬운 점까지 솔직하게", cast: [["지훈", "male"], ["동료", "female"]],
    flow: "an honest review: three things the user likes, and one minor thing to be aware of, told in a fair tone. The coworker asks 'then would you buy it again?' and the answer is yes." },
];

/* ---------- 등장인물 구성: 1명·2명·3명·인터뷰·사람 없이 내레이션 ---------- */
const CAST_MODES = {
  auto: { label: "AI가 내용에 맞게", rule: "Choose the cast format that best fits the content: 1 person talking to camera (vlog/monologue), 2 or 3 people talking, an interview/testimonial format with several people, or no on-screen people with a narrator. Use 1~4 cast members." },
  solo: { label: "1명 혼잣말(브이로그)", rule: "Exactly ONE on-screen main character who talks to the camera like a vlog or monologue (혼잣말·브이로그 말투). All lines are spoken by this person." },
  duo: { label: "2명 대화", rule: "Exactly TWO characters who talk to each other." },
  trio: { label: "3명 대화", rule: "Exactly THREE characters (family, friends or coworkers) talking together. Spread the lines so each person speaks at least once." },
  interview: { label: "인터뷰(여러 사람 후기)", rule: "Interview / testimonial documentary format: 3 or 4 DIFFERENT people (short Korean labels as names, e.g. '30대 주부', '자취 2년 차 직장인', '신혼부부 남편'). Each cut shows ONE interviewee facing the camera and saying one honest line. Optionally an off-screen interviewer named '질문' asks a short question (on_screen false)." },
  narration: { label: "사람 없이 배경·사물 + 내레이션", rule: "NO people on screen at all (hands only if needed). Scenes are places, objects, close-ups and still-life compositions. ONE narrator named '내레이션' (on_screen false) tells the whole story in friendly 해요체." },
};
function castTemplate(mode, style) {
  const base = style.cast;
  if (mode === "solo") return [base[0]];
  if (mode === "trio") return base.concat([[base.some((c) => c[1] === "child") ? "아빠" : "친구", base.some((c) => c[1] === "male") ? "female" : "male"]]);
  if (mode === "interview") return [["30대 주부", "female"], ["직장인", "male"], ["신혼 아내", "female"], ["질문", "female"]];
  if (mode === "narration") return [["내레이션", "female"]];
  return base;
}
const OFFSCREEN = /^(내레이션|질문|나레이션)$/;

/* 블로그 주인공 성별 고정: 주인공을 쓰면 첫 번째 인물을 주인공 성별로 맞춘다 */
const SWAP_NAME = { "아내": "남편", "남편": "아내", "엄마": "아빠", "아빠": "엄마", "언니": "형", "형": "언니", "누나": "형", "민지": "지훈", "수아": "민준", "지훈": "민지", "민준": "수아", "신혼 아내": "신혼 남편", "30대 주부": "30대 남편" };
function heroSex() { return sb.hero && $("useHero") && $("useHero").checked && ["male", "female"].includes(sb.hero.sex) ? sb.hero.sex : ""; }
function heroSex2() { return sb.hero2 && $("useHero") && $("useHero").checked && ["male", "female"].includes(sb.hero2.sex) ? sb.hero2.sex : ""; }
/* 두 번째 주인공: 두 번째 화면 속 인물을 두 번째 주인공 성별로 맞춘다 */
function heroTpl2(tpl) {
  const hs = heroSex2(); if (!hs) return tpl;
  const t = tpl.map((c) => c.slice());
  const on = t.map((c, k) => k).filter((k) => !OFFSCREEN.test(t[k][0]));
  if (on.length < 2) return t;
  const si = on[1]; if (t[si][1] === hs) return t;
  const j = on.find((k, idx) => idx > 1 && t[k][1] === hs);
  if (j !== undefined) { const [m] = t.splice(j, 1); t.splice(si, 0, m); return t; }
  t[si] = [SWAP_NAME[t[si][0]] || t[si][0], hs];
  if (t.some((c, k) => k !== si && c[0] === t[si][0])) t[si][0] = hs === "male" ? "민준" : "수아";
  return t;
}
function heroTpl(tpl) { return heroTpl2(heroTpl1(tpl)); }
function heroTpl1(tpl) {
  const hs = heroSex(); if (!hs) return tpl;
  const t = tpl.map((c) => c.slice());
  const fi = t.findIndex((c) => !OFFSCREEN.test(c[0])); if (fi < 0 || t[fi][1] === hs) return t;
  const j = t.findIndex((c, k) => k > fi && c[1] === hs && !OFFSCREEN.test(c[0]));
  if (j > 0) { const [m] = t.splice(j, 1); t.splice(fi, 0, m); return t; }
  t[fi] = [SWAP_NAME[t[fi][0]] || t[fi][0], hs];
  if (t.some((c, k) => k !== fi && c[0] === t[fi][0])) t[fi][0] = hs === "male" ? "지훈" : "민지";
  return t;
}

/* AI 성우 (Gemini TTS) 목소리: 영상마다 두 사람 목소리 조합을 바꾼다 */
const VOICES = {
  female: ["Kore", "Leda", "Aoede", "Despina", "Sulafat", "Achernar", "Zephyr", "Callirrhoe"],
  male: ["Puck", "Charon", "Fenrir", "Orus", "Achird", "Algenib", "Iapetus", "Umbriel"],
  child: ["Leda", "Aoede", "Zephyr"],   // 아이는 가볍고 밝은 목소리 (남자아이는 Puck)
};
const TTS_MODELS = ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts", "gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts"];

/* ---------- 그림 느낌 ---------- */
const LOOKS = [
  { id: "blog", label: "블로그 일러스트", photo: false,
    en: "clean flat vector illustration in the style of a friendly Korean lifestyle blog: soft pastel palette, simple rounded characters with small dot eyes, gentle gradients, soft shadows, tidy minimal backgrounds, warm and trustworthy" },
  { id: "webtoon", label: "웹툰 컷", photo: false,
    en: "Korean webtoon panel style: clean line art, cel shading, expressive characters with funny exaggerated reactions, bright colors, comic emotion effects such as sweat drops and sparkles, but no speech bubbles and no letters" },
  { id: "clay", label: "3D 클레이", photo: false,
    en: "cute 3D clay miniature diorama render, soft studio lighting, rounded shapes, pastel colors, slight tilt-shift, toy-like characters" },
  { id: "watercolor", label: "수채화 동화", photo: false,
    en: "warm watercolor storybook illustration, soft paper texture, gentle light, hand-painted brush strokes" },
  { id: "anime", label: "애니메이션 감성", photo: false,
    en: "Japanese animated film look: painterly cozy interiors, soft cinematic sunlight, detailed backgrounds, gentle character design" },
  { id: "photo", label: "실사 시네마틱", photo: true,
    en: "photorealistic cinematic commercial still, shallow depth of field, soft natural light, a realistic Korean everyday location that fits the story, filmic color grading" },
];

/* ---------- 움직임 (PC 연결 프로그램 story_clip.py와 같은 이름) ---------- */
const MOTIONS = [
  ["push_in", "천천히 확대"], ["pull_out", "천천히 축소"], ["pan_left", "왼쪽으로 이동"], ["pan_right", "오른쪽으로 이동"],
  ["tilt_up", "위로 이동"], ["tilt_down", "아래로 이동"], ["push_left", "확대 + 왼쪽"], ["push_right", "확대 + 오른쪽"],
];
const TRANSITIONS = ["fade", "fadeblack", "smoothleft", "smoothright", "smoothup", "slideleft", "slideright"];   // 가이드: 부드러운 페이드·슬라이드만
const CAPTION_IN = ["rise", "drop", "slide", "fade"];
const ROLE_LABEL = { hook: "후킹", problem: "고민", reason: "이유", product: "제품 등장", feature: "써 보기", routine: "일상", price: "비용 이야기", compare: "비교", review: "후기", cta: "마무리" };

/* ---------- 배경 느낌: 사용자가 전체 장면의 장소를 고른다 (auto = AI가 제품에 맞게) ---------- */
const BGS = [
  { id: "auto", label: "자동(제품에 맞게)", en: "" },
  { id: "street", label: "도시 거리", en: "a Korean city street: sidewalks, crosswalks, storefronts, street trees, daytime commute atmosphere" },
  { id: "river", label: "한강·공원", en: "a riverside park / Han River bike path or a green city park with trees, benches and wide open sky" },
  { id: "living", label: "아파트 거실", en: "a bright modern Korean apartment living room with a sofa, window light and tidy interior" },
  { id: "kitchen", label: "주방·식탁", en: "a clean Korean apartment kitchen and dining area" },
  { id: "bedroom", label: "침실·서재", en: "a calm bedroom or study with a bed or desk, soft lamp and window light" },
  { id: "entrance", label: "현관·베란다", en: "an apartment entrance hall and veranda / balcony with daylight" },
  { id: "cafe", label: "카페", en: "a cozy Korean cafe with wooden tables, warm lights and coffee cups" },
  { id: "office", label: "사무실", en: "a modern Korean office with desks, monitors and large windows" },
  { id: "shop", label: "매장·가게", en: "a small Korean shop or restaurant interior (counter, shelves, kitchen pass) in working hours" },
  { id: "garage", label: "주차장·수리점", en: "an apartment parking lot, bike or repair shop with tools and parked vehicles" },
  { id: "nature", label: "자연·산책로", en: "a scenic nature trail, mountain road or countryside lane with fresh greenery" },
  { id: "night", label: "야경·저녁", en: "a Korean city at dusk or night: warm streetlights, glowing windows, blue-hour sky" },
  { id: "studio", label: "깔끔한 스튜디오", en: "a clean minimal studio with a soft plain backdrop and soft light, product-photo feel" },
];
const bgOf = () => BGS.find((x) => x.id === sb.bg) || BGS[0];

/* 앞 컷 이어 그리기 · 화풍 참고 · 화풍에 맞춘 제품 역할 (app.js의 역할 목록에 추가) */
LOCKED_ROLES.push(
  { id: "continuity", label: "앞 컷", ko: "같은 영상의 앞 장면",
    en: "CONTINUITY REFERENCE - an earlier frame of the same video. Keep the same recurring characters (face, hair, outfit), the same location, art style, color grading and lighting so all frames look like one continuous story. Do NOT copy its camera angle, pose or composition; follow the request." },
  { id: "continuity_style", label: "앞 컷(분위기)", ko: "같은 영상의 앞 장면 - 그림체·색감만 이어감",
    en: "CONTINUITY REFERENCE - an earlier frame of the same video. Keep the same art style, color grading, lighting and overall world. The people (if any) may be DIFFERENT - follow the request for who appears. Do NOT copy its composition." },
  { id: "artstyle", label: "화풍 참고", ko: "그림체·색감만 따라 함",
    en: "ART STYLE REFERENCE - render the new image in EXACTLY this illustration style (this overrides any other style words): line work and line thickness, shading method, color palette and saturation, background treatment, character proportions and the way faces are drawn (eye shape, nose and mouth simplification, head-to-body ratio). Draw NEW characters and a new scene in that style - do NOT copy its specific people, objects, text or layout." },
  { id: "product_views", label: "제품 시트(여러 각도)", ko: "같은 제품을 여러 각도에서 찍은 사진 모음",
    en: "PRODUCT REFERENCE SHEET - the SAME real product photographed from several angles (front, side, installed views). Use all views to understand its exact 3D shape, side profile, thickness and proportions, and reproduce it faithfully from whatever camera angle the scene needs: same silhouette, colors, materials, details and logo position. Never copy the sheet layout or the white background; draw the product inside the scene." },
  { id: "product_views_style", label: "제품 시트(화풍 맞춤)", ko: "여러 각도 사진 - 디자인 유지, 그림체만 맞춤",
    en: "PRODUCT REFERENCE SHEET - the SAME real product from several angles (front, side, installed). Use all views to understand its exact 3D shape, side profile, thickness and proportions, then draw this exact product (same design, colors, details) in the requested art style from the scene's camera angle. Never copy the sheet layout or white background." },
  { id: "product_style", label: "제품(화풍 맞춤)", ko: "제품 디자인은 유지, 그림체만 맞춤",
    en: "PRODUCT REFERENCE - the real product. Draw this exact product (same silhouette, proportions, colors, materials, display/button layout and logo position) rendered in the requested art style so it belongs to the scene. Do not change its design or add features." },
);

const sb = {
  page: null, g: null, product: null, styleRefs: [], story: null, cuts: [], seed: 0,
  style: "couple", look: "blog", bg: "auto", busy: false, wishes: null, brief: null, cast: [], ttsModel: "", serverOk: false, playing: null,
};

function sbSay(id, msg, kind) { const el = $(id); if (!el) return; el.textContent = msg || ""; el.className = "status" + (kind ? " " + kind : ""); }
function fmtWon(n) { return Number(n).toLocaleString("ko-KR"); }
function todayStr() { const d = new Date(); return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`; }
function priceNote() { return sb.g && sb.g.store ? `※ ${todayStr()} 기준 · 가격은 판매처 사정에 따라 바뀔 수 있어요` : `※ ${todayStr()} 기준 · 렌탈료는 매월 프로모션에 따라 변경될 수 있어요`; }
function rand(arr, rnd) { return arr[Math.floor((rnd || Math.random)() * arr.length)]; }
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

/* ====================================================================
 * 1. 티앤씨렌탈 상품 페이지 읽기 (TNC_clip_maker/url_to_clip.py parse()와 같은 규칙)
 * ==================================================================== */
function parseTnc(html, url) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const tx = (e) => (e ? collapse(e.textContent) : "");
  const og = {};
  doc.querySelectorAll("meta[property]").forEach((m) => { og[m.getAttribute("property")] = m.getAttribute("content") || ""; });
  const g = { url: url || og["og:url"] || "" };
  const name = tx(doc.querySelector(".cmp-name")) || (og["og:title"] || "").split(" - ")[0] || tx(doc.querySelector("title"));
  g.name = name.replace(/^\[[^\]]*\]\s*/, "").trim();
  g.model = tx(doc.querySelector(".cmp-modelno b"));
  g.badge = tx(doc.querySelector(".cmp-badge"));
  g.spec = {};
  doc.querySelectorAll(".spec-cell").forEach((c) => { const k = c.querySelector(".k"), v = c.querySelector(".v"); if (k && v) g.spec[tx(k)] = tx(v); });
  g.points = [];
  doc.querySelectorAll(".ai-briefing-table tbody tr").forEach((tr) => {
    const td = [...tr.querySelectorAll("td")].map(tx);
    if (td.length >= 3) g.points.push([td[1], td[2]]);
  });
  const won = (s) => { const m = /([\d,]+)\s*원/.exec(s || ""); return m ? Number(m[1].replace(/,/g, "")) : null; };
  const firstText = (e) => (e && e.firstChild ? collapse(e.firstChild.textContent) : "");
  const rows = [];
  doc.querySelectorAll("tr.cmp-r").forEach((tr) => {
    const per = firstText(tr.querySelector(".cmp-per"));
    const md = /의무\s*(\d+)\s*\/\s*계약\s*(\d+)/.exec(per);
    const s = tr.querySelector(".cmp-pc-only s") || tr.querySelector("s");
    rows.push({
      manage: tr.getAttribute("data-m") || "", duty: md ? Number(md[1]) : null, contract: md ? Number(md[2]) : null,
      other: per.includes("타사보상") || tr.classList.contains("cmp-other"),
      normal: won(s ? s.textContent : ""), price: won(firstText(tr.querySelector(".cmp-pr"))),
      card: won(tx(tr.querySelector(".cmp-cd"))), promo: tx(tr.querySelector(".cmp-pm")).replace(/-/g, "").trim(),
    });
  });
  g.rows = rows.filter((r) => r.price);
  let cmp = {};
  const cm = /var\s+CMP\s*=\s*(\{[\s\S]*?\});\s*\n/.exec(html);
  if (cm) { try { cmp = JSON.parse(cm[1]); } catch (e) { cmp = {}; } }
  const abs = (u) => { try { return new URL(u, g.url || "https://all.tncrental.co.kr/shop/").href.replace(/([^:])\/{2,}/g, "$1/"); } catch (e) { return ""; } };
  const imgs = (cmp.common_images || []).map(abs);
  if (og["og:image"]) imgs.unshift(abs(og["og:image"]));
  g.images = [...new Set(imgs.filter(Boolean))];
  const v0 = (cmp.vendors || [{}])[0] || {};
  g.brand = v0.brand_name || (g.name.split(" ")[0] || "");
  const brief = v0.briefing || "";
  const m1 = /일시불\s*:\s*([\d,]+)\s*원/.exec(brief), m2 = /렌탈료 총합\s*:\s*([^\r\n]*?)([\d,]+)\s*원/.exec(brief);
  g.lump = m1 ? Number(m1[1].replace(/,/g, "")) : null;
  g.total = m2 ? Number(m2[2].replace(/,/g, "")) : null;
  g.totalLabel = m2 ? m2[1].trim() : "";
  g.code = cmp.goods_code || ((/goods=([A-Z]\d+)/.exec(url || "") || [])[1]) || "item";
  g.detailImages = detailImagesOf(doc, g.url, g.images);
  // 상세페이지 본문(설명·요약)도 함께 읽어 둔다 → AI가 상품을 '이해'하는 재료
  try {
    const pg = extractPage(html, url);
    g.pageText = pg.text || "";
    g.summary = (pg.product && pg.product.summary) || pg.desc || "";
  } catch (e) { g.pageText = ""; }
  // 티앤씨 상세가 아니면 일반 페이지 정보로 채움
  if (!g.points.length && !g.rows.length) {
    const p = extractPage(html, url);
    g.generic = true;
    g.name = g.name || (p.product && p.product.name) || p.title;
    g.points = ((p.product && p.product.features) || []).map((f) => { const i = f.indexOf(":"); return i > 0 ? [f.slice(0, i), f.slice(i + 1).trim()] : [f, ""]; });
    if (!g.images.length) g.images = p.images || [];
    g.summary = (p.product && p.product.summary) || p.desc || "";
  }
  return g;
}

function baseRows(g) { const n = g.rows.filter((r) => !r.other && r.duty); return n.length ? n : g.rows; }
function cheapest(g, manage) {
  const rows = baseRows(g).filter((r) => r.manage === manage);
  const list = rows.length ? rows : baseRows(g);
  return list.length ? list.reduce((a, b) => (b.price < a.price ? b : a)) : null;
}
function snapshot(g) { const o = {}; g.rows.forEach((r) => { o[`${r.manage}-${r.duty}-${r.other ? "other" : "base"}`] = r.price; }); return o; }
function sizeMm(g) { const m = /(\d+)\s*x\s*(\d+)\s*x\s*(\d+)/i.exec(g.spec["크기"] || ""); return m ? m.slice(1).map(Number) : null; }

const CATEGORY = [
  [/얼음/, "ice-making water purifier"], [/정수기/, "water purifier"], [/비데/, "bidet"], [/공기청정기|에어가든/, "air purifier"],
  [/안마의자/, "massage chair"], [/매트리스|프레임|침대/, "bed frame and mattress"], [/세탁기/, "washing machine"], [/건조기/, "clothes dryer"],
  [/식기세척기/, "dishwasher"], [/인덕션|전기레인지/, "induction cooktop"], [/냉장고/, "refrigerator"], [/에어컨/, "air conditioner"],
  [/TV|티비|올레드|QNED/i, "television"], [/스타일러|의류관리/, "clothing care cabinet"], [/음식물/, "food waste disposer"], [/제습기/, "dehumidifier"],
];
function categoryOf(name) { const c = CATEGORY.find(([re]) => re.test(name || "")); return c ? c[1] : "home appliance"; }
function categoryKo(name) {
  const m = /(얼음\s*정수기|정수기|비데|공기청정기|안마의자|매트리스|세탁기|건조기|식기세척기|인덕션|냉장고|에어컨|TV|스타일러|제습기)/.exec(name || "");
  if (m) return m[1].replace(/\s+/g, "");
  // 가전이 아니면 상품명에서 품목 단어를 고른다 (예: '고급 안경닦이 도레이씨 안경닦이' → 안경닦이)
  const words = String(name || "").replace(/\[[^\]]*\]|\([^)]*\)|[:|/,]/g, " ").split(/\s+/).filter((w) => /^[가-힣]{2,8}$/.test(w) && !/^(고급|프리미엄|신상|정품|특가|무료|배송|에디션|세트)$/.test(w));
  const count = {}; words.forEach((w) => { count[w] = (count[w] || 0) + 1; });
  return Object.keys(count).sort((a, b) => count[b] - count[a] || words.indexOf(a) - words.indexOf(b))[0] || "제품";
}

/* AI에게 넘길 사실 정보 (여기 있는 숫자만 화면에 쓸 수 있음) */
function factsOf(g) {
  const self = cheapest(g, "self"), visit = cheapest(g, "visit");
  const low = self || visit;
  const f = {
    brand: g.brand, product_name: g.name.startsWith(g.brand) ? g.name.slice(g.brand.length).trim() || g.name : g.name, category_ko: categoryKo(g.name), category_en: categoryOf(g.name), model: g.model,
    promotion_badge: g.badge || "", features: g.points.slice(0, 5).map(([a, b]) => ({ name: a, detail: b })),
    spec_features: (g.spec["기능"] || "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 8),
    size_mm: g.spec["크기"] || "", release: g.spec["출시년월"] || "", colors: g.spec["색상"] || "", today: todayStr(),
  };
  if (low) {
    f.price = {
      monthly_from: `${fmtWon(low.price)}원`, monthly_from_condition: `${low.manage === "visit" ? "방문관리" : "셀프관리"} · 의무 ${low.duty}개월`,
      per_day: `${fmtWon(Math.round(low.price / 30))}원`, per_day_note: `월 ${fmtWon(low.price)}원 ÷ 30일 · 카드할인 전`,
    };
    if (self && visit && visit !== self && visit.price > self.price) f.price.visit_extra_per_month = `${fmtWon(visit.price - self.price)}원`;
    if (visit) f.price.visit_from = `${fmtWon(visit.price)}원 (방문관리 · 의무 ${visit.duty}개월)`;
    if (g.lump) f.price.lump_sum = `${fmtWon(g.lump)}원`;
    if (g.total) f.price.rental_total = `${fmtWon(g.total)}원 (${g.totalLabel || "약정 기간"})`;
  }
  if (g.store && g.salePrice) {
    f.price = { sale_price: `${fmtWon(g.salePrice)}원`, note: "스토어 판매가 (배송비·쿠폰 별도)" };
    if (g.normalPrice) f.price.regular_price = `${fmtWon(g.normalPrice)}원`;
  }
  if (g.summary) f.summary = g.summary.slice(0, 500);
  if (g.kind === "blog") { f.source = "blog post"; f.post_title = g.name; f.post_text = g.pageText.slice(0, 3500); delete f.brand; delete f.product_name; }
  if (g.kind === "topic") { f.source = "topic"; f.topic = g.name; f.notes = g.pageText.slice(0, 1500); delete f.brand; delete f.product_name; }
  return f;
}

function allowedNumbers(f) {
  const s = new Set();
  JSON.stringify(f).replace(/\d[\d,.]*/g, (m) => { s.add(m.replace(/[,.]$/, "").replace(/,/g, "")); return m; });
  return s;
}
function badNumbers(text, allowed) {
  // 가격·용량·기간처럼 '사실'이 되는 숫자만 검사합니다 (밤 11시, 3번 같은 일상 숫자는 그대로)
  const out = [];
  String(text || "").replace(/(\d[\d,.]*)\s*(원|%|개월|년|cm|mm|kg|L|리터|배|평)?/g, (m, num, unit) => {
    const n = num.replace(/[,.]$/, "").replace(/,/g, "");
    if ((unit || Number(n) >= 100) && n.length > 1 && !allowed.has(n)) out.push(n);
    return m;
  });
  return out;
}

/* ====================================================================
 * 1-1. 네이버 스마트스토어·브랜드스토어 상품 페이지 읽기
 *   페이지 안의 상품 데이터(__PRELOADED_STATE__)와 og 태그에서 상품명·가격·브랜드·사진·특징을 찾는다.
 * ==================================================================== */
function isNaverStore(url) { return /(smartstore|brand)\.naver\.com|shopping\.naver\.com/.test(url || ""); }

function findDeep(obj, test, depth = 0, seen = new Set()) {
  if (!obj || typeof obj !== "object" || depth > 9 || seen.has(obj)) return null;
  seen.add(obj);
  if (!Array.isArray(obj) && test(obj)) return obj;
  for (const v of Object.values(obj)) { const r = findDeep(v, test, depth + 1, seen); if (r) return r; }
  return null;
}

function parseNaverStore(html, url) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const meta = (p) => { const e = doc.querySelector(`meta[property="${p}"]`) || doc.querySelector(`meta[name="${p}"]`); return e ? collapse(e.getAttribute("content")) : ""; };
  let state = null;
  const m = /window\.__PRELOADED_STATE__\s*=\s*(\{[\s\S]*?\})\s*<\/script>/.exec(html);
  if (m) { try { state = JSON.parse(m[1]); } catch (e) { state = null; } }
  const prod = state && findDeep(state, (o) => typeof o.name === "string" && ("salePrice" in o || "discountedSalePrice" in o || "representImage" in o || "representativeImage" in o));
  const brandObj = state && findDeep(state, (o) => typeof o.brandName === "string" || typeof o.manufacturerName === "string");
  const imgs = [];
  const addImg = (u) => { if (u && /^https?:/.test(u) && !imgs.includes(u)) imgs.push(u); };
  if (prod) {
    (prod.productImages || []).forEach((x) => addImg(x.url));
    addImg(prod.representImage && prod.representImage.url);
    addImg(prod.representativeImageUrl);
  }
  addImg(meta("og:image"));
  (html.match(/https:\/\/shop-phinf\.pstatic\.net\/[^"'\s\\)]+?\.(?:jpg|jpeg|png|gif|webp)/gi) || []).slice(0, 12).forEach(addImg);
  const name = collapse((prod && prod.name) || meta("og:title").replace(/\s*:\s*[^:]+$/, ""));
  const price = prod ? (prod.benefitsView && prod.benefitsView.discountedSalePrice) || prod.discountedSalePrice || prod.salePrice : null;
  const normal = prod ? prod.salePrice : null;
  const feats = [];
  const tags = (prod && (prod.productTagList || prod.sellerTags || [])) || [];
  tags.slice(0, 6).forEach((t) => { const tx = typeof t === "string" ? t : t.text || t.name; if (tx) feats.push([tx.replace(/^#/, ""), ""]); });
  const attrs = state && findDeep(state, (o) => Array.isArray(o.productAttributes) || Array.isArray(o.attributes));
  ((attrs && (attrs.productAttributes || attrs.attributes)) || []).slice(0, 6).forEach((a) => {
    const k = a.attributeName || a.name, v = a.attributeValueName || a.value || a.attributeRealValue;
    if (k && v) feats.push([`${v}`, `${k}`]);
  });
  const desc = meta("og:description") || meta("description");
  let pageText = "";
  try { pageText = extractPage(html, url).text || ""; } catch (e) { /* 무시 */ }
  const sizeAttr = feats.find(([v, k]) => /크기|사이즈|규격|치수/.test(k));
  const g = {
    url, name, model: "", badge: "", spec: sizeAttr ? { "크기": sizeAttr[0] } : {}, points: feats, rows: [], images: imgs.slice(0, 6), detailImages: imgs.slice(6), generic: true, store: true,
    brand: collapse((brandObj && (brandObj.brandName || brandObj.manufacturerName)) || meta("og:site_name") || name.split(" ")[0] || ""),
    code: "NS" + ((/products\/(\d+)/.exec(url) || [])[1] || "item"),
    summary: desc, pageText: [desc, pageText].filter(Boolean).join("\n").slice(0, 4000),
    salePrice: price ? Number(price) : null, normalPrice: normal && price && Number(normal) > Number(price) ? Number(normal) : null,
  };
  return g;
}

/* ====================================================================
 * 1-2. 📐 여러 각도 제품 사진 + 실제 크기
 * ==================================================================== */
/* 상세페이지 본문의 사진들 (갤러리 밖) */
function detailImagesOf(doc, base, already) {
  const out = [];
  const abs = (u) => { try { return new URL(u, base || "https://all.tncrental.co.kr/shop/").href.replace(/([^:])\/{2,}/g, "$1/"); } catch (e) { return ""; } };
  doc.querySelectorAll("img").forEach((im) => {
    const u = abs(im.getAttribute("data-src") || im.getAttribute("data-original") || im.getAttribute("src") || "");
    if (!/^https?:/.test(u) || /icon|logo|btn|banner|blank|spacer|sprite|\.svg/i.test(u)) return;
    if (!/upload|goods|product|phinf|detail|editor/i.test(u)) return;
    if (!already.includes(u) && !out.includes(u)) out.push(u);
  });
  return out.slice(0, 14);
}

/* 크기 읽기: "160x385x368mm (WxHxD)", "가로 400 x 세로 300 x 높이 200 mm" 등 → cm */
function sizeOf(g) {
  const txt = [g.spec && g.spec["크기"], g.spec && g.spec["사이즈"], (g.pageText || "").slice(0, 3000)].filter(Boolean).join(" ");
  const m = /(\d+(?:\.\d+)?)\s*[x×X*]\s*(\d+(?:\.\d+)?)\s*[x×X*]\s*(\d+(?:\.\d+)?)\s*(mm|cm|m)?\s*(\(([^)]*)\))?/.exec(txt);
  if (!m) return null;
  const unit = (m[4] || "mm").toLowerCase(), k = unit === "cm" ? 1 : unit === "m" ? 100 : 0.1;
  const v = [m[1], m[2], m[3]].map((x) => Math.round(Number(x) * k * 10) / 10);
  const order = (m[6] || "").toUpperCase().replace(/[^WHD]/g, "");
  const around = txt.slice(Math.max(0, m.index - 30), m.index + m[0].length + 30);
  let W, H, D;
  if (order.length === 3) { const o = {}; order.split("").forEach((c, i) => { o[c] = v[i]; }); W = o.W; H = o.H; D = o.D; }
  else if (/가로\s*[x×X*]?\s*세로\s*[x×X*]?\s*높이|W\s*x\s*D\s*x\s*H/i.test(around)) { [W, D, H] = v; }
  else { [W, H, D] = v; }
  return { w: W, h: H, d: D, raw: m[0].trim() };
}

/* 제품 사진 후보를 받아 크기·배경을 보고 여러 각도 세트(최대 5장)를 고른다 */
async function collectViews(g) {
  const cands = [...new Set([...(g.images || []), ...(g.detailImages || [])])].slice(0, 16);
  const got = [];
  await runPool(cands.map((u, idx) => async () => {
    try {
      let blob = null;
      try { const r = await fetch(u, { credentials: "omit" }); if (r.ok) blob = await r.blob(); } catch (e) { blob = null; }
      if (!blob && sb.viaTab) blob = await fetchImageViaTab(u, sb.viaTab).catch(() => null);
      if (!blob) return;
      if (!/image/.test(blob.type) && !/\.(jpe?g|png|gif|webp)/i.test(u)) return;
      const bmp = await createImageBitmap(blob);
      const ar = bmp.width / bmp.height;
      if (Math.min(bmp.width, bmp.height) < 240 || ar < 0.45 || ar > 2.3) return;   // 아주 긴 상세 이미지·아이콘은 제외
      const cut = await makeCutout(blob);
      const ref = await blobToResized(blob, 1024);
      got.push(Object.assign(ref, { blob, cut, src: u, idx, kind: cut.ok ? "cutout" : "life" }));
    } catch (e) { /* 다음 사진 */ }
  }), 4);
  got.sort((a, b) => a.idx - b.idx);
  const cutouts = got.filter((x) => x.kind === "cutout").slice(0, 3);
  const life = got.filter((x) => x.kind === "life").slice(0, 5 - cutouts.length >= 2 ? 2 : 5 - cutouts.length);
  return cutouts.concat(life).slice(0, 5);
}

/* 여러 각도 사진을 한 장의 '제품 시트'로 (참고 이미지 칸을 아끼고, 같은 제품임을 분명히) */
async function makeSheet(views) {
  const list = views.slice(0, 4);
  if (!list.length) return null;
  const S = 1024, cols = list.length === 1 ? 1 : 2, rows = Math.ceil(list.length / cols);
  const c = document.createElement("canvas"); c.width = S; c.height = Math.round(S * rows / cols);
  const ctx = c.getContext("2d"); ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, c.width, c.height);
  const cw = S / cols, ch = c.height / rows;
  for (let i = 0; i < list.length; i++) {
    const bmp = await createImageBitmap(list[i].blob);
    const k2 = Math.min((cw - 24) / bmp.width, (ch - 24) / bmp.height);
    const w = bmp.width * k2, h = bmp.height * k2, x = (i % cols) * cw + (cw - w) / 2, y = Math.floor(i / cols) * ch + (ch - h) / 2;
    ctx.drawImage(bmp, x, y, w, h);
    ctx.strokeStyle = "#e3e3e3"; ctx.lineWidth = 2; ctx.strokeRect((i % cols) * cw + 1, Math.floor(i / cols) * ch + 1, cw - 2, ch - 2);
  }
  const dataUrl = c.toDataURL("image/jpeg", 0.9);
  return { mime: "image/jpeg", b64: dataUrl.split(",")[1], dataUrl };
}

async function refreshSheet() {
  sb.sheet = sb.views && sb.views.length > 1 ? await makeSheet(sb.views) : null;
  sb.product = (sb.views || []).find((v) => v.kind === "cutout") || (sb.views || [])[0] || null;
}

/* 네이버처럼 확장 프로그램의 직접 접속을 막는 곳은, 크롬 탭에 열린 페이지에서 읽어 온다
   (이미 열려 있는 탭을 쓰고, 없으면 뒤쪽에 탭을 잠깐 열었다가 읽고 닫음) */
async function readFromTab(url) {
  if (!chrome.scripting || !chrome.tabs) throw new Error("크롬 탭에서 읽기 기능을 쓰려면 chrome://extensions에서 Puture View를 새로고침해 주세요.");
  const pid = (/products\/(\d+)/.exec(url) || [])[1];
  const tabs = await chrome.tabs.query({});
  let tab = tabs.find((t) => t.url && (t.url === url || (pid && t.url.includes(`/products/${pid}`))));
  let created = false;
  if (!tab) { tab = await chrome.tabs.create({ url, active: false }); created = true; }
  try {   // 만든 탭은 사진까지 받은 뒤 loadProduct에서 닫습니다
    for (let i = 0; i < 40; i++) {             // 최대 20초 기다림
      const t = await chrome.tabs.get(tab.id);
      if (t.status === "complete") break;
      await new Promise((r) => setTimeout(r, 500));
    }
    await new Promise((r) => setTimeout(r, 1500));   // 화면이 그려질 시간
    const [res] = await chrome.scripting.executeScript({
      target: { tabId: tab.id }, world: "MAIN",
      func: () => {
        let state = "";
        try { if (window.__PRELOADED_STATE__) state = JSON.stringify(window.__PRELOADED_STATE__); } catch (e) { state = ""; }
        const imgs = [...document.querySelectorAll("img")].map((im) => im.currentSrc || im.src).filter((u) => /pstatic\.net|phinf/.test(u));
        return { html: document.documentElement.outerHTML, state, imgs, url: location.href, title: document.title };
      },
    });
    const r = res && res.result;
    if (!r || !r.html) throw new Error("탭에서 페이지 내용을 읽지 못했습니다.");
    let html = r.html;
    if (r.state && !/__PRELOADED_STATE__\s*=/.test(html)) html += `<script>window.__PRELOADED_STATE__=${r.state}</script>`;
    html += r.imgs.map((u) => `<img src="${u.replace(/"/g, "")}">`).join("");
    return { html, url: r.url || url, tabId: tab.id, created };
  } catch (e) {
    if (created) { try { await chrome.tabs.remove(tab.id); } catch (e2) { /* 이미 닫힘 */ } }
    throw e;
  }
}

/* 사진도 막히면 탭 안에서 받아 온다 */
async function fetchImageViaTab(u, tabId) {
  const [res] = await chrome.scripting.executeScript({
    target: { tabId }, world: "MAIN", args: [u],
    func: async (src) => {
      const b = await (await fetch(src)).blob();
      return await new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(b); });
    },
  });
  const dataUrl = res && res.result;
  if (!dataUrl) throw new Error("no image");
  return b64ToBlob(dataUrl.split(",")[1], dataUrl.slice(5, dataUrl.indexOf(";")));
}

/* ====================================================================
 * 1-3. 블로그 글 · 주제 한 줄로 시작하기
 * ==================================================================== */
function isBlogUrl(url) { return /blog\.naver\.com|\.tistory\.com|brunch\.co\.kr|velog\.io|\/blog\/|\/post\//i.test(url || "") && !/smartstore|goods_view/.test(url || ""); }
function naverBlogMobile(url) {
  const u = new URL(url);
  if (!/blog\.naver\.com$/.test(u.hostname) && u.hostname !== "m.blog.naver.com") return url;
  const id = u.searchParams.get("blogId"), no = u.searchParams.get("logNo");
  if (id && no) return `https://m.blog.naver.com/${id}/${no}`;
  const parts = u.pathname.split("/").filter(Boolean);
  if (parts.length >= 2 && /^\d+$/.test(parts[1])) return `https://m.blog.naver.com/${parts[0]}/${parts[1]}`;
  return url;
}

function parseBlog(html, url) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const meta = (p) => { const e = doc.querySelector(`meta[property="${p}"]`) || doc.querySelector(`meta[name="${p}"]`); return e ? collapse(e.getAttribute("content")) : ""; };
  const box = doc.querySelector(".se-main-container") || doc.querySelector("#postViewArea") || doc.querySelector("#viewTypeSelector") || doc.querySelector("article") || doc.querySelector(".tt_article_useless_p_margin") || doc.body;
  const title = collapse((doc.querySelector(".se-title-text") || doc.querySelector(".pcol1") || {}).textContent || meta("og:title") || doc.title || "").replace(/\s*:\s*네이버 블로그$/, "");
  const paras = [...box.querySelectorAll("p, h2, h3, li, .se-text-paragraph")].map((e) => collapse(e.textContent)).filter((t) => t && t.length > 1);
  const text = [...new Set(paras)].join("\n") || collapse(box.textContent);
  const heads = [...box.querySelectorAll("h2, h3, .se-section-sectionTitle, strong, b")].map((e) => collapse(e.textContent)).filter((t) => t.length >= 4 && t.length <= 40);
  const imgs = [];
  box.querySelectorAll("img").forEach((im) => {
    const u = im.getAttribute("data-lazy-src") || im.getAttribute("data-src") || im.getAttribute("src") || "";
    if (/^https?:/.test(u) && !/sticker|emoticon|\/static\/|profile|\bicon/i.test(u) && !imgs.includes(u)) imgs.push(u.replace(/\?type=w\d+.*$/, "?type=w966"));
  });
  if (meta("og:image")) imgs.unshift(meta("og:image"));
  return {
    kind: "blog", blog: true, generic: true, url, name: title || "블로그 글", brand: "", model: "", badge: "", spec: {}, rows: [],
    points: [...new Set(heads)].slice(0, 6).map((h) => [h, ""]), images: [...new Set(imgs)].slice(0, 10), detailImages: [],
    summary: (meta("og:description") || text).slice(0, 400), pageText: text.slice(0, 6000),
    code: "BL" + ((/(\d{9,})/.exec(url) || [])[1] || Date.now().toString().slice(-6)),
  };
}

function topicSource(topic) {
  return { kind: "topic", topic: true, generic: true, url: "", name: topic, brand: "", model: "", badge: "", spec: {}, rows: [],
    points: [], images: [], detailImages: [], summary: topic, pageText: topic, code: "TP" + Date.now().toString().slice(-6) };
}

/* 블로그 첫 화면 주소(글 목록)도 받기: RSS로 최근 글을 받아 제목으로 찾거나 목록을 보여 준다 */
function blogHomeId(url) {
  try {
    const u = new URL(url);
    if (!/(^|\.)blog\.naver\.com$/.test(u.hostname)) return null;
    if (u.searchParams.get("logNo")) return null;
    const parts = u.pathname.split("/").filter(Boolean);
    if (u.searchParams.get("blogId")) return u.searchParams.get("blogId");
    if (parts.length === 1 && !/\.naver$/i.test(parts[0])) return parts[0];
    return null;
  } catch (e) { return null; }
}

async function blogPosts(id) {
  const url = `https://rss.blog.naver.com/${encodeURIComponent(id)}.xml`;
  let xml = "";
  for (const cred of ["omit", "include"]) {
    try { const r = await fetch(url, { credentials: cred }); if (r.ok) { xml = await r.text(); break; } } catch (e) { xml = ""; }
  }
  if (!xml) throw new Error("블로그 글 목록(RSS)을 받지 못했습니다. 글 하나를 열어 그 주소를 넣어 주세요.");
  const doc = new DOMParser().parseFromString(xml, "text/xml");
  return [...doc.querySelectorAll("item")].map((it) => ({
    title: collapse((it.querySelector("title") || {}).textContent || ""),
    link: collapse((it.querySelector("link") || {}).textContent || "").replace(/\?.*$/, ""),
    date: collapse((it.querySelector("pubDate") || {}).textContent || ""),
  })).filter((x) => x.title && x.link);
}

function titleScore(a, b) {
  const norm = (t) => String(t || "").toLowerCase().replace(/[^0-9a-z가-힣℃]+/g, " ").trim();
  const A = norm(a), B = norm(b);
  if (!A || !B) return 0;
  if (A.replace(/ /g, "") === B.replace(/ /g, "")) return 1;
  const ta = new Set(A.split(" ").filter((w) => w.length > 1)), tb = new Set(B.split(" ").filter((w) => w.length > 1));
  let hit = 0; ta.forEach((w) => { if (tb.has(w) || [...tb].some((x) => x.includes(w) || w.includes(x))) hit++; });
  return hit / Math.max(1, Math.min(ta.size, tb.size));
}

function showPostPicker(posts, id) {
  const box = $("prodBox"); box.hidden = false; box.textContent = "";
  const wrap = el("div", "facts");
  wrap.append(el("b", null, `📝 ${id} 블로그 최근 글 - 영상으로 만들 글을 누르세요`));
  const list = el("div", "postlist");
  posts.slice(0, 20).forEach((p) => {
    const b = el("button", "ghost post", p.title); b.type = "button"; b.title = p.date;
    b.addEventListener("click", guard("btnLoad", async () => { $("sbUrl").value = p.link; sb.brief = null; await loadProduct(p.link); await understandProduct(); sbSay("loadStatus", `"${p.title}" 글을 읽었습니다. 아래 추천에서 이야기를 골라 보세요.`, "ok"); await suggestWishes(); }));
    list.append(b);
  });
  wrap.append(list); box.append(wrap);
}

/* 블로그 첫 화면 주소 처리: 제목이 있으면 찾아서 그 글로, 없으면 목록 보여 주기. 처리했으면 true */
async function handleBlogHome(url, titleHint) {
  const id = blogHomeId(url);
  if (!id) return false;
  sbSay("loadStatus", "블로그 글 목록을 받는 중...");
  const posts = await blogPosts(id);
  const q = (titleHint || "").trim();
  if (q) {
    const best = posts.map((p) => ({ p, sc: titleScore(q, p.title) })).sort((a, b) => b.sc - a.sc)[0];
    if (best && best.sc >= 0.5) {
      $("sbUrl").value = best.p.link; $("sbTopic").value = "";
      sb.brief = null;
      await loadProduct(best.p.link);
      await understandProduct();
      sbSay("loadStatus", `블로그에서 "${best.p.title}" 글을 찾아 읽었습니다. 아래 추천에서 이야기를 골라 보세요.`, "ok");
      await suggestWishes();
      return true;
    }
    showPostPicker(posts, id);
    sbSay("loadStatus", `최근 글 ${posts.length}개 중에서 "${q.slice(0, 20)}…" 제목을 찾지 못했습니다. 아래 목록에서 고르거나, 그 글을 열어 주소를 넣어 주세요.`, "err");
    return true;
  }
  showPostPicker(posts, id);
  sbSay("loadStatus", `블로그 첫 화면 주소예요. 최근 글 ${posts.length}개 중에서 영상으로 만들 글을 골라 주세요.`, "ok");
  return true;
}

async function loadBlog(url) {
  const murl = naverBlogMobile(url);
  sbSay("loadStatus", "블로그 글을 읽는 중...");
  let html = "", finalUrl = murl;
  try { const r = await fetch(murl, { credentials: "omit" }); if (r.ok) html = await r.text(); } catch (e) { html = ""; }
  if (!html || !/se-main-container|postViewArea|<article|og:title/.test(html)) {
    sbSay("loadStatus", "직접 접속이 막혀서 크롬 탭으로 글을 열어 읽는 중... (몇 초 걸려요)");
    const t = await readFromTab(murl);
    html = t.html; finalUrl = t.url;
    if (t.created) { try { await chrome.tabs.remove(t.tabId); } catch (e) { /* 이미 닫힘 */ } }
  }
  const g = parseBlog(html, finalUrl);
  if (!g.pageText || g.pageText.length < 30) throw new Error("글 본문을 찾지 못했습니다. 블로그 첫 화면 주소라면 아래 칸에 글 제목을 적고 다시 불러오기를 누르거나, 글 하나를 열어 그 주소를 넣어 주세요.");
  g.url = url;
  return g;
}

/* ====================================================================
 * 2. 상품 불러오기 + 제품 이미지 고르기
 * ==================================================================== */
async function loadProduct(url) {
  if (isBlogUrl(url)) {
    const g = await loadBlog(url);
    sb.g = g; sb.product = null;
    sbSay("loadStatus", "글 속 사진 중 제품 사진(흰 배경)이 있는지 보는 중...");
    const views = await collectViews(g);
    sb.views = views.filter((v) => v.kind === "cutout").slice(0, 3);   // 블로그는 흰 배경 제품 사진만 제품으로 씀
    await refreshSheet();
    sb.size = null;
    renderProduct();
    sbSay("loadStatus", `블로그 글을 읽었습니다: ${g.name} · 본문 ${g.pageText.length.toLocaleString()}자${sb.views.length ? ` · 제품 사진 ${sb.views.length}장` : " · 제품 사진 없음 (필요하면 ＋ 사진 추가)"}`, "ok");
    return g;
  }
  sbSay("loadStatus", "상품 페이지를 읽는 중...");
  let html = "", finalUrl = url, status = 0;
  try {
    let res = await fetch(url, { credentials: "omit", redirect: "follow" });
    status = res.status; html = res.ok ? await res.text() : ""; finalUrl = res.url || url;
    if (isNaverStore(url) && (!res.ok || !/__PRELOADED_STATE__|og:title/.test(html))) {
      res = await fetch(url, { credentials: "include", redirect: "follow" });
      status = res.status; html = res.ok ? await res.text() : "";
    }
  } catch (e) { html = ""; }
  sb.viaTab = null;
  if (!html || (isNaverStore(url) && !/__PRELOADED_STATE__|og:title/.test(html))) {
    // 네이버가 막으면(429 등) 크롬 탭에 열린 페이지에서 읽기
    sbSay("loadStatus", `직접 접속이 막혀서(${status || "연결 실패"}) 크롬 탭으로 페이지를 열어 읽는 중... (몇 초 걸려요)`);
    const t = await readFromTab(url);
    html = t.html; finalUrl = t.url;
    sb.viaTab = t.tabId; sb.viaTabCreated = t.created;
  }
  const g = isNaverStore(url) ? parseNaverStore(html, finalUrl) : parseTnc(html, finalUrl);
  if (!g.name) throw new Error("상품명을 찾지 못했습니다. 상품 상세페이지 주소인지 확인해 주세요.");
  sb.g = g; sb.product = null;
  sbSay("loadStatus", `상품: ${g.name} · 여러 각도 제품 사진 모으는 중...`);
  try { sb.views = await collectViews(g); }
  finally { if (sb.viaTab && sb.viaTabCreated) { try { await chrome.tabs.remove(sb.viaTab); } catch (e) { /* 이미 닫힘 */ } } sb.viaTab = null; sb.viaTabCreated = false; }
  await refreshSheet();
  sb.size = sizeOf(g);
  renderProduct();
  const pr = factsOf(g).price;
  sbSay("loadStatus", `불러왔습니다. ${g.store ? `네이버 스토어 상품${pr ? ` · 판매가 ${pr.sale_price}` : ""}` : `렌탈료 ${g.rows.length}개 조건${pr && pr.monthly_from ? ` · 월 ${pr.monthly_from}부터` : ""}`} · 제품 사진 ${sb.views.length}장(흰 배경 ${sb.views.filter((v) => v.kind === "cutout").length}장)${sb.size ? ` · 크기 ${sb.size.w}×${sb.size.h}×${sb.size.d}cm` : ""}`, "ok");
  return g;
}

function renderProduct() {
  const box = $("prodBox"); box.textContent = "";
  if (!sb.g) { box.hidden = true; return; }
  box.hidden = false;
  if (sb.product) { const im = el("img"); im.src = sb.product.dataUrl; im.alt = "제품 이미지"; box.append(im); }
  const f = factsOf(sb.g);
  const strip = el("div", "views");
  strip.append(el("span", "hint", "📐 AI에게 보여 줄 제품 사진 (여러 각도):"));
  (sb.views || []).forEach((v, i) => {
    const t = el("div", "t" + (v.kind === "cutout" ? " cut" : "")); const im = el("img"); im.src = v.dataUrl; im.alt = `제품 사진 ${i + 1}`; im.title = v.kind === "cutout" ? "흰 배경 제품 사진" : "설치·사용 사진";
    const x = el("button", "ghost", "✕"); x.type = "button"; x.title = "이 사진 빼기";
    x.addEventListener("click", async () => { sb.views.splice(i, 1); await refreshSheet(); renderProduct(); });
    t.append(im, x); strip.append(t);
  });
  const add = el("button", "ghost", "＋ 사진 추가"); add.type = "button"; add.title = "옆모습·뒷모습 등 직접 찍은 사진이나 캡처를 추가";
  add.addEventListener("click", () => $("fileViews").click());
  strip.append(add);
  const d = el("div", "facts");
  const b = el("b", null, sb.g.kind === "blog" ? `📝 ${sb.g.name}` : sb.g.kind === "topic" ? `💡 주제: ${sb.g.name}` : `${f.brand} ${f.product_name}`);
  if (sb.g.kind === "blog" || sb.g.kind === "topic") {
    d.append(b, document.createTextNode("\n" + (sb.g.kind === "blog" ? `${sb.g.summary.slice(0, 160)}…` : "이 주제로 이야기와 장면을 만듭니다.")
      + (sb.g.points.length ? `\n✔ ${sb.g.points.map((x) => x[0]).slice(0, 4).join(" · ")}` : "")));
  } else d.append(b, document.createTextNode([
    "", f.model ? `모델 ${f.model}` : "", f.promotion_badge ? `🎁 ${f.promotion_badge}` : "",
    f.price && f.price.sale_price ? `💰 판매가 ${f.price.sale_price}${f.price.regular_price ? ` (정가 ${f.price.regular_price})` : ""}` :
      f.price ? `💰 월 ${f.price.monthly_from}부터 (${f.price.monthly_from_condition}) → 하루 약 ${f.price.per_day}` : (sb.g.store ? "가격 정보를 찾지 못했습니다 (대본에서 가격은 빼고 씁니다)." : sb.g.generic ? "티앤씨렌탈 상세페이지가 아니라 렌탈료는 읽지 못했습니다." : ""),
    f.features.length ? `✔ ${f.features.map((x) => x.name).join(" · ")}` : "",
    sb.size ? `📏 가로 ${sb.size.w}cm · 높이 ${sb.size.h}cm · 깊이 ${sb.size.d}cm (${sb.size.raw})` : (f.size_mm ? `📏 ${f.size_mm}` : ""),
  ].filter((x, i) => i === 0 || x).join("\n")));
  box.append(d, strip);
  if (sb.brief) {
    const b2 = el("div", "facts brief");
    const br = sb.brief;
    b2.append(el("b", null, sb.g.kind === "blog" || sb.g.kind === "topic" ? "🧠 AI가 이해한 내용" : "🧠 AI가 이해한 상품"), document.createTextNode([
      "", br.one_liner, br.for_whom.length ? `👥 ${br.for_whom.join(" · ")}` : "", br.pains.length ? `😣 ${br.pains.join(" / ")}` : "",
      br.benefits.length ? `👍 ${br.benefits.join(" / ")}` : "", br.care ? `🛠 ${br.care}` : "", br.shape_ko ? `🔎 생김새: ${br.shape_ko}` : "",
    ].filter((x, i) => i === 0 || x).join("\n")));
    box.append(b2);
  }
}

/* ====================================================================
 * 2-1. 🧠 상세페이지 이해하기: 누가·언제·왜 쓰는지, 써 보면 뭐가 편한지
 * ==================================================================== */
function buildBriefSystem() {
  if (sb.g && (sb.g.kind === "blog" || sb.g.kind === "topic")) return [
    "You are a content researcher for short story videos. Read the source (a blog post or a topic idea) and explain what matters to viewers.",
    "Write in natural Korean. Use only what the source supports; never invent numbers or claims.",
    'Return ONLY JSON: {"visual_en":"English: the visual world of this story (places, objects, mood) in 2 sentences","shape_ko":"","one_liner":"핵심 메시지 한 문장","for_whom":["이런 사람에게 (3개)"],"pains":["시청자가 겪는 고민·궁금증 (3개)"],"moments":["이야기로 보여 줄 장면 (3~4개)"],"benefits":["알려 줄 핵심 포인트 (3~4개)"],"how_to_use":["순서·방법 (있으면 2~4단계)"],"care":"","words_to_avoid":[]}',
  ].join("\n");
  return [
    "You are a product researcher for short review-style videos. Read the Korean product detail page data and the product photo, and explain the product the way a real user would understand it.",
    "Write in natural Korean. Use only what the data supports; never invent specs, numbers, awards or health claims. If something is unclear, leave it out.",
    "The attached images show the SAME product from several angles (front, side, installed). Study its exact 3D shape.",
    'Return ONLY JSON: {"visual_en":"English, 2-4 sentences: precise appearance for an illustrator - overall shape and proportions (width:height:depth), front layout, side profile and thickness, top/back if visible, colors, materials/finish, where the display/buttons/faucet/handles are, typical placement (counter, floor, wall, bed)","shape_ko":"생김새 한 줄 (한국어)","one_liner":"이 제품을 한 문장으로 (생활 속 쓰임 중심)","for_whom":["이런 사람에게 (3개)"],"pains":["이 제품이 없을 때 생활 속 불편 (3개, 구체적인 장면)"],"moments":["실제로 쓰는 순간 (3~4개, 구체적인 장면)"],"benefits":["써 보면 좋은 점 (3~4개, 기능을 쉬운 말로)"],"how_to_use":["사용 방법 순서 (2~4단계)"],"care":"관리·서비스 방식 한 줄 (데이터에 있을 때만)","words_to_avoid":["과장으로 들릴 수 있는 표현"]}',
  ].join("\n");
}

async function understandProduct() {
  if (!sb.g) return null;
  const f = factsOf(sb.g);
  const writer = $("writer").value;
  const canAi = writer !== "local" && (writer.startsWith("claude") ? state.keys.claude : state.keys.gemini);
  if (!canAi) { sb.brief = null; renderProduct(); return null; }
  sbSay("loadStatus", "🧠 AI가 상세페이지를 읽고 상품을 이해하는 중...");
  const user = [`Facts (JSON):\n${JSON.stringify(f, null, 1)}`, sb.size ? `Real size: width ${sb.size.w}cm, height ${sb.size.h}cm, depth ${sb.size.d}cm.` : "", sb.g.summary ? `AI summary on page: ${sb.g.summary.slice(0, 800)}` : "",
    sb.g.pageText ? `Page text excerpt: ${sb.g.pageText.slice(0, 2500)}` : ""].filter(Boolean).join("\n\n");
  const refs = [];
  for (const v of (sb.views || []).slice(0, 4)) refs.push(await blobToResized(v.blob, 512));
  try {
    const text = writer.startsWith("claude") ? await callClaude(state.keys.claude, writer, buildBriefSystem(), user, refs)
      : await callAssist(state.keys.gemini, state.assistModel || "gemini-2.5-flash", buildBriefSystem(), user, refs);
    const r = parseJsonLoose(text);
    const arr = (v) => (Array.isArray(v) ? v.map(String).filter(Boolean).slice(0, 5) : []);
    sb.brief = { visual_en: String(r.visual_en || ""), shape_ko: String(r.shape_ko || ""), one_liner: String(r.one_liner || ""), for_whom: arr(r.for_whom), pains: arr(r.pains), moments: arr(r.moments),
      benefits: arr(r.benefits), how_to_use: arr(r.how_to_use), care: String(r.care || ""), words_to_avoid: arr(r.words_to_avoid) };
  } catch (e) { sb.brief = null; }
  renderProduct();
  return sb.brief;
}

/* ====================================================================
 * 💡 추천 추가 요청: 상품을 불러오면 그 상품에 맞는 상황·인물·분위기 4가지를 제안
 * ==================================================================== */
function localWishes(f) {
  const c = f.category_ko || "가전";
  const josa = /[가-힣]$/.test(c) && (c.charCodeAt(c.length - 1) - 0xac00) % 28 ? "이" : "가";
  return [
    { label: "공감형", style: "couple", text: `맞벌이 신혼부부, ${c}${josa} 없어서 생기는 일상 속 불편한 순간으로 시작, 마지막은 편해져서 쉬는 모습, 살짝 웃기게` },
    { label: "궁금증형", style: "myth", text: `첫 컷은 "${c}, 이렇게 쓰면 손해인 이유" 같은 궁금증으로 시작, 핵심 기능을 귀여운 캐릭터로 쉽게 설명` },
    { label: "육아 가족형", style: "family", text: `아이 키우는 30대 엄마 시점, ${c}${josa} 필요한 하루 일상, 아이와 함께 웃는 따뜻한 마무리` },
    { label: "1인 가구형", style: "firstday", text: `자취하는 20대 직장인, ${c} 때문에 곤란했던 상황, 웹툰처럼 과장된 표정과 리액션` },
  ];
}

function buildWishSystem() {
  return [
    "You help a Korean home-appliance rental marketer plan short-form story videos (Naver Clip / Shorts).",
    "Given the product facts, propose 4 different one-line creative directions in Korean that the marketer can paste into an 'extra request' box.",
    sb.g && sb.g.kind === "blog" ? "The video turns a BLOG POST into a short story; suggest directions that make its message fun to watch." : sb.g && sb.g.kind === "topic" ? "The video is built around a TOPIC idea; suggest directions that make it fun to watch." : "The videos are short stories where people use the product (review feel).",
    "Vary the cast format across suggestions: one person vlog, two or three people talking, interview with several people, or no people with a narrator. Mention the format in the text.",
    "Each direction names WHO (two concrete characters, e.g. 맞벌이 부부, 집들이 온 친구), the SITUATION (a vivid, relatable everyday moment where this product matters), and the MOOD (e.g. 살짝 웃기게, 감성적으로, 웹툰처럼 과장되게, 따뜻하게).",
    "Make the 4 clearly different: 1) 공감형 everyday inconvenience, 2) 궁금증형 whose first cut is a curiosity line in quotes like \"~하면 안 되는 이유\" or \"~모르면 손해\", 3) a family or parenting angle, 4) a single-person household or another target that fits this product best.",
    "Rules: Korean, 50~90 characters each, no numbers, no prices, no medical/health or exaggerated claims (최저가, 1위, 무료, 보장), nothing that disparages other brands. Unpleasant topics (smell, bugs, dirt) must be shown in a light, non-gross way.",
    `For each, pick the best story structure id from: ${STORY_STYLES.map((s) => `${s.id}(${s.label})`).join(", ")}.`,
    'Return ONLY JSON: {"suggestions":[{"label":"공감형","style":"empathy","text":"..."}]}',
  ].join("\n");
}

async function suggestWishes() {
  if (!sb.g) return;
  const f = factsOf(sb.g);
  const box = $("wishBox"); box.hidden = false;
  const writer = $("writer").value;
  let list = null;
  const canAi = writer !== "local" && (writer.startsWith("claude") ? state.keys.claude : state.keys.gemini);
  if (canAi) {
    sbSay("wishStatus", "상품에 맞는 추천을 만드는 중...");
    try {
      const user = `Product facts (JSON):\n${JSON.stringify({ brand: f.brand, product_name: f.product_name, category: f.category_ko, features: f.features, spec_features: f.spec_features, size_mm: f.size_mm }, null, 1)}${sb.brief ? `\nHow users understand it:\n${JSON.stringify(sb.brief, null, 1)}` : ""}\nVariation seed: ${Math.floor(Math.random() * 1e6)}`;
      const text = writer.startsWith("claude") ? await callClaude(state.keys.claude, writer, buildWishSystem(), user, [])
        : await callAssist(state.keys.gemini, state.assistModel || "gemini-2.5-flash", buildWishSystem(), user, []);
      const r = parseJsonLoose(text);
      list = (r.suggestions || []).map((x) => ({ label: String(x.label || "추천").slice(0, 10), style: STORY_STYLES.some((s) => s.id === x.style) ? x.style : "empathy",
        text: String(x.text || "").replace(/\d[\d,.]*\s*(원|%|개월|kg|cm|mm|L)/g, "").replace(/최저가|1위|무료|보장/g, "").replace(/\s{2,}/g, " ").trim() })).filter((x) => x.text).slice(0, 4);
      if (list.length < 2) list = null;
    } catch (e) { list = null; }
  }
  sb.wishes = list || localWishes(f);
  sbSay("wishStatus", list ? "" : (canAi ? "AI 추천을 받지 못해 기본 추천을 보여 드려요." : ""));
  renderWishes();
}

function renderWishes() {
  const box = $("wishChips"); box.textContent = "";
  (sb.wishes || []).forEach((w) => {
    const b = el("button", "wish" + ($("wish").value.trim() === w.text ? " on" : "")); b.type = "button";
    const st = STORY_STYLES.find((s) => s.id === w.style);
    b.append(el("b", null, `${w.label}${st ? " · " + st.label : ""}`), el("span", null, w.text));
    b.title = "누르면 추가 요청 칸에 들어갑니다";
    b.addEventListener("click", () => {
      $("wish").value = w.text;
      if (st) { sb.style = st.id; renderChoices(); }
      savePrefs(); renderWishes();
      sbSay("writeStatus", `"${w.label}" 추천을 넣었습니다. 바로 ✍ 대본·스토리보드 만들기를 누르세요.`, "ok");
    });
    box.append(b);
  });
}

/* ---------- 🎥 촬영 각도: 대본을 쓸 때마다 무작위 콘티를 먼저 짜서 뻔한 정면 샷을 피한다 ---------- */
const SHOTS = [
  { id: "reaction", ko: "표정 클로즈업", en: "tight close-up on one character's exaggerated facial reaction, eyes and mouth filling the frame" },
  { id: "ecu", ko: "초근접 디테일", en: "extreme close-up macro shot of hands using the product (button, water, detail), very shallow depth of field" },
  { id: "ots", ko: "어깨 너머", en: "over-the-shoulder shot from behind one character, looking past their shoulder at the other character" },
  { id: "top", ko: "위에서 내려다보기", en: "high-angle top-down bird's-eye view looking straight down at the scene" },
  { id: "low", ko: "아래서 올려다보기", en: "dramatic low-angle shot from near the floor/counter looking up at the characters" },
  { id: "pov", ko: "1인칭 시점", en: "first-person POV from the character's eyes, their own hands visible in the foreground" },
  { id: "dutch", ko: "기울어진 앵글", en: "playful dutch angle, camera tilted about 15 degrees for a comic, dynamic feel" },
  { id: "frame", ko: "사이로 엿보기", en: "framed through a doorway, between shelves or through leaves in the blurred foreground, strong depth" },
  { id: "profile", ko: "옆모습 투샷", en: "side-profile two-shot, both characters facing each other in conversation, symmetrical" },
  { id: "wide", ko: "넓은 전경", en: "wide establishing shot of the whole room, characters small in the frame, lots of environment" },
  { id: "hero", ko: "제품 히어로샷", en: "low three-quarter hero shot of the product in sharp focus in the foreground, characters softly blurred behind it" },
  { id: "fisheye", ko: "광각 과장", en: "ultra-wide-angle lens with exaggerated perspective, a character leaning toward the camera" },
  { id: "back", ko: "뒷모습", en: "shot from behind the characters, we see their backs and what they are looking at" },
];
const SHOT_POOL = {
  first: ["reaction", "low", "dutch", "pov", "ecu", "fisheye", "frame"],
  last: ["wide", "top", "profile", "frame", "back"],
  product: ["hero", "ecu", "pov", "low", "ots"],
};

function planShots(cuts) {
  const used = [];
  const pick = (pool) => {
    const fresh = pool.filter((x) => !used.includes(x) && x !== used[used.length - 1]);
    const v = rand(fresh.length ? fresh : pool.filter((x) => x !== used[used.length - 1]));
    used.push(v); return v;
  };
  const all = SHOTS.map((x) => x.id);
  return cuts.map((c, i) => c.shotSet ? (used.push(c.shot), c.shot)
    : pick(i === 0 ? SHOT_POOL.first : i === cuts.length - 1 ? SHOT_POOL.last : c && c.product === "hero" ? SHOT_POOL.product : all));
}
function shotOf(id) { return SHOTS.find((x) => x.id === id) || SHOTS[0]; }

/* ====================================================================
 * 3. 대본(대사)·스토리보드 쓰기
 * ==================================================================== */
const PRICE_MODES = {
  talk: "Mention the price ONCE, naturally inside a line of dialogue in one cut near the end (e.g. a character casually saying the price, or the monthly/per-day amount for rentals). Put its condition in that cut's 'note'.",
  none: "Do NOT mention any price, amount or number of months anywhere. The video is purely about using the product.",
};

/* 제품이 실제로 쓰이는 장소 (집 안이 아닌 제품은 장소를 못 박는다) */
const PLACE_HINTS = [
  [/자전거|킥보드|전동\s*스쿠터|전동\s*휠|이륜|오토바이|배달/, "OUTDOORS / on the road: riding on a Korean city street, riverside bike path, park, commuting route, a charging or parking spot, or a bike shop. Show the product being ridden or handled outdoors. Do NOT place it in a living room, kitchen or bedroom."],
  [/업소용|쇼케이스|육수|직냉|간냉|올스텐|주방\s*기기|그리들|튀김기/, "A COMMERCIAL KITCHEN, restaurant, cafe or small shop back-of-house. Characters are the owner and staff at work. Do NOT use a home living room."],
  [/피아노|디지털\s*피아노|전자\s*피아노|악기/, "A music room, practice room or living room corner where the instrument is played; show hands playing."],
  [/에어컨|냉난방기|시스템\s*에어컨/, "Rooms or shops where the unit is installed (living room, office, store, classroom) depending on the model."],
  [/모니터|무빙스타일|TV/i, "Living room, bedroom, study or office, wherever the screen is moved and used."],
  [/식탁|의자|테이블/, "Dining area of a home or a cafe-like space."],
];
function placeHint() { const nm = (sb.g && (sb.g.name || sb.g.title)) || ""; const h = PLACE_HINTS.find(([re]) => re.test(nm)); return h ? h[1] : ""; }

function buildStorySystem(style, look, n, priceMode, shots) {
  const mode = $("castMode").value, cm = CAST_MODES[mode] || CAST_MODES.auto;
  const src = sb.g && sb.g.kind;
  const tpl = heroTpl(castTemplate(mode, style));
  const hs = heroSex(), hs2 = heroSex2();
  return [
    "You are a director and dialogue writer for short-form story videos (Naver Clip / YouTube Shorts, vertical 9:16, 20~30 seconds).",
    src === "blog" ? "The SOURCE is a blog post. Turn its main message and key points into a small, engaging STORY (keep its facts and logical order, don't invent new facts). The ending invites viewers to read the full post on the blog."
      : src === "topic" ? "The SOURCE is a topic idea from the marketer. Build a small, engaging STORY around it with useful, true, everyday information; do not invent statistics."
      : "The video introduces ONE product through a small STORY - like a real user review, not an advertisement. First understand the product (facts + 'how users understand it'), then build the story around real daily moments where it matters.",
    `Story type (adapt it to the cast format below): ${style.flow}`,
    `CAST FORMAT (must follow): ${cm.rule}`,
    bgOf().en ? `BACKGROUND (chosen by the user - must follow in EVERY cut, overrides any other place): ${bgOf().en}. Set bible.setting to this place and write every scene_ko and image_prompt in it.` : "",
    placeHint() ? `PLACE (must follow): ${placeHint()} The story type below was written with a home in mind - move its situation to this place.` : "PLACE: choose settings where this product is REALLY used. Do not default to a home interior; only use a home if this kind of product is used at home. Every cut's location must be realistic for the product.",
    mode === "auto" ? `Suggested names if useful: ${tpl.map(([nm, g]) => `${nm} (${g})`).join(", ")}.` : `Use these cast names (you may rename interviewees to fit): ${tpl.map(([nm, g]) => `${nm} (${g})`).join(", ")}. Describe each on-screen person's look in 'cast'.`,
    hs ? `MAIN CHARACTER (must follow): the FIRST on-screen cast member is the blog's main character, ${hs === "male" ? "a Korean MAN (male, he/him)" : "a Korean WOMAN (female, she/her)"}. Set his/her gender and sex to "${hs}", give a role name that fits that gender, and in EVERY image_prompt describe this person as ${hs === "male" ? "a man - never as a woman, wife, mother or girl" : "a woman - never as a man, husband, father or boy"}.` : "",
    hs2 ? `SECOND MAIN CHARACTER (must follow): the SECOND on-screen cast member is the blog's second main character, ${hs2 === "male" ? "a Korean MAN (male, he/him)" : "a Korean WOMAN (female, she/her)"}. Set his/her gender and sex to "${hs2}", give a role name that fits that gender, and in EVERY image_prompt describe this person as ${hs2 === "male" ? "a man - never as a woman, wife, mother or girl" : "a woman - never as a man, husband, father or boy"}.` : "",
    "Off-screen voices (narrator '내레이션', interviewer '질문') must have on_screen false and must never be drawn.",
    `Exactly ${n} cuts. Every frame will be drawn by an image AI in this art style: ${look.en}.`,
    "",
    "Dialogue rules (most important):",
    "- Each cut has 1~2 lines ('lines'), each spoken by a cast member. Natural spoken Korean (반말 between couple/friends/family, 존댓말 for interviews/narration if it fits), short like real talk: max 20 characters per line (it must fit in 2 subtitle lines).",
    "- Each scene lasts 4~5 seconds ('seconds': 4~5). The whole video is 20~30 seconds.",
    "- Cut 1, line 1 must hook within 1~2 seconds: a curiosity question, a funny complaint or a surprising reaction that makes viewers want to hear the answer.",
    "- Show, don't sell: people react to real moments (놀람, 감탄, 장난, 공감). Mention features or facts as experiences ('물 받는 동안 손이 자유롭네'), not spec lists.",
    "- Highlight exactly ONE key word per scene (not per line) with [brackets]. Keep numbers and units together (월 34,900원, 72개월). No hashtags or emojis in lines.",
    "- 'style' for each line: a short English delivery note for the voice actor (e.g. 'annoyed, teasing', 'surprised and delighted', 'calm, matter-of-fact').",
    "- The last cut ends the story with a satisfying or funny line. Do NOT mention any shop or store name (no 티앤씨렌탈, no TNC, no 'rental company'). The brand of the product itself is fine.",
    `- Price: ${PRICE_MODES[priceMode] || PRICE_MODES.talk}`,
    "",
    "Truth rules: use ONLY the provided facts. Every number must be copied exactly from the facts. Never invent numbers, rankings, awards, health or medical claims, or comparisons with other brands. Never write 최저가, 최고, 1위, 무료, 100%, 보장.",
    "",
    `CAMERA PLAN (must follow, one per cut, in order): ${shots.map((id, i) => `cut ${i + 1} = ${shotOf(id).en}`).join(" | ")}. Build each scene so this camera angle makes sense and is visually interesting; never default to a plain eye-level medium shot.`,
    `Image prompt rules (English): start with the camera angle from the plan, then describe who, where, action, facial expression, props and lighting; recurring on-screen people must look the same in every cut (describe them in 'cast'); speaking on-screen people should look like they are talking (open mouth, gestures, eye contact); interviewees face the camera; in narration format show no people. Vary shot sizes across cuts. NEVER ask for text, letters, numbers, speech bubbles, signs or UI in the picture. product: ${sb.product && src !== "blog" && src !== "topic" ? "the product must be clearly visible in EVERY scene (at least a quarter of the frame). Use 'hero' for exactly ONE cut" : "use 'none' unless a product photo was attached; if attached, use 'hero' for exactly ONE cut"} where the product is the center of the shot, 'scene' for all others (placed and used naturally, at the correct real-world size and position, e.g. a mattress ON the bed frame, a water purifier ON the counter). Leave calm space for subtitles: top third for cut 1, bottom third for the others.`,
    "video_prompt: one English sentence of subtle natural motion for image-to-video.",
    "",
    "Return ONLY JSON:",
    '{"title":"업로드 제목 (Korean, max 30 chars, curiosity style, no shop name)","description":"Korean upload description, 3~6 lines, story summary + key benefits with ✔, facts only, no shop name","hashtags":"#... 6~8 Korean hashtags about the product/category/situation (no shop name)",',
    '"cast":[{"name":"...","gender":"female|male|child","sex":"female|male (for a child: girl=female, boy=male)","age":"child|teenager|20s|30s|40s|50s|60s","on_screen":true,"look":"English: age, gender, hair, outfit (keep identical); empty for off-screen voices"}],"cast_mode":"solo|duo|trio|interview|narration",',
    '"bible":{"setting":"English, the real place where this product is used (not always a home)","palette":"English, colors and lighting"},',
    '"cuts":[{"role":"hook|problem|product|feature|review|price|cta","lines":[{"speaker":"name","text":"대사","style":"English delivery"}],"note":"※ fine print only if a price/condition is spoken in this cut, else empty","scene_ko":"장면 설명 (Korean, 1 sentence)","image_prompt":"English","product":"hero|scene","seconds":4.5,"video_prompt":"English"}]}',
  ].join("\n");
}

function buildStoryUser(f, n, wish, variation) {
  const month = new Date().getMonth() + 1;
  return [
    `Product facts (JSON):\n${JSON.stringify(f, null, 1)}`,
    sb.brief ? `How users understand this product (from the detail page):\n${JSON.stringify(sb.brief, null, 1)}` : "",
    sb.g && sb.g.pageText && sb.g.kind !== "blog" && sb.g.kind !== "topic" ? `Detail page text excerpt:\n${sb.g.pageText.slice(0, 1500)}` : "",
    `Cuts: ${n}. Today is ${f.today} (month ${month}). Use a season only if the marketer asks for it.`,
    wish ? `Marketer's request (follow it): ${wish}` : "",
    `Variation seed ${variation}: find a fresh situation and fresh first line; avoid generic openings.`,
    "The attached image (if any) is the real product; later images (if any) show the illustration style to match.",
  ].filter(Boolean).join("\n\n");
}

/* AI 없이 블로그 글·주제로 만드는 기본 대본 (소제목을 차례로 한 장면씩) */
function localContentStory(g, n) {
  const pts = (g.points.length ? g.points.map((x) => x[0]) : g.pageText.split(/\n|(?<=[.!?요])\s/).map((x) => x.trim()).filter((x) => x.length > 6)).slice(0, n - 2);
  const cut = (text, role) => ({ role, lines: [{ speaker: "", text: text.slice(0, 20), style: "friendly" }], product: "none", image_prompt: `A scene illustrating: ${text}`, seconds: 4.5, scene_ko: text, video_prompt: "", note: "" });
  const cuts = [cut(`${g.name.slice(0, 16)}?`.replace(/\?\?$/, "?"), "hook"), ...pts.map((t) => cut(t, "review")), cut(g.kind === "blog" ? "자세한 건 [블로그]에서 확인!" : "여러분 생각은 어때요?", "cta")];
  return { title: g.name.slice(0, 30), description: `${g.name}\n\n${pts.map((t) => `✔ ${t}`).join("\n")}`, hashtags: "#살림꿀팁 #생활정보", cast: [], bible: {}, cuts: cuts.slice(0, n) };
}

/* AI 없이도 동작하는 기본 대화 대본 */
function localStory(f, styleId, n) {
  const st = STORY_STYLES.find((x) => x.id === styleId) || STORY_STYLES[0];
  const [A, B] = st.cast.map((c) => c[0]);
  const cat = f.category_ko, en = f.category_en, brand = f.brand;
  const feats = f.features.length ? f.features : f.spec_features.map((x) => ({ name: x, detail: "" }));
  const pr = f.price;
  const L = (sp, text, style) => ({ speaker: sp, text, style: style || "natural, friendly" });
  const cuts = [
    { role: "hook", lines: [L(A, `이거 진짜 [${cat}] 맞아?`, "surprised, curious")], product: "scene",
      image_prompt: `${A} looks surprised at the new ${en} in the kitchen while ${B} smiles proudly, medium shot` },
    { role: "problem", lines: [L(B, "전에는 이게 [제일 귀찮았잖아]", "teasing"), L(A, "맞아, 매일 그랬지…", "sighing, laughing")], product: "none",
      image_prompt: `Flashback: ${A} struggling with a tedious household chore before having the ${en}, humorous, close-up` },
    ...feats.slice(0, Math.max(1, n - 3)).map((x, k) => ({ role: "feature", product: k === 0 ? "hero" : "scene",
      lines: [L(k % 2 ? A : B, `[${x.name}] 써 봤어?`, "excited"), L(k % 2 ? B : A, (x.detail || "생각보다 훨씬 편해").slice(0, 22), "impressed")],
      image_prompt: `${A} and ${B} trying the "${x.name}" feature of the ${en} together, delighted faces` })),
  ];
  if (pr) cuts.push({ role: "price", lines: [L(B, pr.sale_price ? `이게 [${pr.sale_price}]이래` : `한 달 [${pr.monthly_from}]부터래`, "casual"), L(A, "생각보다 괜찮네?", "pleasantly surprised")], note: pr.sale_price ? `※ ${pr.note}` : `※ ${pr.monthly_from_condition}`, product: "scene",
    image_prompt: `${A} and ${B} relaxing on a sofa, the ${en} visible in the background, warm evening light` });
  cuts.push({ role: "cta", lines: [L(A, "이제 [우리 집 필수템]이다", "satisfied, cheerful")], product: "scene",
    image_prompt: `Warm wide shot of ${A} and ${B} smiling at home with the ${en}, cozy night light` });
  while (cuts.length > n) cuts.splice(cuts.length - 2, 1);
  cuts.forEach((c) => { c.seconds = 4.5; c.scene_ko = ""; c.video_prompt = ""; c.note = c.note || ""; if (c.product === "none") c.product = "scene"; });
  return {
    title: `${brand} ${cat}, 써 보니 이렇더라`,
    description: [`${f.product_name}, 실제로 쓰는 장면으로 담아 봤어요.`, "", ...feats.slice(0, 3).map((x) => `✔ ${x.name}`), "", "더 자세한 정보는 블로그에서 확인하세요."].join("\n"),
    hashtags: `#${brand}${cat} #${cat}추천 #${cat}후기 #살림템 #집꾸미기`,
    cast: st.cast.map(([name, gender]) => ({ name, gender, look: "" })),
    bible: { setting: "a bright modern Korean apartment with a white and light-wood kitchen", palette: "soft cream, mint and warm beige, gentle daylight" },
    cuts,
  };
}

const SHOP_RE = /티앤씨\s*렌탈|티앤씨|TNC\s*렌탈|TNC/gi;
const BANNED = /최저가|최고|1위|무료|100%|보장/g;

function normalizeStory(r, f, n, wish, style) {
  const s = (v) => (typeof v === "string" ? v.trim() : "");
  const allowed = allowedNumbers(f);
  String(wish || "").replace(/\d[\d,.]*/g, (m) => { allowed.add(m.replace(/[,.]$/, "").replace(/,/g, "")); return m; });
  const mode = $("castMode").value;
  const tpl = heroTpl(castTemplate(mode, style));
  const names = tpl.map((c) => c[0]);
  const maxCast = { solo: 1, duo: 2, trio: 3, interview: 4, narration: 1 }[mode] || 4;
  let rawCast = Array.isArray(r.cast) && r.cast.length ? r.cast : tpl.map(([name, gender]) => ({ name, gender }));
  if (mode === "narration") rawCast = [{ name: "내레이션", gender: (rawCast.find((c) => OFFSCREEN.test(c.name || "")) || {}).gender || "female", on_screen: false }];
  const cast = rawCast
    .slice(0, maxCast).map((c, i) => {
      const gender = ["female", "male", "child"].includes(c.gender) ? c.gender : (tpl[i] || [, "female"])[1];
      const lk = s(c.look);
      let sex = ["female", "male"].includes(c.sex) ? c.sex : gender !== "child" ? gender : /\bboy|\bson\b|male|남자|아들/i.test(lk + s(c.name)) ? "male" : "female";
      if (gender === "child" && /\bboy\b|\bson\b|남자아이|아들/i.test(lk + s(c.name))) sex = "male";
      const name = s(c.name) || names[i] || `인물${i + 1}`;
      const onScreen = c.on_screen === false || OFFSCREEN.test(name) ? false : true;
      return { name, gender, sex, age: s(c.age) || (gender === "child" ? "child" : "30s"), look: onScreen ? lk : "", on_screen: onScreen };
    });
  const castNames = cast.map((c) => c.name);
  const out = { title: s(r.title).replace(SHOP_RE, "").trim(), description: s(r.description).replace(SHOP_RE, "").trim(),
    hashtags: s(r.hashtags).split(/\s+/).filter((t) => t && !/티앤씨|TNC/i.test(t)).join(" "),
    cast, bible: r.bible || {}, cuts: [] };
  (Array.isArray(r.cuts) ? r.cuts : []).slice(0, n).forEach((c, i) => {
    let lines = (Array.isArray(c.lines) ? c.lines : []).slice(0, 2).map((ln, k) => ({
      speaker: castNames.includes(s(ln.speaker)) ? s(ln.speaker) : castNames[(i + k) % castNames.length],
      text: s(ln.text), style: s(ln.style) })).filter((ln) => ln.text);
    if (!lines.length && (c.caption || c.narration)) lines = [{ speaker: castNames[i % castNames.length], text: s(c.narration) || s(c.caption).replace(/\//g, " "), style: "" }];
    const cut = { role: s(c.role) || (i === 0 ? "hook" : "feature"), lines, note: s(c.note), scene_ko: s(c.scene_ko),
      image_prompt: s(c.image_prompt), product: ["hero", "scene", "none"].includes(c.product) ? c.product : "none",
      seconds: Math.max(4, Math.min(5.5, Number(c.seconds) || 4.5)), video_prompt: s(c.video_prompt) };
    const warns = [];
    cut.lines = cut.lines.filter((ln) => {
      const orig = ln.text;
      let t = orig;
      if (BANNED.test(t)) { t = t.replace(BANNED, ""); warns.push("과장 표현을 지웠습니다."); }
      BANNED.lastIndex = 0;
      if (SHOP_RE.test(t)) { t = t.replace(SHOP_RE, ""); warns.push("업체명을 지웠습니다."); }
      SHOP_RE.lastIndex = 0;
      const bad = badNumbers(t, allowed);
      if (bad.length) { t = t.replace(/\d[\d,.]*\s*(원|%|개월|cm|mm|배|년|kg|L)?/g, ""); warns.push(`상품 정보에 없는 숫자(${bad.join(", ")})를 지웠습니다.`); }
      t = t.replace(/\s{2,}/g, " ").replace(/^[\s,.·]+|[\s,]+$/g, "").trim();
      ln.text = t;
      // 많이 지워져 말이 안 되는 대사는 뺍니다
      return t.replace(/[\[\]\s]/g, "").length >= Math.max(4, orig.replace(/[\[\]\s]/g, "").length * 0.6);
    });
    if (badNumbers(cut.note, allowed).length) cut.note = "";
    if (/\d[\d,]*\s*원/.test(cut.lines.map((l) => l.text).join(" ")) && !cut.note && f.price) cut.note = `※ ${f.price.monthly_from_condition || f.price.note || ""}`;
    if (warns.length) cut.warn = [...new Set(warns)].join(" ") + " 대사를 확인하세요.";
    if (cut.lines.length) out.cuts.push(cut);
  });
  if (out.cuts.length < 3) throw new Error("AI가 컷을 충분히 만들지 못했습니다. 다시 눌러 주세요.");
  // 가이드: 장면당 노란 강조 1곳 · 모든 장면에 제품이 보이게
  out.cuts.forEach((c) => {
    let seen = false;
    c.lines.forEach((ln) => { ln.text = ln.text.replace(/\[([^\]]+)\]/g, (m, w) => (seen ? w : ((seen = true), m))); });
    if (c.product === "none" && sb.product && !(sb.g && (sb.g.kind === "blog" || sb.g.kind === "topic"))) c.product = "scene";
    if (!sb.product) c.product = "none";
  });
  out.cuts[0].role = "hook";
  out.cuts[out.cuts.length - 1].role = "cta";
  if (sb.product && out.cuts.filter((c) => c.product !== "none").length < 2) out.cuts.slice(1, 3).forEach((c) => { c.product = c.product === "none" ? "scene" : c.product; });
  // '제품 주인공' 컷은 하나만 (나머지는 장면 속에 자연스럽게 등장)
  let heroSeen = false;
  out.cuts.forEach((c) => { if (c.product === "hero") { if (heroSeen) c.product = "scene"; heroSeen = true; } });
  return out;
}

async function writeStory() {
  if (!sb.g) throw new Error("먼저 상품 URL을 불러와 주세요.");
  const f = factsOf(sb.g);
  const n = Number($("cutCount").value);
  const style = STORY_STYLES.find((x) => x.id === sb.style) || STORY_STYLES[0];
  const look = LOOKS.find((x) => x.id === sb.look) || LOOKS[0];
  const writer = $("writer").value;
  const priceMode = factsOf(sb.g).price ? $("priceMode").value : "none";
  const facts = priceMode === "none" ? Object.assign({}, f, { price: undefined, promotion_badge: "" }) : f;
  const shots = planShots(Array.from({ length: n }, () => ({})));
  let story;
  if (writer === "local") {
    story = sb.g.kind === "blog" || sb.g.kind === "topic" ? localContentStory(sb.g, n) : localStory(facts, style.id, n);
    const tpl = heroTpl(castTemplate($("castMode").value === "auto" ? "duo" : $("castMode").value, style)).filter((c) => c[0] !== "질문");
    story.cast = tpl.map(([name, gender]) => ({ name, gender, on_screen: !OFFSCREEN.test(name) }));
    story.cuts.forEach((c, i) => c.lines.forEach((ln, k) => { ln.speaker = tpl[(i + k) % tpl.length][0]; }));
  }
  else {
    if (!sb.brief) await understandProduct();
    const refs = [];
    if (sb.product) refs.push(await blobToResized(sb.product.blob, 640));
    for (const x of sb.styleRefs.slice(0, 1)) refs.push(await blobToResized(x.blob, 640));
    const sys = buildStorySystem(style, look, n, priceMode, shots), user = buildStoryUser(facts, n, $("wish").value.trim(), Math.floor(Math.random() * 1e6));
    let text;
    if (writer.startsWith("claude")) {
      if (!state.keys.claude) throw new Error("Claude API 키가 없습니다. 이미지 스튜디오의 ⚙ API 키 설정에서 입력하거나 대본 AI를 Gemini로 바꾸세요.");
      text = await callClaude(state.keys.claude, writer, sys, user, refs);
    } else {
      if (!state.keys.gemini) throw new Error("Gemini API 키가 없습니다. 이미지 스튜디오의 ⚙ API 키 설정에서 입력하세요. (또는 대본 AI를 'AI 없이 기본 대본'으로)");
      text = await callAssist(state.keys.gemini, state.assistModel || "gemini-2.5-flash", sys, user, refs);
    }
    story = parseJsonLoose(text);
  }
  sb.story = normalizeStory(story, facts, n, $("wish").value, style);
  sb.story.cuts.forEach((c, i) => { c.shot = shots[i] || planShots([c])[0]; c.shotSet = false; });
  // 제품 주인공 컷은 제품이 돋보이는 각도로
  sb.story.cuts.forEach((c) => { if (c.product === "hero" && !SHOT_POOL.product.includes(c.shot)) c.shot = rand(SHOT_POOL.product.filter((x) => !sb.story.cuts.some((o) => o.shot === x)).concat(["hero"])); });
  sb.cast = sb.story.cast;
  sb.cuts = sb.story.cuts;
  assignFaces();
  if (sb.hero && $("useHero").checked) {
    const first = sb.cast.find((c) => c.on_screen !== false);
    if (first) {
      const hs = heroSex();
      // 대본 AI가 주인공을 다른 성별 역할(아내·엄마 등)로 써 버렸다면 역할 이름도 바꿔 준다
      if (hs && first.gender !== "child" && first.sex !== hs && SWAP_NAME[first.name] && !sb.cast.some((c) => c.name === SWAP_NAME[first.name])) {
        const from = first.name, to = SWAP_NAME[from];
        first.name = to;
        sb.cuts.forEach((cut) => { cut.lines.forEach((ln) => { if (ln.speaker === from) ln.speaker = to; }); });
      }
      applyHero(first, sb.hero);
    }
  }
  if (sb.hero2 && $("useHero").checked) {
    const second = sb.cast.filter((c) => c.on_screen !== false)[1];
    if (second) {
      const hs2 = heroSex2();
      if (hs2 && second.gender !== "child" && second.sex !== hs2 && SWAP_NAME[second.name] && !sb.cast.some((c) => c.name === SWAP_NAME[second.name])) {
        const from = second.name, to = SWAP_NAME[from];
        second.name = to;
        sb.cuts.forEach((cut) => { cut.lines.forEach((ln) => { if (ln.speaker === from) ln.speaker = to; }); });
      }
      applyHero(second, sb.hero2, 2);
    }
  }
  refreshCharRoles(); renderCast();
  pickVoices();
  if ($("voiceMode").value === "typecast" && sb.typecastKey) { try { await pickTypecastVoices(); } catch (e) { /* 녹음 때 다시 */ } }
  shuffleMotion(true);
  renderBoard();
  return sb.story;
}

/* ====================================================================
 * 3-1. 🎙 AI 성우 (Gemini TTS): 대사 한 줄마다 그 인물 목소리로
 * ==================================================================== */
function pickVoices() {
  const used = new Set();
  sb.voiceOf = {};
  (sb.cast || []).forEach((c) => {
    const pool = c.gender === "child" ? (c.sex === "male" ? ["Puck", "Fenrir"] : VOICES.child) : VOICES[c.sex || c.gender] || VOICES.female;
    const v = pool.find((x) => !used.has(x)) || pool[0];
    used.add(v); sb.voiceOf[c.name] = v;
  });
  sb.tcVoiceOf = null;
  sb.cuts.forEach((c) => c.lines.forEach((ln) => { ln.voice = null; }));
}

function pcmToWav(b64, rate) {
  const bin = atob(b64), n = bin.length;
  const buf = new ArrayBuffer(44 + n), v = new DataView(buf);
  const w = (o, str) => { for (let i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); };
  w(0, "RIFF"); v.setUint32(4, 36 + n, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
  v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, "data"); v.setUint32(40, n, true);
  const u8 = new Uint8Array(buf, 44); for (let i = 0; i < n; i++) u8[i] = bin.charCodeAt(i);
  return new Blob([buf], { type: "audio/wav" });
}

function wavSeconds(bytes) {
  const v = new DataView(bytes);
  let rate = v.getUint32(24, true), ch = v.getUint16(22, true), bits = v.getUint16(34, true), off = 12;
  while (off + 8 <= v.byteLength) {
    const id = String.fromCharCode(v.getUint8(off), v.getUint8(off + 1), v.getUint8(off + 2), v.getUint8(off + 3));
    const size = v.getUint32(off + 4, true);
    if (id === "data") return Math.min(size, v.byteLength - off - 8) / (rate * ch * bits / 8);
    off += 8 + size + (size % 2);
  }
  return 0;
}

async function ttsLine(text, voiceName, style) {
  const key = state.keys.gemini;
  if (!key) throw new Error("AI 성우는 Gemini API 키가 필요합니다.");
  const clean = text.replace(/[\[\]]/g, "").replace(/\//g, " ");
  const models = sb.ttsModel ? [sb.ttsModel] : TTS_MODELS;
  let lastErr = null;
  for (const model of models) {
    const v38 = /3\.8/.test(model);
    const part = v38 ? { text: clean, speech_metadata: style ? { style } : undefined } : { text: style ? `Say in Korean, ${style}: ${clean}` : clean };
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ role: "user", parts: [part] }],
        generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } } } }),
    });
    if (!res.ok) {
      lastErr = await httpError(res, "Gemini 성우");
      if ([400, 404].includes(res.status) && !sb.ttsModel) continue;   // 이 모델이 없으면 다음 모델로
      throw lastErr;
    }
    const j = await res.json();
    const p = (((j.candidates || [])[0] || {}).content || {}).parts || [];
    const d = p.find((x) => x.inlineData && x.inlineData.data);
    if (!d) { lastErr = new Error("성우 음성이 비어 있습니다."); continue; }
    sb.ttsModel = model;
    const mime = d.inlineData.mimeType || "";
    let blob;
    if (/wav/i.test(mime) || d.inlineData.data.startsWith("UklGR")) blob = b64ToBlob(d.inlineData.data, "audio/wav");
    else blob = pcmToWav(d.inlineData.data, Number((/rate=(\d+)/.exec(mime) || [])[1]) || 24000);
    const bytes = await blob.arrayBuffer();
    return { b64: await blobToB64(blob), url: URL.createObjectURL(blob), sec: wavSeconds(bytes) };
  }
  throw lastErr || new Error("사용할 수 있는 성우 모델을 찾지 못했습니다.");
}

function voiceModeIsAi() { return ["ai", "typecast"].includes($("voiceMode").value); }

async function makeVoices(force) {
  const mode = $("voiceMode").value;
  if (!["ai", "typecast"].includes(mode)) return;
  if (mode === "typecast") {
    if (!sb.typecastKey) throw new Error("타입캐스트 API 키를 '🎙 대사 목소리' 아래 칸에 넣어 주세요.");
    if (!sb.tcVoiceOf || !(sb.cast || []).every((c) => sb.tcVoiceOf[c.name])) await pickTypecastVoices();
  } else if (!sb.voiceOf) pickVoices();
  const all = [];
  sb.cuts.forEach((c) => c.lines.forEach((ln) => all.push(ln)));
  const jobs = all.filter((ln) => force || !ln.voice || ln.voiceText !== ln.text || ln.voiceBy !== mode);
  if (!jobs.length) return;
  let done = 0;
  const label = mode === "typecast" ? "타입캐스트 성우" : "AI 성우";
  sbSay("renderStatus", `🎙 ${label}가 대사 녹음 중... 0/${jobs.length}`);
  await runPool(jobs.map((ln) => async () => {
    try {
      const k = all.indexOf(ln);
      const who = (sb.cast || []).find((c) => c.name === ln.speaker) || {};
      if (mode === "ai" && who.gender === "child" && !/child/i.test(ln.style || "")) ln.style = `like a cheerful young ${who.sex === "male" ? "boy" : "girl"}, ${ln.style || "natural"}`;
      ln.voice = mode === "typecast"
        ? await typecastLine(ln.text, sb.tcVoiceOf[ln.speaker] ? sb.tcVoiceOf[ln.speaker].id : Object.values(sb.tcVoiceOf)[0].id, (all[k - 1] || {}).text, (all[k + 1] || {}).text)
        : await ttsLine(ln.text, sb.voiceOf[ln.speaker] || "Kore", ln.style);
      ln.voiceErr = ""; ln.voiceText = ln.text; ln.voiceBy = mode;
    } catch (e) { ln.voice = null; ln.voiceErr = e.message; }
    done++; sbSay("renderStatus", `🎙 ${label}가 대사 녹음 중... ${done}/${jobs.length}`);
  }), mode === "typecast" ? 1 : 2);
  const fails = jobs.filter((l) => !l.voice).length;
  renderBoard();
  const who = mode === "typecast" ? Object.entries(sb.tcVoiceOf || {}).map(([k, v]) => `${k}: ${v.name}`) : Object.entries(sb.voiceOf || {}).map(([k, v]) => `${k}: ${v}`);
  sbSay("renderStatus", fails ? `대사 ${jobs.length - fails}줄 녹음 · 실패 ${fails}줄 (${(jobs.find((l) => l.voiceErr) || {}).voiceErr || ""})` : `🎙 대사 ${jobs.length}줄 녹음 완료 (${who.join(", ")})`, fails ? "err" : "ok");
}

/* ---------- 🎙 타입캐스트 성우 (Typecast API, 감정 자동: 앞뒤 대사를 보고 말투를 맞춤) ---------- */
const TYPECAST_API = "https://api.typecast.ai";
const TYPECAST_MODEL = "ssfm-v30";

async function typecastVoices() {
  if (sb.tcVoices) return sb.tcVoices;
  const res = await fetch(`${TYPECAST_API}/v3/voices?model=${TYPECAST_MODEL}`, { headers: { "X-API-KEY": sb.typecastKey } });
  if (res.status === 401) throw new Error("타입캐스트 API 키가 올바르지 않습니다.");
  if (!res.ok) throw new Error(`타입캐스트 목소리 목록을 받지 못했습니다 (HTTP ${res.status})`);
  const j = await res.json();
  sb.tcVoices = (Array.isArray(j) ? j : j.voices || j.data || []).filter((v) => v.voice_id && v.voice_type !== "custom");
  if (!sb.tcVoices.length) throw new Error("타입캐스트에서 쓸 수 있는 목소리가 없습니다.");
  return sb.tcVoices;
}

/* 인물 설정(성별·나이)에 맞는 '자연스러운' 목소리만, 점수로 골라 고정 (무작위 아님) */
const TC_GOOD = { Conversational: 4, Ads: 3, "Tiktok/Reels": 3, Podcast: 2, Audiobook: 1, "E-learning": 1, Voicemail: 1 };
const TC_BAD = ["Anime", "Game", "Rapper"];

function tcAgeOf(c) {
  if (c.gender === "child" || c.age === "child") return ["child", "teenager"];
  if (c.age === "teenager") return ["teenager", "young_adult"];
  if (/^(50|60)/.test(c.age || "")) return ["middle_age", "elder"];
  if (/^40/.test(c.age || "")) return ["middle_age", "young_adult"];
  return ["young_adult", "middle_age"];
}
function tcKeyOf(c) { return `${c.sex || (c.gender === "male" ? "male" : "female")}|${tcAgeOf(c)[0]}`; }
function tcName(v) { return (v.voice_name && (v.voice_name.kor || v.voice_name.eng)) || v.voice_name || v.voice_id; }

function tcCandidates(list, c) {
  const sex = c.sex || (c.gender === "male" ? "male" : "female"), ages = tcAgeOf(c);
  const score = (v) => {
    const uc = v.use_cases || [];
    let sc = uc.reduce((a, u) => a + (TC_GOOD[u] || 0), 0);
    if (uc.some((u) => TC_BAD.includes(u))) sc -= uc.some((u) => ["Conversational", "Ads"].includes(u)) ? 3 : 20;
    if (v.age === ages[0]) sc += 5;
    return sc;
  };
  let pool = list.filter((v) => v.gender === sex && ages.includes(v.age));
  if (!pool.length) pool = list.filter((v) => v.gender === sex && v.age !== "elder");
  return pool.map((v) => ({ v, sc: score(v) })).filter((x) => x.sc > -10).sort((a, b) => b.sc - a.sc).map((x) => x.v);
}

async function pickTypecastVoices() {
  const list = await typecastVoices();
  const fixed = (await store.get(["tcFixed"])).tcFixed || {};
  const used = new Set();
  sb.tcVoiceOf = {};
  (sb.cast || []).forEach((c) => {
    const key = tcKeyOf(c);
    const cands = tcCandidates(list, c);
    let v = cands.find((x) => x.voice_id === fixed[key] && !used.has(x.voice_id)) || cands.find((x) => !used.has(x.voice_id)) || cands[0] || list[0];
    used.add(v.voice_id);
    sb.tcVoiceOf[c.name] = { id: v.voice_id, name: tcName(v), key };
    fixed[key] = fixed[key] || v.voice_id;
  });
  await store.set({ tcFixed: fixed });
}

async function setTypecastVoice(castName, voiceId) {
  const c = (sb.cast || []).find((x) => x.name === castName);
  const list = await typecastVoices();
  const v = list.find((x) => x.voice_id === voiceId);
  if (!c || !v) return;
  const key = tcKeyOf(c);
  sb.tcVoiceOf[castName] = { id: v.voice_id, name: tcName(v), key };
  const fixed = (await store.get(["tcFixed"])).tcFixed || {};
  fixed[key] = v.voice_id;                         // 다음 영상에서도 이 설정(예: 남자아이)이면 같은 목소리
  await store.set({ tcFixed: fixed });
  sb.cuts.forEach((cut) => cut.lines.forEach((ln) => { if (ln.speaker === castName) ln.voice = null; }));
}

async function typecastLine(text, voiceId, prev, next, attempt = 0) {
  const clean = (t) => String(t || "").replace(/[\[\]]/g, "").replace(/\//g, " ").slice(0, 1900);
  const res = await fetch(`${TYPECAST_API}/v1/text-to-speech`, {
    method: "POST", headers: { "Content-Type": "application/json", "X-API-KEY": sb.typecastKey },
    body: JSON.stringify({ voice_id: voiceId, text: clean(text), model: TYPECAST_MODEL, language: "kor",
      prompt: { emotion_type: "smart", previous_text: clean(prev), next_text: clean(next) },
      output: { audio_format: "wav", audio_tempo: 1.05, remove_silence_ms: 120 } }),
  });
  if (!res.ok) {
    let msg = ""; try { const j = await res.json(); msg = j.message || j.detail || ""; } catch (e) { /* 무시 */ }
    if (res.status === 401) throw new Error("타입캐스트 API 키가 올바르지 않습니다.");
    if (res.status === 402) throw new Error("타입캐스트 크레딧이 부족합니다 (글자당 1크레딧).");
    if (res.status === 429) {          // 무료 플랜은 동시 호출이 적어서 잠깐 쉬었다가 자동으로 다시 시도
      if (attempt < 6) { await new Promise((r) => setTimeout(r, 1500 * (attempt + 1))); return typecastLine(text, voiceId, prev, next, attempt + 1); }
      throw new Error("타입캐스트가 계속 바쁘다고 합니다. 1분 뒤 🎙 대사 녹음을 다시 눌러 주세요.");
    }
    throw new Error(`타입캐스트 오류 (HTTP ${res.status}) ${String(msg).slice(0, 160)}`);
  }
  const blob = new Blob([await res.arrayBuffer()], { type: "audio/wav" });
  return { b64: await blobToB64(blob), url: URL.createObjectURL(blob), sec: wavSeconds(await blob.arrayBuffer()) };
}

/* ====================================================================
 * 👤 등장인물 꾸미기: 나이·컨셉·머리·옷·특징 → 캐릭터 시안(시트) → 모든 장면에 같은 얼굴
 * ==================================================================== */
const AGES = [["아이 (5~9세)", "child", "a 7-year-old child"], ["10대", "teenager", "a teenager about 16"], ["20대", "20s", "in their mid 20s"], ["30대", "30s", "in their mid 30s"],
  ["40대", "40s", "in their late 40s"], ["50대", "50s", "in their mid 50s"], ["60대 이상", "60s", "in their mid 60s with some gray hair and gentle wrinkles"]];
const CONCEPTS = [["발랄·귀여움", "bubbly and cute, bright smile, energetic gestures"], ["시크·도도", "chic and cool, composed expression, sleek style"],
  ["다정·포근", "warm and gentle, soft kind eyes, caring aura"], ["털털·유쾌", "easygoing and funny, big expressive reactions"],
  ["지적·커리어", "smart career person, neat and confident"], ["수줍·순수", "shy and innocent, modest look"],
  ["카리스마", "charismatic, strong presence, bold features"], ["허당·코믹", "clumsy and comic, goofy expressions"]];
const HAIRS = [["자동", ""], ["짧은 단발", "chin-length bob"], ["긴 생머리", "long straight hair"], ["웨이브 펌", "wavy permed hair"], ["포니테일", "high ponytail"],
  ["올림머리", "messy bun"], ["숏컷", "very short pixie cut"], ["뽀글 파마", "tight curly perm"], ["투블럭", "two-block short haircut"], ["댄디 컷", "neat side-part haircut"], ["까까머리", "buzz cut"]];
const OUTFITS = [["자동", ""], ["니트·가디건", "knit sweater and cardigan"], ["홈웨어·앞치마", "comfy homewear with an apron"], ["후드티", "casual hoodie"],
  ["셔츠·슬랙스", "shirt and slacks"], ["원피스", "simple one-piece dress"], ["운동복", "athleisure tracksuit"], ["정장", "business suit"], ["잠옷", "pajamas"], ["교복", "school uniform"]];
const FACES = ["round face with droopy gentle eyes", "sharp V-line face with upturned cat-like eyes", "oval face with light freckles", "square jaw with thick straight eyebrows",
  "heart-shaped face with big round eyes", "long face with narrow monolid eyes"];

function sexWord(c) { return c.gender === "child" ? (c.sex === "male" ? "Korean boy" : "Korean girl") : (c.sex === "male" ? "Korean man" : "Korean woman"); }
function composeLook(c) {
  const u = c.custom || {};
  const age = (AGES.find((a) => a[1] === (u.age || c.age)) || [])[2] || "";
  const con = (u.concepts || []).map((k) => (CONCEPTS.find((x) => x[0] === k) || [])[1]).filter(Boolean).join("; ");
  const hair = (HAIRS.find((h) => h[0] === u.hair) || [])[1];
  const outfit = (OUTFITS.find((o) => o[0] === u.outfit) || [])[1];
  return [`${sexWord(c)} ${age}`.trim(), con, hair, outfit ? `wearing ${outfit}` : "", c.face, u.extra, !hair && !outfit ? c.aiLook : ""].filter(Boolean).join(", ");
}
/* 같은 성별끼리 얼굴이 비슷해지지 않게, 인물마다 다른 얼굴형을 붙인다 */
function assignFaces() {
  const used = new Set();
  (sb.cast || []).forEach((c, i) => {
    if (c.on_screen === false) return;
    if (!c.aiLook) c.aiLook = c.look || "";
    if (!c.face || used.has(c.face)) c.face = FACES.find((f) => !used.has(f)) || FACES[i % FACES.length];
    used.add(c.face);
    c.look = composeLook(c);
  });
}
function refreshCharRoles() {
  for (let k = LOCKED_ROLES.length - 1; k >= 0; k--) if (/^char_/.test(LOCKED_ROLES[k].id)) LOCKED_ROLES.splice(k, 1);
  (sb.cast || []).forEach((c, i) => {
    if (c.sheet) LOCKED_ROLES.push({ id: `char_${i}`, label: `인물 ${c.name}`, ko: c.name,
      en: `CHARACTER REFERENCE for "${c.name}" - this exact person must appear wherever ${c.name} is in the scene: same face shape, eyes, hairstyle, age, body proportions and outfit. Only pose, expression and camera angle change. Never copy this sheet's layout or background.` });
  });
}

async function drawCharacterSheet(i) {
  const c = sb.cast[i];
  const m = imgModel(), q = $("imgQuality").value;
  if (!state.keys[m.provider]) throw new Error(`${PROVIDER_LABEL[m.provider]} API 키가 없습니다.`);
  c.sheetBusy = true; renderCast();
  try {
    const look = LOOKS.find((x) => x.id === sb.look) || LOOKS[0];
    const refs = sb.styleRefs.slice(0, 2).map((x) => ({ mime: x.mime, b64: x.b64, role: "artstyle" }));
    const prompt = withRefGuide([
      `Character design sheet of ONE single person named ${c.name}: a full-body front view, a full-body three-quarter view and a face close-up, arranged side by side on a plain very light background.`,
      `Who: ${c.look}.`,
      refs.length ? "Art style: EXACTLY the style of the ART STYLE REFERENCE images." : `Art style: ${look.en}.`,
      "Make this face clearly distinctive and memorable (not a generic default face). Consistent design across all three views. No text, no labels, no color swatches.",
    ].join("\n"), refs, false);
    const img = await generate(m, prompt, refs, "1:1", q);
    const small = await blobToResized(b64ToBlob(img.b64, img.mime), 640);
    c.sheet = { mime: small.mime, b64: small.b64, dataUrl: small.dataUrl };
    refreshCharRoles();
    sb.cuts.forEach((cut) => { if (cut.lines.some((l) => l.speaker === c.name)) cut.stale = true; });
  } finally { c.sheetBusy = false; renderCast(); }
}

async function savedChars() { return (await store.get(["sbChars"])).sbChars || []; }

function renderCast() {
  const box = $("castPanel"); if (!box) return;
  box.textContent = "";
  const on = (sb.cast || []).filter((c) => c.on_screen !== false);
  if (!on.length) { box.hidden = true; return; }
  box.hidden = false;
  box.append(el("p", "label", "👤 등장인물 꾸미기 - 나이·컨셉·머리·옷을 고르고 '캐릭터 시안'을 그리면, 모든 장면에 그 얼굴 그대로 나옵니다"));
  const grid = el("div", "castgrid");
  sb.cast.forEach((c, i) => {
    if (c.on_screen === false) return;
    c.custom = c.custom || { age: c.age, concepts: [], hair: "자동", outfit: "자동", extra: "" };
    const card = el("div", "castcard");
    const pic = el("div", "sheet" + (c.sheetBusy ? " busy" : ""));
    if (c.sheet) { const im = el("img"); im.src = c.sheet.dataUrl; im.alt = `${c.name} 캐릭터 시안`; pic.append(im); } else pic.append(el("span", "hint", "시안 없음"));
    card.append(pic);
    const body = el("div", "cbody");
    body.append(el("b", null, `${c.name} (${c.gender === "child" ? (c.sex === "male" ? "남자아이" : "여자아이") : c.sex === "male" ? "남성" : "여성"})`));
    const sel = (opts, val, on2) => { const s2 = el("select"); opts.forEach(([l]) => { const o = el("option", null, l); o.value = l; s2.append(o); }); s2.value = val; s2.addEventListener("change", () => on2(s2.value)); return s2; };
    const row1 = el("div", "crow");
    const ageSel = el("select"); AGES.forEach(([l, v]) => { const o = el("option", null, l); o.value = v; ageSel.append(o); }); ageSel.value = c.custom.age || c.age || "30s";
    ageSel.addEventListener("change", () => { c.custom.age = ageSel.value; c.age = ageSel.value; if (ageSel.value === "child") c.gender = "child"; else if (c.gender === "child") c.gender = c.sex; c.look = composeLook(c); });
    const sexSel = el("select"); [["여성", "female"], ["남성", "male"]].forEach(([l, v]) => { const o = el("option", null, l); o.value = v; sexSel.append(o); }); sexSel.value = c.sex || "female";
    sexSel.addEventListener("change", async () => {
      c.sex = sexSel.value; if (c.gender !== "child") c.gender = c.sex;
      const hr = c.heroSlot === 2 ? sb.hero2 : sb.hero;
      if (c.fromBlog && hr) {
        // 블로그 주인공 역할의 성별을 바꾸면 주인공 설정도 같이 바꿔, 대본을 다시 만들어도 유지되게 한다
        hr.sex = c.sex; await store.set(c.heroSlot === 2 ? { sbHero2: hr } : { sbHero: hr }); applyHero(c, hr, c.heroSlot || 1); renderHero();
        sb.cuts.forEach((cut) => { cut.stale = true; });
        sbSay("styleStatus", `${c.name}을(를) ${c.sex === "male" ? "남성" : "여성"}으로 바꿨습니다.${hr.imgSex && hr.imgSex !== c.sex ? " 블로그 그림 속 인물과 성별이 달라 얼굴은 새로 그리고 그림체만 맞춥니다." : ""} 대본을 다시 만들면 더 확실합니다.`, "ok");
      } else c.look = composeLook(c);
    });
    row1.append(sexSel, ageSel, sel(HAIRS, c.custom.hair, (v) => { c.custom.hair = v; c.look = composeLook(c); }), sel(OUTFITS, c.custom.outfit, (v) => { c.custom.outfit = v; c.look = composeLook(c); }));
    body.append(row1);
    const chips = el("div", "cchips");
    CONCEPTS.forEach(([l]) => {
      const b = el("button", "rchip" + (c.custom.concepts.includes(l) ? " on" : ""), l); b.type = "button";
      b.addEventListener("click", () => { const a = c.custom.concepts; a.includes(l) ? a.splice(a.indexOf(l), 1) : a.push(l); c.look = composeLook(c); renderCast(); });
      chips.append(b);
    });
    body.append(chips);
    const ex = el("input"); ex.placeholder = "특징 (예: 동그란 안경, 보조개, 주근깨, 통통한 체형)"; ex.value = c.custom.extra || "";
    ex.addEventListener("change", () => { c.custom.extra = ex.value.trim(); c.look = composeLook(c); });
    body.append(ex);
    const acts = el("div", "acts");
    const draw = el("button", "primary-sm", c.sheet ? "🔄 시안 다시 그리기" : "🎨 캐릭터 시안 그리기"); draw.type = "button"; draw.disabled = !!c.sheetBusy;
    draw.title = "그림 1장 값이 듭니다";
    draw.addEventListener("click", guard("btnFrames", () => drawCharacterSheet(i)));
    const save = el("button", "ghost", "💾 내 캐릭터로 저장"); save.type = "button"; save.disabled = !c.sheet;
    save.addEventListener("click", async () => {
      const list = await savedChars();
      const label = prompt("저장할 이름 (예: 우리 채널 엄마)", c.name) || c.name;
      list.unshift({ label, sex: c.sex, gender: c.gender, age: c.age, custom: c.custom, face: c.face, look: c.look, sheet: c.sheet, at: Date.now() });
      await store.set({ sbChars: list.slice(0, 30) });
      sbSay("frameStatus", `"${label}" 캐릭터를 저장했습니다. 다음 영상에서 '저장한 캐릭터 쓰기'로 불러올 수 있어요.`, "ok"); renderCast();
    });
    const load = el("select"); load.title = "저장한 캐릭터 쓰기";
    const o0 = el("option", null, "📂 저장한 캐릭터 쓰기"); o0.value = ""; load.append(o0);
    savedChars().then((list) => list.forEach((x, k) => { const o = el("option", null, x.label); o.value = String(k); load.append(o); }));
    load.addEventListener("change", async () => {
      if (load.value === "") return;
      const x = (await savedChars())[Number(load.value)];
      Object.assign(c, { sex: x.sex, gender: x.gender, age: x.age, custom: JSON.parse(JSON.stringify(x.custom || {})), face: x.face, look: x.look, sheet: x.sheet });
      refreshCharRoles(); renderCast();
      sbSay("frameStatus", `${c.name} 역할에 "${x.label}" 캐릭터를 입혔습니다. 장면을 다시 그리면 적용돼요.`, "ok");
    });
    acts.append(draw, save, load);
    body.append(acts);
    card.append(body); grid.append(card);
  });
  box.append(grid);
}

/* 블로그 그림 속 인물을 주인공으로: 첫 번째 화면 속 인물(또는 고른 인물)의 캐릭터 시안으로 쓰고, '블로그 주인공'으로 저장 */
async function useAsHero(ref) {
  // 기본값 없이 직접 고르게 한다 (이전 값이 자동으로 들어가 엉뚱한 성별로 고정되던 문제)
  let ans = "";
  while (!["1", "2"].includes(ans)) {
    const a = prompt("이 그림 속 주인공의 성별을 골라 주세요\n1. 남성\n2. 여성\n(1 또는 2 입력)", "");
    if (a === null) { sbSay("styleStatus", "주인공 지정을 취소했습니다.", "err"); return; }
    ans = String(a).trim();
  }
  const sx0 = ans === "2" ? "female" : "male";
  // 첫 번째 인물인지 두 번째 인물인지 고른다 (이미 첫 번째 주인공이 있으면 두 번째를 기본값으로)
  let slotAns = "";
  while (!["1", "2"].includes(slotAns)) {
    const a = prompt("이 인물을 몇 번째 등장인물의 주인공으로 쓸까요?\n1. 첫 번째 인물\n2. 두 번째 인물\n(1 또는 2 입력)", sb.hero && !sb.hero2 ? "2" : "1");
    if (a === null) { sbSay("styleStatus", "주인공 지정을 취소했습니다.", "err"); return; }
    slotAns = String(a).trim();
  }
  const slot = slotAns === "2" ? 2 : 1;
  const hero = { mime: ref.mime, b64: ref.b64, dataUrl: ref.dataUrl, sex: sx0, imgSex: sx0 };
  // 주인공 그림은 화풍 참고로도 같이 넣어 그림체까지 맞춘다
  if (!sb.styleRefs.some((x) => x.b64 === ref.b64)) { if (sb.styleRefs.length >= 2) sb.styleRefs.shift(); sb.styleRefs.push(Object.assign({}, ref, { blob: b64ToBlob(ref.b64, ref.mime) })); renderStyleThumbs(); saveStyleRefs(); }
  if (slot === 2) { await store.set({ sbHero2: hero }); sb.hero2 = hero; } else { await store.set({ sbHero: hero }); sb.hero = hero; }
  renderHero();
  const label = slot === 2 ? "두 번째" : "첫 번째";
  const on = (sb.cast || []).filter((c) => c.on_screen !== false);
  const target = on[slot - 1];
  if (!target) { sbSay("styleStatus", `${label} 주인공(${hero.sex === "male" ? "남성" : "여성"})을 기억했습니다. 대본을 만들면 ${label} 등장인물에 자동으로 입힙니다.`, "ok"); return; }
  applyHero(target, hero, slot);
  sbSay("styleStatus", `${label} 주인공(${hero.sex === "male" ? "남성" : "여성"})을 "${target.name}" 역할에 입혔습니다. 🎨 장면을 그리면 그 얼굴·머리·옷으로 나옵니다.`, "ok");
}
function applyHero(c, hero, slot) {
  c.fromBlog = true; c.heroSlot = slot || c.heroSlot || 1;
  if (["male", "female"].includes(hero.sex)) { c.sex = hero.sex; if (c.gender !== "child") c.gender = hero.sex; }
  const gl = c.gender === "child" ? "" : c.sex === "male" ? ", clearly an adult MAN with masculine face and build (not a woman)" : ", clearly an adult WOMAN with feminine face and build (not a man)";
  // 그림 속 인물과 다른 성별로 바꿨다면 얼굴 참고는 빼고(성별이 그림을 따라가 버리므로) 그림체만 맞춘다
  const mismatch = hero.imgSex && hero.sex && hero.imgSex !== hero.sex;
  if (mismatch) {
    c.sheet = null;
    c.look = `${sexWord(c)}${gl}, drawn in the same art style as the blog illustration`;
  } else {
    c.sheet = hero;
    c.look = `${sexWord(c)} who looks EXACTLY like the main character in the blog illustration (same face, hairstyle, outfit, proportions)${gl}`;
  }
  refreshCharRoles(); renderCast();
}

/* 블로그 글에서 그림체 가져오기: 글 속 일러스트를 보여 주고, 고른 것을 화풍 참고로 저장 */
async function styleFromBlog(url) {
  if (!url) throw new Error("그림체를 가져올 블로그 글 주소를 넣어 주세요.");
  const id = blogHomeId(url);
  if (id) { const posts = await blogPosts(id); if (!posts.length) throw new Error("블로그 글을 찾지 못했습니다."); url = posts[0].link; }
  sbSay("styleStatus", "블로그 글에서 그림을 모으는 중...");
  const murl = naverBlogMobile(url);
  let html = "", tab = null;
  try { const r = await fetch(murl, { credentials: "omit" }); if (r.ok) html = await r.text(); } catch (e) { html = ""; }
  if (!html || !/se-main-container|postViewArea|<article/.test(html)) { tab = await readFromTab(murl); html = tab.html; }
  const g = parseBlog(html, murl);
  const box = $("styleCands"); box.textContent = "";
  let n = 0;
  try {
    for (const u of g.images.slice(0, 12)) {
      let blob = null;
      try { const r = await fetch(u, { credentials: "omit" }); if (r.ok) blob = await r.blob(); } catch (e) { blob = null; }
      if (!blob && tab) blob = await fetchImageViaTab(u, tab.tabId).catch(() => null);
      if (!blob) continue;
      const bmp = await createImageBitmap(blob).catch(() => null);
      if (!bmp || Math.min(bmp.width, bmp.height) < 200) continue;
      const ref = await blobToResized(blob, 768);
      const t = el("div", "t pick");
      const im = el("img"); im.src = ref.dataUrl; im.alt = "블로그 그림"; t.append(im);
      const bs = el("button", "mini-btn", "🖌 화풍으로"); bs.type = "button"; bs.title = "그림체·색감 참고로 추가";
      bs.addEventListener("click", async () => { await addStyleFiles([blob]); t.classList.add("on"); });
      const bh = el("button", "mini-btn", "👤 주인공으로"); bh.type = "button"; bh.title = "이 그림 속 인물을 영상 주인공으로 (같은 얼굴·머리·옷)";
      bh.addEventListener("click", async () => { await useAsHero(ref); t.classList.add("on"); });
      const bar = el("div", "tbar"); bar.append(bs, bh); t.append(bar);
      box.append(t); n++;
    }
  } finally { if (tab && tab.created) { try { await chrome.tabs.remove(tab.tabId); } catch (e) { /* 닫힘 */ } } }
  sbSay("styleStatus", n ? `블로그 그림 ${n}장을 찾았습니다. 주인공이 잘 보이는 그림은 '👤 주인공으로', 그림체가 잘 드러난 그림은 '🖌 화풍으로'를 누르세요 (둘 다 다음에도 기억합니다).` : "글에서 쓸 만한 그림을 찾지 못했습니다.", n ? "ok" : "err");
}

/* ====================================================================
 * 4. 움직임 섞기 (영상마다 다르게)
 * ==================================================================== */
function shuffleMotion(keepUserSet) {
  sb.seed = Math.floor(Math.random() * 2 ** 31);
  let s = sb.seed;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  let lastM = "", lastT = "";
  sb.cuts.forEach((c, i) => {
    if (!(keepUserSet && c.motionSet)) {
      const pool = MOTIONS.map((m) => m[0]).filter((m) => m !== lastM);
      c.motion = i === 0 && rnd() < 0.6 ? "push_in" : rand(pool, rnd);
      c.motionSet = false;
    }
    c.transition = rand(TRANSITIONS.filter((t) => t !== lastT), rnd);
    c.caption_in = rand(CAPTION_IN, rnd);
    c.strength = Math.round((0.09 + rnd() * 0.07) * 1000) / 1000;
    lastM = c.motion; lastT = c.transition;
  });
  sb.accent = rand([[255, 214, 10], [255, 236, 61], [120, 230, 255], [255, 180, 70]], rnd);
}

/* ====================================================================
 * 5. 장면 그림 그리기
 * ==================================================================== */
function imgModel() {
  const id = $("imgModel").value;
  return allModels().find((m) => m.id === id) || MODELS[0];
}

/* 이 장면에 나오는 인물의 캐릭터 시안 (인터뷰는 말하는 사람만, 그 외에는 화면 속 인물 최대 3명) */
function charRefsFor(cut) {
  const mode = $("castMode").value;
  if (mode === "narration") return [];
  const speakers = (cut.lines || []).map((l) => l.speaker);
  return (sb.cast || []).map((c, i) => ({ c, i })).filter(({ c }) => c.on_screen !== false && c.sheet && (mode !== "interview" || speakers.includes(c.name)))
    .sort((a, b) => Number(speakers.includes(b.c.name)) - Number(speakers.includes(a.c.name))).slice(0, 3)
    .map(({ c, i }) => ({ mime: c.sheet.mime, b64: c.sheet.b64, role: `char_${i}` }));
}

/* 장면에 나올 사람 지시: 말하는 화면 속 인물만, 인터뷰는 한 명씩 카메라 정면, 내레이션은 사람 없음 */
function peopleLines(cut) {
  const mode = $("castMode").value;
  const onScreen = (sb.cast || []).filter((c) => c.on_screen !== false);
  const desc = (c) => `${c.name} = ${c.look || (c.gender === "male" ? "a Korean man" : c.gender === "child" ? "a Korean child" : "a Korean woman")}`;
  if (!onScreen.length || mode === "narration") return ["NO people in this frame (hands at most). Tell the moment through the place, objects and light."];
  const speakers = [...new Set((cut.lines || []).map((l) => l.speaker))].map((nm) => onScreen.find((c) => c.name === nm)).filter(Boolean);
  if (mode === "interview") {
    const who = speakers[0] || onScreen[0];
    return [`Documentary interview shot: ONLY ${desc(who)} (${who.sex === "male" ? "a MAN" : "a WOMAN"}) in the frame, seated or standing in their own home, facing the camera and speaking (${((cut.lines || [])[0] || {}).style || "honest, natural"}). No other people.`];
  }
  const L = [`On-screen people (keep identical in every frame where they appear): ${onScreen.map(desc).join("; ")}.`];
  L.push(`GENDER LOCK (overrides the scene text and any reference image): ${onScreen.map((c) => `${c.name} is ${c.gender === "child" ? (c.sex === "male" ? "a BOY" : "a GIRL") : c.sex === "male" ? "a MAN (male)" : "a WOMAN (female)"}`).join("; ")}. If the scene text says he/she, wife/husband etc. differently, follow this lock.`);
  if (speakers.length) L.push(`In this moment ${speakers.map((c) => `${c.name} is speaking (${((cut.lines || []).find((l) => l.speaker === c.name) || {}).style || "talking"})`).join(", then ")}; show natural talking expressions and gestures, but no speech bubbles.`);
  if (mode === "solo") L.push("Only this one person appears; vlog feeling, often looking at the camera.");
  return L;
}

function framePrompt(cut, i, n, opt) {
  const look = LOOKS.find((x) => x.id === sb.look) || LOOKS[0];
  const b = (sb.story && sb.story.bible) || {};
  const f = sb.g ? factsOf(sb.g) : {};
  const L = [
    sb.g && (sb.g.kind === "blog" || sb.g.kind === "topic") ? `Vertical 9:16 frame ${i + 1} of ${n} of a short story video about: ${sb.g.name}.`
      : `Vertical 9:16 frame ${i + 1} of ${n} of a short story video about a ${f.category_en || "home appliance"}${f.brand ? ` (${f.brand} ${f.product_name})` : ""}.`,
    cut.shot ? `CAMERA (most important for composition): ${shotOf(cut.shot).en}.` : "",
    opt.styleRefs ? `Art style: EXACTLY the style of the ART STYLE REFERENCE images (line work, coloring, face drawing, proportions). General direction only if it does not conflict: ${look.en}.` : `Art style: ${look.en}.`,
    `Scene: ${cut.image_prompt || cut.scene_ko}`,
    ...peopleLines(cut),
    bgOf().en ? `Setting (fixed by the user, use in this frame, ignore any other place described): ${bgOf().en}.` : b.setting ? `Setting: ${b.setting}` : "",
    b.palette ? `Color and light: ${b.palette}` : "",
  ];
  if (opt.hasProduct && sb.brief && sb.brief.visual_en) L.push(`Product appearance (from all angles): ${sb.brief.visual_en}`);
  if (opt.hasProduct && sb.size) L.push(`Real-world size of the product: width ${sb.size.w}cm, height ${sb.size.h}cm, depth ${sb.size.d}cm. Draw it at this true scale next to people and furniture (an adult is about 165-175cm tall; a kitchen counter is about 85cm high; a bed is about 45-60cm high), and show correct thickness when seen from the side.`);
  if (cut.product === "none" || !opt.hasProduct) L.push("Do not show the product in this frame.");
  else if (!opt.lock) L.push("The product from the PRODUCT REFERENCE is part of the scene exactly as designed (same silhouette, colors, materials and details), installed where it really belongs and at its real-world size, seen from this camera angle with matching perspective and lighting; it must never look pasted on or floating.");
  L.push("Composition: ONE single continuous full-bleed vertical image that fills the ENTIRE 9:16 frame edge to edge, sharp everywhere. Never split into panels or bands, no borders, no blur bands, no empty plain areas.");
  L.push("Layout for subtitles: a speech-bubble subtitle will cover roughly 20%-38% from the top, and app buttons cover the lowest 25%. So put the characters' faces and the product in the zone from about 38% to 75% from the top; behind the subtitle zone show natural room background (wall, window, shelves), and let the scene simply continue at the bottom.");
  if (opt.hasProduct) L.push("The product must be clearly visible and recognizable, occupying at least a quarter of the frame.");
  L.push("Anatomy and props must look correct: natural hands with five fingers, no extra limbs, no warped objects, no gibberish text or fake labels.");
  L.push("Absolutely no text, letters, numbers, captions, speech bubbles, signs, UI or watermarks anywhere in the image (the product's own small logo is fine). Wholesome, bright, advertising-safe.");
  return L.filter(Boolean).join("\n");
}

/* 제품을 실제 사진 그대로 얹을 자리 (자막을 피해 가운데 위쪽) */
function storySlot(aspect, cw, ch, first) {
  const ar = cw / ch, maxW = 0.62, maxH = first ? 0.42 : 0.44, bottom = first ? 0.9 : 0.66;
  let h = maxH, w = h * ar / aspect;
  if (w > maxW) { w = maxW; h = w * aspect / ar; }
  return { x: 0.5 - w / 2, y: bottom - h, w, h };
}

/* 그림 위·아래가 텅 비었거나(빈 바닥·빈 벽·흐린 띠) 두 칸으로 나뉜 것처럼 보이는지 검사:
   위쪽 띠·아래쪽 띠의 디테일(밝기 변화량)이 가운데의 30%도 안 되면 '비었다'고 본다 */
async function emptyBand(img) {
  const bmp = await createImageBitmap(b64ToBlob(img.b64, img.mime));
  const Wd = 108, Hd = 192, c = document.createElement("canvas"); c.width = Wd; c.height = Hd;
  const ctx = c.getContext("2d"); ctx.drawImage(bmp, 0, 0, Wd, Hd);
  const d = ctx.getImageData(0, 0, Wd, Hd).data;
  const L = (x, y) => { const i = (y * Wd + x) * 4; return 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; };
  const det = [];
  for (let y = 0; y < Hd - 1; y++) { let s2 = 0; for (let x = 0; x < Wd - 1; x++) s2 += Math.abs(L(x + 1, y) - L(x, y)) + Math.abs(L(x, y + 1) - L(x, y)); det.push(s2 / (Wd - 1)); }
  const n = det.length, avg = (a2, b2) => { const seg = det.slice(Math.floor(n * a2), Math.floor(n * b2)); return seg.reduce((p, q) => p + q, 0) / Math.max(1, seg.length); };
  const midArr = det.slice(Math.floor(n * 0.25), Math.floor(n * 0.75)).sort((p, q) => p - q);
  const mid = midArr[Math.floor(midArr.length / 2)] || 1;
  return Math.min(avg(0.74, 0.97), avg(0.03, 0.26)) / mid < 0.3;
}

/* 🔍 그림 자동 검수 (Gemini가 보고 판단, 1회 약 1원): 손·얼굴·글자·소품이 어색하거나 제품이 안 보이면 다시 그린다 */
async function qcFrame(img, cut) {
  if (!state.keys.gemini || !$("autoQc").checked) return { ok: true, issues: [] };
  const refs = [await blobToResized(b64ToBlob(img.b64, img.mime), 768)];
  if (sb.product && cut.product !== "none") refs.push(sb.sheet ? { mime: sb.sheet.mime, b64: sb.sheet.b64 } : await blobToResized(sb.product.blob, 384));
  const sys = [
    "You are a strict quality checker for AI-generated illustration frames used in short videos.",
    "Image 1 is the frame. Image 2 (if any) is the real product that must appear in the frame.",
    "Fail (ok=false) ONLY for clear problems: malformed hands or fingers, extra or missing limbs, distorted or melted faces, visible gibberish text or fake letters/labels, broken or floating props, the product missing or too small (less than about a quarter of the frame) or clearly a different design, the image split into two panels or having a large empty or blurred band.",
    "Also report whether a face sits in the band 20%-38% from the top (where subtitles go) - this alone is NOT a failure.",
    'Return ONLY JSON: {"ok":true|false,"issues":["short Korean description"],"face_in_caption_zone":true|false}',
  ].join("\n");
  try {
    const r = parseJsonLoose(await callAssist(state.keys.gemini, state.assistModel || "gemini-2.5-flash", sys, "Check this frame.", refs));
    return { ok: r.ok !== false, issues: Array.isArray(r.issues) ? r.issues.map(String).slice(0, 3) : [], face: !!r.face_in_caption_zone };
  } catch (e) { return { ok: true, issues: [] }; }
}

async function drawFrame(i) {
  const cut = sb.cuts[i]; const n = sb.cuts.length;
  const m = imgModel(), quality = $("imgQuality").value;
  const look = LOOKS.find((x) => x.id === sb.look) || LOOKS[0];
  cut.busy = true; cut.error = ""; renderBoard();
  try {
    const refs = []; let lock = null;
    const hasProduct = !!sb.product && cut.product !== "none";
    const outAsp = outputAspect(m.provider, "9:16", quality);
    if (hasProduct) {
      const pasteOk = $("keepProduct").checked && look.photo && cut.product === "hero" && ["hero", "ecu"].includes(cut.shot)
        && sb.cuts.findIndex((x) => x.product === "hero") === i;
      if (pasteOk && sb.product.cut && sb.product.cut.ok) {
        const plate = makePlate(sb.product.cut, outAsp, storySlot(outAsp, sb.product.cut.w, sb.product.cut.h, i === 0));
        refs.push(Object.assign(plate.ref, { role: "plate" }));
        lock = { cut: sb.product.cut, rect: plate.rect };
      } else if (sb.sheet) refs.push({ mime: sb.sheet.mime, b64: sb.sheet.b64, role: look.photo ? "product_views" : "product_views_style" });
      else refs.push({ mime: sb.product.mime, b64: sb.product.b64, role: look.photo ? "product" : "product_style" });
    }
    sb.styleRefs.slice(0, 2).forEach((s) => refs.push({ mime: s.mime, b64: s.b64, role: "artstyle" }));
    charRefsFor(cut).forEach((r) => refs.push(r));
    if ($("continuity").checked && i > 0 && sb.cuts[0].img) {
      if (!sb.cuts[0].small) sb.cuts[0].small = await blobToResized(b64ToBlob(sb.cuts[0].img.b64, sb.cuts[0].img.mime), 768);
      refs.push(Object.assign({}, sb.cuts[0].small, { role: ["interview", "narration"].includes($("castMode").value) ? "continuity_style" : "continuity" }));
    }
    let prompt = withRefGuide(framePrompt(cut, i, n, { hasProduct, lock: !!lock, styleRefs: sb.styleRefs.length > 0 }), refs, true);
    if (lock) prompt += "\n" + LOCK_PROMPT;
    let img = await generate(m, prompt, refs, "9:16", quality);
    // 자동 검수: 빈 띠(코드 검사) + 손·글자·소품·제품(AI 검사) → 문제 있으면 한 번만 다시
    const band = !lock && await emptyBand(img).catch(() => false);
    let qc = await qcFrame(img, cut);
    cut.qc = null; cut.retried = false;
    if (band || !qc.ok) {
      cut.retried = true;
      const why = [band ? "the previous attempt left a large empty band so it looked like two panels; fill the WHOLE frame" : "", ...(qc.issues || [])].filter(Boolean).join("; ");
      sbSay("frameStatus", `${i + 1}번 컷 검수에 걸려 다시 그리는 중... (${qc.issues && qc.issues.length ? qc.issues.join(", ") : "빈 띠"})`);
      img = await generate(m, prompt + `\n\n[Retry - fix these problems from the previous attempt] ${why}. Keep everything else.`, refs, "9:16", quality);
      qc = await qcFrame(img, cut);
    }
    if (!qc.ok && qc.issues.length) cut.qc = `검수 의견: ${qc.issues.join(", ")} - 마음에 안 들면 🔄 다시 그리기`;
    else if (qc.face) cut.qc = "얼굴이 자막 자리(위 20~38%)에 있을 수 있어요. 미리보기로 확인하세요.";
    if (lock) img = await compositeProduct(img, lock.cut, lock.rect);
    if (Math.abs(outAsp - SB_ASPECT) > 0.02) img = await cropToRatio(img, SB_ASPECT);
    cut.img = { mime: img.mime, b64: img.b64, dataUrl: `data:${img.mime};base64,${img.b64}` };
    cut.small = null; cut.el = null; cut.video_url = ""; cut.videoEl = null;
    cut.cost = unitUsd(m.id, quality);
  } catch (e) { cut.error = e.message || String(e); }
  cut.busy = false; renderBoard();
  return !cut.error;
}

async function drawAllFrames(onlyMissing) {
  if (!sb.cuts.length) throw new Error("먼저 대본·스토리보드를 만들어 주세요.");
  const m = imgModel();
  if (!state.keys[m.provider]) throw new Error(`${PROVIDER_LABEL[m.provider]} API 키가 없습니다. 이미지 스튜디오의 ⚙ API 키 설정에서 입력하세요.`);
  const todo = sb.cuts.map((c, i) => i).filter((i) => !onlyMissing || !sb.cuts[i].img);
  if (!todo.length) return;
  sbSay("frameStatus", `장면 그리는 중... 0/${todo.length}`);
  let done = 0;
  const tick = () => sbSay("frameStatus", `장면 그리는 중... ${done}/${todo.length}`);
  // 첫 컷을 먼저 그려 인물·집·색감 기준으로 삼고, 나머지는 2장씩 동시에
  if (todo[0] === 0) { await drawFrame(0); done++; tick(); todo.shift(); }
  await runPool(todo.map((i) => async () => { await drawFrame(i); done++; tick(); }), 2);
  const fails = sb.cuts.filter((c) => c.error).length;
  sbSay("frameStatus", fails ? `완료 · 실패 ${fails}컷 (컷 카드의 🔄 다시 그리기)` : `장면 ${sb.cuts.length}컷 완료. 미리보기를 재생해 보세요.`, fails ? "err" : "ok");
}

function costEstimate() {
  const m = imgModel(), q = $("imgQuality").value;
  const u = unitUsd(m.id, q), n = sb.cuts.length || Number($("cutCount").value);
  $("imgCost").textContent = u == null ? "모델 가격 확인 필요" : `${n}컷 약 $${(u * n).toFixed(2)} (≈ ${(Math.round((u * n * USD_KRW) / 10) * 10).toLocaleString()}원)${$("autoQc").checked ? " · 검수에 걸린 컷은 1장 값 추가" : ""}`;
  const ai = sb.cuts.filter((c) => c.ai);
  const sec = ai.reduce((a, c) => a + aiSeconds(c), 0);
  $("motionCost").textContent = ai.length ? `켠 컷 ${ai.length}개 · ${videoCost("768P", sec)}` : "";
}

/* ====================================================================
 * 6. AI 모션 (MiniMax · eachlabs)
 * ==================================================================== */
function aiSeconds(c) { return Math.max(6, Math.ceil((c.seconds || 2.6) + 1)); }

async function makeAiMotion(i) {
  const c = sb.cuts[i];
  c.aiBusy = true; c.aiError = ""; renderBoard();
  try {
    const url = (await blobToResized(b64ToBlob(c.img.b64, c.img.mime), 1536)).dataUrl;
    const prompt = (c.video_prompt || VIDEO_DEFAULT_PROMPT) + " Keep every character, the product and the art style exactly the same; no text, no morphing, no new objects.";
    const j = await eachlabsFetch("/prediction", { method: "POST", body: JSON.stringify({ model: VIDEO_MODELS.first, version: "1.0.0",
      input: { prompt, duration: aiSeconds(c), resolution: "768P", prompt_expansion_mode: "balanced", enable_safety_checker: true, image_url: url } }) });
    const id = j.predictionID || j.id;
    if (!id) throw new Error("eachlabs가 작업 번호를 돌려주지 않았습니다.");
    for (;;) {
      await new Promise((r) => setTimeout(r, 4000));
      const p = await eachlabsFetch(`/prediction/${encodeURIComponent(id)}`);
      if (p.status === "success") { c.video_url = videoUrlOf(p.output); break; }
      if (p.status === "failed" || p.status === "cancelled") throw new Error(`AI 모션 실패: ${String(p.logs || p.error || p.status).slice(0, 160)}`);
    }
    if (!c.video_url) throw new Error("완료됐지만 영상 주소가 없습니다.");
    const blob = await (await fetch(c.video_url)).blob();
    c.videoBlobUrl = URL.createObjectURL(blob); c.videoEl = null;
  } catch (e) { c.aiError = e.message || String(e); }
  c.aiBusy = false; renderBoard();
}

async function runAiMotion() {
  if (!state.keys.eachlabs) throw new Error("eachlabs API 키가 없습니다. 이미지 스튜디오의 ⚙ API 키 설정에서 입력하세요.");
  const list = sb.cuts.map((c, i) => i).filter((i) => sb.cuts[i].ai && sb.cuts[i].img && !sb.cuts[i].video_url);
  if (!list.length) throw new Error("컷 카드에서 '🎬 AI 모션'을 켜고, 그림이 있는 컷이 있어야 합니다.");
  const sec = list.reduce((a, i) => a + aiSeconds(sb.cuts[i]), 0);
  const bal = await eachlabsBalance();
  if (!confirm(`AI 모션 ${list.length}컷 (총 ${sec}초 · 768P)\n예상 비용 ${videoCost("768P", sec)}${bal != null ? `\neachlabs 잔액 $${bal.toFixed(2)}` : ""}\n\n만들까요? (컷당 1~3분)`)) return;
  sbSay("renderStatus", `AI 모션 만드는 중... (${list.length}컷)`);
  await runPool(list.map((i) => () => makeAiMotion(i)), 3);
  const fails = list.filter((i) => sb.cuts[i].aiError).length;
  sbSay("renderStatus", fails ? `AI 모션 ${list.length - fails}컷 완료 · 실패 ${fails}컷 (실패한 컷은 카메라 무빙으로 들어갑니다)` : "AI 모션 완료. 미리보기로 확인해 보세요.", fails ? "err" : "ok");
}

/* ====================================================================
 * 7. 스토리보드 화면
 * ==================================================================== */
const SPK_CSS = ["rgb(255,122,122)", "rgb(96,186,255)", "rgb(255,196,64)", "rgb(140,220,150)"];

function renderBoard() {
  const board = $("board"); board.textContent = "";
  const meta = $("metaBox"); meta.textContent = "";
  if (!sb.cuts.length) { board.append(el("p", "empty", "대본을 만들면 컷이 여기에 나옵니다.")); costEstimate(); return; }
  const st = sb.story;
  const t = el("b", null, st.title || "");
  const vm = $("voiceMode").value;
  const castTxt = (sb.cast || []).map((c) => `${c.name}${vm === "ai" && sb.voiceOf && sb.voiceOf[c.name] ? ` (🎙 ${sb.voiceOf[c.name]})` : vm === "typecast" && sb.tcVoiceOf && sb.tcVoiceOf[c.name] ? ` (🎙 ${sb.tcVoiceOf[c.name].name})` : ""}`).join(" · ");
  meta.append(t, document.createTextNode(`\n등장인물: ${castTxt}\n${st.hashtags || ""}`));
  if (vm === "typecast" && sb.tcVoices && sb.tcVoiceOf) {
    const row = el("div", "voicepick");
    (sb.cast || []).forEach((c) => {
      const lab = el("label", null, `🎙 ${c.name} (${c.gender === "child" ? (c.sex === "male" ? "남자아이" : "여자아이") : c.sex === "male" ? "남성" : "여성"}) `);
      const sel = el("select");
      tcCandidates(sb.tcVoices, c).slice(0, 15).forEach((v) => { const o = el("option", null, `${tcName(v)} · ${(v.use_cases || []).slice(0, 2).join("/")}`); o.value = v.voice_id; sel.append(o); });
      if (sb.tcVoiceOf[c.name]) sel.value = sb.tcVoiceOf[c.name].id;
      sel.addEventListener("change", async () => { await setTypecastVoice(c.name, sel.value); renderBoard(); sbSay("renderStatus", `${c.name} 목소리를 바꿨습니다. 다음 영상에서도 이 설정이면 같은 목소리를 씁니다. 🎙 대사 녹음을 눌러 다시 녹음하세요.`, "ok"); });
      const play = el("button", "ghost mini-btn", "▶"); play.type = "button"; play.title = "이 목소리로 한 줄 들어보기 (약 15크레딧)";
      play.addEventListener("click", async () => {
        try { play.disabled = true; const line = (sb.cuts.flatMap((x) => x.lines).find((l) => l.speaker === c.name) || {}).text || "안녕하세요, 반가워요!"; const v = await typecastLine(line.slice(0, 20), sel.value, "", ""); new Audio(v.url).play(); }
        catch (e) { sbSay("renderStatus", e.message, "err"); } finally { play.disabled = false; }
      });
      lab.append(sel, play); row.append(lab);
    });
    meta.append(row);
  }
  sb.cuts.forEach((c, i) => {
    const card = el("article", "cut");
    const pic = el("div", "pic" + (c.busy || c.aiBusy ? " busy" : ""));
    pic.append(el("span", "tag", `${i + 1}. ${ROLE_LABEL[c.role] || c.role}${c.product !== "none" ? " · 제품" : ""}`));
    if (c.videoBlobUrl) { const v = el("video"); v.src = c.videoBlobUrl; v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; pic.append(v); }
    else if (c.img) { const im = el("img"); im.src = c.img.dataUrl; im.alt = `${i + 1}번 컷`; pic.append(im); }
    else pic.append(document.createTextNode(c.scene_ko || "그림 없음"));
    pic.append(el("span", "tag mv", c.videoBlobUrl ? "🎬 AI 모션" : `🎥 ${(MOTIONS.find((m) => m[0] === c.motion) || ["", ""])[1]}`));
    card.append(pic);
    const body = el("div", "body");
    const names = (sb.cast || []).map((x) => x.name);
    c.lines.forEach((ln, k) => {
      const row = el("div", "line");
      const sp = el("select", "spk");
      names.forEach((nm) => { const o = el("option", null, nm); o.value = nm; sp.append(o); });
      sp.value = ln.speaker; sp.style.borderColor = SPK_CSS[Math.max(0, names.indexOf(ln.speaker)) % SPK_CSS.length];
      sp.addEventListener("change", () => { ln.speaker = sp.value; ln.voice = null; renderBoard(); });
      const tx = el("textarea", "cap"); tx.value = ln.text; tx.rows = 2; tx.title = "대사 ([강조] 단어)";
      tx.addEventListener("input", () => { ln.text = tx.value; });
      row.append(sp, tx);
      if (ln.voice) { const pl = el("button", "ghost mini-btn", "🔊"); pl.type = "button"; pl.title = "목소리 듣기"; pl.addEventListener("click", () => new Audio(ln.voice.url).play()); row.append(pl); }
      body.append(row);
      if (ln.voiceErr) body.append(el("div", "err", "🎙 " + ln.voiceErr));
    });
    const lineActs = el("div", "acts");
    if (c.lines.length < 2) { const add = el("button", "ghost", "+ 대사"); add.type = "button"; add.addEventListener("click", () => { c.lines.push({ speaker: names[(names.indexOf(c.lines[0].speaker) + 1) % names.length] || "", text: "", style: "" }); renderBoard(); }); lineActs.append(add); }
    if (c.lines.length > 1) { const rm = el("button", "ghost", "− 대사"); rm.type = "button"; rm.addEventListener("click", () => { c.lines.pop(); renderBoard(); }); lineActs.append(rm); }
    if (lineActs.childNodes.length) body.append(lineActs);
    if (c.note) { const nt = el("input"); nt.value = c.note; nt.title = "작은 글씨 안내"; nt.addEventListener("input", () => { c.note = nt.value; }); body.append(nt); }
    const shotSel = el("select", "shotsel"); shotSel.title = "촬영 각도 (바꾸면 🔄 다시 그리기)";
    SHOTS.forEach((x) => { const o = el("option", null, `🎥 ${x.ko}`); o.value = x.id; shotSel.append(o); });
    shotSel.value = c.shot || "reaction";
    shotSel.addEventListener("change", () => { c.shot = shotSel.value; c.shotSet = true; sbSay("frameStatus", `${i + 1}번 컷 각도를 바꿨습니다. 그 컷의 🔄 다시 그리기를 누르세요.`, "ok"); });
    body.append(shotSel);
    const mini = el("div", "mini");
    const mv = el("select"); MOTIONS.forEach(([v, l]) => { const o = el("option", null, l); o.value = v; mv.append(o); }); mv.value = c.motion || "push_in";
    mv.addEventListener("change", () => { c.motion = mv.value; c.motionSet = true; renderBoard(); });
    const sec = el("input"); sec.type = "number"; sec.min = "1.6"; sec.max = "5"; sec.step = "0.2"; sec.value = c.seconds; sec.title = "초";
    sec.addEventListener("change", () => { c.seconds = Math.max(1.6, Math.min(5, Number(sec.value) || 2.6)); costEstimate(); });
    mini.append(mv, sec); body.append(mini);
    const det = el("details"); det.append(el("summary", null, "그림 지시문 (영어)"));
    const ip = el("textarea"); ip.value = c.image_prompt; ip.addEventListener("input", () => { c.image_prompt = ip.value; });
    const ps = el("select"); [["hero", "제품 주인공"], ["scene", "제품 등장"], ["none", "제품 없음"]].forEach(([v, l]) => { const o = el("option", null, l); o.value = v; ps.append(o); });
    ps.value = c.product; ps.addEventListener("change", () => { c.product = ps.value; });
    det.append(ip, ps); body.append(det);
    const acts = el("div", "acts");
    const re = el("button", null, c.img ? "🔄 다시 그리기" : "🎨 그리기"); re.type = "button"; re.disabled = !!c.busy;
    re.addEventListener("click", async () => { await drawFrame(i); });
    const ai = el("button", null, c.ai ? "🎬 AI 모션 켬" : "🎬 AI 모션"); ai.type = "button";
    if (c.ai) ai.className = "on";
    ai.title = "이 컷만 MiniMax로 실제로 움직이게 (유료)";
    ai.addEventListener("click", () => { c.ai = !c.ai; if (!c.ai) { c.video_url = ""; c.videoBlobUrl = ""; } renderBoard(); });
    const dl = el("button", null, "저장"); dl.type = "button"; dl.disabled = !c.img;
    dl.addEventListener("click", () => { const a = el("a"); a.href = c.img.dataUrl; a.download = `${(sb.g && sb.g.code) || "story"}_cut${i + 1}.png`; document.body.append(a); a.click(); a.remove(); });
    acts.append(re, ai, dl); body.append(acts);
    if (c.warn) body.append(el("div", "warn", "⚠ " + c.warn));
    if (c.retried) body.append(el("div", "hint", "🔍 검수에 걸려 한 번 다시 그렸어요 (그림 1장 값 추가)"));
    if (c.qc) body.append(el("div", "warn", "🔍 " + c.qc));
    if (c.error) body.append(el("div", "err", c.error));
    if (c.aiError) body.append(el("div", "err", c.aiError));
    card.append(body); board.append(card);
  });
  costEstimate();
}

/* ====================================================================
 * 8. 미리보기 / 브라우저 녹화 (story_clip.py와 같은 규칙으로 그림)
 * ==================================================================== */
function ease(p) { return 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, p))); }
function motionAt(c, p) {
  const e = ease(p), s = c.strength || 0.12;
  switch (c.motion) {
    case "pull_out": return [1 + s - s * e, 0.5, 0.5];
    case "pan_left": return [1 + s, 1 - e, 0.5];
    case "pan_right": return [1 + s, e, 0.5];
    case "tilt_up": return [1 + s, 0.5, 1 - e];
    case "tilt_down": return [1 + s, 0.5, e];
    case "push_left": return [1 + s * e, 0.65 - 0.3 * e, 0.5];
    case "push_right": return [1 + s * e, 0.35 + 0.3 * e, 0.5];
    default: return [1 + s * e, 0.5, 0.5];
  }
}

async function ensureEls() {
  for (const c of sb.cuts) {
    if (c.img && !c.el) { const im = new Image(); im.src = c.img.dataUrl; await im.decode().catch(() => {}); c.el = im; }
    if (c.videoBlobUrl && !c.videoEl) { const v = document.createElement("video"); v.src = c.videoBlobUrl; v.muted = true; v.playsInline = true; v.preload = "auto"; c.videoEl = v; }
  }
}

function drawPicture(ctx, c, local, L, W, H) {
  const src = c.videoEl && c.videoEl.readyState >= 2 ? c.videoEl : c.el;
  if (!src) { ctx.fillStyle = "#223"; ctx.fillRect(0, 0, W, H); return; }
  const iw = src.videoWidth || src.naturalWidth, ih = src.videoHeight || src.naturalHeight;
  const s0 = Math.max(W / iw, H / ih), cw = W / s0, ch = H / s0;
  const cx0 = (iw - cw) / 2, cy0 = (ih - ch) / 2;
  const [z, fx, fy] = src === c.el ? motionAt(c, local / L) : [1, 0.5, 0.5];
  const sw = cw / z, sh = ch / z;
  ctx.drawImage(src, cx0 + (cw - sw) * fx, cy0 + (ch - sh) * fy, sw, sh, 0, 0, W, H);
}

function runsOf(line) {
  const out = []; let pos = 0; const re = /\[([^\]]+)\]/g; let m;
  while ((m = re.exec(line))) { if (m.index > pos) out.push([line.slice(pos, m.index), false]); out.push([m[1], true]); pos = re.lastIndex; }
  if (pos < line.length) out.push([line.slice(pos), false]);
  return out;
}
function wrapLines(ctx, text, maxW) {
  const lines = [];
  text.split("/").map((x) => x.trim()).filter(Boolean).forEach((para) => {
    const words = []; let buf = "", inside = false;
    for (const ch of para) { if (ch === "[") inside = true; if (ch === "]") inside = false; if (ch === " " && !inside) { words.push(buf); buf = ""; } else buf += ch; }
    if (buf) words.push(buf);
    let cur = "";
    words.forEach((w) => { const t = (cur + " " + w).trim(); if (ctx.measureText(t.replace(/[\[\]]/g, "")).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; } });
    if (cur) lines.push(cur);
  });
  return lines;
}

/* 가이드 자막 (story_clip.py caption_box_layer와 같은 배치): 위 25~35%, 가로 60~70%, 최대 2줄, 반투명 말풍선 */
const UNIT_RE = /((?:월|하루|약|총|최대|최소)\s?)?\d[\d,.]*\s?(원|개월|년|%|cm|mm|kg|L|리터|평|인치|도|일|분|초|시간)?/g;
function keepUnits(t) { return String(t || "").replace(UNIT_RE, (m) => m.replace(/ /g, " ")); }

function rrect(ctx, x, y, w, h, r, fill, k) {
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.28)"; ctx.shadowBlur = 8 * k; ctx.shadowOffsetY = 3 * k;
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.restore();
}
function thinText(ctx, t, x, y, fill, k) {
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.47)"; ctx.shadowBlur = 3 * k; ctx.shadowOffsetX = 1 * k; ctx.shadowOffsetY = 2 * k;
  ctx.fillStyle = fill; ctx.fillText(t, x, y); ctx.restore();
}

function drawCaption(ctx, c, i, n, local, W, offs, lens) {
  const k = W / SB_W, H = W * 16 / 9;
  const acc = `rgb(${(sb.accent || [255, 214, 10]).join(",")})`;
  const FONT = (w, px) => `${w} ${px}px Pretendard, "Malgun Gothic", sans-serif`;
  let cur = -1;
  c.lines.forEach((_, m) => { if (local >= (offs[m] || 0) - 0.12) cur = m; });
  if (cur < 0) return;
  const ln = c.lines[cur];
  const names = (sb.cast || []).map((x) => x.name);
  const si = Math.max(0, names.indexOf(ln.speaker)) || (names.includes(ln.speaker) ? 0 : cur % 2);
  const BOXW = W * 0.68, PADX = 34 * k, PADY = 22 * k, R = 28 * k, FILL = "rgba(12,14,22,.59)";
  const text = keepUnits(ln.text);
  let size = 64 * k, rows;
  for (;;) { ctx.font = FONT(900, size); rows = wrapLines(ctx, text, BOXW - 2 * PADX); if (rows.length <= 2 || size <= 48 * k) break; size -= 2 * k; }
  if (rows.length > 2) rows = [rows[0], rows.slice(1).join(" ")];
  const plain = text.replace(/[\[\]]/g, ""), mi = text.indexOf("[");
  const tHi = mi >= 0 ? (offs[cur] || 0) + (lens[cur] || 1) * (text.slice(0, mi).replace(/[\[\]]/g, "").length / Math.max(1, plain.length)) : -1;
  const lit = mi < 0 || local >= tHi;
  ctx.textBaseline = "top";
  const widths = rows.map((r) => ctx.measureText(r.replace(/[\[\]]/g, "")).width);
  const bw = Math.max(360 * k, Math.min(BOXW, Math.max(...widths) + 2 * PADX)), x0 = (W - bw) / 2;
  const t0 = (offs[cur] || 0) - 0.12, a = Math.max(0, Math.min(1, (local - t0) / (cur === 0 ? 0.25 : 0.08)));
  const q = Math.max(0, 1 - (local - t0) / 0.35);
  const dy = cur === 0 ? (c.caption_in === "drop" ? -20 * k * q : c.caption_in === "fade" ? 0 : 24 * k * q) : 0;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(0, dy);
  let y = H * 0.215;
  if (ln.speaker && ln.speaker !== "내레이션") {
    ctx.font = FONT(800, 34 * k);
    const cw = ctx.measureText(ln.speaker).width + 48 * k + 22 * k;
    rrect(ctx, x0, y, cw, 56 * k, R, FILL, k);
    ctx.fillStyle = SPK_CSS[si % SPK_CSS.length]; ctx.beginPath(); ctx.arc(x0 + 26 * k, y + 28 * k, 6 * k, 0, Math.PI * 2); ctx.fill();
    thinText(ctx, ln.speaker, x0 + 42 * k, y + 9 * k, "#fff", k);
    y += 56 * k + 14 * k;
  }
  const lh = size * 1.26, bh = rows.length * lh + 2 * PADY;
  rrect(ctx, x0, y, bw, bh, R, FILL, k);
  const tx = si % 2 === 0 ? x0 + 70 * k : x0 + bw - 70 * k;
  ctx.fillStyle = FILL; ctx.beginPath(); ctx.moveTo(tx - 18 * k, y + bh - 1); ctx.lineTo(tx + 18 * k, y + bh - 1); ctx.lineTo(tx + (si % 2 === 0 ? -6 : 6) * k, y + bh + 22 * k); ctx.fill();
  let ty = y + PADY;
  ctx.font = FONT(900, size);
  rows.forEach((r, ri) => {
    let x = (W - widths[ri]) / 2;
    runsOf(r).forEach(([t, hi]) => { thinText(ctx, t, x, ty, hi && lit ? acc : "#fff", k); x += ctx.measureText(t).width; });
    ty += lh;
  });
  y += bh + 30 * k;
  const smalls = [];
  if (c.note) smalls.push(c.note);
  if (/\d[\d,]*\s*원/.test(c.lines.map((l) => l.text).join(" ") + (c.note || ""))) smalls.push(priceNote());
  ctx.font = FONT(700, 34 * k);
  smalls.flatMap((x) => wrapLines(ctx, keepUnits(x), BOXW)).forEach((part) => {
    if (y + 46 * k > H * 0.75) return;
    const pw = ctx.measureText(part).width;
    rrect(ctx, (W - pw) / 2 - 16 * k, y - 4 * k, pw + 32 * k, 50 * k, 16 * k, "rgba(12,14,22,.47)", k);
    thinText(ctx, part, (W - pw) / 2, y, "rgba(255,255,255,.92)", k);
    y += 54 * k;
  });
  ctx.restore();
}

/* 엔딩: 마지막 장면 흐리게 + 문구 + 아래로 흔들리는 화살표 */
function drawEnding(ctx, local, W, H) {
  const k = W / SB_W, last = sb.cuts[sb.cuts.length - 1];
  const src = last && last.el;
  ctx.save();
  if (src) { ctx.filter = `blur(${26 * k}px)`; const s0 = Math.max(W / src.naturalWidth, H / src.naturalHeight); ctx.drawImage(src, (W - src.naturalWidth * s0) / 2, (H - src.naturalHeight * s0) / 2, src.naturalWidth * s0, src.naturalHeight * s0); ctx.filter = "none"; }
  ctx.fillStyle = "rgba(0,0,0,.42)"; ctx.fillRect(0, 0, W, H);
  const a = Math.max(0, Math.min(1, (local - SB_XF) / 0.35));
  ctx.globalAlpha = a; ctx.textBaseline = "top";
  let size = 72 * k, rows;
  const txt = keepUnits($("endText").value || "자세한 내용은 [블로그]에서 확인하세요");
  for (;;) { ctx.font = `900 ${size}px Pretendard, "Malgun Gothic", sans-serif`; rows = wrapLines(ctx, txt, W * 0.78); if (rows.length <= 2 || size <= 52 * k) break; size -= 4 * k; }
  let y = H * 0.36;
  rows.forEach((r) => {
    const w = ctx.measureText(r.replace(/[\[\]]/g, "")).width; let x = (W - w) / 2;
    runsOf(r).forEach(([t, hi]) => { thinText(ctx, t, x, y, hi ? "rgb(255,214,10)" : "#fff", k); x += ctx.measureText(t).width; });
    y += size * 1.3;
  });
  ctx.globalAlpha = Math.max(0, Math.min(1, (local - SB_XF - 0.3) / 0.3));
  const ay = y + 30 * k + 22 * k * Math.sin(2 * Math.PI * 1.6 * local), ax = W / 2;
  ctx.lineWidth = 22 * k; ctx.lineCap = "round"; ctx.lineJoin = "round";
  [1, 0.75, 0.47].forEach((al, m) => {
    ctx.strokeStyle = `rgba(255,214,10,${al})`; ctx.beginPath();
    ctx.moveTo(ax - 80 * k, ay + (20 + m * 70) * k); ctx.lineTo(ax, ay + (90 + m * 70) * k); ctx.lineTo(ax + 80 * k, ay + (20 + m * 70) * k); ctx.stroke();
  });
  ctx.restore();
}

/* 장면 길이·대사 시작 시점 (story_clip.py와 같은 규칙): 장면당 4~5초, 목소리가 길면 늘림 */
function timeline() {
  const LEAD = 0.3, GAP = 0.2, useVoice = voiceModeIsAi();
  const durs = [], offs = [], lens = [];
  sb.cuts.forEach((c) => {
    const base = Math.max(4, Math.min(5.5, Number(c.seconds) || 4.5));
    let t = LEAD; let o = []; const ls = [];
    c.lines.forEach((ln) => {
      const sec = useVoice && ln.voice ? ln.voice.sec : Math.max(1.2, (ln.text || "").replace(/[\[\]]/g, "").length * 0.12);
      o.push(t); ls.push(sec); t += sec + GAP;
    });
    const d = Math.max(base, t + 0.4);
    if (o.length > 1 && t + 0.4 < base) o = [LEAD].concat(o.slice(1).map((_, m) => base * (0.45 + 0.2 * m)));
    durs.push(Math.round(d * 100) / 100); offs.push(o); lens.push(ls);
  });
  const end = $("endOn").checked ? 2.6 : 0;
  const starts = []; let acc = 0; durs.forEach((d) => { starts.push(acc); acc += d; });
  return { durs, starts, offs, lens, end, endStart: acc, total: acc + SB_XF + end };
}

function drawSeg(ctx, i, local, W, H, tl) {
  const c = sb.cuts[i];
  drawPicture(ctx, c, local, tl.durs[i] + SB_XF, W, H);
  drawCaption(ctx, c, i, sb.cuts.length, local, W, tl.offs[i], tl.lens[i]);
}

function drawAt(ctx, t, W, H, tl) {
  if (tl.end && t >= tl.endStart) {
    const le = t - tl.endStart;
    if (le < SB_XF) { drawSeg(ctx, sb.cuts.length - 1, t - tl.starts[sb.cuts.length - 1], W, H, tl); ctx.save(); ctx.globalAlpha = le / SB_XF; drawEnding(ctx, le, W, H); ctx.restore(); }
    else drawEnding(ctx, le, W, H);
    return sb.cuts.length;
  }
  let i = 0; while (i < tl.starts.length - 1 && t >= tl.starts[i + 1]) i++;
  const local = t - tl.starts[i];
  if (i === 0 || local >= SB_XF) { drawSeg(ctx, i, local, W, H, tl); return i; }
  const q = local / SB_XF, prevLocal = t - tl.starts[i - 1], tr = sb.cuts[i].transition;
  drawSeg(ctx, i - 1, prevLocal, W, H, tl);
  ctx.save();
  if (tr === "fadeblack" || tr === "fadewhite") {
    ctx.fillStyle = tr === "fadeblack" ? "#000" : "#fff"; ctx.globalAlpha = q < 0.5 ? q * 2 : 1; ctx.fillRect(0, 0, W, H);
    if (q >= 0.5) { ctx.globalAlpha = (q - 0.5) * 2; drawSeg(ctx, i, local, W, H, tl); }
  } else if (["smoothleft", "slideleft"].includes(tr)) { ctx.translate(W * (1 - ease(q)), 0); drawSeg(ctx, i, local, W, H, tl); }
  else if (["smoothright", "slideright"].includes(tr)) { ctx.translate(-W * (1 - ease(q)), 0); drawSeg(ctx, i, local, W, H, tl); }
  else if (["smoothup", "slideup"].includes(tr)) { ctx.translate(0, H * (1 - ease(q))); drawSeg(ctx, i, local, W, H, tl); }
  else if (["circleopen", "radial"].includes(tr)) { ctx.beginPath(); ctx.arc(W / 2, H / 2, Math.hypot(W, H) / 2 * ease(q), 0, Math.PI * 2); ctx.clip(); drawSeg(ctx, i, local, W, H, tl); }
  else if (tr === "wipeleft") { ctx.beginPath(); ctx.rect(W * (1 - q), 0, W * q, H); ctx.clip(); drawSeg(ctx, i, local, W, H, tl); }
  else if (tr === "zoomin") { ctx.globalAlpha = q; ctx.translate(W / 2, H / 2); ctx.scale(1.15 - 0.15 * q, 1.15 - 0.15 * q); ctx.translate(-W / 2, -H / 2); drawSeg(ctx, i, local, W, H, tl); }
  else { ctx.globalAlpha = ease(q); drawSeg(ctx, i, local, W, H, tl); }
  ctx.restore();
  return i;
}

/* 재생: 미리보기(canvas) 또는 녹화. 영상 컷은 그 컷이 시작될 때 처음부터 재생 */
function play(canvas, onEnd, audioOut) {
  const ctx = canvas.getContext("2d"), W = canvas.width, H = canvas.height, tl = timeline();
  let t0 = null, lastI = -1;
  const fired = new Set();
  const stop = { done: false };
  const frame = (now) => {
    if (stop.done) return;
    if (t0 == null) t0 = now;
    const t = (now - t0) / 1000;
    if (t >= tl.total) { stop.done = true; sb.cuts.forEach((c) => c.videoEl && c.videoEl.pause()); if (onEnd) onEnd(); return; }
    const ni = tl.end && t >= tl.endStart ? -1 : tl.starts.findIndex((s, k) => t >= s && (k === tl.starts.length - 1 || t < tl.starts[k + 1]));
    if (ni !== lastI) { const v = sb.cuts[ni] && sb.cuts[ni].videoEl; if (v) { v.currentTime = 0; v.play().catch(() => {}); } lastI = ni; }
    if (voiceModeIsAi()) sb.cuts.forEach((c, ci) => c.lines.forEach((ln, m) => {
      const at = tl.starts[ci] + (tl.offs[ci][m] || 0), id = `${ci}_${m}`;
      if (ln.voice && t >= at && !fired.has(id)) { fired.add(id); if (audioOut) audioOut(ln.voice); else new Audio(ln.voice.url).play().catch(() => {}); }
    }));
    drawAt(ctx, t, W, H, tl);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return stop;
}

async function preview() {
  if (!sb.cuts.some((c) => c.img)) { sbSay("renderStatus", "그림이 있는 컷이 없습니다. 먼저 장면을 그려 주세요.", "err"); return; }
  if (sb.playing) { sb.playing.done = true; sb.playing = null; $("btnPlay").textContent = "▶ 미리보기 재생"; return; }
  await ensureEls();
  if (voiceModeIsAi()) await makeVoices().catch((e) => sbSay("renderStatus", e.message, "err"));
  $("btnPlay").textContent = "■ 멈춤";
  sb.playing = play($("player"), () => { sb.playing = null; $("btnPlay").textContent = "▶ 미리보기 재생"; });
}

async function recordInBrowser() {
  if (!sb.cuts.every((c) => c.img)) throw new Error("모든 컷에 그림이 있어야 합니다.");
  await ensureEls();
  const cv = document.createElement("canvas"); cv.width = SB_W; cv.height = SB_H;
  const types = ["video/mp4;codecs=avc1.42E01E", "video/mp4", "video/webm;codecs=vp9", "video/webm"];
  const type = types.find((x) => window.MediaRecorder && MediaRecorder.isTypeSupported(x));
  if (!type) throw new Error("이 브라우저는 영상 녹화를 지원하지 않습니다.");
  const stream = cv.captureStream(SB_FPS);
  let actx = null, audioOut = null;
  if (voiceModeIsAi()) {
    await makeVoices().catch(() => {});
    actx = new AudioContext(); const dest = actx.createMediaStreamDestination();
    const bufs = new Map();
    for (const c of sb.cuts) for (const ln of c.lines) if (ln.voice) bufs.set(ln.voice, await actx.decodeAudioData(await (await fetch(ln.voice.url)).arrayBuffer()));
    audioOut = (v) => { const b = bufs.get(v); if (!b) return; const src = actx.createBufferSource(); src.buffer = b; src.connect(dest); src.start(); };
    dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
  }
  const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 10_000_000 });
  const chunks = []; rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const done = new Promise((r) => (rec.onstop = r));
  sbSay("renderStatus", `브라우저에서 녹화 중... (${timeline().total.toFixed(1)}초 · 이 탭을 화면에 띄워 두세요)`);
  rec.start(250);
  await new Promise((r) => play(cv, r, audioOut));
  rec.stop(); await done;
  if (actx) actx.close();
  const blob = new Blob(chunks, { type: type.split(";")[0] });
  const url = URL.createObjectURL(blob);
  const ext = type.includes("mp4") ? "mp4" : "webm";
  showResult({ video: url, title: sb.story.title, desc: sb.story.description, tags: sb.story.hashtags, download: `${(sb.g && sb.g.code) || "story"}_스토리.${ext}`,
    note: (ext === "webm" ? "이 브라우저는 MP4 녹화를 지원하지 않아 WebM으로 저장됩니다. 네이버 클립 업로드는 PC 연결 프로그램(MP4)을 권장합니다. " : "") + (audioOut ? "대사 목소리는 들어 있고 배경음악은 없습니다." : "소리는 없습니다. 업로드할 때 클립 에디터에서 음원을 고르세요.") });
  sbSay("renderStatus", "브라우저 녹화 완료", "ok");
}

/* ====================================================================
 * 9. PC 연결 프로그램으로 영상 만들기
 * ==================================================================== */
async function ping() {
  try {
    const r = await fetch(`${SRV}/ping`, { cache: "no-store" });
    const j = await r.json();
    sb.serverOk = !!j.ok && j.version >= "1.1.0";
    $("srvBadge").textContent = sb.serverOk ? "PC 연결 ✓" : `PC 연결 프로그램 업데이트 필요 (${j.version})`;
    $("srvBadge").className = "badge " + (sb.serverOk ? "ok" : "err");
  } catch (e) {
    sb.serverOk = false; $("srvBadge").textContent = "PC 연결 꺼짐 (서버실행.bat)"; $("srvBadge").className = "badge err";
  }
  return sb.serverOk;
}

async function renderOnServer() {
  if (!sb.cuts.length || !sb.cuts.every((c) => c.img)) throw new Error("모든 컷에 그림이 있어야 영상을 만들 수 있습니다.");
  if (!(await ping())) throw new Error("PC 연결 프로그램이 꺼져 있습니다. TNC_clip_maker 폴더의 서버실행.bat을 실행한 뒤 다시 누르세요. (또는 '브라우저에서 바로 만들기')");
  const vm = $("voiceMode").value;
  if (vm === "ai" && !state.keys.gemini) throw new Error("AI 성우(Gemini)는 Gemini API 키가 필요합니다. 목소리를 윈도우 음성이나 타입캐스트로 바꾸세요.");
  if (vm === "ai" || vm === "typecast") {
    await makeVoices();
    const miss = sb.cuts.reduce((a, c) => a + c.lines.filter((l) => !l.voice).length, 0);
    if (miss && !confirm(`대사 ${miss}줄은 녹음되지 않았습니다.\n그 줄은 윈도우 기본 음성으로 대신 넣고 영상을 만들까요?\n(취소하면 멈추고, 🎙 대사 녹음을 다시 누를 수 있어요)`)) throw new Error("영상 만들기를 멈췄습니다. 🎙 대사 녹음을 다시 눌러 주세요.");
  }
  sbSay("renderStatus", "컷 그림과 대사를 보내는 중...");
  const cuts = [];
  for (const c of sb.cuts) {
    const jpg = await blobToResized(b64ToBlob(c.img.b64, c.img.mime), 1920);
    cuts.push({ role: c.role, note: c.note || "", seconds: c.seconds, motion: c.motion, transition: c.transition, caption_in: c.caption_in, strength: c.strength,
      lines: c.lines.map((ln) => ({ speaker: ln.speaker, label: ln.speaker === "내레이션" ? "" : ln.speaker, text: ln.text, style: ln.style || "", voice: (vm === "ai" || vm === "typecast") && ln.voice ? `data:audio/wav;base64,${ln.voice.b64}` : "" })),
      image: jpg.dataUrl, video_url: c.video_url || "" });
  }
  const g = sb.g || {};
  const body = { code: g.code, url: g.url, name: g.name, brand: g.brand, title: sb.story.title, description: sb.story.description,
    hashtags: sb.story.hashtags, seed: sb.seed, accent: sb.accent, cast: sb.cast, blog: "https://blog.naver.com/tnc2022",
    ending: $("endOn").checked ? { text: $("endText").value.trim() || "자세한 내용은 [블로그]에서 확인하세요", seconds: 2.6 } : { off: true }, prices: g.rows && g.rows.length ? snapshot(g) : null,
    options: { voice_provider: vm, voice: vm === "ai" || vm === "typecast" ? "ai" : vm, sound: $("bgmMode").value !== "off", bgm: $("bgmMode").value, fx: $("fxMode").value, style: sb.style }, cuts };
  const r = await fetch(`${SRV}/story`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || `요청 실패 (HTTP ${r.status})`);
  for (;;) {
    await new Promise((res) => setTimeout(res, 2000));
    const s = await (await fetch(`${SRV}/status?id=${j.id}`, { cache: "no-store" })).json();
    sbSay("renderStatus", `🎞 ${s.message || "만드는 중..."}`);
    if (s.state === "error") throw new Error(s.message);
    if (s.state === "done") {
      const res = s.results[0];
      showResult({ video: `${SRV}/file?path=${encodeURIComponent(res["영상"])}&t=${Date.now()}`, title: res["제목"], desc: res["설명문"], tags: res["해시태그"], folder: res["폴더"],
        note: `약 ${Number(res["길이"]).toFixed(1)}초 · 🎵 ${res["음악"] || "음악 없음"} · ✨ ${res["효과"] || ""}\n결과 폴더: ${res["폴더"]}` });
      sbSay("renderStatus", "영상 완성! 아래에서 확인하고 업로드 문구를 복사하세요.", "ok");
      return res;
    }
  }
}

function showResult(o) {
  const box = $("renderOut"); box.hidden = false; box.textContent = "";
  const v = el("video"); v.src = o.video; v.controls = true; v.playsInline = true; box.append(v);
  if (o.note) box.append(el("p", "hint", o.note));
  const acts = el("div", "acts");
  const btn = (label, fn) => { const b = el("button", null, label); b.type = "button"; b.addEventListener("click", () => fn(b)); acts.append(b); };
  btn("제목 복사", (b) => copyText(o.title || "", b));
  btn("설명문 복사", (b) => copyText(`${o.desc || ""}\n\n${o.tags || ""}`.trim(), b));
  btn("해시태그 복사", (b) => copyText(o.tags || "", b));
  if (o.folder) btn("영상 폴더 열기", () => fetch(`${SRV}/open?path=${encodeURIComponent(o.folder)}`));
  if (o.download) btn("영상 저장", () => { const a = el("a"); a.href = o.video; a.download = o.download; document.body.append(a); a.click(); a.remove(); });
  box.append(acts);
  const pre = el("pre", null, `[제목] ${o.title || ""}\n\n${o.desc || ""}\n\n${o.tags || ""}`); box.append(pre);
}

/* ====================================================================
 * 10. 화면 연결
 * ==================================================================== */
function renderChoices() {
  const st = $("styles"); st.textContent = "";
  STORY_STYLES.forEach((s) => {
    const b = el("button", "scard" + (s.id === sb.style ? " on" : "")); b.type = "button";
    b.append(el("b", null, s.label), el("small", null, s.note));
    b.addEventListener("click", () => { sb.style = s.id; renderChoices(); savePrefs(); });
    st.append(b);
  });
  const bgEl = $("bgs"); if (bgEl) { bgEl.textContent = "";
    BGS.forEach((x) => { const b = el("button", "rchip" + (x.id === sb.bg ? " on" : ""), x.label); b.type = "button";
      b.addEventListener("click", () => { sb.bg = x.id; renderChoices(); savePrefs(); }); bgEl.append(b); }); }
  const lk = $("looks"); lk.textContent = "";
  LOOKS.forEach((l) => {
    const b = el("button", "rchip" + (l.id === sb.look ? " on" : ""), l.label); b.type = "button";
    b.addEventListener("click", () => { sb.look = l.id; renderChoices(); savePrefs(); });
    lk.append(b);
  });
}

function renderModels() {
  const sel = $("imgModel"); const cur = sel.value; sel.textContent = "";
  allModels().filter((m) => m.provider !== "custom").forEach((m) => {
    const o = el("option", null, `${m.label}${state.keys[m.provider] ? "" : " (키 없음)"} · ${m.cost}`); o.value = m.id; sel.append(o);
  });
  sel.value = cur || "gemini-3.1-flash-image";
  if (!sel.value) sel.value = "gemini-3.1-flash-image";
  renderQuality();
}
function renderQuality(want) {
  const m = imgModel(); const q = qualityOptions(m.provider, m.id); const sel = $("imgQuality"); sel.textContent = "";
  q.opts.filter(([v]) => v !== "4K").forEach(([v, l]) => { const o = el("option", null, l); o.value = v; sel.append(o); });
  sel.value = want && [...sel.options].some((o) => o.value === want) ? want : q.def;
  costEstimate();
}

function renderHero() { renderHeroSlot(1); renderHeroSlot(2); }
function renderHeroSlot(slot) {
  const b = $(slot === 2 ? "heroBox2" : "heroBox"); if (!b) return;
  const key = slot === 2 ? "hero2" : "hero", skey = slot === 2 ? "sbHero2" : "sbHero", nth = slot === 2 ? "두 번째" : "첫 번째";
  b.textContent = "";
  const h = sb[key];
  if (!h) { b.hidden = true; return; }
  b.hidden = false;
  const im = el("img"); im.src = h.dataUrl; im.alt = slot === 2 ? "두 번째 주인공" : "블로그 주인공";
  const x = el("button", "ghost mini-btn", slot === 2 ? "✕ 두 번째 주인공 빼기" : "✕ 주인공 빼기"); x.type = "button";
  x.addEventListener("click", async () => { sb[key] = null; await store.set({ [skey]: null }); renderHero(); });
  const sx = el("select"); sx.title = slot === 2 ? "두 번째 주인공 성별" : "블로그 주인공 성별";
  [["성별 선택", ""], ["남성", "male"], ["여성", "female"]].forEach(([l, v]) => { const o = el("option", null, l); o.value = v; sx.append(o); });
  sx.value = h.sex || "";
  sx.addEventListener("change", async () => {
    h.sex = sx.value; await store.set({ [skey]: h });
    const mine = (sb.cast || []).filter((c) => c.fromBlog && (c.heroSlot || 1) === slot);
    mine.forEach((c) => applyHero(c, h, slot));
    if (mine.length) sb.cuts.forEach((cut) => { cut.stale = true; });
    sbSay("styleStatus", sx.value ? `${slot === 2 ? "두 번째 주인공" : "블로그 주인공"}을 ${sx.value === "male" ? "남성" : "여성"}으로 고정했습니다.${h.imgSex && h.imgSex !== sx.value ? " 블로그 그림 속 인물과 성별이 달라 얼굴은 새로 그리고 그림체만 맞춥니다." : ""} 대본을 다시 만들면 ${nth} 인물이 이 성별로 나옵니다.` : "주인공 성별을 골라 주세요.", sx.value ? "ok" : "err");
  });
  b.append(im, el("span", "hint", slot === 2 ? "👥 두 번째 주인공 (대본을 만들면 두 번째 인물에 자동으로 입힘)" : "👤 블로그 주인공 (대본을 만들면 첫 번째 인물에 자동으로 입힘)"), sx, x);
}

function renderStyleThumbs() {
  renderHero();
  const box = $("styleThumbs"); box.textContent = "";
  sb.styleRefs.forEach((s, i) => {
    const t = el("div", "t"); const im = el("img"); im.src = s.dataUrl; im.alt = "화풍 참고";
    const x = el("button", "ghost", "✕"); x.type = "button"; x.title = "빼기";
    x.addEventListener("click", () => { sb.styleRefs.splice(i, 1); renderStyleThumbs(); saveStyleRefs(); });
    t.append(im, x); box.append(t);
  });
}
async function addStyleFiles(list) {
  for (const f of Array.from(list || []).filter((x) => (x.type || "").startsWith("image/"))) {
    if (sb.styleRefs.length >= 2) sb.styleRefs.shift();
    sb.styleRefs.push(Object.assign(await blobToResized(f, 768), { blob: f }));
  }
  renderStyleThumbs(); saveStyleRefs();
}
async function saveStyleRefs() { await store.set({ sbStyleRefs: sb.styleRefs.map((x) => ({ mime: x.mime, b64: x.b64 })) }); }

function savePrefs() {
  store.set({ sbPrefs: { style: sb.style, look: sb.look, bg: sb.bg, n: $("cutCount").value, writer: $("writer").value, model: $("imgModel").value, quality: $("imgQuality").value,
    voiceMode: $("voiceMode").value, bgmMode: $("bgmMode").value, fxMode: $("fxMode").value, priceMode: $("priceMode").value,
    castMode: $("castMode").value, keep: $("keepProduct").checked, cont: $("continuity").checked, qc: $("autoQc").checked, endText: $("endText").value, endOn: $("endOn").checked } });
}

function guard(btnId, fn) {
  return async () => {
    if (sb.busy) return;
    sb.busy = true; const b = $(btnId); if (b) b.disabled = true;
    try { await fn(); } catch (e) { sbSay(btnId === "btnLoad" || btnId === "btnTopic" ? "loadStatus" : btnId === "btnWrite" ? "writeStatus" : btnId === "btnFrames" ? "frameStatus" : btnId === "btnWishMore" ? "wishStatus" : btnId === "btnStyleBlog" ? "styleStatus" : "renderStatus", e.message || String(e), "err"); }
    sb.busy = false; if (b) b.disabled = false;
  };
}

async function oneShot() {
  const url = $("sbUrl").value.trim();
  if (!url) throw new Error("상품 URL을 입력해 주세요.");
  if (!sb.g || sb.g.url !== url) { sb.brief = null; await loadProduct(url); }
  const m = imgModel(), u = unitUsd(m.id, $("imgQuality").value), n = Number($("cutCount").value);
  if (!confirm(`URL → 대본 → 장면 ${n}컷 → 영상까지 한 번에 만듭니다.\n그림 예상 비용: ${u == null ? "모델 가격 확인 필요" : `약 $${(u * n).toFixed(2)} (≈ ${(Math.round((u * n * USD_KRW) / 10) * 10).toLocaleString()}원)`}\n\n진행할까요?`)) return;
  sbSay("renderStatus", "대본 쓰는 중...");
  await writeStory();
  sbSay("renderStatus", "장면 그리는 중...");
  await drawAllFrames(false);
  if (!sb.cuts.every((c) => c.img)) throw new Error("일부 컷 그림이 실패했습니다. 컷 카드에서 🔄 다시 그리기 후 '쇼츠 영상 만들기'를 누르세요.");
  if (await ping()) await renderOnServer(); else await recordInBrowser();
}

async function sbInit() {
  const saved = await store.get(["keys", "qwenBase", "assistModel", "sbPrefs", "typecastKey", "sbStyleRefs"]);
  { const hv = await store.get(["sbHero", "sbHero2"]); sb.hero = hv.sbHero || null; sb.hero2 = hv.sbHero2 || null; }
  sb.styleRefs = (saved.sbStyleRefs || []).map((x) => ({ mime: x.mime, b64: x.b64, dataUrl: `data:${x.mime};base64,${x.b64}`, blob: b64ToBlob(x.b64, x.mime) }));
  sb.typecastKey = saved.typecastKey || "";
  $("tcKey").value = sb.typecastKey;
  const tcCheck = async () => {
    sb.typecastKey = $("tcKey").value.trim(); sb.tcVoices = null; sb.tcVoiceOf = null;
    await store.set({ typecastKey: sb.typecastKey });
    if (!sb.typecastKey) { sbSay("tcStatus", "타입캐스트 API 키를 지웠습니다."); return; }
    sbSay("tcStatus", "타입캐스트 연결 확인 중...");
    try {
      const list = await typecastVoices();
      const f = list.filter((v) => v.gender === "female").length, m = list.filter((v) => v.gender === "male").length;
      sbSay("tcStatus", `✓ 타입캐스트 연결됨 · 목소리 ${list.length}개 (여성 ${f} · 남성 ${m}) · 영상마다 인물에 맞는 목소리를 골라 씁니다`, "ok");
      $("voiceMode").value = "typecast"; savePrefs(); renderBoard();
    } catch (e) { sbSay("tcStatus", e.message, "err"); }
  };
  $("tcKey").addEventListener("change", tcCheck);
  $("btnTcCheck").addEventListener("click", tcCheck);
  const showTc = () => { $("tcBox").hidden = $("voiceMode").value !== "typecast"; };
  $("voiceMode").addEventListener("change", showTc);
  if (saved.keys) state.keys = Object.assign(state.keys, saved.keys);
  if (saved.qwenBase) state.qwenBase = saved.qwenBase;
  if (saved.assistModel) state.assistModel = saved.assistModel;
  const p = saved.sbPrefs || {};
  if (STORY_STYLES.some((x) => x.id === p.style)) sb.style = p.style;
  if (LOOKS.some((x) => x.id === p.look)) sb.look = p.look;
  if (BGS.some((x) => x.id === p.bg)) sb.bg = p.bg;
  if (p.n) $("cutCount").value = p.n;
  if (p.writer && [...$("writer").options].some((o) => o.value === p.writer)) $("writer").value = p.writer;
  else if (!state.keys.gemini && state.keys.claude) $("writer").value = "claude-haiku-5-5";
  renderChoices(); renderModels(); renderStyleThumbs();
  $("btnStyleBlog").addEventListener("click", guard("btnStyleBlog", () => styleFromBlog($("styleBlogUrl").value.trim() || $("sbUrl").value.trim())));
  if (p.model && allModels().some((m) => m.id === p.model)) { $("imgModel").value = p.model; renderQuality(p.quality); }
  const setSel = (id, v) => { if (v && [...$(id).options].some((o) => o.value === v)) $(id).value = v; };
  setSel("castMode", p.castMode || "auto");
  setSel("voiceMode", p.voiceMode || (sb.typecastKey ? "typecast" : state.keys.gemini ? "ai" : "auto")); setSel("bgmMode", p.bgmMode); setSel("fxMode", p.fxMode); setSel("priceMode", p.priceMode);
  $("keepProduct").checked = false;   // 스토리 영상에서는 기본으로 끔 (사진이 가운데 툭 붙는 문제)
  if (typeof p.cont === "boolean") $("continuity").checked = p.cont;
  if (typeof p.qc === "boolean") $("autoQc").checked = p.qc;
  if (p.endText) $("endText").value = p.endText;
  if (typeof p.endOn === "boolean") $("endOn").checked = p.endOn;
  if (!["5", "6"].includes(String(p.n || ""))) $("cutCount").value = "6";
  const params = new URLSearchParams(location.search);
  if (params.get("url")) $("sbUrl").value = params.get("url");

  $("imgModel").addEventListener("change", () => { renderQuality(); savePrefs(); });
  $("imgQuality").addEventListener("change", () => { costEstimate(); savePrefs(); });
  ["cutCount", "castMode", "writer", "voiceMode", "bgmMode", "fxMode", "priceMode", "keepProduct", "continuity", "autoQc", "endText", "endOn"].forEach((id) => $(id).addEventListener("change", () => { savePrefs(); costEstimate(); }));
  $("btnTopic").addEventListener("click", guard("btnTopic", async () => {
    const t = $("sbTopic").value.trim();
    if (t.length < 4) throw new Error("주제를 한 줄 이상 적어 주세요. 예) 셀프관리 vs 방문관리, 우리 집은 뭐가 맞을까?");
    if (blogHomeId($("sbUrl").value.trim())) {
      const id = blogHomeId($("sbUrl").value.trim());
      const posts = await blogPosts(id).catch(() => []);
      const best = posts.map((p) => ({ p, sc: titleScore(t, p.title) })).sort((a, b) => b.sc - a.sc)[0];
      if (best && best.sc >= 0.5 && await handleBlogHome($("sbUrl").value.trim(), t)) return;
    }
    sb.g = topicSource(t); sb.brief = null; sb.views = []; sb.product = null; sb.sheet = null; sb.size = null;
    $("wish").value = ""; renderProduct();
    await understandProduct();
    sbSay("loadStatus", "주제로 시작합니다. 아래 추천에서 이야기를 골라 보세요. (제품을 넣고 싶으면 ＋ 사진 추가)", "ok");
    await suggestWishes();
  }));
  $("btnLoad").addEventListener("click", guard("btnLoad", async () => {
    if (await handleBlogHome($("sbUrl").value.trim(), $("sbTopic").value)) return; const u = $("sbUrl").value.trim(); if (!u) throw new Error("URL을 입력해 주세요."); $("wish").value = ""; sb.brief = null; await loadProduct(u); await understandProduct(); sbSay("loadStatus", sb.brief ? `불러왔습니다. 🧠 AI가 ${sb.g && sb.g.kind === "blog" ? "글 내용" : "상품"}을 이해했어요 - 아래 추천에서 이야기를 골라 보세요.` : "불러왔습니다.", "ok"); await suggestWishes(); }));
  $("btnWishMore").addEventListener("click", guard("btnWishMore", suggestWishes));
  $("wish").addEventListener("input", renderWishes);
  $("sbUrl").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("btnLoad").click(); } });
  $("btnWrite").addEventListener("click", guard("btnWrite", async () => {
    if (!sb.g) { const u = $("sbUrl").value.trim(); if (!u) throw new Error("먼저 상품 URL을 불러와 주세요."); await loadProduct(u); suggestWishes(); }
    sbSay("writeStatus", "AI가 대본과 스토리보드를 쓰는 중...");
    const s = await writeStory();
    const warns = s.cuts.filter((c) => c.warn).length;
    sbSay("writeStatus", `${s.cuts.length}컷 스토리보드 완성.${warns ? ` ⚠ 확인할 컷 ${warns}개` : ""} 대사는 카드에서 바로 고칠 수 있어요. 다음: 🎨 전체 장면 그리기`, warns ? "err" : "ok");
  }));
  $("btnFrames").addEventListener("click", guard("btnFrames", () => drawAllFrames(false)));
  $("btnShuffle").addEventListener("click", () => { if (!sb.cuts.length) return; shuffleMotion(false); renderBoard(); sbSay("frameStatus", "카메라 무빙·장면 전환·자막 등장을 새로 섞었습니다.", "ok"); });
  $("btnShots").addEventListener("click", () => {
    if (!sb.cuts.length) return;
    sb.cuts.forEach((c) => { c.shotSet = false; });
    planShots(sb.cuts).forEach((id, i) => { sb.cuts[i].shot = id; });
    renderBoard();
    sbSay("frameStatus", `촬영 각도를 새로 섞었습니다: ${sb.cuts.map((c, i) => `${i + 1}.${shotOf(c.shot).ko}`).join(" · ")} → 🎨 전체 장면 그리기를 다시 누르면 적용돼요.`, "ok");
  });
  $("btnPlay").addEventListener("click", preview);
  $("btnVoices").addEventListener("click", guard("btnVoices", async () => {
    if (!sb.cuts.length) throw new Error("먼저 대본을 만들어 주세요.");
    if (!voiceModeIsAi()) throw new Error("'대사 목소리'를 AI 성우나 타입캐스트로 고르면 녹음할 수 있어요.");
    if ($("voiceMode").value === "ai") pickVoices();
    renderBoard(); await makeVoices(true);
  }));
  $("voiceMode").addEventListener("change", renderBoard);
  $("btnMotion").addEventListener("click", guard("btnMotion", runAiMotion));
  $("btnRender").addEventListener("click", guard("btnRender", renderOnServer));
  $("btnBrowser").addEventListener("click", guard("btnBrowser", recordInBrowser));
  $("btnAll").addEventListener("click", guard("btnAll", oneShot));
  $("fileViews").addEventListener("change", async () => {
    for (const f of Array.from($("fileViews").files).filter((x) => x.type.startsWith("image/"))) {
      const cut = await makeCutout(f);
      sb.views = (sb.views || []).concat([Object.assign(await blobToResized(f, 1024), { blob: f, cut, src: "직접 추가", kind: cut.ok ? "cutout" : "life" })]).slice(-6);
    }
    $("fileViews").value = ""; await refreshSheet(); sb.brief = null; renderProduct();
    sbSay("loadStatus", "제품 사진을 추가했습니다. 대본을 만들 때 AI가 새 사진까지 보고 생김새를 다시 파악합니다.", "ok");
  });
  const drop = $("dropStyle"), file = $("fileStyle");
  drop.addEventListener("click", () => file.click());
  drop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); file.click(); } });
  file.addEventListener("change", () => { addStyleFiles(file.files); file.value = ""; });
  ["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", (e) => addStyleFiles(e.dataTransfer.files));
  document.addEventListener("paste", (e) => { const f = Array.from((e.clipboardData && e.clipboardData.files) || []); if (f.length) addStyleFiles(f); });
  renderBoard();
  ping(); setInterval(ping, 15000);
  showTc();
  if (sb.typecastKey && $("voiceMode").value === "typecast") tcCheck();
  if (!state.keys.gemini && !state.keys.qwen && !state.keys.openai) sbSay("loadStatus", "API 키가 없습니다. ← 이미지 스튜디오의 ⚙ API 키 설정에서 먼저 입력하세요.", "err");
}

if (typeof document !== "undefined" && document.getElementById("board")) sbInit();
if (typeof module !== "undefined") module.exports = { parseTnc, factsOf, normalizeStory, localStory, allowedNumbers, badNumbers, snapshot };
