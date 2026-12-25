/* Java 코넬 노트 데이터 (jv1) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "jv-jvm-arch",
 "s": "jv",
 "area": "JVM 구조·실행",
 "title": "JVM 아키텍처와 런타임 데이터 영역",
 "kw": [
  "클래스 로더 서브시스템",
  "실행 엔진",
  "런타임 데이터 영역",
  "스택 프레임",
  "메타스페이스",
  "StackOverflowError·OutOfMemoryError",
  "HotSpot·OpenJ9·GraalVM",
  "컨테이너 메모리 산정"
 ],
 "cues": [
  [
   "JVM의 4대 구성요소와 각 역할은?",
   "① 클래스 로더 서브시스템: .class를 찾아 로딩·링킹(검증·준비·해석)·초기화 ② 런타임 데이터 영역: 실행 중 데이터를 두는 메모리(PC 레지스터·JVM 스택·네이티브 메서드 스택·힙·메서드 영역) ③ 실행 엔진: 인터프리터·JIT 컴파일러(C1/C2)·GC ④ 네이티브 인터페이스(JNI, JDK 22부터 FFM API)와 네이티브 라이브러리. 명세(JVMS)는 무엇을 해야 하는지만 정하고 HotSpot·OpenJ9 같은 구현이 방법을 정합니다."
  ],
  [
   "런타임 데이터 영역을 스레드 전용과 공유 영역으로 나누면? 각각 무엇이 저장되나?",
   "스레드 전용: PC 레지스터(현재 바이트코드 주소, 네이티브 실행 중이면 정의되지 않음), JVM 스택(메서드 호출마다 프레임 push), 네이티브 메서드 스택. 공유: 힙(모든 객체·배열, GC 대상), 메서드 영역(클래스 메타데이터·메서드 바이트코드·런타임 상수 풀, HotSpot은 JDK 8부터 네이티브 메모리의 메타스페이스로 구현). 스레드 전용 영역은 동기화가 필요 없고, 공유 영역에서 경쟁 조건과 GC 문제가 생깁니다."
  ],
  [
   "스택 프레임의 구성요소는? 지역 변수 배열의 0번 슬롯에는 무엇이 들어가나?",
   "프레임 = 지역 변수 배열 + 피연산자 스택 + 현재 메서드 클래스의 런타임 상수 풀 참조(동적 링킹) + 반환 정보. 크기(max_locals, max_stack)는 컴파일 시 Code 속성에 정해집니다. 인스턴스 메서드는 0번 슬롯이 this, 이어서 매개변수, 그다음 지역 변수 순이며 long·double은 2슬롯을 씁니다. static 메서드는 0번부터 매개변수입니다."
  ],
  [
   "StackOverflowError와 OutOfMemoryError의 원인·대표 메시지·대응을 비교하면?",
   "StackOverflowError는 한 스레드의 스택 깊이가 -Xss 한도를 넘을 때(무한·깊은 재귀, 순환 toString/equals) 생기며 재귀 제거·반복문 전환·-Xss 조정으로 대응합니다. OutOfMemoryError는 공유 영역 부족으로 메시지가 원인을 말해 줍니다: Java heap space(힙), Metaspace(클래스 메타데이터, 로더 누수), unable to create native thread(스레드 수·OS 한도), Direct buffer memory, Requested array size exceeds VM limit. 둘 다 Error라 복구 대상이 아니고 -XX:+HeapDumpOnOutOfMemoryError로 증거를 남깁니다."
  ],
  [
   "PermGen이 메타스페이스로 바뀐 이유와 운영상 영향은?",
   "JDK 8(JEP 122)에서 HotSpot은 고정 크기 힙 일부였던 PermGen을 없애고 클래스 메타데이터를 네이티브 메모리의 Metaspace로 옮겼습니다(인턴 문자열·static 필드는 JDK 7에 이미 힙으로 이동). 크기 예측이 어려운 동적 클래스 생성(프록시·람다·스크립트)에서 PermGen OOM이 잦았기 때문입니다. 영향: 기본 상한이 없어 로더 누수 시 컨테이너 메모리를 잠식하므로 MaxMetaspaceSize를 두고 Metaspace 사용량을 관측합니다."
  ],
  [
   "HotSpot, OpenJ9, GraalVM의 차이를 한 줄씩 말하면?",
   "HotSpot은 OpenJDK 기본 VM으로 인터프리터+C1/C2 계층형 JIT과 G1·ZGC 등 다양한 GC를 가집니다. Eclipse OpenJ9(IBM Semeru)은 공유 클래스 캐시·JITServer로 메모리 풋프린트와 시작 시간에 강점을 둔 다른 JVM 구현입니다. GraalVM은 Java로 작성한 Graal 컴파일러와 Native Image(AOT, 닫힌 세계 가정)·Truffle 다언어 런타임을 제공하며, Oracle은 2025년 9월 GraalVM을 Java SE 릴리스 주기에서 분리한다고 발표했습니다."
  ]
 ],
 "notes": "## 1. 개념\n- **JVM(Java Virtual Machine)**: 바이트코드를 실행하는 추상 기계. JVMS(JVM 명세)는 클래스 파일 형식·명령어 의미·런타임 데이터 영역의 \"역할\"만 정하고, 메모리 배치·GC 알고리즘·JIT 방식은 구현(HotSpot 등)의 몫입니다.\n- 등장 배경: 플랫폼 독립(WORA), 메모리 안전(포인터 연산 없음·경계 검사·자동 회수), 바이트코드 검증으로 신뢰할 수 없는 코드 격리.\n## 2. 구성 (구조도)\n~~~text\n .class ──▶ [클래스 로더 서브시스템] 로딩 → 링킹(검증·준비·해석) → 초기화\n                          │\n ┌──────────── 런타임 데이터 영역 ─────────────────────────────┐\n │ 공유: 힙(객체·배열)      메서드 영역(메타스페이스: 클래스 메타, │\n │                          런타임 상수 풀, 바이트코드)          │\n │ 스레드별: PC 레지스터 · JVM 스택(프레임) · 네이티브 메서드 스택 │\n └─────────────────────────────────────────────────────────────┘\n                          │\n [실행 엔진] 인터프리터 ⇄ JIT(C1·C2, 코드 캐시) · GC ──▶ [JNI·FFM] ──▶ 네이티브 라이브러리\n~~~\n| 영역 | 공유 여부 | 저장 내용 | 부족 시 |\n|---|---|---|---|\n| PC 레지스터 | 스레드별 | 실행 중 바이트코드 주소 | 해당 없음 |\n| JVM 스택 | 스레드별 | 프레임(지역 변수·피연산자 스택) | StackOverflowError |\n| 네이티브 메서드 스택 | 스레드별 | JNI·네이티브 호출 | StackOverflowError |\n| 힙 | 공유 | 객체·배열(GC 대상) | OOM: Java heap space |\n| 메서드 영역(메타스페이스) | 공유 | 클래스 구조·상수 풀·메서드 코드 | OOM: Metaspace |\n| 코드 캐시(HotSpot) | 공유 | JIT 기계어 | CodeCache is full 경고, JIT 중단 |\n- **스택 프레임**: 메서드 호출 시 push, 반환·예외 시 pop. 지역 변수 배열(0번 = this), 피연산자 스택(바이트코드가 값을 push/pop하는 작업대), 상수 풀 참조(심볼 → 실제 주소 동적 링킹)로 구성. 상세 명령어는 바이트코드 노트.\n- 힙 내부(세대·리전)·객체 헤더는 힙 구조 노트, 메모리 계층 일반론은 컴퓨터구조 노트.\n## 3. 실행 예시\n스택·힙 한도를 일부러 넘겨 두 Error를 구분합니다(깊이 값은 JIT에 따라 달라 성질만 출력).\n~~~java\n// Java 25 -Xss512k -Xmx32m -XX:+UseSerialGC\npublic class Main {\n    static int depth = 0;\n    static void recurse() { depth++; recurse(); }   // 호출마다 프레임 push\n    public static void main(String[] args) {\n        try { recurse(); }\n        catch (StackOverflowError e) { System.out.println(\"StackOverflowError, depth>1000: \" + (depth > 1000)); } // → StackOverflowError, depth>1000: true\n        try { byte[] big = new byte[64 * 1024 * 1024]; System.out.println(big.length); }   // 64MB > 힙 32MB\n        catch (OutOfMemoryError e) { System.out.println(\"OOM: \" + e.getMessage()); }       // → OOM: Java heap space\n        try { long[] huge = new long[Integer.MAX_VALUE]; System.out.println(huge.length); }\n        catch (OutOfMemoryError e) { System.out.println(\"OOM: \" + e.getMessage()); }       // → OOM: Requested array size exceeds VM limit\n        System.out.println(\"still alive: \" + (Runtime.getRuntime().freeMemory() > 0));     // → still alive: true\n    }\n}\n~~~\nMXBean으로 영역 이름, 기본 힙 산정(MaxRAM의 25%), 스택 프레임을 봅니다.\n~~~java\n// Java 25 -XX:MaxRAM=1g -XX:+UseSerialGC\nimport java.lang.management.*;\nimport com.sun.management.HotSpotDiagnosticMXBean;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        List<String> heap = new ArrayList<>(), nonHeap = new ArrayList<>();\n        for (MemoryPoolMXBean p : ManagementFactory.getMemoryPoolMXBeans())\n            (p.getType() == MemoryType.HEAP ? heap : nonHeap).add(p.getName());\n        Collections.sort(heap); Collections.sort(nonHeap);\n        System.out.println(\"HEAP \" + heap);          // → HEAP [Eden Space, Survivor Space, Tenured Gen]\n        System.out.println(\"NON_HEAP \" + nonHeap);   // → NON_HEAP [CodeHeap 'non-nmethods', CodeHeap 'non-profiled nmethods', CodeHeap 'profiled nmethods', Compressed Class Space, Metaspace]\n        HotSpotDiagnosticMXBean hs = ManagementFactory.getPlatformMXBean(HotSpotDiagnosticMXBean.class);\n        for (String f : new String[]{\"MaxRAMPercentage\", \"MaxHeapSize\"})\n            System.out.println(f + \"=\" + hs.getVMOption(f).getValue());\n        // → MaxRAMPercentage=25.0\n        // → MaxHeapSize=268435456   (1GiB × 25%)\n        a();\n    }\n    static void a() { b(); }\n    static void b() { c(); }\n    static void c() {\n        System.out.println(\"frames \" + StackWalker.getInstance()\n            .walk(s -> s.map(StackWalker.StackFrame::getMethodName).limit(4).toList())); // → frames [c, b, a, main]\n    }\n}\n~~~\n컨테이너 한도 산정(가상의 예): 힙+비힙 합계로 계산해야 OOMKilled를 피합니다.\n~~~python\nlimit = 2048                     # MiB, 파드 memory limit\nheap = limit * 0.75              # -XX:MaxRAMPercentage=75\nmeta, code, threads, stack, direct = 150, 64, 200, 1, 64\nnonheap = meta + code + threads * stack + direct\nprint(f\"heap={heap:.0f} nonheap={nonheap} total={heap + nonheap:.0f} headroom={limit - heap - nonheap:.0f}\")\n# → heap=1536 nonheap=478 total=2014 headroom=34\n~~~\n## 4. JVM 구현 비교\n| 구분 | HotSpot | Eclipse OpenJ9 | GraalVM |\n|---|---|---|---|\n| 주체 | OpenJDK(대부분 배포판 기본) | Eclipse 재단(IBM Semeru) | Oracle·GraalVM 커뮤니티 |\n| 실행 | 인터프리터 + C1/C2 계층형 JIT | JIT + 공유 클래스 캐시·JITServer | Graal JIT(Java로 작성) + Native Image AOT |\n| 강점 | 최고 처리량, GC 선택지(G1·ZGC·Shenandoah) | 적은 메모리·빠른 시작 | 즉시 시작·작은 이미지, 다언어(Truffle) |\n| 유의 | 워밍업 필요 | HotSpot 전용 옵션 비호환 | 리플렉션·동적 로딩에 설정 필요 |\n## 5. 실무 연결·최신 동향\n- **쿠버네티스**: JDK 10부터 컨테이너 cgroup 한도를 인식(UseContainerSupport). 기본 MaxRAMPercentage=25라 2GiB 파드에서 힙 512MiB만 쓰는 낭비가 흔하므로 60~75%로 올리되, 남은 공간이 메타스페이스·코드 캐시·스레드 스택·Direct 버퍼·GC 자료구조를 감당하는지 NMT(-XX:NativeMemoryTracking=summary, jcmd VM.native_memory)로 확인합니다.\n- 장애 패턴: 스레드 폭증 → \"unable to create native thread\", 동적 프록시·스크립트 → Metaspace 증가, 힙은 여유인데 RSS 초과 → OOMKilled(JVM 로그에 흔적 없음).\n- 최근 JDK: JDK 25는 Compact Object Headers(JEP 519)를 정식 옵션으로, AOT 명령행 간소화·메서드 프로파일링(JEP 514·515)을 넣었고, JDK 27은 Compact Object Headers 기본화(JEP 534)와 G1 전 환경 기본 GC(JEP 523)를 담았습니다.\n- Oracle은 2025-09-15 GraalVM을 Java 릴리스 주기에서 분리하고 Oracle JDK 24가 실험적 Graal JIT을 담은 마지막 릴리스라고 밝혔습니다. 시작 시간 최적화는 Project Leyden(AOT 캐시)으로 표준화되는 흐름입니다.\n\n> 기술사 포인트: \"구성요소 4개 → 런타임 데이터 영역 표(공유/전용·저장 내용·오류) → 프레임 구조 → 컨테이너 메모리 산정 공식\" 순으로 쓰고, 힙만 보고 한도를 정하면 안 된다는 운영 견해로 마무리하세요.",
 "sum": "JVM은 클래스 로더 서브시스템·런타임 데이터 영역·실행 엔진·네이티브 인터페이스로 구성되며, 런타임 데이터 영역은 스레드별(PC·JVM 스택·네이티브 스택)과 공유(힙·메서드 영역/메타스페이스)로 나뉩니다. 스택 초과는 StackOverflowError, 공유 영역 부족은 원인별 메시지의 OutOfMemoryError로 드러나며, 컨테이너에서는 힙+비힙 합계로 메모리를 산정해야 합니다.",
 "essay": {
  "q": "JVM(Java Virtual Machine)에 대하여 다음을 설명하시오. 가. JVM 구성요소와 실행 흐름 나. 런타임 데이터 영역의 종류와 특징(스레드 공유 여부 포함) 다. 쿠버네티스 환경에서 JVM 메모리 산정 시 고려사항",
  "intro": "JVM은 바이트코드를 플랫폼 독립적으로 실행하는 추상 기계로, 명세(JVMS)와 구현(HotSpot 등)을 구분해 이해해야 한다.",
  "body": [
   "가. 클래스 로더 서브시스템(로딩·링킹·초기화) → 런타임 데이터 영역 → 실행 엔진(인터프리터·JIT·GC) → JNI·FFM 구조도와 흐름",
   "나. PC 레지스터·JVM 스택·네이티브 스택(스레드별), 힙·메서드 영역/메타스페이스(공유) 비교표, 스택 프레임(지역 변수 배열·피연산자 스택·상수 풀 참조), PermGen→Metaspace 전환",
   "다. 컨테이너 인식·MaxRAMPercentage, 힙+메타스페이스+코드 캐시+스레드 스택+Direct 버퍼 합산 공식, NMT 관측, OOMKilled vs Java OOM 구분",
   "라. HotSpot·OpenJ9·GraalVM 비교와 최신 동향(Compact Object Headers, Project Leyden)"
  ],
  "concl": "JVM 메모리는 힙만이 아니라 프로세스 전체(RSS) 관점으로 설계·관측해야 하며, 플랫폼 팀은 표준 JVM 옵션 템플릿과 NMT·JFR 관측을 골든 패스로 제공하는 것이 바람직하다.",
  "kw": [
   "클래스 로더",
   "실행 엔진",
   "런타임 데이터 영역",
   "스택 프레임",
   "힙",
   "메타스페이스",
   "StackOverflowError",
   "MaxRAMPercentage",
   "NMT"
  ]
 },
 "rel": [
  "jv-classloading",
  "jv-memory-layout",
  "jv-gc-basics"
 ]
},
{
 "id": "jv-classloading",
 "s": "jv",
 "area": "JVM 구조·실행",
 "title": "클래스 로딩·링킹·초기화",
 "kw": [
  "로딩·링킹·초기화",
  "검증·준비·해석",
  "부모 위임 모델",
  "부트스트랩·플랫폼·애플리케이션 로더",
  "클래스 동일성(이름+로더)",
  "지연 초기화 홀더",
  "메타스페이스 누수",
  "모듈 레이어"
 ],
 "cues": [
  [
   "클래스 생명주기 단계를 순서대로 말하고, 링킹의 세부 3단계가 하는 일은?",
   "로딩 → 링킹(검증 → 준비 → 해석) → 초기화 → 사용 → 언로딩. 검증은 바이트코드가 타입 안전·스택 무결성을 지키는지 확인(StackMapTable 기반 타입 검사), 준비는 static 필드에 메모리를 잡고 기본값(0·null·false)으로 채움, 해석은 상수 풀의 심볼 참조를 실제 참조로 바꿈(HotSpot은 처음 쓸 때 지연 해석). 초기화는 static 초기화 블록과 static 필드 대입을 모은 clinit 메서드를 한 번 실행합니다."
  ],
  [
   "JDK 9 이후 기본 클래스 로더 3종과 부모 위임 모델의 동작·장점은?",
   "부트스트랩(JVM 내장, java.base 등, getClassLoader()가 null) → 플랫폼(java.sql 등 일부 모듈, JDK 8의 확장 로더 대체) → 애플리케이션(app, 클래스패스·모듈패스). 로더는 요청을 먼저 부모에 위임하고 부모가 못 찾을 때만 직접 로딩합니다. 장점: 핵심 클래스(java.lang.String 등) 위조 방지, 중복 로딩 방지, 일관된 타입 공간."
  ],
  [
   "같은 이름의 클래스가 서로 다른 타입이 되는 경우는? 어떤 장애로 나타나나?",
   "런타임 클래스 동일성은 (이진 이름, 정의한 클래스 로더) 쌍입니다. 같은 바이트를 다른 로더가 정의하면 다른 Class 객체라 isInstance가 false이고 캐스팅 시 ClassCastException(\"X cannot be cast to X\")이 납니다. WAS·플러그인 구조에서 라이브러리가 공유 로더와 앱 로더에 중복 배치되거나, 핫 리로딩 뒤 옛 객체가 남을 때 흔하며 LinkageError(loader constraint violation)로도 나타납니다."
  ],
  [
   "JLS가 정한 클래스 초기화 시점(능동적 사용)의 예와, 초기화되지 않는 경우는?",
   "초기화됨: 인스턴스 생성, static 메서드 호출, 상수가 아닌 static 필드 읽기·쓰기, 리플렉션(Class.forName 기본), 하위 클래스 초기화 시 상위 클래스, main 클래스. 초기화 안 됨: 컴파일 타임 상수(static final 기본형·String 리터럴, 호출 측에 인라인) 참조, 배열 타입 생성(new T[n]), 하위 클래스로 상위 클래스 static 필드 참조(상위만 초기화), Class.forName(name, false, loader), 클래스 리터럴 T.class."
  ],
  [
   "지연 초기화 홀더(Initialization-on-demand holder) 관용구가 동기화 없이 스레드 안전한 이유는?",
   "바깥 클래스의 private static 중첩 클래스 Holder에 static final 인스턴스를 두면, Holder는 get()이 처음 Holder.I를 읽는 순간에만 초기화됩니다. JVM은 클래스 초기화를 클래스별 초기화 락으로 한 번만 실행하고 완료가 다른 스레드에 happens-before로 보이도록 보장하므로 volatile·synchronized 없이 지연·안전·빠른 싱글턴이 됩니다. 단, clinit 안에서 서로 다른 클래스 초기화를 기다리면 초기화 교착이 생길 수 있습니다."
  ],
  [
   "메타스페이스 누수(클래스 로더 누수)의 원인과 진단·대응은?",
   "클래스는 정의한 로더가 도달 불가능해져야 언로딩됩니다. 재배포 후에도 옛 로더를 붙잡는 참조(스레드 풀에 남은 ThreadLocal 값, 종료 안 된 스레드의 컨텍스트 클래스 로더, DriverManager에 등록된 JDBC 드라이버, static 캐시·로깅 프레임워크)가 있으면 옛 클래스 전체가 남아 OOM: Metaspace가 납니다. jcmd VM.classloader_stats·VM.metaspace, 힙 덤프의 로더 GC 루트 경로로 진단하고 MaxMetaspaceSize 설정, 종료 훅 정리, 재배포 대신 파드 교체로 대응합니다."
  ]
 ],
 "notes": "## 1. 개념\n- **클래스 로딩**: 이진 이름으로 바이트를 찾아 메서드 영역에 클래스 구조와 Class 객체를 만드는 과정. JVM은 첫 능동적 사용 때 동적으로 로딩·링킹·초기화합니다 → 플러그인·핫 리로딩·프록시의 근거이자 느린 기동의 원인.\n## 2. 구성과 원리\n~~~text\n로딩 ─▶ 링킹 [검증 ─▶ 준비 ─▶ 해석(지연)] ─▶ 초기화(clinit 1회) ─▶ 사용 ─▶ 언로딩(로더가 GC될 때)\n\n        부트스트랩 (null, java.base …)          ▲ 부모에 먼저 위임\n             ▲                                   │ 부모가 못 찾으면 자신이 로딩\n        플랫폼 (java.sql …)\n             ▲\n        애플리케이션 app (클래스패스·모듈패스)\n             ▲\n        사용자 정의 로더 (웹앱·플러그인·소스 실행 모드 메모리 로더)\n~~~\n| 단계 | 하는 일 | 실패 예 |\n|---|---|---|\n| 로딩 | 바이트 찾기 → 클래스 정의 | ClassNotFoundException, NoClassDefFoundError |\n| 검증 | 형식·타입 안전·스택 무결성 | VerifyError |\n| 준비 | static 필드 메모리·기본값 | (드묾) |\n| 해석 | 심볼 참조 → 직접 참조 | NoSuchMethodError, IncompatibleClassChangeError |\n| 초기화 | static 대입·static 블록 실행 | ExceptionInInitializerError, 이후 NoClassDefFoundError |\n- NoSuchMethodError는 대개 컴파일 시와 실행 시 라이브러리 버전이 다르다는(의존성 충돌) 신호입니다.\n- **부모 위임의 예외**: ① 스레드 컨텍스트 클래스 로더(TCCL) — ServiceLoader·JDBC처럼 상위 로더 코드가 하위 구현을 찾을 때 ② 자식 우선(child-first) — Tomcat 웹앱 로더·플러그인 격리 ③ OSGi·모듈 레이어(ModuleLayer) — 버전 공존.\n## 3. 실행 예시\n초기화 시점과 지연 초기화 홀더:\n~~~java\nimport java.util.*;\n\npublic class Main {\n    static final List<String> log = new ArrayList<>();\n    static int trace(String s) { log.add(s); return 0; }\n    static class Parent { static int p = trace(\"Parent\"); }\n    static class Child extends Parent { static int c = trace(\"Child\"); }\n    static class Consts { static final int K = 7; static final Integer BOXED = 8; static { trace(\"Consts\"); } }\n    static class Lazy {\n        private Lazy() { trace(\"Lazy()\"); }\n        private static class Holder { static final Lazy I = new Lazy(); static { trace(\"Holder\"); } }\n        static Lazy get() { return Holder.I; }\n        static void other() { trace(\"other\"); }\n    }\n    public static void main(String[] args) throws Exception {\n        int a = Child.p;                                   // (a) 상위 static 필드: Parent만\n        System.out.println(\"a \" + log); log.clear();       // → a [Parent]\n        Child[] arr = new Child[3];                        // (b) 배열 생성\n        int k = Consts.K;                                  // (c) 상수 인라인\n        Class.forName(\"Main$Consts\", false, Main.class.getClassLoader()); // (d)\n        System.out.println(\"bcd \" + log);                  // → bcd []\n        Integer b = Consts.BOXED;                          // (e) Integer는 상수 아님\n        System.out.println(\"e \" + log); log.clear();       // → e [Consts]\n        new Child();                                       // (f) Child만(Parent는 이미 초기화)\n        System.out.println(\"f \" + log); log.clear();       // → f [Child]\n        Lazy.other(); Lazy.get(); Lazy.get();              // (g) Holder는 첫 get()에 1회\n        System.out.println(\"g \" + log);                    // → g [other, Lazy(), Holder]\n    }\n}\n~~~\n로더 계층, 클래스 동일성(이름+로더), 핫 리로딩:\n~~~java\nimport java.net.*;\nimport java.nio.file.*;\nimport javax.tools.ToolProvider;\n\npublic class Main {\n    static String n(ClassLoader l) { return l == null ? \"bootstrap\" : l.getName(); }\n    public static void main(String[] args) throws Exception {\n        ClassLoader app = ClassLoader.getSystemClassLoader(), platform = app.getParent();\n        System.out.println(n(String.class.getClassLoader()) + \" \" + n(java.sql.Driver.class.getClassLoader()) + \" \" + n(app)\n            + \" / Main: \" + n(Main.class.getClassLoader().getParent()));   // → bootstrap platform app / Main: app\n        Path dir = Files.createTempDirectory(\"cl\"), src = dir.resolve(\"Plugin.java\");\n        Files.writeString(src, \"public class Plugin { public String hi() { return \\\"v1\\\"; } }\");\n        int rc = ToolProvider.getSystemJavaCompiler().run(null, null, null, \"-d\", dir.toString(), src.toString());\n        assert rc == 0;\n        URL[] cp = { dir.toUri().toURL() };\n        try (URLClassLoader l1 = new URLClassLoader(\"l1\", cp, platform);      // 부모 = platform: 각자 정의\n             URLClassLoader l2 = new URLClassLoader(\"l2\", cp, platform)) {\n            Class<?> a = l1.loadClass(\"Plugin\"), b = l2.loadClass(\"Plugin\");\n            System.out.println(\"same name=\" + a.getName().equals(b.getName()) + \" same class=\" + (a == b)); // → same name=true same class=false\n            Object o = a.getDeclaredConstructor().newInstance();\n            try { b.cast(o); } catch (ClassCastException e) { System.out.println(e.getMessage()); }       // → Cannot cast Plugin to Plugin\n            Files.writeString(src, \"public class Plugin { public String hi() { return \\\"v2\\\"; } }\");\n            ToolProvider.getSystemJavaCompiler().run(null, null, null, \"-d\", dir.toString(), src.toString());\n            try (URLClassLoader l3 = new URLClassLoader(\"l3\", cp, platform)) {\n                Object n = l3.loadClass(\"Plugin\").getDeclaredConstructor().newInstance();\n                System.out.println(a.getMethod(\"hi\").invoke(o) + \" -> \" + n.getClass().getMethod(\"hi\").invoke(n)); // → v1 -> v2\n            }\n        }\n    }\n}\n~~~\n- 핫 리로딩 = 새 로더로 재정의 + 옛 로더 폐기. 옛 객체가 남으면 ClassCastException과 메타스페이스 누수가 옵니다.\n## 4. 실무 연결·최신 동향\n- **장애 사례**: ① 재배포 반복 → OOM: Metaspace(ThreadLocal·JDBC 드라이버가 옛 로더를 잡음) ② 섀도잉 누락 → 같은 라이브러리 두 버전 → NoSuchMethodError ③ static 블록 예외 → 첫 호출 ExceptionInInitializerError, 이후 원인 없는 NoClassDefFoundError(첫 로그를 찾을 것).\n- 컨테이너는 이미지 교체라 누수 위험이 줄었지만 플러그인·스크립트 엔진은 같은 원리입니다.\n- 시작 시간: 수천 개 클래스의 로딩·링킹이 기동 지연의 큰 몫입니다. JDK 24의 AOT 클래스 로딩·링킹(JEP 483)은 학습 실행의 결과를 AOT 캐시로 다음 기동에 재사용합니다(CDS의 확장, 상세는 시작 시간 노트).\n\n> 기술사 포인트: 단계표(단계별 대표 오류)와 위임 구조도를 먼저 그리고, \"클래스 동일성 = 이름 + 로더\"로 핫 리로딩·ClassCastException·메타스페이스 누수를 한 줄로 엮으세요.",
 "sum": "클래스는 첫 능동적 사용 시 로딩 → 링킹(검증·준비·해석) → 초기화(clinit 1회)를 거치며, 부트스트랩·플랫폼·애플리케이션 로더가 부모 위임으로 핵심 클래스를 보호합니다. 런타임 타입은 이름과 정의 로더의 쌍이라 다른 로더가 정의한 같은 이름 클래스는 다른 타입이며, 이것이 핫 리로딩·ClassCastException·메타스페이스 누수의 공통 원리입니다.",
 "essay": {
  "q": "Java 클래스 로딩에 대하여 다음을 설명하시오. 가. 클래스 생명주기(로딩·링킹·초기화) 단계별 동작 나. 클래스 로더 계층과 부모 위임 모델, 그 예외 사례 다. 클래스 로더 관련 장애(클래스 충돌, 메타스페이스 누수)의 원인과 대응",
  "intro": "JVM은 클래스를 필요할 때 동적으로 로딩·링킹·초기화하며, 이 동적성이 확장성의 근거이자 장애의 근원이다.",
  "body": [
   "가. 로딩·검증·준비·해석·초기화 단계표와 대표 오류, 초기화 시점 규칙(능동적 사용, 상수 인라인 예외), 클래스 초기화 락과 지연 초기화 홀더",
   "나. 부트스트랩·플랫폼·애플리케이션 로더 구조도, 부모 위임의 장점(핵심 클래스 보호·중복 방지), 예외(TCCL·자식 우선 웹앱 로더·OSGi·모듈 레이어)",
   "다. 클래스 동일성(이름+로더)으로 인한 ClassCastException·LinkageError, 재배포 시 로더 누수와 OOM: Metaspace, 진단(jcmd VM.classloader_stats, 힙 덤프)과 대응",
   "라. 최신 동향: CDS와 AOT 클래스 로딩·링킹(JEP 483), 컨테이너 이미지 교체로의 전환"
  ],
  "concl": "클래스 로더 문제는 의존성 관리와 배포 방식의 문제이므로, 빌드 단계의 의존성 수렴·충돌 검사와 불변 배포를 함께 적용해야 근본적으로 줄일 수 있다.",
  "kw": [
   "로딩",
   "검증",
   "준비",
   "해석",
   "초기화",
   "부모 위임",
   "클래스 동일성",
   "메타스페이스 누수",
   "TCCL"
  ]
 },
 "rel": [
  "jv-jvm-arch",
  "jv-bytecode",
  "md-modules"
 ]
},
{
 "id": "jv-bytecode",
 "s": "jv",
 "area": "JVM 구조·실행",
 "title": "바이트코드와 클래스 파일",
 "kw": [
  "클래스 파일 구조",
  "상수 풀",
  "스택 기반 명령어",
  "invoke 계열 5종",
  "invokedynamic",
  "javap -c",
  "Class-File API(JEP 484)",
  "ASM·ByteBuddy"
 ],
 "cues": [
  [
   "클래스 파일의 주요 구조를 순서대로 말하면?",
   "magic(0xCAFEBABE) → minor·major 버전(JDK 25 = 69) → 상수 풀(개수+항목: UTF8·Class·Methodref·NameAndType·MethodHandle·InvokeDynamic 등) → access_flags → this_class·super_class → interfaces → fields → methods(각 메서드의 Code 속성: max_stack·max_locals·바이트코드·예외 테이블·StackMapTable) → 클래스 속성(SourceFile·BootstrapMethods·InnerClasses·NestMembers·Record 등)."
  ],
  [
   "JVM이 레지스터 기반이 아니라 스택 기반 명령어 집합을 택한 이유와 대가는?",
   "스택 기반은 피연산자를 스택에서 꺼내고 결과를 push하므로 명령어에 레지스터 번호가 필요 없어 코드가 작고(대부분 1바이트 opcode), 실제 CPU의 레지스터 수와 무관해 이식성이 좋으며, 검증기가 스택 상태를 추적하기 쉽습니다. 대가는 명령어 수가 많아 인터프리터가 느린 점인데, JIT이 레지스터 할당을 다시 하므로 실행 성능 손실은 대부분 상쇄됩니다(Android의 Dalvik/ART는 레지스터 기반 선택)."
  ],
  [
   "invokevirtual·invokespecial·invokestatic·invokeinterface·invokedynamic의 차이는?",
   "invokevirtual: 클래스의 인스턴스 메서드를 수신 객체의 실제 타입으로 동적 디스패치(vtable), JDK 11부터 같은 클래스의 private 메서드도 이것으로 호출. invokespecial: 생성자(init)·super 호출 등 정적으로 정해진 대상. invokestatic: static 메서드, 수신 객체 없음. invokeinterface: 인터페이스 타입으로 호출(itable 탐색). invokedynamic: 첫 실행 시 부트스트랩 메서드가 CallSite를 만들어 호출 대상을 런타임에 연결(람다·문자열 연결·레코드·패턴 switch)."
  ],
  [
   "invokedynamic이 람다와 문자열 연결에 쓰이는 방식과 이점은?",
   "람다는 LambdaMetafactory.metafactory 부트스트랩이 첫 호출 시 함수형 인터페이스 구현 클래스(숨은 클래스)를 생성하고 이후 CallSite로 바로 호출합니다. 문자열 연결(JEP 280, JDK 9)은 StringConcatFactory.makeConcatWithConstants가 최적 연결 전략을 런타임에 고릅니다. 이점: 익명 클래스 파일이 컴파일 시 생기지 않아 클래스 파일·메타스페이스가 줄고, 전략을 javac 재컴파일 없이 JDK 업데이트만으로 개선할 수 있습니다."
  ],
  [
   "Class-File API(JEP 484)는 무엇이며 왜 도입됐나?",
   "java.lang.classfile 패키지로 클래스 파일을 파싱·생성·변환하는 표준 API로, JDK 22(JEP 457)·23(JEP 466) 프리뷰를 거쳐 JDK 24에서 정식이 됐습니다. 클래스 파일 형식이 6개월마다 바뀌는데 ASM 같은 외부 라이브러리는 새 버전을 늦게 지원해 프레임워크가 새 JDK에서 깨지는 문제가 있었고, JDK 내부도 ASM 사본을 품고 있었습니다. 표준 API는 실행 중인 JDK와 항상 같은 버전을 지원하며 스택 맵 프레임을 자동 생성합니다."
  ],
  [
   "바이트코드 조작 기술이 실무에서 쓰이는 곳과 위험은?",
   "① 프레임워크 프록시: Spring AOP의 CGLIB(재패키징본), Hibernate·Mockito의 ByteBuddy ② Java 에이전트(java.lang.instrument, ClassFileTransformer): APM·OpenTelemetry 자동 계측, 코드 커버리지(JaCoCo) ③ 빌드 시 변환: 난독화·위빙. 위험: 새 JDK 클래스 파일 버전 미지원으로 기동 실패, VerifyError, 디버깅 어려움, 에이전트를 통한 공급망 공격 — JDK 21(JEP 451)부터 실행 중 동적 에이전트 로딩 시 경고를 냅니다."
  ]
 ],
 "notes": "## 1. 개념\n- **바이트코드**: JVM 명령어 집합. opcode 1바이트(약 200개 정의). javac는 거의 최적화하지 않고 JIT이 맡습니다.\n- **클래스 파일**: 클래스 하나의 이진 형식. 이름·상수는 **상수 풀**에 모으고 본문은 인덱스(#7)로 참조 → 링킹의 \"해석\"이 이를 실제 참조로 바꿉니다.\n## 2. 구성과 원리\n~~~text\nClassFile {\n  u4 magic = 0xCAFEBABE;  u2 minor, major   (8=52, 17=61, 21=65, 25=69)\n  constant_pool[count-1]                      (#1부터: Utf8·Class·Methodref …)\n  access_flags, this_class, super_class, interfaces[]\n  fields[];  methods[] ─ Code { max_stack, max_locals, code[], exception_table, StackMapTable }\n  attributes[]   (SourceFile, BootstrapMethods, Record …)\n}\n~~~\n- 스택 기반: 지역 변수 배열 ↔ 피연산자 스택을 load/store로 오가고 연산은 pop·push(타입 접두사 i·l·f·d·a). 레지스터 수와 무관해 이식·검증이 쉽고, 성능은 JIT이 메웁니다.\n### invoke 계열 5종 비교\n| 명령 | 대상 | 디스패치 | 예 |\n|---|---|---|---|\n| invokestatic | static 메서드 | 정적 | Math.max |\n| invokespecial | 생성자·super 호출 | 정적 | init, super.toString() |\n| invokevirtual | 클래스 인스턴스 메서드 | 동적(vtable) | name.trim(), 같은 클래스 private(JDK 11+) |\n| invokeinterface | 인터페이스 메서드 | 동적(itable 탐색) | list.size() |\n| invokedynamic | 부트스트랩이 만든 CallSite | 첫 실행 때 연결 후 고정 | 람다, 문자열 연결, 레코드 equals, 패턴 switch |\n## 3. 실행 예시\njavap -c 결과로 본 add(int a, int b) { int s = a + b; return s * base; }의 스택 추적:\n| 오프셋: 명령 | 스택(왼쪽이 바닥) | 의미 |\n|---|---|---|\n| 0: iload_1 / 1: iload_2 | a b | 지역 변수 1·2번 push |\n| 2: iadd / 3: istore_3 | (빈) | 합을 3번(s)에 저장 |\n| 4: iload_3 / 5: aload_0 | s this | 0번 슬롯 |\n| 6: getfield #7 | s base | 상수 풀 #7 = Fieldref base:I |\n| 9: imul / 10: ireturn | s×base | int 반환 |\nClass-File API로 invoke 5종과 indy 부트스트랩 메서드를 확인합니다.\n~~~java\nimport java.lang.classfile.*;\nimport java.lang.classfile.instruction.*;\nimport java.nio.file.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Path dir = Files.createTempDirectory(\"kinds\");\n        Files.writeString(dir.resolve(\"Kinds.java\"), String.join(\"\\n\",\n            \"public class Kinds {\",\n            \"  private int secret() { return 1; }\",\n            \"  static int util() { return 2; }\",\n            \"  String run(java.util.List<String> list, String name) {\",\n            \"    int x = secret() + util(); String s = super.toString();\",\n            \"    int n = list.size(); String t = name.trim(); Runnable r = () -> {};\",\n            \"    return name + x + n;\",\n            \"  } }\"));\n        int rc = javax.tools.ToolProvider.getSystemJavaCompiler().run(null, null, null, \"-d\", dir.toString(), dir.resolve(\"Kinds.java\").toString());\n        assert rc == 0;\n        ClassModel cm = ClassFile.of().parse(Files.readAllBytes(dir.resolve(\"Kinds.class\")));\n        System.out.println(\"major=\" + cm.majorVersion() + \" \" + cm.methods().stream().map(m -> m.methodName().stringValue()).toList());\n        // → major=69 [<init>, secret, util, run, lambda$run$0]   (람다 본문 = private 합성 메서드)\n        MethodModel run = cm.methods().stream().filter(m -> m.methodName().equalsString(\"run\")).findFirst().orElseThrow();\n        List<String> calls = new ArrayList<>();\n        for (CodeElement e : run.code().orElseThrow()) {\n            if (e instanceof InvokeInstruction i) calls.add(i.opcode().name().toLowerCase().substring(6) + \" \" + i.name().stringValue());\n            else if (e instanceof InvokeDynamicInstruction d) calls.add(\"dynamic \" + d.bootstrapMethod().methodName());\n        }\n        System.out.println(calls);\n        // → [virtual secret, static util, special toString, interface size, virtual trim, dynamic metafactory, dynamic makeConcatWithConstants]\n    }\n}\n~~~\n바이트코드 생성(숨은 클래스)과 검증 거부:\n~~~java\nimport java.lang.classfile.*;\nimport java.lang.constant.*;\nimport java.lang.invoke.*;\nimport static java.lang.constant.ConstantDescs.*;\n\npublic class Main {\n    public static void main(String[] args) throws Throwable {\n        int st = ClassFile.ACC_PUBLIC | ClassFile.ACC_STATIC;\n        byte[] ok = ClassFile.of().build(ClassDesc.of(\"Gen\"), cb -> cb       // static int square(int x) { return x * x; }\n            .withMethodBody(\"square\", MethodTypeDesc.of(CD_int, CD_int), st, c -> c.iload(0).iload(0).imul().ireturn()));\n        MethodHandles.Lookup h = MethodHandles.lookup().defineHiddenClass(ok, true);\n        MethodHandle sq = h.findStatic(h.lookupClass(), \"square\", MethodType.methodType(int.class, int.class));\n        System.out.println(\"square(12)=\" + (int) sq.invokeExact(12) + \" hidden=\" + h.lookupClass().isHidden()); // → square(12)=144 hidden=true\n        byte[] bad = ClassFile.of(ClassFile.StackMapsOption.DROP_STACK_MAPS).build(ClassDesc.of(\"Bad\"), cb -> cb\n            .withMethodBody(\"broken\", MethodTypeDesc.of(CD_int), st, c -> c.iadd().ireturn()));   // 빈 스택에서 iadd\n        try { MethodHandles.lookup().defineHiddenClass(bad, true); }\n        catch (VerifyError e) { System.out.println(\"VerifyError: \" + e.getMessage().lines().findFirst().orElse(\"\")); } // → VerifyError: Operand stack underflow\n    }\n}\n~~~\n## 4. 조작 도구와 실무 연결\n- ASM(저수준, 대부분 도구의 기반) → ByteBuddy(고수준 DSL, Mockito·Hibernate) → CGLIB(Spring 재패키징 프록시) → **Class-File API**(JDK 24 정식, JDK와 버전이 항상 일치).\n- **장애 사례**: JDK 업그레이드 직후 \"Unsupported class file major version 69\" — 에이전트·프록시 라이브러리의 ASM이 새 버전을 모를 때. 업그레이드 체크리스트에 에이전트·Mockito 버전을 넣으세요.\n- APM·OpenTelemetry 에이전트는 ClassFileTransformer로 로딩 시 계측합니다. JDK 21부터 동적 에이전트 로딩은 경고(JEP 451) → -javaagent로 시작 시 지정.\n- indy로 구현된 기능: 람다(8), 문자열 연결(9, JEP 280), 레코드 메서드, 패턴 switch. 네스트메이트(JEP 181)는 JDK 11, 숨은 클래스(JEP 371)는 JDK 15.\n\n> 기술사 포인트: 구조도 → invoke 5종 비교표 → invokedynamic(부트스트랩·CallSite)으로 람다·문자열 연결 → Class-File API의 등장 배경(\"6개월마다 바뀌는 형식의 표준화\") 순으로 원리와 동향을 함께 보이세요.",
 "sum": "클래스 파일은 magic·버전·상수 풀·필드·메서드(Code 속성)·속성으로 구성되고, 바이트코드는 지역 변수 배열과 피연산자 스택을 쓰는 스택 기반 명령어입니다. 호출은 invokestatic·special·virtual·interface·dynamic 5종이며 invokedynamic은 부트스트랩 메서드로 람다·문자열 연결 등을 런타임에 연결합니다. JDK 24의 Class-File API(JEP 484)는 6개월마다 바뀌는 형식을 따라가는 표준 파싱·생성 API입니다.",
 "essay": {
  "q": "Java 바이트코드에 대하여 다음을 설명하시오. 가. 클래스 파일 구조와 스택 기반 실행 모델 나. 메서드 호출 명령어(invoke 계열)의 종류와 invokedynamic의 동작 원리 다. 바이트코드 조작 기술의 활용과 Class-File API(JEP 484)의 도입 배경",
  "intro": "바이트코드는 Java 플랫폼 독립성의 핵심 계약이며, 클래스 파일 형식의 진화가 언어 기능과 프레임워크 생태계를 함께 움직인다.",
  "body": [
   "가. magic·버전·상수 풀·access_flags·fields·methods(Code: max_stack·max_locals·StackMapTable)·attributes 구조도, 피연산자 스택 추적 예(iload·iadd·istore)",
   "나. invokestatic·invokespecial·invokevirtual·invokeinterface·invokedynamic 비교표(디스패치 방식·vtable·itable), 부트스트랩 메서드→CallSite, LambdaMetafactory·StringConcatFactory",
   "다. 프록시(CGLIB·ByteBuddy)·에이전트 계측(ClassFileTransformer)·커버리지, 위험(버전 미지원·VerifyError·동적 에이전트 경고 JEP 451), Class-File API의 프리뷰(457·466)→JDK 24 정식 과정과 이점",
   "라. javap -c 활용 진단과 JDK 업그레이드 체크리스트"
  ],
  "concl": "프레임워크와 도구는 외부 바이트코드 라이브러리 의존을 줄이고 표준 Class-File API로 이행해야 6개월 릴리스 주기에서 업그레이드 위험을 낮출 수 있다.",
  "kw": [
   "상수 풀",
   "피연산자 스택",
   "invokevirtual",
   "invokedynamic",
   "부트스트랩 메서드",
   "LambdaMetafactory",
   "Class-File API",
   "ASM",
   "javap"
  ]
 },
 "rel": [
  "jv-jit",
  "lc-lambda",
  "jv-classloading"
 ]
}
);
