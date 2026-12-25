/* Java 코넬 노트 데이터 (jv2) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "jv-jit",
 "s": "jv",
 "area": "JVM 구조·실행",
 "title": "인터프리터와 JIT 컴파일",
 "kw": [
  "혼합 모드",
  "계층 컴파일(티어 0~4)",
  "C1·C2",
  "인라이닝",
  "탈출 분석·스칼라 치환",
  "OSR",
  "역최적화(deopt)",
  "워밍업·벤치마크 함정"
 ],
 "cues": [
  [
   "HotSpot이 인터프리터와 JIT를 함께 쓰는 혼합 모드(mixed mode)를 택한 이유는?",
   "인터프리터는 컴파일 없이 즉시 시작하고 실행 중 타입·분기 프로파일을 모으며, JIT는 자주 실행되는 핫 코드만 기계어로 바꿔 최고 성능을 냅니다. 전부 미리 컴파일하면 시작이 느리고 실행 정보를 쓸 수 없으며, 전부 인터프리트하면 느립니다. 핫 코드는 전체의 일부라는 관찰(80/20)에 근거한 절충으로, 대가는 워밍업 구간입니다."
  ],
  [
   "계층 컴파일의 티어 0~4를 실행 주체와 프로파일 여부로 설명하면? 일반 경로는?",
   "티어 0 인터프리터(프로파일 수집), 1 C1 최적화·프로파일 없음(단순 메서드 최종), 2 C1 + 호출·백엣지 카운터만, 3 C1 + 전체 프로파일(타입·분기), 4 C2(프로파일 기반 최고 최적화). 일반 경로는 0 → 3 → 4이고, C2 큐가 밀리면 2를 거치며, getter처럼 단순한 메서드는 1에서 끝납니다. JDK 25 기본 임계값은 Tier3InvocationThreshold=200, Tier4InvocationThreshold=5000이며 실제로는 큐 길이에 따라 조정됩니다."
  ],
  [
   "인라이닝이 \"최적화의 관문\"이라 불리는 이유와 HotSpot의 기본 크기 기준은?",
   "호출 경계를 없애 호출 비용을 줄이는 것보다, 호출자와 피호출자 코드를 한 덩어리로 만들어 탈출 분석·상수 전파·범위 검사 제거·루프 최적화가 메서드 경계를 넘어 적용되게 하는 효과가 큽니다. C2 기본값은 MaxInlineSize=35바이트(자주 호출되지 않는 곳), FreqInlineSize=325바이트(핫 호출 지점)이고, 가상 호출은 타입 프로파일로 단형·이형이면 추측 인라이닝, 다형(megamorphic)이면 인라이닝하지 못합니다."
  ],
  [
   "탈출 분석(escape analysis)과 스칼라 치환은 무엇이고 어떤 효과가 있나?",
   "객체 참조가 메서드나 스레드 밖으로 나가는지(탈출) 분석해, 탈출하지 않는 객체는 힙에 할당하지 않고 필드를 지역 변수(레지스터)로 쪼개는 스칼라 치환을 합니다. 효과는 ① 힙 할당·GC 부담 감소 ② 탈출하지 않는 객체의 락 제거(lock elision) ③ 레지스터 활용. 인라이닝이 안 되면 인자로 넘긴 객체는 탈출로 간주되어 효과가 사라집니다."
  ],
  [
   "OSR과 역최적화(deoptimization)는 각각 언제 일어나나?",
   "OSR(On-Stack Replacement)은 한 번 호출로 오래 도는 루프를 백엣지 카운터로 감지해, 실행 중인 인터프리터 프레임을 컴파일된 코드로 갈아끼우는 것입니다(PrintCompilation의 % 표시). 역최적화는 \"이 지점엔 Sq 타입만 온다\", \"이 분기는 안 탄다\" 같은 추측이 깨질 때(uncommon trap, 새 클래스 로딩으로 CHA 무효화) 컴파일 코드를 made not entrant로 무효화하고 인터프리터로 돌아가 다시 프로파일·재컴파일하는 것입니다."
  ],
  [
   "JIT 때문에 생기는 마이크로벤치마크 함정 4가지와 대책은?",
   "① 워밍업 부족: 인터프리터·C1 구간을 측정 ② 죽은 코드 제거: 결과를 안 쓰면 계산 자체가 사라짐 ③ 상수 폴딩: 입력이 상수면 컴파일 시 계산 ④ 프로파일 오염: 한 JVM에서 여러 구현을 연달아 재면 호출 지점이 다형화되어 뒤쪽이 불리. 추가로 OSR 코드만 측정, GC 혼입. 대책은 JMH(@Warmup, @Fork로 JVM 분리, Blackhole로 결과 소비)와 실제 부하 기반 측정입니다."
  ]
 ],
 "notes": "## 1. 정의와 등장 배경\n- **혼합 모드(mixed mode)**: 바이트코드를 인터프리터로 즉시 실행하며 프로파일을 모으고, 핫 메서드·루프만 JIT로 기계어 컴파일. -Xint·-Xcomp는 진단용.\n- JIT의 강점은 **실행 중 정보(타입·분기 빈도·로드된 클래스)를 이용한 추측 최적화**와, 추측이 틀리면 되돌리는 안전장치(역최적화).\n## 2. 계층 컴파일(Tiered Compilation)\n| 티어 | 실행 주체 | 프로파일 | 쓰임 |\n|---|---|---|---|\n| 0 | 인터프리터 | 전체 수집 | 시작 직후 |\n| 1 | C1 | 없음 | 단순 메서드 최종 |\n| 2 | C1 | 카운터만 | C2 큐가 밀릴 때 |\n| 3 | C1 | 전체(타입·분기) | 일반 경로 중간 |\n| 4 | C2 | 프로파일 사용 | 최고 성능 |\n- 일반 경로 0 → 3 → 4. 핫스팟 탐지는 **호출 카운터**(메서드 진입)와 **백엣지 카운터**(루프 되돌아감). JDK 25 기본값: Tier3InvocationThreshold=200, Tier4InvocationThreshold=5000, 백엣지 60000·40000(큐 길이에 따라 조정).\n## 3. 핵심 최적화\n| 최적화 | 내용 | 깨지는 조건 |\n|---|---|---|\n| 인라이닝 | 피호출 코드를 호출 지점에 펼침, 다른 최적화의 관문(MaxInlineSize=35, FreqInlineSize=325바이트) | 큰 메서드, 다형 호출 |\n| 탈출 분석·스칼라 치환 | 탈출 안 하는 객체를 필드 단위 지역 변수로, 락 제거 | 인라이닝 실패, 필드·컬렉션에 저장 |\n| 루프 최적화 | 언롤링, 범위 검사 제거, 불변식 이동, 자동 벡터화 | 루프 안 예외 경로 |\n| 추측적 탈가상화 | 타입 프로파일·CHA로 가상 호출을 직접 호출로 | 새 타입 등장, 새 클래스 로딩 |\n- 탈출 분석을 끈 JVM과 켠 JVM의 실제 힙 할당량 비교:\n\n~~~java\nimport java.nio.file.*;\n\npublic class Main {\n    static final String CHILD = \"\"\"\n    public class Ea {\n        record P(long x, long y) { long dot(P o) { return x * o.x + y * o.y; } }\n        static long work(int n) { long s = 0; for (int i = 0; i < n; i++) s += new P(i, 1).dot(new P(2, i)); return s; }\n        public static void main(String[] a) throws Exception {   // P는 work() 밖으로 탈출하지 않음\n            var t = (com.sun.management.ThreadMXBean) java.lang.management.ManagementFactory.getThreadMXBean();\n            long s = 0;\n            for (int i = 0; i < 1000; i++) s += work(10_000);   // 워밍업\n            Thread.sleep(300);\n            long before = t.getCurrentThreadAllocatedBytes();\n            for (int i = 0; i < 100; i++) s += work(10_000);    // P 200만 개\n            System.out.println((t.getCurrentThreadAllocatedBytes() - before) + \" \" + (s != 0));\n        }\n    }\n    \"\"\";\n    static long bytes(Path dir, String flag) throws Exception {\n        Process p = new ProcessBuilder(Path.of(System.getProperty(\"java.home\"), \"bin\", \"java\").toString(), flag, \"Ea.java\")\n            .directory(dir.toFile()).start();\n        return Long.parseLong(new String(p.getInputStream().readAllBytes()).split(\" \")[0]);\n    }\n    public static void main(String[] args) throws Exception {\n        Path dir = Files.createTempDirectory(\"ea\");\n        Files.writeString(dir.resolve(\"Ea.java\"), CHILD);\n        long off = bytes(dir, \"-XX:-DoEscapeAnalysis\"), on = bytes(dir, \"-XX:+DoEscapeAnalysis\");\n        System.out.println(off / 2_000_000 + \" bytes/object, EA cuts >90%: \" + (on * 10 < off)); // → 32 bytes/object, EA cuts >90%: true\n    }\n}\n~~~\n## 4. OSR과 역최적화 관찰\n- PrintCompilation 열: 시각, ID, 속성(% = OSR), 티어, 메서드(@ bci = OSR 진입점). \"made not entrant\"는 새 진입을 막는 무효화.\n- Sq만 보던 호출 지점에 Ci가 나타나 단형 추측이 깨지고(uncommon trap) C2가 재컴파일하는 과정:\n\n~~~java\nimport java.nio.file.*;\nimport java.util.stream.*;\n\npublic class Main {\n    static final String CHILD = \"\"\"\n    public class Hot {\n        interface Shape { double area(); }\n        record Sq(double s) implements Shape { public double area() { return s * s; } }\n        record Ci(double r) implements Shape { public double area() { return 3 * r * r; } }\n        static double total(Shape[] a) { double t = 0; for (Shape s : a) t += s.area(); return t; }\n        public static void main(String[] x) throws Exception {\n            Shape[] sq = new Shape[1000], mix = new Shape[1000];\n            for (int i = 0; i < 1000; i++) { sq[i] = new Sq(i); mix[i] = i % 2 == 0 ? new Sq(i) : new Ci(i); }\n            double sum = 0;\n            for (int i = 0; i < 20000; i++) sum += total(sq);   // Sq만: 단형 추측 인라이닝\n            for (int i = 0; i < 20000; i++) sum += total(mix);  // Ci 등장: 추측 실패\n            System.out.println(sum > 0);\n        }\n    }\n    \"\"\";\n    public static void main(String[] args) throws Exception {\n        Path dir = Files.createTempDirectory(\"jit\");\n        Files.writeString(dir.resolve(\"Hot.java\"), CHILD);\n        Process p = new ProcessBuilder(Path.of(System.getProperty(\"java.home\"), \"bin\", \"java\").toString(),\n            \"-XX:+PrintCompilation\", \"Hot.java\").directory(dir.toFile()).redirectErrorStream(true).start();\n        String log = new String(p.getInputStream().readAllBytes()).lines().filter(l -> l.contains(\"Hot::total\")).collect(Collectors.joining(\"\\n\"));\n        assert p.waitFor() == 0;\n        int d = log.indexOf(\"uncommon trap\");\n        boolean again = d >= 0 && log.substring(d).lines().skip(1).anyMatch(l -> l.matches(\".*\\\\s4\\\\s+Hot::total.*\") && !l.contains(\"not entrant\"));\n        System.out.println(\"osr=\" + log.contains(\"%\") + \" deopt=\" + (d >= 0) + \" recompiled-c2=\" + again); // → osr=true deopt=true recompiled-c2=true\n    }\n}\n~~~\n## 5. Graal JIT와 벤치마크 함정\n- **Graal**: Java로 작성한 JIT. JVMCI(JEP 243, JDK 9) 위의 실험적 Graal JIT(JEP 317, JDK 10)는 JEP 410(JDK 17)에서 OpenJDK에서 제거. Oracle은 2025-09-15 발표에서 Oracle JDK 24를 선택형 Graal JIT의 마지막 릴리스로 밝히고 C2를 권했습니다.\n- 벤치마크 함정: 워밍업 부족·죽은 코드 제거·상수 폴딩·프로파일 오염 → JMH로 측정.\n## 6. 실무 연결·최신 동향\n- 쿠버네티스: CPU limit이 작으면 컴파일러 스레드(CICompilerCount, CPU 수로 결정)가 앱과 CPU를 다퉈 워밍업이 길어지고 갓 뜬 파드의 p99가 튑니다. 워밍업 후 readiness, 슬로 스타트, AOT 캐시 프로파일(JEP 515, 시작 시간 노트)로 완화.\n- 장애 패턴: 코드 캐시(컴파일 결과 저장소) 고갈 시 \"CodeCache is full\" 후 컴파일 중단, 다형 호출 지점의 역최적화 반복, 8,000바이트코드 초과 거대 메서드는 기본 설정(DontCompileHugeMethods)에서 컴파일 안 됨.\n- 관찰: PrintCompilation, PrintInlining, JFR jdk.Compilation·jdk.Deoptimization.\n\n> 기술사 포인트: \"프로파일 수집(티어 0·3) → 추측 최적화(티어 4) → 실패 시 역최적화\"의 순환을 그림으로 그리고, 인라이닝·탈출 분석의 연쇄 효과와 컨테이너 CPU 제한의 워밍업 영향을 견해로 연결하세요.",
 "sum": "HotSpot은 인터프리터로 즉시 시작해 프로파일을 모으고, 계층 컴파일(0→3→4)로 핫 코드만 C1·C2가 기계어로 만듭니다. C2는 인라이닝을 관문으로 탈출 분석·루프 최적화·추측적 탈가상화를 적용하고, 추측이 깨지면 역최적화 후 재컴파일합니다. 대가인 워밍업은 벤치마크 함정과 컨테이너 환경의 지연 꼬리로 나타나므로 JMH, 워밍업 후 readiness, AOT 캐시로 다룹니다.",
 "essay": {
  "q": "JVM의 JIT 컴파일에 대하여 다음을 설명하시오. 가. 혼합 모드 실행과 계층 컴파일(티어 0~4) 나. 인라이닝·탈출 분석·추측 최적화와 역최적화의 관계 다. 컨테이너 환경에서 JIT 워밍업 문제와 대응 방안",
  "intro": "JVM은 이식성(바이트코드)과 성능(기계어)을 동시에 얻기 위해 실행 중 프로파일을 이용한 적응형 최적화(혼합 모드 + JIT)를 채택했다.",
  "body": [
   "혼합 모드: 인터프리터 즉시 실행, 호출·백엣지 카운터로 핫스팟 탐지, 티어 0~4 표(C1 프로파일링 → C2 최적화), 코드 캐시",
   "최적화 연쇄: 인라이닝(MaxInlineSize 35, FreqInlineSize 325) → 탈출 분석·스칼라 치환·락 제거 → 루프 최적화, 타입 프로파일 기반 단형·이형 추측",
   "역최적화: uncommon trap, CHA 무효화, made not entrant, 재프로파일·재컴파일, OSR과의 관계, PrintCompilation 관찰",
   "컨테이너 대응: CPU limit과 컴파일러 스레드, 워밍업 후 readiness·startupProbe, 슬로 스타트, JEP 515 AOT 프로파일, JMH 기반 측정"
  ],
  "concl": "JIT는 \"실행해 보고 최적화\"하는 구조라 워밍업이 본질적 비용이므로, 플랫폼 팀은 배포·스케일링 설계(프로브, 트래픽 램프업, AOT 캐시)로 이 비용을 흡수해야 한다는 것이 견해다.",
  "kw": [
   "혼합 모드",
   "계층 컴파일",
   "C1",
   "C2",
   "인라이닝",
   "탈출 분석",
   "역최적화",
   "OSR",
   "워밍업"
  ]
 },
 "rel": [
  "jv-bytecode",
  "jv-aot-startup",
  "md-performance"
 ]
},
{
 "id": "jv-aot-startup",
 "s": "jv",
 "area": "JVM 구조·실행",
 "title": "시작 시간 최적화: CDS·AOT 캐시·네이티브 이미지",
 "kw": [
  "CDS·AppCDS",
  "AOT 캐시(JEP 483·514·515)",
  "JEP 516",
  "Project Leyden",
  "학습 실행(training run)",
  "GraalVM Native Image",
  "닫힌 세계 가정",
  "CRaC"
 ],
 "cues": [
  [
   "JVM 애플리케이션의 시작(startup) 지연과 워밍업(warmup) 지연은 각각 무엇 때문에 생기나?",
   "시작 지연은 첫 요청을 받기까지의 시간으로 JVM 부팅, 수천~수만 개 클래스의 로딩·검증·링킹, 정적 초기화, 프레임워크의 클래스패스 스캔·리플렉션·프록시 생성이 원인입니다. 워밍업 지연은 최고 처리량에 이르기까지의 시간으로 인터프리터·C1 구간에서 프로파일을 모으고 C2가 컴파일하는 JIT 과정이 원인입니다. 대응도 다릅니다: 시작은 CDS·AOT 캐시, 워밍업은 AOT 프로파일(JEP 515)·CRaC."
  ],
  [
   "CDS에서 AOT 캐시까지의 발전 단계를 JEP·버전과 함께?",
   "① CDS: JDK 클래스 메타데이터를 공유 아카이브로 매핑 ② JEP 310 AppCDS(JDK 10): 애플리케이션 클래스까지 ③ JEP 341(JDK 12): 기본 CDS 아카이브 제공 ④ JEP 350(JDK 13): 종료 시 동적 아카이브 ⑤ JEP 483(JDK 24): Leyden AOT 캐시, 클래스를 로딩뿐 아니라 링킹 상태로 저장 ⑥ JEP 514·515(JDK 25): 한 번에 캐시 생성, 메서드 프로파일 저장 ⑦ JEP 516(JDK 26): 캐시된 객체를 모든 GC(ZGC 포함)에서 사용."
  ],
  [
   "JDK 25에서 AOT 캐시를 만드는 절차와 운영 시 주의점은?",
   "학습 실행을 대표 부하로 돌리며 java -XX:AOTCacheOutput=app.aot -cp app.jar App 한 번으로 기록·생성하고(JEP 514, JDK 24는 AOTMode=record 후 create 두 단계), 운영은 -XX:AOTCache=app.aot로 실행합니다. 주의: ① 학습과 운영의 JDK 빌드·클래스패스(JAR)·OS·아키텍처가 같아야 함 ② 기본 auto 모드는 캐시를 못 쓰면 경고만 내고 계속 → AOTMode=on 또는 로그 감시 ③ 한 단계 방식은 학습 힙의 약 2배 메모리 필요."
  ],
  [
   "GraalVM Native Image의 닫힌 세계 가정(closed-world assumption)과 그로 인한 제약은?",
   "빌드 시점에 도달 가능한 모든 코드를 정적 분석해 하나의 네이티브 실행 파일로 만들며, 실행 중 새 클래스가 생기지 않는다고 가정합니다. 그래서 리플렉션·동적 프록시·JNI·리소스·직렬화는 도달성 메타데이터로 미리 알려야 하고, 런타임 바이트코드 생성·클래스 로딩이 제한되며, JIT가 없어 최고 성능이 C2보다 낮을 수 있고, 빌드가 오래 걸립니다. 대신 시작이 수십 ms 수준으로 빠르고 메모리가 작습니다."
  ],
  [
   "CRaC(Coordinated Restore at Checkpoint)는 무엇이고 어떤 위험이 있나?",
   "워밍업이 끝난 JVM 프로세스를 체크포인트 이미지로 저장했다가 복원해 시작·워밍업을 함께 건너뛰는 방식입니다. OpenJDK의 연구 프로젝트로 메인라인에는 없고, 리눅스 CRIU 기반 벤더 빌드(Azul Zulu, BellSoft Liberica 등)가 제공합니다. \"조정(coordinated)\"은 앱이 Resource 콜백(beforeCheckpoint/afterRestore)으로 소켓·파일을 닫고 다시 여는 것. 위험: 스냅샷에 비밀·난수 시드가 남고, 여러 인스턴스가 같은 상태(ID·SecureRandom)를 공유할 수 있습니다."
  ],
  [
   "JIT 기본, AOT 캐시, Native Image, CRaC를 시작·최고 성능·제약 관점에서 비교하면?",
   "JIT 기본: 시작 느림, 최고 성능 높음, 제약 없음. AOT 캐시: 시작 개선(JEP 483 예시 42%), 최고 성능 동일(JIT 유지), 학습 실행과 환경 일치 필요, 표준 JDK. Native Image: 시작 가장 빠름·메모리 최소, 최고 성능은 낮을 수 있음, 닫힌 세계 제약·긴 빌드. CRaC: 복원 즉시 최고 성능, 리눅스·벤더 빌드 한정, 비밀·상태 재초기화 책임."
  ]
 ],
 "notes": "## 1. 시작이 느린 이유\n| 단계 | 비용 | 대응 |\n|---|---|---|\n| JVM 부팅 | 힙·GC·스레드 준비 | 작은 런타임(jlink) |\n| 클래스 로딩·검증·링킹 | 프레임워크 앱은 수만 클래스 | CDS·AOT 캐시 |\n| 정적 초기화·프레임워크 스캔 | 리플렉션, 프록시, 설정 파싱 | 빌드 시 처리(Native Image, 프레임워크 AOT) |\n| JIT 워밍업 | 인터프리터 → C1 → C2 | AOT 프로파일(JEP 515), CRaC |\n- **시작(time-to-first-request)** 과 **워밍업(time-to-peak)** 을 구분해 답합니다. JIT 자체는 JIT 노트 참조.\n## 2. CDS에서 Leyden AOT 캐시로\n- CDS(Class Data Sharing): 파싱·검증한 클래스 메타데이터를 아카이브 파일로 두고 메모리 매핑. JEP 310 AppCDS(JDK 10) → JEP 341 기본 CDS 아카이브(JDK 12) → JEP 350 동적 아카이브(JDK 13).\n- **Project Leyden** AOT 캐시: JEP 483(JDK 24)은 클래스를 **로딩·링킹된 상태**로 캐시. JEP 문서 예시로 Spring PetClinic 3.2.0(약 21,000 클래스)이 4.486초 → 2.604초(42%), 캐시 130MB.\n- JEP 514(JDK 25): -XX:AOTCacheOutput 한 번으로 학습+생성, 생성 단계 옵션은 JDK_AOT_VM_OPTIONS. JEP 515(JDK 25): 학습 실행의 메서드 프로파일을 캐시에 넣어 운영에서 바로 C2 컴파일(예시 90ms → 73ms, 19%).\n- JEP 516(JDK 26): 캐시된 자바 객체를 GC별 배치로 매핑하던 방식을 GC 중립 형식의 순차 로딩으로 바꿔 ZGC를 포함한 모든 GC에서 사용.\n\n~~~text\n# JDK 24 (JEP 483): 기록 → 생성 → 실행\njava -XX:AOTMode=record -XX:AOTConfiguration=app.aotconf -cp app.jar App\njava -XX:AOTMode=create -XX:AOTConfiguration=app.aotconf -XX:AOTCache=app.aot -cp app.jar\njava -XX:AOTCache=app.aot -cp app.jar App\n# JDK 25 (JEP 514): 학습+생성 한 번\njava -XX:AOTCacheOutput=app.aot -cp app.jar App\n~~~\n- 아래는 JDK 25로 실제 캐시를 만들고, CDS 끔·기본 CDS·AOT 캐시 세 경우의 클래스 출처를 -Xlog:class+load로 비교합니다(캐시는 JAR 클래스패스만 지원).\n\n~~~java\nimport java.nio.file.*;\nimport java.util.*;\n\npublic class Main {\n    static final String JAVA = Path.of(System.getProperty(\"java.home\"), \"bin\", \"java\").toString();\n    static List<String> run(Path dir, String... opts) throws Exception {\n        List<String> cmd = new ArrayList<>(List.of(JAVA));\n        cmd.addAll(List.of(opts)); cmd.addAll(List.of(\"-cp\", \"app.jar\", \"App\"));\n        Process p = new ProcessBuilder(cmd).directory(dir.toFile()).redirectErrorStream(true).start();\n        List<String> out = new String(p.getInputStream().readAllBytes()).lines().toList();\n        assert p.waitFor() == 0 : out;\n        return out;\n    }\n    static String report(List<String> log) {\n        List<String> loads = log.stream().filter(s -> s.contains(\"[class,load]\")).toList();\n        long shared = loads.stream().filter(s -> s.contains(\"shared objects file\")).count();\n        String app = loads.stream().filter(s -> s.contains(\" App source:\")).findFirst().orElseThrow();\n        return \"shared>=90%=\" + (shared * 10 >= loads.size() * 9) + \" App from \" + (app.contains(\"shared objects file\") ? \"cache\" : \"jar\");\n    }\n    public static void main(String[] args) throws Exception {\n        Path dir = Files.createTempDirectory(\"aot\");\n        Files.writeString(dir.resolve(\"App.java\"), \"import java.util.stream.*; public class App { public static void main(String[] a) {\"\n            + \" System.out.println(IntStream.range(0, 1000).boxed().collect(Collectors.groupingBy(i -> i % 3, Collectors.counting()))); } }\");\n        javax.tools.ToolProvider.getSystemJavaCompiler().run(null, null, null, \"-d\", dir.toString(), dir.resolve(\"App.java\").toString());\n        java.util.spi.ToolProvider.findFirst(\"jar\").orElseThrow()\n            .run(System.out, System.err, \"--create\", \"--file\", dir.resolve(\"app.jar\").toString(), \"-C\", dir.toString(), \"App.class\");\n        List<String> train = run(dir, \"-XX:AOTCacheOutput=app.aot\");             // JEP 514 한 단계 학습+생성\n        System.out.println(train.get(0) + \" cache=\" + Files.exists(dir.resolve(\"app.aot\")));  // → {0=334, 1=333, 2=333} cache=true\n        System.out.println(\"off:  \" + report(run(dir, \"-Xshare:off\", \"-Xlog:class+load=info\")));  // → off:  shared>=90%=false App from jar\n        System.out.println(\"cds:  \" + report(run(dir, \"-Xlog:class+load=info\")));                 // → cds:  shared>=90%=true App from jar\n        System.out.println(\"aot:  \" + report(run(dir, \"-XX:AOTCache=app.aot\", \"-XX:AOTMode=on\", \"-Xlog:class+load=info\"))); // → aot:  shared>=90%=true App from cache\n    }\n}\n~~~\n## 3. GraalVM Native Image와 CRaC\n- **Native Image**: 빌드 시 정적 분석(points-to)으로 도달 가능한 코드만 모아 네이티브 실행 파일 생성, 힙 스냅샷 포함. **닫힌 세계 가정** → 리플렉션·프록시·JNI·리소스는 도달성 메타데이터(추적 에이전트 native-image-agent로 수집) 필요, JIT 없음. Spring Boot·Quarkus·Micronaut가 빌드 시 처리로 지원.\n- Oracle은 2025-09-15 발표에서 GraalVM for JDK 24를 Java SE 제품 지원의 마지막 GraalVM 릴리스로, Native Image를 Java SE 고객 대상 중단으로 밝히고 시작·성능 개선은 Leyden에서 표준으로 추진한다고 했습니다. 커뮤니티 배포판의 이후 로드맵은 (확인 필요).\n- **CRaC**: 워밍업된 프로세스를 체크포인트·복원. OpenJDK 연구 프로젝트(메인라인 미포함), 리눅스 CRIU 기반 벤더 빌드 제공. 복원 후 비밀·난수·호스트 정보 재초기화가 앱 책임.\n\n| 방식 | 시작 | 최고 성능 | 메모리 | 제약 |\n|---|---|---|---|---|\n| JIT 기본 | 느림 | 높음 | 큼 | 없음 |\n| AOT 캐시 | 개선 | JIT 그대로 | 캐시 파일 추가 | 학습·운영 환경 일치, 표준 JDK |\n| Native Image | 매우 빠름 | 낮을 수 있음(PGO로 보완) | 작음 | 닫힌 세계, 긴 빌드 |\n| CRaC | 매우 빠름(복원) | 즉시 높음 | 이미지 크기 | 리눅스·벤더 빌드, 상태 재초기화 |\n## 4. 계산: 스케일아웃 중 처리 공백 (가상의 예)\n\n~~~python\nrate = 400            # 초당 추가 유입 요청(스케일아웃이 필요한 초과분)\nfor name, ready_s in [(\"JIT 기본\", 4.5), (\"AOT 캐시\", 2.6), (\"네이티브\", 0.1)]:\n    backlog = rate * ready_s          # 새 파드가 준비될 때까지 기존 파드가 떠안는 요청 수\n    print(f\"{name}: {backlog:.0f}\")\n# → JIT 기본: 1800\n# → AOT 캐시: 1040\n# → 네이티브: 40\n~~~\n## 5. 실무 연결·최신 동향\n- 컨테이너 이미지 빌드 단계(멀티 스테이지)에서 대표 부하로 학습 실행 → 캐시를 이미지에 포함. 베이스 이미지 JDK가 바뀌면 캐시를 다시 만들어야 하므로 CI 파이프라인에 묶습니다.\n- auto 모드는 캐시 불일치 시 경고 후 조용히 느려지므로, 스테이징에서 AOTMode=on으로 검증하고 운영 로그를 감시.\n- 서버리스·HPA 급증 대응에는 Native Image·CRaC가 유리하고, 장기 실행 서비스에는 JIT 최고 성능을 유지하는 AOT 캐시가 무난합니다. Leyden의 AOT 코드 컴파일은 2025-09 Oracle 발표 시점 JEP 초안 단계였습니다.\n\n> 기술사 포인트: 시작과 워밍업을 나눠 원인-대책 표를 먼저 그리고, \"표준 JDK 안의 점진적 해법(AOT 캐시) vs 제약을 받아들인 극단적 해법(Native Image·CRaC)\"이라는 트레이드오프로 견해를 정리하세요.",
 "sum": "JVM 시작 지연은 클래스 로딩·링킹과 초기화, 워밍업 지연은 JIT 프로파일링·컴파일에서 옵니다. CDS에서 발전한 Leyden AOT 캐시(JEP 483·514·515, JDK 26의 516)는 학습 실행으로 클래스를 링킹 상태와 프로파일까지 캐시해 표준 JDK 안에서 시작·워밍업을 줄이고, Native Image는 닫힌 세계 가정으로, CRaC는 프로세스 스냅샷으로 더 빠른 시작을 얻는 대신 제약을 받아들입니다.",
 "essay": {
  "q": "Java 애플리케이션의 시작 시간 최적화에 대하여 다음을 설명하시오. 가. 시작 지연과 워밍업 지연의 원인 나. CDS와 Project Leyden AOT 캐시의 동작 원리 다. AOT 캐시, GraalVM Native Image, CRaC의 비교와 쿠버네티스 환경 적용 방안",
  "intro": "컨테이너·서버리스 환경에서는 파드가 자주 뜨고 지므로 JVM의 시작·워밍업 시간이 가용성과 비용에 직결된다.",
  "body": [
   "원인: JVM 부팅, 클래스 로딩·검증·링킹, 정적 초기화·프레임워크 스캔, JIT 워밍업(time-to-first-request vs time-to-peak)",
   "CDS·AppCDS(JEP 310·341·350) → AOT 캐시: 학습 실행, 로딩·링킹 상태 저장(JEP 483), 한 단계 생성(JEP 514), 메서드 프로파일(JEP 515), 모든 GC 지원(JEP 516)",
   "비교표: 시작·최고 성능·메모리·제약 — Native Image(닫힌 세계, 도달성 메타데이터), CRaC(CRIU, Resource 콜백, 비밀 재초기화)",
   "적용: 이미지 빌드 단계 학습 실행, JDK 변경 시 캐시 재생성, AOTMode=on 검증, startupProbe·HPA 급증 대응 선택 기준"
  ],
  "concl": "표준 JDK 안에서 호환성을 지키는 AOT 캐시를 기본으로 하고, 시작 시간이 결정적인 서버리스 영역에만 Native Image·CRaC를 선택 적용하는 단계적 전략이 바람직하다.",
  "kw": [
   "CDS",
   "AOT 캐시",
   "JEP 483",
   "학습 실행",
   "Project Leyden",
   "Native Image",
   "닫힌 세계",
   "CRaC",
   "워밍업"
  ]
 },
 "rel": [
  "jv-jit",
  "jv-classloading",
  "md-cloud-native"
 ]
},
{
 "id": "jv-monitoring",
 "s": "jv",
 "area": "JVM 구조·실행",
 "title": "JVM 관측과 문제 진단",
 "kw": [
  "JFR·JMC",
  "jcmd",
  "jstack·jmap·jstat",
  "JMX·MXBean",
  "스레드 덤프",
  "힙 덤프",
  "async-profiler",
  "NMT"
 ],
 "cues": [
  [
   "JFR(JDK Flight Recorder)의 구조와 운영 환경에 상시로 켤 수 있는 이유는?",
   "JVM에 내장된 이벤트 기록기로, GC·JIT·락·I/O·스레드·할당 등 이벤트를 스레드 로컬 버퍼 → 전역 버퍼 → 디스크 청크(repository)로 적재하고 .jfr 파일로 덤프합니다. JVM 내부에서 직접 기록하고 샘플링·임계값(threshold)으로 양을 조절해 오버헤드가 낮아 default.jfc 설정으로 상시 운영에 씁니다. JDK 11에서 오픈소스화(JEP 328), JDK 14에 이벤트 스트리밍(JEP 349)이 추가됐고 분석은 JMC나 jfr 도구로 합니다."
  ],
  [
   "jcmd, jstack, jmap, jstat의 역할 차이와 jcmd를 우선 쓰는 이유는?",
   "jstack은 스레드 덤프, jmap은 힙 히스토그램·힙 덤프, jstat는 GC·클래스 로딩 통계 주기 출력입니다. jcmd는 Thread.print, GC.class_histogram, GC.heap_dump, VM.flags, VM.native_memory, JFR.start/dump 등 진단 명령을 하나의 도구로 묶은 것으로, 같은 기능을 JMX의 DiagnosticCommand MBean으로도 호출할 수 있어 권장됩니다. 모두 Attach API로 같은 사용자·같은 호스트(컨테이너 네임스페이스)의 JVM에 붙습니다."
  ],
  [
   "스레드 덤프로 응답 지연을 분석하는 절차는?",
   "① 5~10초 간격으로 3회 이상 덤프(jcmd pid Thread.print) ② 상태 분포(RUNNABLE·BLOCKED·WAITING) 집계 ③ 여러 덤프에서 같은 스택에 머무는 스레드 찾기 ④ BLOCKED면 \"waiting to lock\"의 소유 스레드를 추적(락 경합·교착), WAITING이면 커넥션 풀·큐 대기, RUNNABLE이 계속 같은 위치면 CPU 핫스팟 ⑤ CPU 100%면 top -H의 스레드 ID를 16진수로 바꿔 nid와 대조. 가상 스레드는 jcmd Thread.dump_to_file로 봅니다."
  ],
  [
   "힙 덤프 분석 절차와 운영상 주의점은?",
   "-XX:+HeapDumpOnOutOfMemoryError와 HeapDumpPath(영속 볼륨)로 OOM 시 자동 확보하거나 jcmd GC.heap_dump로 뜹니다. MAT 등에서 dominator tree로 retained size가 큰 객체를 찾고 GC 루트까지의 경로로 누수 원인(정적 캐시, ThreadLocal, 리스너 미해제)을 확인합니다. 주의: 덤프 중 애플리케이션이 멈추고 힙 크기만큼 디스크가 필요하며, 비밀번호·개인정보가 들어 있어 보안 자산으로 다뤄야 합니다."
  ],
  [
   "JDK 25에 들어간 JFR 신규 기능(JEP 509·518·520)과 JDK 27의 JEP 536은?",
   "JEP 509는 리눅스 커널 CPU 타이머로 CPU 시간 기준 스택 샘플링(jdk.CPUTimeSample, 실험적), JEP 518은 샘플 스택을 세이프포인트에서 협조적으로 수집해 비동기 스택 워킹의 불안정성을 없앤 것, JEP 520은 바이트코드 계측으로 지정 메서드의 호출 수·시간(jdk.MethodTiming)과 개별 호출(jdk.MethodTrace)을 기록하는 것입니다. JDK 27의 JEP 536은 명령줄 인자·환경 변수·시스템 속성의 비밀 값을 프로세스 안에서 가려서 기록합니다."
  ],
  [
   "컨테이너가 OOMKilled(종료 코드 137)될 때 자바 힙 OOM과 어떻게 구분하고 진단하나?",
   "자바 힙 OOM은 JVM이 OutOfMemoryError를 던지는 것이고(힙 덤프 가능), OOMKilled는 프로세스 RSS가 컨테이너 메모리 제한을 넘어 커널이 SIGKILL한 것입니다. RSS = 힙 + 메타스페이스 + 코드 캐시 + 스레드 스택 + 다이렉트 버퍼 + GC 자료구조 + glibc 등 네이티브이므로, -XX:NativeMemoryTracking=summary와 jcmd VM.native_memory로 영역별 사용량을 보고, MaxRAMPercentage로 힙 비율을 낮춰 여유를 둡니다."
  ]
 ],
 "notes": "## 1. 관측 도구 지도\n| 도구 | 보는 것 | 비고 |\n|---|---|---|\n| jcmd | 스레드·힙·플래그·NMT·JFR 제어 | 진단 명령 통합, Attach API |\n| jstack, jmap, jstat | 스레드 덤프, 힙 히스토그램·덤프, GC 통계 | 개별 도구 |\n| JMX·MXBean | 메모리 풀, GC 횟수·시간, 스레드, 클래스 | 모니터링 에이전트의 원천 |\n| JFR + JMC | GC·JIT·락·I/O·할당 이벤트 | 저오버헤드, 상시 기록 |\n| async-profiler | CPU·할당·락 플레임 그래프 | perf_events 기반 외부 도구 |\n| NMT | 네이티브 메모리 영역별 사용량 | 시작 옵션 필요 |\n- 순서: **지표(MXBean·Prometheus) → 이벤트(JFR) → 스냅샷(스레드·힙 덤프) → 프로파일(플레임 그래프)** 로 좁혀 갑니다.\n\n~~~java\n// Java 25 -XX:+UseSerialGC -Xms32m -Xmx64m\nimport java.lang.management.*;\nimport javax.management.ObjectName;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        for (GarbageCollectorMXBean gc : ManagementFactory.getGarbageCollectorMXBeans())\n            System.out.println(gc.getName() + \" \" + Arrays.toString(gc.getMemoryPoolNames()));\n        // → Copy [Eden Space, Survivor Space]\n        // → MarkSweepCompact [Eden Space, Survivor Space, Tenured Gen]\n        List<byte[]> window = new ArrayList<>();\n        for (int i = 0; i < 300; i++) { window.add(new byte[100_000]); if (window.size() > 20) window.remove(0); }\n        long gcs = ManagementFactory.getGarbageCollectorMXBeans().stream().mapToLong(GarbageCollectorMXBean::getCollectionCount).sum();\n        long maxMb = ManagementFactory.getMemoryMXBean().getHeapMemoryUsage().getMax() / 1024 / 1024;\n        System.out.println(\"gc happened=\" + (gcs > 0) + \" heap max MB=\" + maxMb);  // → gc happened=true heap max MB=61\n        // jcmd <pid> VM.flags 와 같은 진단 명령을 DiagnosticCommand MBean으로 프로세스 안에서 호출\n        String flags = (String) ManagementFactory.getPlatformMBeanServer().invoke(new ObjectName(\"com.sun.management:type=DiagnosticCommand\"),\n            \"vmFlags\", new Object[]{null}, new String[]{String[].class.getName()});\n        System.out.println(flags.contains(\"-XX:+UseSerialGC\") + \" \" + flags.contains(\"MaxHeapSize=67108864\")); // → true true\n    }\n}\n~~~\n- 힙 max가 61MB인 것은 Serial GC에서 생존자 공간 하나가 항상 비어 있어 사용 가능 용량에서 빠지기 때문입니다.\n## 2. JFR과 신규 기능\n- 이벤트 → 스레드 로컬 버퍼 → 전역 버퍼 → 디스크 청크. 설정 default.jfc(상시)·profile.jfc(단기 정밀). 시작: -XX:StartFlightRecording, 실행 중 jcmd pid JFR.start/JFR.dump, 분석: JMC, jfr print·summary·view. 사후 민감 이벤트 제거는 jfr scrub(JDK 21).\n- JDK 25: **JEP 509** CPU 시간 샘플링(리눅스, 실험적, jdk.CPUTimeSample), **JEP 518** 협조적 샘플링(세이프포인트에서 스택 수집, 안정성 개선), **JEP 520** 메서드 타이밍·트레이싱(jdk.MethodTiming·jdk.MethodTrace, 필터로 대상 지정, 바이트코드 계측).\n- JDK 27: **JEP 536** 프로세스 내 데이터 가림 — jdk.JVMInformation·초기 환경 변수·시스템 속성 이벤트의 비밀 값을 버퍼에 쓰기 전에 [REDACTED]로 치환, redact-key·redact-argument 옵션으로 필터 추가(JFR 개발자 블로그·JEP 초안 기준, 기본 활성 여부 (확인 필요)).\n\n~~~java\nimport jdk.jfr.*;\nimport jdk.jfr.consumer.*;\nimport java.nio.file.*;\nimport java.util.stream.*;\n\npublic class Main {\n    @Name(\"demo.Checkout\") @Label(\"Checkout\") @Category(\"Demo\")\n    static class CheckoutEvent extends Event {\n        @Label(\"orderId\") long orderId;\n        @Label(\"status\") String status;\n    }\n    public static void main(String[] args) throws Exception {\n        Path file = Files.createTempDirectory(\"jfr\").resolve(\"rec.jfr\");\n        try (Recording r = new Recording()) {\n            r.enable(\"demo.Checkout\");\n            r.start();\n            for (long id = 1; id <= 5; id++) {\n                CheckoutEvent e = new CheckoutEvent();\n                e.begin();                     // 지속 시간 측정 시작\n                e.orderId = id;\n                e.status = id % 2 == 0 ? \"OK\" : \"RETRY\";\n                e.commit();                    // 활성·임계값 설정에 따라 기록\n            }\n            r.stop();\n            r.dump(file);\n        }\n        var mine = RecordingFile.readAllEvents(file).stream().filter(e -> e.getEventType().getName().equals(\"demo.Checkout\")).toList();\n        System.out.println(\"checkout events=\" + mine.size());   // → checkout events=5\n        System.out.println(\"retry ids=\" + mine.stream().filter(e -> e.getString(\"status\").equals(\"RETRY\"))\n            .map(e -> String.valueOf(e.getLong(\"orderId\"))).sorted().collect(Collectors.joining(\",\")));  // → retry ids=1,3,5\n    }\n}\n~~~\n## 3. 스레드 덤프·힙 덤프 절차\n- 스레드 덤프: jcmd pid Thread.print를 5~10초 간격 3회 → 상태 분포(RUNNABLE·BLOCKED·WAITING) → 여러 덤프에서 반복되는 스택. BLOCKED는 \"waiting to lock\"의 소유자를 따라가고 순환이면 교착(jstack은 \"Found one Java-level deadlock\" 출력, ThreadMXBean.findDeadlockedThreads로도 탐지, 상세는 동시성 위험 노트). CPU 100%는 top -H의 스레드 ID를 16진수로 바꿔 nid와 대조. 가상 스레드는 jcmd Thread.dump_to_file.\n- 힙 덤프: jcmd GC.heap_dump → MAT dominator tree(retained size) → GC 루트 경로로 누수 지점 확인. 덤프 중 정지·디스크·민감 정보에 주의.\n## 4. 장애 유형별 진단 흐름\n| 증상 | 1차 확인 | 도구 | 흔한 원인 |\n|---|---|---|---|\n| CPU 100% | top -H → nid 대조 | 스레드 덤프, JFR, async-profiler | 무한 루프, GC 과다, 정규식 역추적 |\n| 응답 지연·스레드 고갈 | BLOCKED·WAITING 분포 | 스레드 덤프 반복 | 커넥션 풀 고갈, 락 경합 |\n| 자바 힙 OOM | GC 로그, 힙 사용 추이 | 힙 덤프(MAT) | 캐시·ThreadLocal 누수, 과대 요청 |\n| OOMKilled(137) | RSS vs 힙 | NMT, VM.native_memory | 다이렉트 버퍼, 메타스페이스, 스레드 스택 |\n| GC 정지 길어짐 | -Xlog:gc*, jstat -gcutil | JFR GC 이벤트 | 힙 부족, 대형 객체, 승격 폭주 |\n| 교착 | 덤프의 deadlock 섹션 | jstack, ThreadMXBean | 락 획득 순서 불일치 |\n## 5. 실무 연결·최신 동향\n- 쿠버네티스: jcmd는 같은 컨테이너(kubectl exec)에서 같은 사용자로 실행해야 붙습니다. 임시 디버그 컨테이너(kubectl debug --target)는 프로세스는 보여도 /tmp가 달라 Attach가 실패할 수 있습니다.\n- OOM 대비: -XX:+HeapDumpOnOutOfMemoryError + 영속 볼륨 경로, -XX:+ExitOnOutOfMemoryError로 즉시 재시작. 덤프·JFR 파일은 비밀을 담을 수 있어 접근 통제합니다.\n- JFR 상시 기록(JFR.dump로 사고 직전 구간 확보) + OpenTelemetry·Prometheus 지표 연계가 플랫폼 표준 패턴입니다.\n\n> 기술사 포인트: 도구 나열보다 \"지표 → 이벤트 → 스냅샷 → 프로파일\"의 좁혀 가는 절차와 증상별 진단 흐름표를 제시하고, 컨테이너 특유의 함정(OOMKilled, Attach 실패, 덤프 보안)을 견해로 덧붙이세요.",
 "sum": "JVM 진단은 MXBean 지표로 이상을 감지하고, JFR 이벤트로 원인 영역을 좁히고, 스레드·힙 덤프 스냅샷으로 확증하고, 프로파일러로 핫스팟을 찾는 순서로 합니다. jcmd가 진단 명령을 통합하며, JDK 25의 JEP 509·518·520과 JDK 27의 JEP 536으로 JFR이 CPU 시간 샘플링·메서드 추적·비밀 가림까지 확장됐습니다. 컨테이너에서는 OOMKilled와 힙 OOM 구분, Attach 조건, 덤프 보안을 함께 챙겨야 합니다.",
 "essay": {
  "q": "운영 중인 Java 서비스의 관측과 장애 진단에 대하여 다음을 설명하시오. 가. JFR의 구조와 주요 진단 도구(jcmd·JMX·덤프) 나. 장애 유형별 진단 절차 다. 쿠버네티스 환경에서의 진단 시 고려사항",
  "intro": "JVM은 GC·JIT·스레드가 얽힌 런타임이므로 증상만으로 원인을 알기 어렵고, 단계적 관측 체계가 있어야 평균 복구 시간(MTTR)을 줄일 수 있다.",
  "body": [
   "JFR: 이벤트·버퍼·청크 구조, default/profile 설정, 이벤트 스트리밍, JEP 509·518·520·536, JMC 분석",
   "도구: jcmd(Thread.print, GC.heap_dump, VM.native_memory, JFR.start), MXBean 지표, DiagnosticCommand MBean, async-profiler",
   "진단 흐름: CPU 100%·지연·힙 OOM·OOMKilled·GC 정지·교착별 1차 확인과 도구, 스레드 덤프 3회 비교, 힙 덤프 dominator tree",
   "쿠버네티스: Attach 조건(같은 사용자·/tmp), HeapDumpOnOutOfMemoryError와 영속 볼륨, NMT로 RSS 분해, 덤프 보안"
  ],
  "concl": "상시 JFR 기록과 표준화된 진단 런북을 플랫폼에 내장해, 장애 시 사람이 도구를 고르기보다 수집이 이미 되어 있는 상태를 만드는 것이 핵심이라는 것이 견해다.",
  "kw": [
   "JFR",
   "jcmd",
   "MXBean",
   "스레드 덤프",
   "힙 덤프",
   "NMT",
   "OOMKilled",
   "async-profiler",
   "교착"
  ]
 },
 "rel": [
  "jv-gc-tuning",
  "jv-concurrency-hazards",
  "md-cloud-native"
 ]
}
);
