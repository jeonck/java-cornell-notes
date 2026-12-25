/* Java 코넬 노트 데이터 (md3) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "md-structured-concurrency",
 "s": "md",
 "area": "가상 스레드·신규 API",
 "title": "구조적 동시성과 Scoped Values",
 "kw": [
  "구조적 동시성(structured concurrency)",
  "StructuredTaskScope",
  "Joiner(조인 정책)",
  "취소 전파",
  "스레드 누수",
  "ScopedValue(JEP 506)",
  "ThreadLocal 누수",
  "프리뷰 API"
 ],
 "cues": [
  [
   "비구조적 동시성(ExecutorService + Future)이 일으키는 대표 문제 세 가지는?",
   "① 스레드 누수: 한 하위 작업이 실패해도 나머지는 계속 돌아 자원을 점유하고 결과는 버려짐 ② 취소 미전파: 호출자가 인터럽트되거나 타임아웃이 나도 하위 작업에 전달되지 않음 ③ 관측성 저하: 스레드 덤프에 부모-자식 관계가 없어 어떤 요청의 작업인지 알기 어려움. 원인은 작업의 수명이 코드 블록 구조와 무관하게 흩어지기 때문입니다."
  ],
  [
   "구조적 동시성의 핵심 원칙과 StructuredTaskScope의 사용 순서는?",
   "원칙: 하위 작업의 수명은 그것을 만든 코드 블록(범위) 안에 갇히고, 부모는 모든 자식이 끝나기 전에 범위를 벗어나지 못합니다(단일 진입·단일 출구). 순서: ① open()으로 범위 생성(try-with-resources) ② fork()로 하위 작업마다 가상 스레드 생성 ③ 소유 스레드가 join()으로 조인 정책에 따라 대기 ④ 결과 사용 ⑤ close()가 남은 스레드 종료까지 보장."
  ],
  [
   "Joiner(조인 정책)의 종류와 각각 언제 쓰나? (JDK 25 API 이름 기준)",
   "① 기본 open(): 하나라도 실패하면 취소하고 join()이 FailedException ② allSuccessfulOrThrow(): 모두 성공해야 하는 팬아웃(사용자·주문·가격 조회) ③ anySuccessfulResultOrThrow(): 가장 먼저 성공한 하나만 필요한 헤지 요청(복제본 중 빠른 것) ④ awaitAll(): 성공·실패와 무관하게 모두 기다림 ⑤ allUntil(predicate): 조건 충족 시 취소. JDK 26(JEP 525)에서 anySuccessfulOrThrow로 이름이 바뀌고 allSuccessfulOrThrow는 List를 반환합니다."
  ],
  [
   "ScopedValue와 ThreadLocal의 차이를 4가지 관점에서?",
   "① 가변성: ThreadLocal은 set()으로 언제든 바꿀 수 있고 ScopedValue는 바인딩 동안 불변 ② 수명: ThreadLocal은 remove()를 잊으면 스레드 수명만큼 남아 풀에서 다음 요청으로 새고, ScopedValue는 run/call 범위가 끝나면 자동 해제 ③ 상속: InheritableThreadLocal은 자식 생성 시 복사, ScopedValue는 StructuredTaskScope의 fork에서 복사 없이 공유 ④ 비용: 가상 스레드 수백만 개에서 ThreadLocal 맵 복사는 메모리 부담이 큼."
  ],
  [
   "Scoped Values와 Structured Concurrency의 JDK 버전별 상태는?",
   "Scoped Values는 JDK 20 인큐베이터(JEP 429) → 21~24 프리뷰(446·464·481·487) → JDK 25 정식(JEP 506, orElse에 null 불가로 바뀐 것이 유일한 변경). Structured Concurrency는 19·20 인큐베이터(428·437) → 21~24 프리뷰(453·462·480·499) → 25 다섯 번째(505, 생성자 대신 open 팩터리) → 26 여섯 번째(525) → 27 일곱 번째(533) 프리뷰로, JDK 27까지는 --enable-preview가 필요합니다."
  ],
  [
   "구조적 동시성에서 타임아웃과 취소는 어떻게 동작하나?",
   "Configuration의 withTimeout(Duration)으로 범위 기한을 주면, 기한이 지나면 범위를 취소하고 join()이 TimeoutException을 던집니다. 취소는 아직 실행 중인 하위 작업 스레드를 인터럽트하는 방식이라, 하위 작업이 블로킹 I/O·sleep 등 인터럽트에 반응해야 빨리 끝납니다. 소유 스레드가 인터럽트되어도 범위가 취소되고, close()는 모든 스레드가 끝날 때까지 기다리므로 누수가 없습니다."
  ]
 ],
 "notes": "## 1. 개념과 등장 배경\n- **구조적 동시성(structured concurrency)**: 여러 스레드에서 도는 관련 작업들을 **하나의 작업 단위**로 다루는 방식. 하위 작업의 수명이 코드 블록 안에 갇혀 블록 구조가 곧 작업 트리가 됩니다(구조적 프로그래밍의 goto 제거와 같은 발상).\n- 배경: 가상 스레드로 요청마다 스레드를 마음껏 만들 수 있게 되자, ExecutorService + Future 방식의 **스레드 누수·취소 미전파·관측성 저하**가 더 큰 문제가 됐습니다.\n- **Scoped Values**: 호출 스택 아래로 불변 값을 암묵적으로 전달하는 수단. ThreadLocal의 가변성·무한 수명·상속 복사 비용을 없앤 대안이며 JDK 25에서 정식(JEP 506).\n## 2. 구성과 원리\n~~~text\nhandle()  ── open() ──┬─ fork: findUser()   (가상 스레드)\n  (소유 스레드)       ├─ fork: fetchOrder()\n                      └─ fork: getPrice()\n           join()  ← Joiner가 성공·실패 시점 판단, 실패 시 나머지 인터럽트\n           close() ← 모든 자식 종료 보장 후에만 블록 탈출\n~~~\n| 구분 | ExecutorService + Future | StructuredTaskScope |\n|---|---|---|\n| 작업 수명 | 블록과 무관, 누수 가능 | 범위(블록)에 갇힘 |\n| 실패 처리 | 개발자가 수동 cancel | Joiner 정책으로 자동 취소 |\n| 취소 전파 | 없음 | 소유자 인터럽트·타임아웃 → 자식 인터럽트 |\n| 관측성 | 평평한 스레드 목록 | jcmd Thread.dump_to_file -format=json에 트리 표시 |\n| 상태 | 정식 | JDK 27까지 프리뷰 |\n\n| 구분 | ThreadLocal | ScopedValue |\n|---|---|---|\n| 값 변경 | set()으로 언제든 | 바인딩 동안 불변(중첩 재바인딩만) |\n| 수명 | remove() 전까지(풀에서 누수) | run/call 범위 종료 시 자동 해제 |\n| 자식 전달 | InheritableThreadLocal 복사 | STS fork에서 복사 없이 공유 |\n| 용도 | 레거시 컨텍스트, 캐시 | 요청 ID·인증 주체·트랜잭션 컨텍스트 |\n\n~~~java\npublic class Main {\n    static final ThreadLocal<String> TL = new ThreadLocal<>();\n    static final ScopedValue<String> SV = ScopedValue.newInstance();\n    static String handle() { return SV.isBound() ? \"sv=\" + SV.get() : \"sv=unbound\"; }\n\n    public static void main(String[] args) throws Exception {\n        try (var pool = java.util.concurrent.Executors.newSingleThreadExecutor()) {\n            pool.submit(() -> TL.set(\"alice\")).get();              // remove() 누락\n            System.out.println(\"다음 요청: \" + pool.submit(TL::get).get()); // → 다음 요청: alice\n        }\n        String r = ScopedValue.where(SV, \"bob\").call(Main::handle);\n        System.out.println(r + \", 범위 밖 \" + handle());           // → sv=bob, 범위 밖 sv=unbound\n        ScopedValue.where(SV, \"outer\").run(() -> System.out.println(\n            ScopedValue.where(SV, \"inner\").call(Main::handle) + \" -> \" + handle())); // → sv=inner -> sv=outer\n        System.out.println(SV.orElse(\"guest\"));                    // → guest\n    }\n}\n~~~\n## 3. 실행 예시: 실패 전파·팬아웃·타임아웃 (JDK 25 다섯 번째 프리뷰 API)\n\n~~~java\n// Java 25 --enable-preview\nimport java.time.Duration;\nimport java.util.concurrent.StructuredTaskScope;\nimport java.util.concurrent.StructuredTaskScope.*;\nimport java.util.concurrent.atomic.AtomicBoolean;\nimport java.util.stream.Collectors;\n\npublic class Main {\n    static final ScopedValue<String> REQ = ScopedValue.newInstance();\n    public static void main(String[] args) throws Exception {\n        AtomicBoolean cancelled = new AtomicBoolean();\n        try (var scope = StructuredTaskScope.open()) {          // 기본: 하나 실패 → 전체 취소\n            scope.fork(() -> { try { Thread.sleep(10_000); return \"slow\"; }\n                               catch (InterruptedException e) { cancelled.set(true); throw e; } });\n            scope.fork(() -> { throw new IllegalStateException(\"재고 장애\"); });\n            scope.join();\n        } catch (FailedException e) { System.out.println(\"실패: \" + e.getCause().getMessage()); }\n        System.out.println(\"느린 작업 취소됨=\" + cancelled.get());   // close() 뒤라 결정적\n\n        String all = ScopedValue.where(REQ, \"req-7\").call(() -> {\n            try (var scope = StructuredTaskScope.open(Joiner.<String>allSuccessfulOrThrow())) {\n                for (String s : new String[]{\"user\", \"order\"}) scope.fork(() -> s + \"@\" + REQ.get());\n                return scope.join().map(Subtask::get).collect(Collectors.joining(\",\"));\n            }\n        });\n        System.out.println(all);                                   // ScopedValue 자동 상속\n\n        try (var scope = StructuredTaskScope.open(Joiner.<String>awaitAll(),\n                cf -> cf.withTimeout(Duration.ofMillis(200)))) {\n            scope.fork(() -> { Thread.sleep(10_000); return \"late\"; });\n            scope.join();\n        } catch (TimeoutException e) { System.out.println(\"TimeoutException\"); }\n    }\n}\n// → 실패: 재고 장애 / 느린 작업 취소됨=true / user@req-7,order@req-7 / TimeoutException\n~~~\n- 단계 추적: 두 번째 fork가 예외 → 기본 Joiner가 범위 취소 → 첫 작업의 sleep이 InterruptedException → join()이 FailedException(원인 보존) → close()가 두 스레드 종료를 기다림.\n## 4. 버전별 API 변화와 한계\n- JDK 26(JEP 525): Joiner에 onTimeout 추가, allSuccessfulOrThrow가 List 반환, anySuccessfulResultOrThrow → anySuccessfulOrThrow, 설정 인자가 UnaryOperator로.\n- JDK 27(JEP 533): 표준 Joiner가 FailedException 대신 ExecutionException을 던지고 Joiner에 예외 타입 매개변수가 추가되며, Joiner 없이 설정만 받는 open 오버로드가 생겼다고 보도됨(확인 필요). JDK 28에서 정식화(JEP 543) 예정이라는 보도도 있음(확인 필요).\n- 한계: ① 프리뷰라 버전마다 이름이 바뀜 → 운영 코드는 얇은 어댑터 뒤에 두기 ② ForkJoinPool·일반 Thread는 ScopedValue를 상속하지 않음 ③ 인터럽트에 반응하지 않는 작업(일부 네이티브 호출)은 취소가 늦음.\n## 5. 실무 연결·최신 동향\n- 마이크로서비스 팬아웃(BFF·API 게이트웨이)에서 \"하나 실패 시 전체 취소\"로 꼬리 지연과 낭비 호출을 줄이고, 헤지 요청은 any 정책으로 구현.\n- 요청 ID·MDC 로깅 컨텍스트를 ThreadLocal에서 ScopedValue로 옮기면 가상 스레드 수백만 개에서도 메모리 부담과 누수 위험이 줄어듭니다. 단 로깅·트레이싱 라이브러리의 지원 여부 확인이 먼저입니다.\n\n> 기술사 포인트: \"비구조적 동시성의 3대 문제 → 범위·fork·join·close 원리 → Joiner 정책 표 → ThreadLocal 비교표 → 프리뷰 리스크와 어댑터 전략\" 순으로 쓰면 원리와 견해가 함께 드러납니다.",
 "sum": "구조적 동시성은 하위 작업의 수명을 코드 블록(범위)에 가두어 실패 시 자동 취소·취소 전파·누수 방지·트리형 관측성을 얻는 모델로, StructuredTaskScope(JDK 27까지 프리뷰)가 open·fork·join·close와 Joiner 정책으로 구현합니다. Scoped Values(JDK 25 정식)는 불변·범위 한정 수명·복사 없는 상속으로 ThreadLocal의 누수와 비용 문제를 해결하며 STS의 fork에 자동 상속됩니다.",
 "essay": {
  "q": "가상 스레드 환경의 동시성 프로그래밍에 대하여 가. 비구조적 동시성의 문제점 나. StructuredTaskScope의 동작 원리와 조인 정책 다. ScopedValue와 ThreadLocal 비교 및 적용 시 고려사항",
  "intro": "가상 스레드로 스레드가 값싸지면서 작업 수명 관리와 컨텍스트 전달이 새로운 핵심 과제가 됐다.",
  "body": [
   "비구조적 동시성의 문제: 스레드 누수, 취소 미전파, 관측성 저하(평평한 스레드 덤프)",
   "STS 원리: open → fork(가상 스레드) → join(Joiner 판단) → close(모든 자식 종료 보장), 실패·타임아웃 시 인터럽트로 취소",
   "조인 정책 표: 기본(실패 시 전체 취소), allSuccessfulOrThrow, anySuccessful, awaitAll, allUntil과 적용 예(팬아웃·헤지)",
   "ScopedValue vs ThreadLocal 비교표(가변성·수명·상속·비용)와 이행 고려사항(프리뷰 API 변화, 라이브러리 지원, 인터럽트 비반응 작업)"
  ],
  "concl": "ScopedValue는 지금 도입하고, STS는 정식화 전까지 어댑터 뒤에서 시범 적용하는 단계적 전략이 바람직하다.",
  "kw": [
   "스레드 누수",
   "취소 전파",
   "StructuredTaskScope",
   "fork",
   "join",
   "Joiner",
   "ScopedValue",
   "ThreadLocal",
   "프리뷰"
  ]
 },
 "rel": [
  "md-virtual-threads",
  "jv-executors",
  "jv-concurrency-hazards"
 ]
},
{
 "id": "md-ffm-vector",
 "s": "md",
 "area": "가상 스레드·신규 API",
 "title": "FFM API·Vector API와 네이티브 연동",
 "kw": [
  "JNI",
  "FFM API(JEP 454)",
  "Arena",
  "MemorySegment",
  "Linker·다운콜·업콜",
  "jextract",
  "제한 메서드(--enable-native-access)",
  "Vector API·SIMD"
 ],
 "cues": [
  [
   "JNI의 한계와 FFM API가 이를 해결하는 방식은?",
   "JNI 한계: ① C 글루 코드(헤더 생성·네이티브 빌드)가 필요해 플랫폼별 빌드가 번거로움 ② 잘못된 포인터·해제 후 사용이 JVM 크래시로 이어짐 ③ 호출 비용과 유지보수 부담. FFM은 순수 Java로 Linker가 네이티브 함수 핸들(MethodHandle)을 만들고, MemorySegment가 경계·수명·스레드 제한을 검사해 크래시 대신 예외를 던지며, jextract가 C 헤더에서 바인딩을 자동 생성합니다."
  ],
  [
   "Arena의 종류 네 가지와 차이는?",
   "① global(): 해제되지 않음, 프로그램 전체 수명 ② ofAuto(): GC가 도달 불가 판단 시 해제(시점 비결정) ③ ofConfined(): 만든 스레드만 접근, close()로 즉시 결정적 해제 ④ ofShared(): 여러 스레드 접근 가능, close() 시 모든 스레드에서 안전하게 무효화. 결정적 해제가 필요하면 confined/shared를 try-with-resources로 씁니다."
  ],
  [
   "MemorySegment가 보장하는 메모리 안전성 세 가지와 위반 시 예외는?",
   "① 공간 경계(spatial): 범위를 벗어난 접근 → IndexOutOfBoundsException ② 시간 경계(temporal): Arena가 닫힌 뒤 접근(해제 후 사용) → IllegalStateException ③ 스레드 제한(thread confinement): confined 세그먼트를 다른 스레드가 접근 → WrongThreadException. C의 정의되지 않은 동작을 Java 예외로 바꾼 것이 핵심입니다."
  ],
  [
   "FFM에서 다운콜과 업콜은 무엇이고 어떤 API로 만드나?",
   "다운콜은 Java → 네이티브 호출로 Linker.nativeLinker().downcallHandle(주소, FunctionDescriptor)가 MethodHandle을 돌려줍니다(예: strlen). 업콜은 네이티브 → Java 콜백으로 linker.upcallStub(MethodHandle, FunctionDescriptor, arena)가 함수 포인터 세그먼트를 만듭니다(예: qsort 비교 함수). FunctionDescriptor가 C 시그니처를 ValueLayout으로 기술합니다."
  ],
  [
   "\"제한 메서드(restricted method)\"와 네이티브 접근 경고란?",
   "downcallHandle, MemorySegment.reinterpret처럼 잘못 쓰면 JVM 무결성을 깨는 메서드입니다. JDK 22 이후 호출 시 경고를 출력하고, JDK 24(JEP 472)부터 JNI 로딩에도 같은 경고를 적용했으며 향후 기본 차단이 예고돼 있습니다. --enable-native-access=ALL-UNNAMED(또는 모듈 이름), JAR 매니페스트 Enable-Native-Access로 명시적으로 허용합니다."
  ],
  [
   "Vector API의 목적, 상태, 그리고 자동 벡터화와의 차이는?",
   "목적: 런타임에 CPU의 SIMD 명령(x64 AVX, AArch64 NEON·SVE)으로 컴파일되는 벡터 연산을 플랫폼 독립적으로 표현. 상태: JDK 16 첫 인큐베이터(JEP 338) 이후 계속 인큐베이터이며 JDK 27이 12번째(JEP 537), Valhalla 값 클래스가 프리뷰될 때까지 인큐베이팅 예정. C2 자동 벡터화는 단순 루프만 잡고 보장이 없지만, Vector API는 개발자가 명시해 예측 가능한 성능을 얻습니다."
  ]
 ],
 "notes": "## 1. 개념과 등장 배경\n- **JNI(Java Native Interface)**: C 헤더 생성(javac -h) → C 글루 코드 작성 → 플랫폼별 공유 라이브러리 빌드가 필요하고, 잘못된 포인터는 JVM 크래시(hs_err_pid)로 이어집니다.\n- **FFM API(Foreign Function & Memory, JEP 454, JDK 22 정식)**: Project Panama의 결과. JDK 17·18 인큐베이터(412·419) → 19~21 프리뷰(424·434·442) → 22 정식. 순수 Java로 네이티브 함수를 부르고 오프힙 메모리를 안전하게 다룹니다. 패키지 java.lang.foreign.\n- **Vector API(jdk.incubator.vector)**: SIMD 연산을 명시적으로 표현. JDK 27에서도 12번째 인큐베이터(JEP 537).\n## 2. 구성과 원리\n| 구성요소 | 역할 |\n|---|---|\n| Arena | 메모리 수명 관리(global·ofAuto·ofConfined·ofShared) |\n| MemorySegment | 연속 메모리 영역(힙·오프힙) + 경계·수명·스레드 검사 |\n| MemoryLayout·ValueLayout | C 구조체·타입 기술, VarHandle로 필드 접근 |\n| Linker·SymbolLookup | 네이티브 심볼 찾기, 다운콜 핸들·업콜 스텁 생성 |\n| jextract | C 헤더 → Java 바인딩 자동 생성(JDK 밖 별도 도구) |\n\n| 비교 | JNI | FFM |\n|---|---|---|\n| 글루 코드 | C로 작성·빌드 | 불필요(순수 Java) |\n| 메모리 오류 | JVM 크래시 | 예외(IOOBE·ISE·WrongThread) |\n| 오프힙 해제 | 수동 free 또는 ByteBuffer GC 의존 | Arena.close()로 결정적 해제 |\n| 크기 한계 | ByteBuffer 2GB(int 인덱스) | long 오프셋 |\n| 접근 통제 | JDK 24부터 경고(JEP 472) | 제한 메서드 경고 |\n\n~~~java\nimport java.lang.foreign.*;\nimport java.lang.invoke.MethodHandle;\n\npublic class Main {\n    public static void main(String[] args) throws Throwable {\n        Linker linker = Linker.nativeLinker();\n        MethodHandle strlen = linker.downcallHandle(               // 제한 메서드 → stderr 경고\n            linker.defaultLookup().find(\"strlen\").orElseThrow(),\n            FunctionDescriptor.of(ValueLayout.JAVA_LONG, ValueLayout.ADDRESS));\n        try (Arena arena = Arena.ofConfined()) {\n            MemorySegment s = arena.allocateFrom(\"Hello, 기술사\");  // UTF-8 + NUL\n            long n = (long) strlen.invokeExact(s);\n            System.out.println(n + \" \" + s.byteSize());            // → 16 17\n        }                                                          // 여기서 즉시 해제\n    }\n}\n~~~\n- 단계 추적: 한글 3자 × 3바이트 + ASCII 7바이트 = 16바이트, 끝의 NUL까지 세그먼트 17바이트. 이 예시는 --enable-native-access 없이 돌므로 stderr에 \"WARNING: A restricted method in java.lang.foreign.Linker has been called\"가 출력됩니다.\n## 3. 메모리 안전성: 공간·시간·스레드\n\n~~~java\nimport java.lang.foreign.*;\nimport java.lang.invoke.VarHandle;\nimport static java.lang.foreign.ValueLayout.JAVA_INT;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        StructLayout POINT = MemoryLayout.structLayout(JAVA_INT.withName(\"x\"), JAVA_INT.withName(\"y\"));\n        VarHandle Y = POINT.arrayElementVarHandle(MemoryLayout.PathElement.groupElement(\"y\"));\n        MemorySegment leaked;\n        try (Arena arena = Arena.ofConfined()) {\n            MemorySegment pts = arena.allocate(POINT, 3);          // struct point[3]\n            for (long i = 0; i < 3; i++) Y.set(pts, 0L, i, (int) (i * i));\n            System.out.println(pts.byteSize() + \" y[2]=\" + (int) Y.get(pts, 0L, 2L)); // → 24 y[2]=4\n            try { pts.get(JAVA_INT, 24); } catch (IndexOutOfBoundsException e) { System.out.println(\"spatial\"); }\n            Thread t = new Thread(() -> {\n                try { pts.get(JAVA_INT, 0); } catch (WrongThreadException e) { System.out.println(\"thread\"); }\n            });\n            t.start(); t.join();\n            leaked = pts;\n        }\n        try { leaked.get(JAVA_INT, 0); } catch (IllegalStateException e) { System.out.println(\"temporal\"); }\n    }\n}\n// → spatial / thread / temporal (C였다면 셋 다 정의되지 않은 동작)\n~~~\n## 4. Vector API와 SIMD\n\n~~~java\n// Java 25 --add-modules=jdk.incubator.vector\nimport jdk.incubator.vector.*;\n\npublic class Main {\n    static final VectorSpecies<Float> S = FloatVector.SPECIES_256;  // 256비트 = float 8개\n    public static void main(String[] args) {\n        int n = 1003; float[] a = new float[n], b = new float[n];\n        for (int i = 0; i < n; i++) { a[i] = i % 7; b[i] = i % 5; }\n        var acc = FloatVector.zero(S);\n        int i = 0;\n        for (; i < S.loopBound(n); i += S.length())                 // 벡터 본체\n            acc = FloatVector.fromArray(S, a, i).fma(FloatVector.fromArray(S, b, i), acc);\n        float dot = acc.reduceLanes(VectorOperators.ADD);\n        for (; i < n; i++) dot += a[i] * b[i];                      // 스칼라 꼬리\n        float scalar = 0; for (int k = 0; k < n; k++) scalar += a[k] * b[k];\n        assert dot == scalar;\n        System.out.println(S.length() + \" \" + S.loopBound(n) + \" \" + dot); // → 8 1000 6001.0\n    }\n}\n~~~\n- stderr에 \"WARNING: Using incubator modules\" 출력. 지원 CPU가 아니면 소프트웨어 폴백으로 같은 결과를 내지만 느립니다. 부동소수점은 합산 순서가 바뀌면 결과가 달라질 수 있어, 이 예는 정수값만 써서 일치를 보장했습니다.\n## 5. 한계·실무 연결\n- 성능 평가는 JMH로 측정하고 C2 자동 벡터화 결과와 비교해야 합니다(수치는 하드웨어마다 다름).\n- 운영: 컨테이너 이미지에 네이티브 라이브러리(libc 종류: glibc vs musl)를 맞추고, 실행 옵션에 --enable-native-access를 명시해 향후 기본 차단에 대비. 오프힙 메모리는 -Xmx 밖이라 쿠버네티스 메모리 limit 산정 시 NMT(-XX:NativeMemoryTracking)로 따로 확인해야 OOMKilled를 막습니다.\n- 활용: Netty·Lucene·Arrow 같은 라이브러리의 오프힙 처리, 머신러닝 추론 런타임 바인딩, 압축·암호 네이티브 라이브러리 연동.\n\n> 기술사 포인트: \"JNI 한계 → FFM 구성요소 표 → 3가지 메모리 안전성(공간·시간·스레드) → JNI vs FFM 비교표 → 제한 메서드와 운영 옵션\" 순으로 쓰고, Vector API는 인큐베이터 상태와 Valhalla 의존을 한계로 적으세요.",
 "sum": "FFM API(JDK 22 정식)는 Arena·MemorySegment·Linker로 C 글루 코드 없이 네이티브 함수를 호출하고, 공간·시간·스레드 검사를 통해 메모리 오류를 크래시 대신 예외로 바꿔 JNI를 대체합니다. 제한 메서드는 --enable-native-access로 명시적으로 허용해야 하며, Vector API는 SIMD를 명시적으로 표현하지만 JDK 27에서도 12번째 인큐베이터입니다.",
 "essay": {
  "q": "Java의 네이티브 연동에 대하여 가. JNI의 한계 나. FFM API의 구성요소와 메모리 안전성 보장 원리 다. JNI 대비 장점과 도입 시 고려사항(Vector API 포함)",
  "intro": "Project Panama는 JNI의 생산성·안전성 문제를 순수 Java API(FFM)로 해결하고 SIMD까지 Java로 표현하려는 시도다.",
  "body": [
   "JNI 한계: C 글루 코드·플랫폼별 빌드, 포인터 오류 시 JVM 크래시, 호출 비용",
   "FFM 구성: Arena(수명), MemorySegment(경계), MemoryLayout·VarHandle(구조체), Linker(다운콜·업콜), jextract",
   "안전성: 공간(IOOBE)·시간(ISE)·스레드 제한(WrongThreadException) 검사와 결정적 해제",
   "도입 고려: 제한 메서드와 --enable-native-access, 오프힙 메모리와 컨테이너 limit·NMT, Vector API 인큐베이터·Valhalla 의존"
  ],
  "concl": "신규 네이티브 연동은 FFM으로 작성하고, 기존 JNI는 경고 대응부터 시작해 단계적으로 이행하는 것이 바람직하다.",
  "kw": [
   "JNI",
   "FFM",
   "Arena",
   "MemorySegment",
   "Linker",
   "jextract",
   "제한 메서드",
   "오프힙",
   "Vector API"
  ]
 },
 "rel": [
  "jv-memory-layout",
  "md-performance",
  "md-security"
 ]
},
{
 "id": "md-new-apis",
 "s": "md",
 "area": "가상 스레드·신규 API",
 "title": "최근 JDK 표준 API: HTTP Client·Lazy Constants·암호",
 "kw": [
  "HTTP Client(JEP 321)",
  "HTTP/3(JEP 517)",
  "Lazy Constants(JEP 502·526·531)",
  "KDF API(JEP 510)",
  "PEM 인코딩(프리뷰)",
  "ML-KEM·ML-DSA(JEP 496·497)",
  "하이브리드 키 교환(JEP 527)",
  "final 강화(JEP 500)"
 ],
 "cues": [
  [
   "java.net.http.HttpClient의 특징과 JDK 26의 HTTP/3 지원 방식은?",
   "JDK 11(JEP 321) 표준화, HTTP/1.1·HTTP/2, 동기 send·비동기 sendAsync(CompletableFuture), WebSocket, 불변·스레드 안전 클라이언트 재사용이 특징입니다. JDK 26(JEP 517)은 HTTP/3(QUIC)를 추가했지만 기본은 여전히 HTTP/2이고, version(HttpClient.Version.HTTP_3)으로 옵트인하며 요청 옵션 H3_DISCOVERY(ALT_SVC, HTTP_3_URI_ONLY 등)로 발견 방식과 폴백을 정합니다."
  ],
  [
   "Lazy Constants(구 Stable Values)는 무엇을 해결하며 버전 이력은?",
   "final 필드는 JVM이 상수로 최적화(상수 폴딩)하지만 생성 시점에 초기화해야 해 시작 시간이 늘고, 지연 초기화(이중 검사 잠금·홀더 클래스)는 최적화를 잃거나 코드가 복잡합니다. Lazy Constants는 최초 접근 시 한 번만 초기화(스레드 안전)하면서 이후 JVM이 상수로 취급합니다. JDK 25 Stable Values 프리뷰(JEP 502) → 26 Lazy Constants로 이름 변경, 2차 프리뷰(526) → 27 3차 프리뷰(531)."
  ],
  [
   "KDF API(JEP 510)의 목적과 HKDF 사용 흐름은?",
   "javax.crypto.KDF로 키 유도 함수를 표준 API로 제공(JDK 24 프리뷰 JEP 478 → JDK 25 정식). HKDF 흐름: KDF.getInstance(\"HKDF-SHA256\") → HKDFParameterSpec.ofExtract().addIKM(입력키).addSalt(솔트).thenExpand(info, 길이) → deriveKey(\"AES\", spec)로 SecretKey 또는 deriveData로 바이트 배열. TLS 1.3·HPKE·하이브리드 KEM에서 공유 비밀을 세션 키로 바꿀 때 쓰입니다."
  ],
  [
   "JDK의 양자내성 암호(PQC) 지원을 버전별로 정리하면?",
   "JDK 24: ML-KEM(JEP 496, FIPS 203, 키 캡슐화)과 ML-DSA(JEP 497, FIPS 204, 전자서명)를 KeyPairGenerator·KEM·Signature API로 제공. JDK 27: TLS 1.3 하이브리드 키 교환(JEP 527)으로 X25519MLKEM768을 기본 그룹 목록 맨 앞에 두어 코드 변경 없이 적용되고, SecP256r1MLKEM768·SecP384r1MLKEM1024는 jdk.tls.namedGroups나 SSLParameters.setNamedGroups로 켭니다. 하이브리드는 고전 ECDHE와 ML-KEM 중 하나만 안전해도 키가 안전하게 하는 전환기 전략입니다."
  ],
  [
   "JEP 500(Prepare to Make Final Mean Final)의 내용과 운영 영향은?",
   "JDK 26부터 깊은 리플렉션(setAccessible + Field.set)으로 final 인스턴스 필드를 바꾸면 모듈당 처음 한 번 경고를 냅니다(기본 --illegal-final-field-mutation=warn). 향후 deny가 기본이 되어 IllegalAccessException이 납니다. 직렬화·DI·목 라이브러리가 원인인 경우가 많아 debug 모드나 JFR 이벤트 jdk.FinalFieldMutation으로 찾고, 불가피하면 --enable-final-field-mutation=ALL-UNNAMED로 한정 허용합니다. record 필드와 static final은 이미 변경 불가입니다."
  ],
  [
   "PEM 인코딩 API는 무엇이며 상태는?",
   "java.security.PEMEncoder·PEMDecoder로 키·인증서·CRL을 PEM 텍스트(-----BEGIN PUBLIC KEY----- 등, RFC 7468)와 상호 변환하는 API입니다. 그동안은 Base64와 헤더 문자열을 직접 다루거나 BouncyCastle에 의존했습니다. JDK 25 첫 프리뷰(JEP 470) → 26 2차(524) → 27 3차(538) 프리뷰로 아직 --enable-preview가 필요합니다."
  ]
 ],
 "notes": "## 1. 개요\n- 외부 의존을 줄이는 **표준화**(HTTP Client·PEM·KDF), JVM 상수 최적화와 결합된 **지연 초기화**, **양자내성 전환**, **무결성 강화**(final 보호). 암호 원리는 정보보안 노트 참조.\n## 2. 버전별 정리\n| API | 도입·상태 | 핵심 |\n|---|---|---|\n| HTTP Client | JDK 11 정식(JEP 321) | HTTP/2, 동기·비동기, WebSocket |\n| HTTP/3 | JDK 26 정식(JEP 517) | QUIC, 옵트인, 기본은 HTTP/2 |\n| Lazy Constants(구 Stable Values) | 25(502)·26(526)·27(531) 프리뷰 | 최초 접근 1회 초기화 + 상수 최적화 |\n| KDF API | 24 프리뷰(478) → 25 정식(510) | HKDF 표준 API |\n| PEM 인코딩 | 25(470)·26(524)·27(538) 프리뷰 | 키·인증서 PEM 변환 |\n| ML-KEM·ML-DSA | JDK 24(496·497) | FIPS 203·204 |\n| 하이브리드 키 교환 | JDK 27(527) | TLS 1.3 X25519MLKEM768 기본 |\n| final 강화 | JDK 26(500) | final 필드 리플렉션 변경 경고 |\n## 3. 실행 예시: KDF와 양자내성 암호 (JDK 25 정식 API)\n\n~~~java\nimport javax.crypto.*;\nimport javax.crypto.spec.HKDFParameterSpec;\nimport java.security.*;\nimport java.util.HexFormat;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        HexFormat hx = HexFormat.of();                 // RFC 5869 테스트 케이스 1\n        var spec = HKDFParameterSpec.ofExtract()\n            .addIKM(hx.parseHex(\"0b\".repeat(22))).addSalt(hx.parseHex(\"000102030405060708090a0b0c\"))\n            .thenExpand(hx.parseHex(\"f0f1f2f3f4f5f6f7f8f9\"), 42);\n        byte[] okm = KDF.getInstance(\"HKDF-SHA256\").deriveData(spec);\n        System.out.println(hx.formatHex(okm, 0, 8));   // → 3cb25f25faacd57a\n\n        KeyPair kp = KeyPairGenerator.getInstance(\"ML-KEM-768\").generateKeyPair();\n        KEM kem = KEM.getInstance(\"ML-KEM\");\n        KEM.Encapsulated enc = kem.newEncapsulator(kp.getPublic()).encapsulate();\n        SecretKey k2 = kem.newDecapsulator(kp.getPrivate()).decapsulate(enc.encapsulation());\n        System.out.println(enc.encapsulation().length + \" \" +\n            MessageDigest.isEqual(enc.key().getEncoded(), k2.getEncoded()));     // → 1088 true\n\n        KeyPair sk = KeyPairGenerator.getInstance(\"ML-DSA-65\").generateKeyPair();\n        Signature sig = Signature.getInstance(\"ML-DSA\");\n        sig.initSign(sk.getPrivate()); sig.update(\"order#1\".getBytes());\n        byte[] s = sig.sign();\n        sig.initVerify(sk.getPublic()); sig.update(\"order#2\".getBytes());\n        System.out.println(s.length + \" \" + sig.verify(s));                     // → 3309 false\n    }\n}\n~~~\n- 단계 추적: HKDF는 결정적이라 RFC 벡터와 일치. ML-KEM-768 암호문 1,088바이트, ML-DSA-65 서명 3,309바이트(RSA-2048은 256바이트) → 핸드셰이크·인증서 크기 증가.\n## 4. 프리뷰: Stable Values와 PEM (JDK 25)\n\n~~~java\n// Java 25 --enable-preview\nimport java.security.*;\nimport java.util.List;\nimport java.util.concurrent.atomic.AtomicInteger;\n\npublic class Main {\n    static final AtomicInteger INITS = new AtomicInteger();\n    static final StableValue<String> CONFIG = StableValue.of();\n    static String config() { return CONFIG.orElseSet(() -> { INITS.incrementAndGet(); return \"loaded\"; }); }\n    static final List<Integer> SQ = StableValue.list(5, i -> { INITS.incrementAndGet(); return i * i; });\n\n    public static void main(String[] args) throws Exception {\n        Thread[] ts = new Thread[8];\n        for (int i = 0; i < 8; i++) ts[i] = Thread.ofVirtual().start(Main::config);\n        for (Thread t : ts) t.join();\n        System.out.println(config() + \" \" + INITS.get());     // → loaded 1 (8스레드, 1회 초기화)\n        System.out.println(SQ.get(3) + \" \" + INITS.get());    // → 9 2 (원소별 지연 초기화)\n        PublicKey pub = KeyPairGenerator.getInstance(\"Ed25519\").generateKeyPair().getPublic();\n        String pem = PEMEncoder.of().encodeToString(pub);\n        System.out.println(pem.lines().findFirst().orElseThrow()); // → -----BEGIN PUBLIC KEY-----\n        System.out.println(PEMDecoder.of().decode(pem, PublicKey.class).equals(pub)); // → true\n    }\n}\n~~~\n- JDK 26의 LazyConstant에서 저수준 메서드(trySet 등)가 정리됐다고 알려짐(확인 필요). 아래는 JDK 26 공식 문서 기준.\n\n(JDK 26 이상 필요, 이 사이트에서는 실행하지 않음)\n~~~java-norun\nprivate final LazyConstant<Logger> logger =\n    LazyConstant.of(() -> Logger.getLogger(Orders.class.getName()));   // get() 시 1회 초기화\nstatic final List<Integer> SQ = List.ofLazy(5, i -> i * i);\nHttpClient h3 = HttpClient.newBuilder().version(HttpClient.Version.HTTP_3).build(); // 옵트인\n~~~\n## 5. final은 정말 final인가: JEP 500 이전 동작 관찰\n\n~~~java\nimport java.lang.reflect.Field;\nimport java.net.http.HttpClient;\nimport java.util.Arrays;\n\npublic class Main {\n    static class Holder { private final int v; Holder(int v) { this.v = v; } }\n    record Point(int x, int y) {}\n    public static void main(String[] args) throws Exception {\n        System.out.println(Arrays.toString(HttpClient.Version.values())); // → [HTTP_1_1, HTTP_2] (JDK 25)\n        Holder h = new Holder(1);\n        Field f = Holder.class.getDeclaredField(\"v\");\n        f.setAccessible(true);\n        f.setInt(h, 99);                         // 25: 성공, 26: 경고, 향후: 예외\n        System.out.println(f.getInt(h));         // → 99\n        Field rx = Point.class.getDeclaredField(\"x\");\n        rx.setAccessible(true);\n        try { rx.setInt(new Point(1, 2), 9); }\n        catch (IllegalAccessException e) { System.out.println(\"record: 변경 불가\"); } // → record: 변경 불가\n    }\n}\n~~~\n## 6. 실무 연결·최신 동향\n- **HTTP Client**: 클라이언트는 재사용(커넥션 풀), 타임아웃 필수. HTTP/3는 UDP 443 차단 환경(방화벽·LB·메시)의 폴백 확인.\n- **PQC 전환**: JDK 27 TLS는 하이브리드 키 공유를 함께 보내 ClientHello가 커집니다. 오래된 미들박스·WAF 호환 테스트와 암호 자산 목록(CBOM) 관리가 플랫폼 팀 과제.\n- **JEP 500 대비**: JDK 26 이상에서 --illegal-final-field-mutation=deny로 CI를 돌려 직렬화·DI·목 라이브러리의 final 변경을 찾고, JFR 이벤트 jdk.FinalFieldMutation으로 운영 중 탐지.\n\n> 기술사 포인트: 신규 API는 \"등장 배경(외부 의존·보안 위협) → API 구조 → 버전별 상태표(정식/프리뷰 구분) → 운영 영향(호환성·크기·옵션)\" 순으로 쓰고, 프리뷰는 운영 도입 불가라는 견해를 밝히세요.",
 "sum": "최근 JDK는 HTTP Client(11)·HTTP/3 옵트인(26), Lazy Constants(25~27 프리뷰), KDF(25 정식)·PEM(프리뷰) 같은 표준 API로 외부 의존을 줄이고, ML-KEM·ML-DSA(24)와 TLS 1.3 하이브리드 키 교환(27)으로 양자내성 전환을 지원합니다. JEP 500(26)은 final 필드의 리플렉션 변경에 경고를 내기 시작해 향후 차단을 예고하므로 라이브러리 점검이 필요합니다.",
 "essay": {
  "q": "최근 JDK(24~27)의 표준 API 변화에 대하여 가. 양자내성 암호 지원(ML-KEM·ML-DSA·하이브리드 키 교환) 나. Lazy Constants의 원리와 기존 지연 초기화 대비 장점 다. 기업 시스템의 JDK 업그레이드 시 고려사항",
  "intro": "JDK는 보안 위협(양자 컴퓨팅)과 성능 요구(시작 시간·상수 최적화)에 대응해 표준 API를 빠르게 확장하고 있다.",
  "body": [
   "PQC: ML-KEM(FIPS 203, KEM API)·ML-DSA(FIPS 204, Signature API), JEP 527 X25519MLKEM768 기본 적용과 하이브리드의 의미",
   "Lazy Constants: 최초 접근 1회 초기화·스레드 안전·JVM 상수 취급, DCL·홀더 패턴 대비 장점, 25→26→27 프리뷰 이력",
   "KDF·PEM·HTTP/3: 외부 라이브러리 대체 표준 API와 정식/프리뷰 구분",
   "업그레이드 고려: 키·서명 크기 증가와 미들박스 호환, JEP 500 final 변경 경고, 프리뷰 API 금지, CBOM·호환성 테스트"
  ],
  "concl": "정식 API(KDF·ML-KEM·ML-DSA·HTTP/3)는 LTS 업그레이드 로드맵에 넣고, 프리뷰 API는 검증 환경에서만 평가하는 것이 바람직하다.",
  "kw": [
   "HTTP/3",
   "Lazy Constants",
   "KDF",
   "HKDF",
   "ML-KEM",
   "ML-DSA",
   "하이브리드 키 교환",
   "JEP 500",
   "프리뷰"
  ]
 },
 "rel": [
  "md-java-evolution",
  "md-security",
  "lc-immutability"
 ]
}
);
