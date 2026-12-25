/* Java 코넬 노트 데이터 (md2) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "md-small-features",
 "s": "md",
 "area": "모던 언어 기능",
 "title": "모던 문법: var·switch 식·텍스트 블록·간결한 소스 파일",
 "kw": [
  "var 지역 변수 타입 추론(JEP 286)",
  "switch 식·yield(JEP 361)",
  "텍스트 블록(JEP 378)",
  "모듈 import 선언(JEP 511)",
  "간결한 소스 파일·인스턴스 main(JEP 512)",
  "java.lang.IO",
  "유연한 생성자 본문(JEP 513)",
  "프리뷰 → 정식 절차"
 ],
 "cues": [
  [
   "var(JEP 286, JDK 10)는 무엇이고 어디에 쓸 수 없나? 사용 지침은?",
   "초기화식이 있는 지역 변수(for·향상된 for·try-with-resources 포함)의 타입을 컴파일러가 추론하는 기능으로, 바이트코드에는 실제 타입이 기록되므로 동적 타입이 아닙니다. 필드·메서드 매개변수·반환 타입에는 못 쓰고, var x = null, 배열 초기화식 { }, 람다 단독 대입도 불가합니다. var는 키워드가 아닌 예약 타입 이름입니다. 지침: 우변에서 타입이 분명할 때(new, 팩토리)만 쓰고, 다이아몬드와 함께 쓰면 ArrayList<Object>가 되는 함정에 주의, 변수 이름을 더 구체적으로 짓습니다."
  ],
  [
   "switch 식(JEP 361, JDK 14)이 기존 switch 문과 다른 점 4가지는?",
   "① 값을 돌려주는 식(expression)이라 대입·return에 바로 쓴다 ② 화살표(case L ->) 레이블은 fall-through가 없어 break 누락 버그가 사라진다 ③ 블록 안에서는 yield로 값을 반환한다 ④ 완전성(exhaustiveness)을 컴파일러가 검사해 enum 상수를 빠뜨리면 컴파일 오류 — default 없이 모든 상수를 다루면 나중에 상수가 추가될 때 재컴파일 시 바로 드러난다. 한 case에 여러 레이블(case A, B ->)도 가능합니다."
  ],
  [
   "텍스트 블록(JEP 378, JDK 15)의 들여쓰기 처리 규칙과 이스케이프 두 가지는?",
   "여는 \"\"\" 뒤는 반드시 줄바꿈이고, 내용 줄과 닫는 \"\"\" 줄 중 가장 왼쪽 위치를 기준으로 부수적 공백(incidental whitespace)을 제거합니다(String.stripIndent와 같은 알고리즘). 줄 끝 공백은 지워지고 줄바꿈은 \\n으로 정규화됩니다. 새 이스케이프: 줄 끝 \\(줄바꿈 없이 다음 줄과 이어 붙임), \\s(공백 하나, 줄 끝 공백 보존). 결과는 일반 String 상수와 같아 인터닝됩니다."
  ],
  [
   "모듈 import 선언(JEP 511, JDK 25)은 무엇이며 어떤 모호성 문제가 있나?",
   "import module M; 한 줄로 모듈 M이 export하는 모든 패키지의 public 최상위 타입과, M이 requires transitive로 끌어오는 모듈의 export 패키지까지 한꺼번에 import합니다. 코드가 모듈일 필요는 없습니다. java.base와 java.desktop을 함께 import하면 java.util.List와 java.awt.List가 겹쳐 \"reference to List is ambiguous\" 오류가 나므로, import java.util.List; 같은 단일 타입 import로 해소합니다(단일 타입 import가 우선)."
  ],
  [
   "간결한 소스 파일과 인스턴스 main(JEP 512, JDK 25)의 규칙은? (암묵 클래스, IO, 자동 import, main 선택)",
   "① 클래스 선언 없이 필드·메서드만 있는 파일은 컴파일러가 이름 없는 패키지의 final 암묵 클래스(이름은 파일명)로 감싼다 ② main은 static·public·String[]이 아니어도 되고(인스턴스 main이면 런처가 인자 없는 생성자로 객체를 만든 뒤 호출), String[] 매개변수가 있는 main을 우선 선택한다 ③ java.lang.IO(println·print·readln)를 제공하며 JDK 25 정식판에서는 IO.println처럼 클래스명을 붙여 쓴다(프리뷰 때의 암묵 static import는 빠짐) ④ 간결한 소스 파일은 java.base 모듈을 자동 import한다. JEP 445→463→477→495 네 번의 프리뷰를 거쳤습니다."
  ],
  [
   "유연한 생성자 본문(JEP 513, JDK 25)은 어떤 문제를 해결하나?",
   "super(...)·this(...) 호출 전에 문장(프롤로그)을 둘 수 있게 해, ① 인자 검증·변환을 상위 생성자 호출 전에 하고 ② 하위 클래스 필드를 super() 전에 초기화할 수 있습니다. ②로 \"상위 생성자가 재정의 가능 메서드를 호출하면 하위 필드가 아직 null/0으로 보인다\"는 고전 함정을 막습니다. 프롤로그에서는 this를 읽거나 인스턴스 메서드를 호출할 수 없고, 초기화식 없는 필드에 대입만 허용됩니다. JEP 447→482→492 프리뷰를 거쳤습니다."
  ]
 ],
 "notes": "## 1. 개념과 배경\n- 프리뷰(--enable-preview)로 내고 피드백 후 정식화하는 흐름의 결과로, 모두 **보일러플레이트를 줄이되 정적 타입·바이트코드 의미는 그대로**인 문법 설탕입니다.\n- 목표: ① 지역 코드 가독성(var·switch 식·텍스트 블록) ② 학습·스크립팅 진입 장벽 낮추기(JEP 511·512) ③ 객체 초기화 안전성(JEP 513).\n## 2. 기능 계보 비교\n| 기능 | 프리뷰 | 정식 | 핵심 |\n|---|---|---|---|\n| var 지역 변수 타입 추론 | 없음 | 10 (JEP 286) | 지역 변수만, 11에서 람다 매개변수(JEP 323) |\n| switch 식 | 12·13 (JEP 325·354) | 14 (JEP 361) | 화살표·yield·완전성 검사 |\n| 텍스트 블록 | 13·14 (JEP 355·368) | 15 (JEP 378) | 부수적 공백 제거, \\ 와 \\s |\n| 모듈 import 선언 | 23·24 (JEP 476·494) | 25 (JEP 511) | import module java.base; |\n| 간결한 소스 파일·인스턴스 main | 21~24 (JEP 445·463·477·495) | 25 (JEP 512) | 암묵 클래스, java.lang.IO |\n| 유연한 생성자 본문 | 22~24 (JEP 447·482·492) | 25 (JEP 513) | super() 앞 프롤로그 |\n- 패턴 매칭 switch(JEP 441)·record·sealed 상세는 레코드·sealed·패턴 매칭 노트.\n## 3. var·switch 식·텍스트 블록 동작\n- var는 컴파일 시점 추론이라 .class에는 실제 타입이 남고, 익명 클래스 타입처럼 **이름 붙일 수 없는 타입**도 담습니다.\n- switch 식을 default 없이 enum 전부로 쓰면, 상수가 추가된 뒤 재컴파일 시 오류로 드러납니다(재컴파일 없이 새 상수가 오면 MatchException). 텍스트 블록은 닫는 \"\"\" 열 위치가 들여쓰기 기준선입니다.\n\n~~~java\nimport java.util.*;\n\npublic class Main {\n    enum Day { MON, TUE, WED, THU, FRI, SAT, SUN }\n\n    static int letters(Day d) {\n        return switch (d) {                 // default 없이 모든 상수를 다뤄야 컴파일됨\n            case MON, FRI, SUN -> 6;\n            case TUE -> 7;\n            case THU, SAT -> 8;\n            case WED -> { int n = \"WEDNESDAY\".length(); yield n; }   // 블록은 yield\n        };\n    }\n\n    public static void main(String[] args) {\n        var list = new ArrayList<>();       // 다이아몬드 + var → ArrayList<Object>\n        list.add(1); list.add(\"two\");\n        var p = new Object() { int x = 3, y = 4; int len2() { return x * x + y * y; } };\n        int total = 0;\n        for (var d : Day.values()) total += letters(d);\n        System.out.println(list + \" \" + p.len2() + \" \" + total);   // → [1, two] 25 50\n        String json = \"\"\"\n            {\n              \"name\": \"jdk\",\\\n             \"lts\": 25\n            }\n            \"\"\";\n        System.out.print(json);\n        // → {\n        // →   \"name\": \"jdk\", \"lts\": 25\n        // → }\n        String pad = \"\"\"\n            a\\s\n            b   \n            \"\"\";                             // 줄 끝 공백 제거, \\s는 보존\n        System.out.println(pad.replace(\" \", \"_\").replace(\"\\n\", \"/\"));   // → a_/b/\n    }\n}\n~~~\n## 4. 간결한 소스 파일(JEP 512)·모듈 import(JEP 511)\n~~~text\nMain.java: void main() {...}  ==>  final class Main { Main() {}  void main() {...} }\n           (클래스 선언 없음)          이름 없는 패키지 + import module java.base; 자동\n~~~\n- main 선택: String[] 매개변수가 있는 main 우선, 없으면 인자 없는 main. 인스턴스 main이면 객체를 만든 뒤 호출(실험: 인스턴스 main(String[])과 static main()이 함께 있으면 앞의 것 실행). 검사 도구가 Main.java로 저장하므로 암묵 클래스 이름은 Main입니다.\n\n~~~java\nrecord Score(String name, int value) {}\n\nvoid main() {\n    var scores = List.of(new Score(\"kim\", 82), new Score(\"lee\", 95), new Score(\"park\", 77));\n    IO.println(scores.stream().mapToInt(Score::value).max().getAsInt());   // → 95\n    IO.println(getClass().getName() + \" final=\" + Modifier.isFinal(getClass().getModifiers()));\n    // → Main final=true   (List·Modifier 모두 import 없이: java.base 자동 import)\n    IO.println(IO.class.getPackageName());                               // → java.lang\n}\n~~~\n## 5. 유연한 생성자 본문(JEP 513)과 import 모호성\n~~~java\nimport java.io.*;\nimport java.nio.file.*;\nimport java.util.*;\nimport javax.tools.*;\n\npublic class Main {\n    static class Base { Base() { describe(); } void describe() { } }   // 생성자에서 재정의 메서드 호출\n    static class Sub extends Base {\n        private final String name;\n        Sub(String raw) {\n            if (raw == null || raw.isBlank()) throw new IllegalArgumentException(\"name\");\n            this.name = raw.strip();         // super() 전에 필드 초기화 (JDK 25 정식)\n            super();\n        }\n        @Override void describe() { System.out.println(\"describe: \" + name); }\n    }\n    static String javac(String code) throws IOException {\n        Path f = Files.createTempDirectory(\"j\").resolve(\"X.java\");\n        Files.writeString(f, code);\n        var err = new ByteArrayOutputStream();\n        int rc = ToolProvider.getSystemJavaCompiler().run(null, null, err, \"-d\", f.getParent().toString(), f.toString());\n        return rc == 0 ? \"OK\" : err.toString().lines().filter(l -> l.contains(\"error:\")).findFirst().orElse(\"?\").replaceAll(\".*error: \", \"ERR \");\n    }\n    public static void main(String[] args) throws Exception {\n        Locale.setDefault(Locale.US);\n        new Sub(\"  kim \");                   // → describe: kim  (예전 방식이면 null)\n        String both = \"import module java.base; import module java.desktop; \";\n        System.out.println(javac(both + \"class X { List<String> xs; }\"));   // → ERR reference to List is ambiguous\n        System.out.println(javac(both + \"import java.util.List; class X { List<String> xs; }\"));   // → OK\n        System.out.println(javac(\"void main() { println(\\\"x\\\"); }\"));\n        // → ERR cannot find symbol   (정식판은 IO 메서드를 암묵 static import하지 않음)\n    }\n}\n~~~\n## 6. 적용·한계·실무 연결\n- **스크립팅**: 소스 실행(JEP 330·458)+간결한 소스 파일로 java Tool.java 운영 스크립트를 빌드 도구 없이 씁니다.\n- **코드 리뷰 지침**: var는 우변에 타입이 보일 때만, 공개 API 경계에는 쓰지 않음. 텍스트 블록 SQL에 값은 formatted()가 아니라 PreparedStatement 바인딩으로.\n- **한계**: 모듈 import는 이름 충돌을 늘려 학습·프로토타입에 적합. 간결한 소스 파일은 다른 클래스에서 참조할 수 없으니 커지면 일반 클래스로 \"졸업\".\n- **마이그레이션**: --release 25로 빌드하면 25 미만 런타임(구형 베이스 이미지)에서 UnsupportedClassVersionError가 납니다.\n> 기술사 포인트: 기능 나열 대신 \"가독성(var·switch 식·텍스트 블록) / 진입 장벽(JEP 511·512) / 초기화 안전(JEP 513)\" 세 축으로 묶고, 프리뷰→정식 계보표와 함정(다이아몬드+var, enum 완전성, import 모호성) 하나씩을 곁들이면 25점 답안이 됩니다.",
 "sum": "var·switch 식·텍스트 블록은 정적 타입과 바이트코드 의미를 유지한 채 지역 코드의 보일러플레이트를 줄이는 문법 설탕이고, JDK 25에서 정식이 된 모듈 import(JEP 511)·간결한 소스 파일과 인스턴스 main(JEP 512)·유연한 생성자 본문(JEP 513)은 학습·스크립팅 진입 장벽과 객체 초기화 안전성을 개선합니다. 각 기능의 적용 범위와 함정(다이아몬드+var, 완전성, 이름 모호성)을 알고 코드 리뷰 지침으로 정해 쓰는 것이 핵심입니다.",
 "essay": {
  "q": "JDK 10~25에 도입된 Java 언어 간결화 기능에 대하여 가. var·switch 식·텍스트 블록의 원리와 사용 지침 나. JDK 25 정식 기능(JEP 511·512·513)의 내용과 효과 다. 조직 도입 시 고려사항과 한계를 설명하시오.",
  "intro": "Java는 6개월 릴리스와 프리뷰 제도를 통해 정적 타입·하위 호환을 유지하면서 보일러플레이트를 줄이는 언어 기능을 단계적으로 정식화해 왔다.",
  "body": [
   "var(JEP 286): 컴파일 시점 지역 변수 타입 추론, 사용 불가 위치, 다이아몬드 함정과 지침",
   "switch 식(JEP 361)·텍스트 블록(JEP 378): 화살표·yield·완전성 검사, 부수적 공백 제거와 \\s·\\ 이스케이프",
   "JEP 511 모듈 import(모호성과 단일 타입 import 해소), JEP 512 암묵 클래스·인스턴스 main·java.lang.IO, JEP 513 super() 앞 프롤로그로 초기화 함정 제거",
   "도입 고려: --release 25 빌드·런타임 정합, 코드 리뷰 지침, 스크립트 도구 활용과 졸업 기준"
  ],
  "concl": "문법 설탕은 쓰는 것보다 쓰지 않을 곳을 정하는 것이 중요하며, LTS 전환과 함께 팀 코딩 지침을 갱신해 가독성 이득만 취해야 한다.",
  "kw": [
   "var",
   "JEP 286",
   "switch 식",
   "yield",
   "완전성",
   "텍스트 블록",
   "JEP 511",
   "JEP 512",
   "JEP 513"
  ]
 },
 "rel": [
  "md-java-evolution",
  "md-sealed-pattern",
  "lc-platform"
 ]
},
{
 "id": "md-modules",
 "s": "md",
 "area": "모던 언어 기능",
 "title": "모듈 시스템(JPMS)",
 "kw": [
  "클래스패스 지옥",
  "module-info.java",
  "requires·exports·opens",
  "강한 캡슐화(JEP 403)",
  "ServiceLoader(uses·provides)",
  "jlink 런타임 이미지",
  "자동·이름 없는 모듈",
  "분할 패키지"
 ],
 "cues": [
  [
   "JPMS(JEP 261, JDK 9)가 해결하려 한 \"클래스패스 지옥\"의 문제 3가지는?",
   "① 신뢰할 수 있는 구성 부재: 클래스패스는 JAR의 평평한 목록이라 의존성 누락이 실행 중 NoClassDefFoundError로야 드러남 ② 버전·중복 충돌: 같은 클래스가 여러 JAR에 있으면 먼저 온 것이 이김(섀도잉) ③ 캡슐화 부재: public이면 내부 구현(sun.*, 라이브러리 internal 패키지)도 누구나 접근. 모듈은 이름·의존(requires)·공개 패키지(exports)를 선언해 시작 시점에 그래프를 검증하고(신뢰할 수 있는 구성), export하지 않은 패키지를 강하게 숨깁니다(강한 캡슐화)."
  ],
  [
   "module-info.java의 지시어 requires(transitive·static), exports(to), opens, uses, provides의 의미는?",
   "requires: 의존 모듈 읽기(readability), transitive는 내 사용자에게도 의존을 전파, static은 컴파일 시에만 필요(선택적 의존). exports 패키지 [to 모듈]: 컴파일·런타임 public 타입 접근 허용(한정 export 가능). opens: 런타임 깊은 리플렉션(private 멤버 setAccessible) 허용 — 프레임워크(JPA·Jackson)용, open module은 전체 개방. uses 서비스: ServiceLoader로 소비, provides 서비스 with 구현: 구현 제공(구현 패키지는 export 불필요)."
  ],
  [
   "exports와 opens의 차이, 그리고 --add-opens가 운영에서 자주 보이는 이유는?",
   "exports는 컴파일 시점과 런타임에 public 멤버 접근만 허용하고, opens는 컴파일 시점 접근은 주지 않되 런타임 리플렉션으로 private까지 접근하게 합니다. JDK 16(JEP 396)부터 기본 거부, JDK 17(JEP 403)부터 --illegal-access 옵션이 사라져 JDK 내부 비공개 멤버에 리플렉션하던 옛 라이브러리가 InaccessibleObjectException을 냅니다. 라이브러리를 올리지 못할 때 임시로 --add-opens java.base/java.lang=ALL-UNNAMED 같은 옵션을 JVM 인자에 넣게 되는 이유입니다."
  ],
  [
   "자동 모듈과 이름 없는 모듈의 차이는? 분할 패키지는 왜 문제인가?",
   "이름 없는 모듈(unnamed module): 클래스패스의 모든 코드, 모든 모듈을 읽고 모든 패키지를 export하지만 이름이 없어 명명된 모듈이 requires할 수 없음. 자동 모듈: module-info 없는 JAR을 모듈 경로에 둔 것, 이름은 매니페스트 Automatic-Module-Name 또는 파일명에서 유도, 모든 패키지 export·모든 모듈 읽기 — 점진적 마이그레이션의 다리. 분할 패키지: 한 패키지가 두 모듈에 있으면 모듈 그래프·클래스 로더가 패키지를 한 모듈에 매핑할 수 없어 해석 오류 또는 레이어 생성 실패(LayerInstantiationException)가 납니다."
  ],
  [
   "jlink로 사용자 런타임 이미지를 만드는 절차와 컨테이너 운영 효과는?",
   "① jdeps --print-module-deps(또는 --list-deps)로 앱이 쓰는 JDK 모듈을 찾고 ② jlink --add-modules 목록 --strip-debug --no-header-files --no-man-pages --output 디렉터리로 필요한 모듈만 든 런타임을 만든 뒤 ③ 멀티 스테이지 Dockerfile에서 그 런타임만 최종 이미지에 복사합니다. 효과: 이미지 크기·공격 표면·취약점 스캔 대상 축소. 주의: 빠뜨린 모듈(예: jdk.crypto.ec, jdk.management, 로케일·문자셋 모듈)은 런타임에야 드러나므로 통합 테스트를 그 이미지로 돌려야 합니다."
  ],
  [
   "JPMS와 OSGi를 비교하면?",
   "JPMS는 언어·JVM 내장, 정적 모듈 그래프(시작 시 해석), 모듈당 한 버전, 동적 설치·교체 없음(ModuleLayer로 제한적), 강한 캡슐화를 JVM이 강제. OSGi는 프레임워크 수준, 번들 생명주기(설치·시작·정지·갱신)와 동일 패키지 다중 버전, 서비스 레지스트리의 동적 바인딩, 클래스 로더 격리로 구현. JPMS는 JDK 자체 모듈화와 jlink에 강하고, 플러그인 핫스왑이 필요한 IDE·미들웨어는 OSGi가 여전히 쓰입니다."
  ]
 ],
 "notes": "## 1. 개념과 등장 배경\n- **JPMS**: Project Jigsaw, JDK 9 도입(JEP 261, JSR 376). JDK 모듈화(JEP 200), jlink(JEP 282) 포함.\n- 두 목표: ① **신뢰할 수 있는 구성**(의존 누락·중복을 시작 시 검출) ② **강한 캡슐화**(접근 = **읽기+export+public**).\n## 2. 구성: module-info와 모듈 종류\n~~~text\nmodule shop.order {\n    requires transitive shop.api;      requires static tool.anno;\n    exports shop.order.api;            exports shop.order.spi to shop.plugin;\n    opens shop.order.entity;           uses shop.api.Pay;\n    provides shop.api.Pay with shop.order.internal.Card;\n}\n~~~\n| 모듈 종류 | 위치 | 이름 | 읽기 | export |\n|---|---|---|---|---|\n| 명명된 모듈 | 모듈 경로 + module-info | 선언한 이름 | requires한 것만 | 선언한 패키지만 |\n| 자동 모듈 | 모듈 경로, module-info 없음 | 매니페스트 또는 파일명 | 모든 모듈 | 전부 |\n| 이름 없는 모듈 | 클래스패스 | 없음(requires 불가) | 모든 모듈 | 전부 |\n## 3. 강한 캡슐화\n- JDK 내부 API: JEP 260(9) 캡슐화(Unsafe 등은 jdk.unsupported) → JEP 396(16) 기본 거부 → **JEP 403(17)** --illegal-access 제거, 이후 --add-opens로만.\n\n~~~java\nimport java.lang.reflect.InaccessibleObjectException;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Module base = Object.class.getModule();\n        System.out.println(base.getName() + \" \" + base.isExported(\"java.lang\") + \" \" + base.isExported(\"jdk.internal.misc\"));\n        // → java.base true false\n        System.out.println(Main.class.getModule().isNamed());   // → false (클래스패스 = 이름 없는 모듈)\n        try { String.class.getDeclaredField(\"value\").setAccessible(true); }\n        catch (InaccessibleObjectException e) { System.out.println(e.getClass().getSimpleName()); }\n        // → InaccessibleObjectException   (JEP 403: --add-opens 없이는 불가)\n    }\n}\n~~~\n## 4. 동작 원리: 해석 → 레이어 → 서비스 바인딩, 분할 패키지\n- 루트 모듈부터 requires를 따라 **Configuration**(모듈 그래프)을 해석해 누락·순환·분할 패키지면 실행 전에 실패하고, 그래프를 클래스 로더에 매핑한 것이 **ModuleLayer**입니다.\n- resolveAndBind는 uses한 서비스의 provides 모듈까지 끌어오고, 구현 패키지는 export 없이도 ServiceLoader가 생성합니다.\n- **분할 패키지**: 한 로더 안에서 패키지는 한 모듈에만 속해야 합니다(JAR 간 패키지 분할은 마이그레이션 장애물).\n\n~~~java\nimport java.lang.module.*;\nimport java.nio.file.*;\nimport java.util.*;\nimport javax.tools.*;\n\npublic class Main {\n    static Configuration resolve(Set<String> roots, String... kv) throws Exception {\n        Path src = Files.createTempDirectory(\"s\"), out = Files.createTempDirectory(\"o\");\n        var args = new ArrayList<>(List.of(\"--module-source-path\", src.toString(), \"-d\", out.toString()));\n        for (int i = 0; i < kv.length; i += 2) {\n            Path p = src.resolve(kv[i]);\n            Files.createDirectories(p.getParent());\n            args.add(Files.writeString(p, kv[i + 1]).toString());\n        }\n        if (ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)) != 0) throw new AssertionError();\n        return ModuleLayer.boot().configuration().resolveAndBind(ModuleFinder.of(out), ModuleFinder.of(), roots);\n    }\n    public static void main(String[] args) throws Exception {\n        var boot = ModuleLayer.boot();\n        var cf = resolve(Set.of(\"api\"),\n            \"api/module-info.java\", \"module api { exports api; uses api.Greeter; }\",\n            \"api/api/Greeter.java\", \"package api; public interface Greeter { String hi(); }\",\n            \"impl/module-info.java\", \"module impl { requires api; provides api.Greeter with impl.En; }\",\n            \"impl/impl/En.java\", \"package impl; public class En implements api.Greeter { public String hi() { return \\\"hello\\\"; } }\");\n        ModuleLayer layer = boot.defineModulesWithOneLoader(cf, null);\n        System.out.println(new TreeSet<>(layer.modules().stream().map(Module::getName).toList()));\n        // → [api, impl]   (루트는 api뿐, 서비스 바인딩으로 impl 추가)\n        Class<?> api = layer.findLoader(\"api\").loadClass(\"api.Greeter\");\n        Object g = ServiceLoader.load(layer, api).findFirst().orElseThrow();\n        System.out.println(api.getMethod(\"hi\").invoke(g) + \" \" + layer.findModule(\"impl\").get().isExported(\"impl\"));\n        // → hello false\n        try { g.getClass().getConstructor().newInstance(); }\n        catch (IllegalAccessException e) { System.out.println(\"IllegalAccessException\"); }   // → IllegalAccessException\n\n        var split = resolve(Set.of(\"a\", \"b\"), \"a/module-info.java\", \"module a { }\", \"a/shared/A.java\", \"package shared; class A { }\",\n                                              \"b/module-info.java\", \"module b { }\", \"b/shared/B.java\", \"package shared; class B { }\");\n        try { boot.defineModulesWithOneLoader(split, null); }\n        catch (LayerInstantiationException e) { System.out.println(e.getMessage()); }\n        // → Package shared in more than one module\n        System.out.println(boot.defineModulesWithManyLoaders(split, null).modules().size());   // → 2 (로더 분리 시 공존)\n    }\n}\n~~~\n## 5. 비교: 클래스패스 vs JPMS vs OSGi\n| 항목 | 클래스패스 | JPMS | OSGi |\n|---|---|---|---|\n| 의존 검증 | 실행 중(NoClassDefFoundError) | 시작 시 그래프 해석 | 번들 해석 시 |\n| 캡슐화 | public이면 전부 노출 | export 패키지만, JVM 강제 | Export-Package, 로더 격리 |\n| 버전 | 먼저 온 JAR 승리 | 모듈당 한 버전 | 동일 패키지 다중 버전 |\n| 동적성 | 없음 | ModuleLayer로 제한적 | 설치·갱신·제거 생명주기 |\n## 6. 실무 연결·최신 동향\n- **컨테이너**: jdeps --print-module-deps → jlink --add-modules … --strip-debug → 멀티 스테이지 빌드로 필요한 모듈만 담아 이미지·CVE 스캔 범위 축소. 빠뜨린 모듈은 런타임에야 드러나니 그 이미지로 통합 테스트.\n- **현실**: 대부분의 앱은 클래스패스로 돌고 이득은 JDK 캡슐화·jlink에서 얻습니다. 라이브러리는 Automatic-Module-Name으로 이름 고정.\n- **장애**: 업그레이드 후 InaccessibleObjectException → 라이브러리 업그레이드가 정답, --add-opens는 임시 조치. JDK 26 JEP 500(final 필드 변경 경고)도 같은 흐름.\n> 기술사 포인트: 클래스패스 지옥 3문제 → 2목표(신뢰할 수 있는 구성·강한 캡슐화) → 지시어·모듈 종류표 → 해석·레이어·서비스 바인딩 → OSGi 비교표 → jlink 적용과 마이그레이션 장애(분할 패키지·--add-opens) 순으로 씁니다.",
 "sum": "JPMS는 클래스패스의 평평한 JAR 목록을 모듈 그래프로 바꿔 시작 시점에 의존성을 검증(신뢰할 수 있는 구성)하고, export하지 않은 패키지를 JVM이 숨기는(강한 캡슐화) 언어·런타임 내장 모듈 시스템입니다. uses·provides로 구현을 숨긴 서비스 바인딩, jlink로 필요한 모듈만 담은 런타임 이미지를 제공하며, 마이그레이션의 걸림돌은 분할 패키지와 JDK 내부 리플렉션(--add-opens)입니다.",
 "essay": {
  "q": "Java 모듈 시스템(JPMS)에 대하여 가. 도입 배경(클래스패스의 문제점) 나. module-info 구성요소와 동작 원리 다. jlink를 이용한 컨테이너 이미지 최적화와 마이그레이션 시 고려사항을 설명하시오.",
  "intro": "JDK 9의 JPMS(JEP 261)는 클래스패스 기반 Java 애플리케이션의 의존성 불확실성과 캡슐화 부재를 해결하기 위해 언어와 JVM 수준에 모듈 개념을 도입했다.",
  "body": [
   "배경: 클래스패스 지옥(실행 중 의존성 누락, JAR 섀도잉, 내부 API 노출)과 거대한 단일 rt.jar",
   "구성: requires(transitive·static)·exports(to)·opens·uses·provides, 명명·자동·이름 없는 모듈, 접근 3조건",
   "원리: Configuration 해석 → ModuleLayer와 클래스 로더 매핑 → 서비스 바인딩, 강한 캡슐화(JEP 403)와 분할 패키지 제약",
   "적용: jdeps·jlink·멀티 스테이지 빌드, --add-opens 임시 조치, Automatic-Module-Name, OSGi와의 비교"
  ],
  "concl": "애플리케이션 전면 모듈화보다 JDK 강한 캡슐화에 대응하고 jlink로 런타임을 최소화하는 단계적 접근이 현실적이며, 라이브러리 생태계 성숙에 맞춰 명명 모듈로 이동하는 것이 바람직하다.",
  "kw": [
   "클래스패스 지옥",
   "신뢰할 수 있는 구성",
   "강한 캡슐화",
   "requires",
   "exports",
   "opens",
   "ServiceLoader",
   "jlink",
   "분할 패키지"
  ]
 },
 "rel": [
  "jv-classloading",
  "lc-reflection-annotation",
  "md-cloud-native"
 ]
},
{
 "id": "md-virtual-threads",
 "s": "md",
 "area": "가상 스레드·신규 API",
 "title": "가상 스레드(Project Loom)",
 "kw": [
  "캐리어 스레드",
  "마운트·언마운트",
  "연속체(continuation)",
  "JEP 444",
  "피닝(pinning)·JEP 491",
  "newVirtualThreadPerTaskExecutor",
  "세마포어로 동시성 제한",
  "리틀의 법칙"
 ],
 "cues": [
  [
   "가상 스레드가 등장한 배경: 플랫폼 스레드와 비동기(리액티브) 코드의 한계는?",
   "플랫폼 스레드는 OS 스레드와 1:1이라 스택 메모리(기본 수백 KB~1MB 예약)와 커널 스케줄링 비용 때문에 수천 개가 한계이고, 요청당 스레드 모델에서 I/O 대기 중에도 스레드를 점유해 처리량이 스레드 수에 묶입니다. 이를 피하려던 CompletableFuture·리액티브는 스레드를 반납하지만 콜백 체인으로 코드가 쪼개져 스택 트레이스·디버깅·예외 처리·ThreadLocal 문맥이 끊깁니다. 가상 스레드는 동기식 코드 모양을 유지하면서 블로킹 시 OS 스레드를 반납합니다."
  ],
  [
   "가상 스레드의 구조(캐리어 스레드, 마운트/언마운트, 연속체)를 설명하면?",
   "JVM이 관리하는 경량 스레드로, 기본 스케줄러는 FIFO 모드 ForkJoinPool이며 그 작업자인 플랫폼 스레드를 캐리어라 합니다(병렬도 기본값 = 가용 CPU 수). 가상 스레드는 캐리어에 마운트돼 실행되다가 블로킹 I/O·sleep·락 대기에서 언마운트되며, 이때 스택 프레임이 힙의 연속체(continuation, 스택 청크 객체)로 옮겨지고 캐리어는 다른 가상 스레드를 실행합니다. 대기가 끝나면 다시 (다른 캐리어일 수도 있게) 마운트됩니다."
  ],
  [
   "피닝(pinning)이란? JEP 491(JDK 24)은 무엇을 바꿨나?",
   "가상 스레드가 블로킹되어도 캐리어에서 내려오지 못하고 캐리어를 붙잡는 상태입니다. JDK 21~23에서는 synchronized 블록·메서드 안에서 블로킹하거나 Object.wait()를 하면 피닝돼, 캐리어 수만큼만 동시 진행되는 처리량 붕괴·교착이 생겼습니다. JEP 491(JDK 24)은 모니터를 가상 스레드 단위로 소유하도록 바꿔 synchronized 내부 블로킹·wait에서도 언마운트됩니다. 남은 피닝은 네이티브 메서드·FFM 외부 함수 호출 중 블로킹 등이고, jdk.VirtualThreadPinned JFR 이벤트(기본 20ms 임계)로 탐지합니다. jdk.tracePinnedThreads 옵션은 제거됐습니다."
  ],
  [
   "가상 스레드에 적합한 작업과 부적합한 작업, 그리고 \"풀링 금지\" 원칙은?",
   "적합: 요청당 스레드 서버, 마이크로서비스 호출·DB·파일 I/O처럼 대기 시간이 긴 높은 동시성 작업. 부적합: CPU 바운드 계산(코어 수 이상 이득 없음, 병렬 스트림·ForkJoin 사용), 긴 네이티브 호출. 가상 스레드는 싸므로 작업마다 새로 만들고(newVirtualThreadPerTaskExecutor) 풀에 담지 않습니다. 하류 자원 보호를 위한 동시성 제한은 고정 크기 풀 대신 Semaphore로 합니다(커넥션 풀은 이미 세마포어 역할)."
  ],
  [
   "ThreadLocal은 가상 스레드에서 어떤 문제가 있고 대안은?",
   "ThreadLocal은 동작하지만, 가상 스레드는 작업마다 새로 만들어지므로 SimpleDateFormat 같은 비싼 객체를 스레드별로 캐시하던 패턴은 매번 새로 생성되어 오히려 낭비가 되고, 수십만 스레드 × ThreadLocal 값이 메모리를 키웁니다. 불변 대안(DateTimeFormatter)을 쓰고, 요청 문맥 전달에는 불변·범위 한정인 ScopedValue(JDK 25 정식)를 씁니다."
  ],
  [
   "리틀의 법칙으로 필요한 동시성을 계산하면? (예: 2,000 req/s, 응답 200ms)",
   "L = λ × W에서 동시에 처리 중인 요청 수 L = 2,000 × 0.2 = 400입니다. 플랫폼 스레드 풀 200개면 처리량 상한은 200 ÷ 0.2 = 1,000 req/s로 묶이지만, 가상 스레드는 400개 동시 실행이 저렴해 상한이 스레드 수가 아닌 하류 자원(DB 커넥션 수·CPU)으로 옮겨갑니다. 따라서 병목을 DB 풀(예: 50)로 옮기면 처리량 상한은 50 ÷ 0.2 = 250 req/s이며, 이때는 세마포어·풀 크기 재산정이 필요합니다."
  ]
 ],
 "notes": "## 1. 개념과 배경\n- **가상 스레드**: JVM이 스케줄링하는 경량 java.lang.Thread. Project Loom의 결과로 JEP 425(19)·436(20) 프리뷰를 거쳐 **JEP 444(JDK 21) 정식**.\n- 요청당 스레드 서버는 코드가 단순하지만 OS 스레드 수에 처리량이 묶이고, 리액티브는 효율적이지만 코드·디버깅 비용이 큽니다. 가상 스레드는 **동기 코드 모양 + 비동기 수준의 자원 효율**을 노립니다. 스레드를 빠르게가 아니라 **많이** 만드는 기술(지연이 아니라 처리량 개선).\n## 2. 구조와 동작 원리\n~~~text\n 가상 스레드 VT1 VT2 ... VT100000   (힙 객체, 스택은 힙의 스택 청크로)\n        | 마운트          ^ 언마운트(블로킹 I/O, sleep, 락 대기)\n        v                 |\n 캐리어(플랫폼 스레드) C1 C2 C3 C4  = ForkJoinPool(FIFO), 병렬도 기본 = CPU 수\n        |\n OS 스레드 / 커널 스케줄러\n~~~\n- JDK의 블로킹 지점(소켓·sleep·LockSupport.park 등)이 블로킹 대신 **연속체(continuation)를 yield**하고, 준비되면 스케줄러에 다시 제출합니다(다른 캐리어에 재마운트될 수 있음).\n- 조정 속성: jdk.virtualThreadScheduler.parallelism, maxPoolSize(기본 256, 보상용 캐리어 상한).\n| 구분 | 플랫폼 스레드 | 가상 스레드 |\n|---|---|---|\n| 매핑 | OS 스레드 1:1 | M:N (캐리어 위에 다수) |\n| 비용·메모리 | 높음, 스택 예약(-Xss) | 낮음, 스택을 힙에 필요한 만큼 |\n| 적정 개수 | 수백~수천 | 수십만~백만 |\n| 풀링 | 필요 | 금지(작업마다 생성) |\n| 적합 작업 | CPU 바운드, 긴 네이티브 호출 | I/O 대기가 긴 높은 동시성 |\n\n~~~java\nimport java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        int n = 10_000;\n        Semaphore permits = new Semaphore(100);           // 하류(DB 등) 보호: 동시 100개\n        AtomicInteger inFlight = new AtomicInteger(), peak = new AtomicInteger(), virt = new AtomicInteger();\n        List<Future<Integer>> fs = new ArrayList<>();\n        try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {   // 작업마다 새 가상 스레드\n            for (int i = 0; i < n; i++) {\n                int id = i;\n                fs.add(ex.submit(() -> {\n                    if (Thread.currentThread().isVirtual()) virt.incrementAndGet();\n                    permits.acquire();\n                    try {\n                        peak.accumulateAndGet(inFlight.incrementAndGet(), Math::max);\n                        Thread.sleep(10);                   // 블로킹: 캐리어에서 언마운트\n                        return id;\n                    } finally { inFlight.decrementAndGet(); permits.release(); }\n                }));\n            }\n        }                                                   // close()가 전부 끝나길 기다림\n        long sum = 0;\n        for (var f : fs) sum += f.get();\n        System.out.println(sum + \" \" + virt.get() + \" \" + (peak.get() <= 100));   // → 49995000 10000 true\n    }\n}\n~~~\n## 3. 피닝과 JEP 491\n- **피닝(pinning)**: 블로킹해도 캐리어에서 못 내려오는 상태. JDK 21~23은 synchronized 안 블로킹과 Object.wait()가 대표 원인으로, 캐리어가 모두 붙잡히면 처리량 붕괴·교착이 납니다.\n- **JEP 491(JDK 24)**: 모니터를 가상 스레드 기준으로 소유하게 바꿔 synchronized 안에서도 언마운트. 남은 피닝은 네이티브 메서드·FFM 외부 함수 중 블로킹 등이며 JFR jdk.VirtualThreadPinned(기본 임계 20ms)로 찾습니다. jdk.tracePinnedThreads는 제거.\n- 아래 두 블록은 같은 코드(캐리어 1개 고정)를 JDK 21과 25에서 돌립니다. A가 synchronized 안에서 0.5초 자는 동안 B가 돌았는지 봅니다.\n\n~~~java\n// Java 21\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        System.setProperty(\"jdk.virtualThreadScheduler.parallelism\", \"1\");   // 캐리어 1개\n        System.setProperty(\"jdk.virtualThreadScheduler.maxPoolSize\", \"1\");   // 보상 캐리어 없음\n        boolean[] bRan = new boolean[1], seen = new boolean[1];\n        Thread a = Thread.ofVirtual().start(() -> {\n            synchronized (bRan) {\n                try { Thread.sleep(500); } catch (InterruptedException e) { }\n                seen[0] = bRan[0];\n            }\n        });\n        Thread.sleep(100);\n        Thread b = Thread.ofVirtual().start(() -> bRan[0] = true);\n        a.join(); b.join();\n        System.out.println(Runtime.version().feature() + \" \" + seen[0]);   // → 21 false (피닝: 캐리어 독점)\n    }\n}\n~~~\n\n~~~java\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        System.setProperty(\"jdk.virtualThreadScheduler.parallelism\", \"1\");\n        System.setProperty(\"jdk.virtualThreadScheduler.maxPoolSize\", \"1\");\n        boolean[] bRan = new boolean[1], seen = new boolean[1];\n        Thread a = Thread.ofVirtual().start(() -> {\n            synchronized (bRan) {\n                try { Thread.sleep(500); } catch (InterruptedException e) { }\n                seen[0] = bRan[0];\n            }\n        });\n        Thread.sleep(100);\n        Thread b = Thread.ofVirtual().start(() -> bRan[0] = true);\n        a.join(); b.join();\n        System.out.println(Runtime.version().feature() + \" \" + seen[0]);   // → 25 true (JEP 491: 언마운트)\n    }\n}\n~~~\n## 4. 처리량 계산(리틀의 법칙)과 리액티브 비교\n~~~python\nlam, w = 2000, 0.2                      # 도착률(req/s), 평균 응답 시간(s)\nprint(\"L =\", round(lam * w))            # → L = 400  (필요 동시성)\nprint(round(200 / w), round(50 / w))    # → 1000 250 (풀 200개 상한, DB 커넥션 50개 상한 req/s)\n~~~\n| 항목 | 가상 스레드 | 리액티브(WebFlux·Reactor) |\n|---|---|---|\n| 코드·디버깅 | 동기·명령형, 일반 스택 트레이스 | 연산자 체인, 단절된 트레이스 |\n| 배압 | 직접 구현(세마포어·큐) | 프로토콜 내장 |\n| 스트리밍 조합 | 약함 | 강함 |\n| 전환 비용 | 낮음(블로킹 API 그대로) | 높음 |\n## 5. 실무 연결·최신 동향\n- **도입**: Spring Boot 3.2+ spring.threads.virtual.enabled=true. 효과는 I/O 대기 비중이 클 때만이며, 병목이 DB 풀·하류 쿼터로 옮겨가므로 세마포어·타임아웃을 재설계합니다.\n- **관측**: jcmd PID Thread.dump_to_file -format=json 파일, JFR jdk.VirtualThreadPinned. 스레드 수 기반 알람은 의미가 바뀝니다.\n- **쿠버네티스**: CPU limit이 작으면 캐리어 수도 작아집니다. JDK 21~23이면 synchronized 안 블로킹(구형 드라이버)을 ReentrantLock으로 바꾸거나 24+로 올립니다.\n- **연관**: ScopedValue(JDK 25 정식)·구조적 동시성(JDK 27 기준 7차 프리뷰, JEP 533)은 구조적 동시성 노트. 파이썬 GIL과 달리 여러 캐리어에서 진짜 병렬로 돕니다.\n> 기술사 포인트: \"플랫폼 스레드 한계 → M:N 구조도(캐리어·연속체·마운트) → 비교표 → 피닝과 JEP 491 → 리틀의 법칙 계산으로 병목 이동 설명 → 도입 고려사항(풀링 금지·세마포어·ThreadLocal·관측)\"이 25점 답안 골격입니다.",
 "sum": "가상 스레드는 JVM이 ForkJoinPool 캐리어 위에 M:N으로 스케줄링하는 경량 스레드로, 블로킹 시 스택을 힙의 연속체로 옮기고 언마운트해 동기식 코드 모양 그대로 높은 동시성을 얻습니다(JEP 444, JDK 21). JDK 24의 JEP 491로 synchronized 피닝이 해소됐으며, 작업마다 생성하고 세마포어로 하류 자원을 보호하며 병목이 DB·CPU로 옮겨감을 리틀의 법칙으로 계산해 도입하는 것이 핵심입니다.",
 "essay": {
  "q": "Java 가상 스레드(Virtual Thread)에 대하여 가. 등장 배경과 플랫폼 스레드와의 비교 나. 내부 구조와 동작 원리(캐리어, 마운트/언마운트, 피닝) 다. 서버 애플리케이션 도입 시 고려사항과 처리량 산정 방법을 설명하시오.",
  "intro": "요청당 스레드 모델의 단순함과 비동기 모델의 자원 효율을 동시에 얻기 위해 Project Loom은 JVM이 관리하는 경량 스레드인 가상 스레드를 JDK 21(JEP 444)에 정식 도입했다.",
  "body": [
   "배경: OS 스레드 1:1 매핑의 메모리·스케줄링 한계, 리액티브 코드의 복잡성, 플랫폼 vs 가상 스레드 비교표",
   "구조: ForkJoinPool 캐리어, 연속체와 스택 청크, 블로킹 지점에서의 언마운트·재마운트",
   "피닝: JDK 21~23 synchronized·wait 피닝과 JEP 491(JDK 24) 해소, 남은 네이티브·FFM 피닝, JFR jdk.VirtualThreadPinned 탐지",
   "도입: 풀링 금지·세마포어, ThreadLocal과 ScopedValue, 리틀의 법칙(L=λW)으로 병목 이동 산정, 관측·쿠버네티스 CPU limit"
  ],
  "concl": "가상 스레드는 I/O 대기 중심 서비스의 처리량 상한을 스레드 수에서 하류 자원으로 옮기는 기술이므로, 도입과 함께 하류 보호·관측 체계를 재설계해야 효과를 얻는다.",
  "kw": [
   "캐리어 스레드",
   "마운트",
   "연속체",
   "JEP 444",
   "피닝",
   "JEP 491",
   "세마포어",
   "ThreadLocal",
   "리틀의 법칙"
  ]
 },
 "rel": [
  "jv-thread-basics",
  "jv-executors",
  "md-structured-concurrency"
 ]
}
);
