/* Java 코넬 노트 데이터 (jv3) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "jv-memory-layout",
 "s": "jv",
 "area": "메모리·GC",
 "title": "힙 구조와 객체 메모리 레이아웃",
 "kw": [
  "객체 헤더(마크 워드·클래스 워드)",
  "압축 OOP·32GB 경계",
  "압축 클래스 포인터",
  "Compact Object Headers(JEP 450·519·534)",
  "필드 재배치·정렬·패딩",
  "TLAB",
  "메타스페이스",
  "오프힙·NMT"
 ],
 "cues": [
  [
   "64비트 HotSpot 기본 설정에서 객체 헤더의 구성과 크기는? new Object()가 16바이트인 이유는?",
   "헤더 = 마크 워드 8B(identity hash 31비트, GC age 4비트, 락 태그 비트) + 클래스 워드 4B(압축 클래스 포인터) = 12B이고, 배열은 길이 4B가 붙어 16B입니다. 객체는 8바이트 단위로 정렬되므로 필드가 없는 new Object()도 12B → 16B로 패딩됩니다. Integer는 12+4=16B, Long은 long이 8B 정렬을 요구해 오프셋 16에 놓이므로 24B입니다."
  ],
  [
   "압축 OOP(Compressed OOPs)의 원리와 \"32GB 경계\"란?",
   "참조를 64비트 주소 대신 32비트 값으로 저장하고, 실제 주소 = 힙 기준 주소 + (값 << 3)으로 복원합니다. 객체가 8바이트 정렬이라 하위 3비트가 항상 0이므로 2³²×8 = 32GiB까지 표현할 수 있습니다. -Xmx를 32GB 근처 이상으로 잡으면 압축이 자동 해제되어 참조가 8B로 커지므로, 31GB 힙보다 34GB 힙이 실제로 담을 수 있는 객체가 더 적을 수 있습니다. ObjectAlignmentInBytes=16이면 64GB까지 가능하지만 패딩이 늘어납니다."
  ],
  [
   "Compact Object Headers의 진화 단계(JEP 번호·JDK 버전)와 효과는?",
   "① JEP 450(JDK 24) 실험 기능 → ② JEP 519(JDK 25) 제품 기능, -XX:+UseCompactObjectHeaders로 켬(기본은 꺼짐) → ③ JEP 534(JDK 27) 기본값. 클래스 포인터를 마크 워드에 합쳐 헤더를 12B에서 8B로 줄입니다(클래스 식별 22비트, hash 31비트 유지, Valhalla용 4비트 예약). JEP 519는 SPECjbb2015에서 힙 약 22%, CPU 시간 약 8% 감소를 보고합니다. 이 환경(JDK 25)에서 켜면 new Object()는 8B, 필드 int 2개 객체는 24B → 16B가 됩니다."
  ],
  [
   "JVM이 필드 선언 순서를 바꿔 배치하는 이유와 규칙은?",
   "정렬 요구(long·double·64비트 참조는 8B 경계)를 지키면서 패딩을 최소화하려는 것입니다. ① 큰 필드부터 배치하고 ② 헤더 뒤 남는 4B 틈에 int·참조·작은 필드를 채워 넣으며(gap filling) ③ 상속 시 부모 필드가 먼저 옵니다. 따라서 선언 순서로 메모리 배치를 가정하면 안 되고, 거짓 공유 회피용 패딩은 @Contended(내부 API)로 합니다(캐시 원리는 컴퓨터구조 노트)."
  ],
  [
   "TLAB(Thread-Local Allocation Buffer)은 무엇이고 왜 필요한가?",
   "Eden을 스레드별 조각으로 나눠 주는 버퍼입니다. 스레드는 자기 TLAB 안에서 포인터만 증가시키는 bump-the-pointer 방식으로 락·CAS 없이 할당하므로 new가 수 명령어 수준으로 빠릅니다. TLAB이 차면 새 TLAB을 받고(refill), 남은 자투리는 낭비(waste)가 됩니다. TLAB보다 큰 객체는 공유 Eden에 직접 할당하거나 G1에서는 리전 절반 이상이면 humongous 리전에 놓입니다."
  ],
  [
   "컨테이너에서 \"힙은 여유 있는데 OOMKilled\" 되는 원인이 되는 비힙 메모리는?",
   "① 메타스페이스(클래스 메타데이터, 기본 상한 없음, 클래스 로더 누수 시 OOM: Metaspace) ② 압축 클래스 공간 ③ 스레드 스택(-Xss × 스레드 수) ④ 코드 캐시(JIT 결과) ⑤ Direct ByteBuffer·FFM Arena 같은 오프힙(MaxDirectMemorySize 기본값은 최대 힙과 같음) ⑥ GC 자료구조. 컨테이너 한도 = 힙 + 이들 합이므로 MaxRAMPercentage를 75% 정도로 두고 -XX:NativeMemoryTracking=summary와 jcmd VM.native_memory로 추적합니다."
  ]
 ],
 "notes": "## 1. 개념\n- 객체 = **헤더 + 필드 + 패딩**. 레이아웃을 알면 힙 사용량을 계산으로 답할 수 있습니다(JVM 명세는 레이아웃을 규정하지 않음 — HotSpot 기준).\n## 2. JVM 프로세스 메모리 지도\n| 영역 | 내용 | 상한 옵션 | 넘칠 때 |\n|---|---|---|---|\n| 힙(영·올드) | 객체·배열 | -Xmx, MaxRAMPercentage | OOM: Java heap space |\n| 메타스페이스 | 클래스 메타데이터(JDK 8 PermGen 대체) | MaxMetaspaceSize(기본 없음) | OOM: Metaspace |\n| 압축 클래스 공간 | 클래스 포인터가 가리키는 Klass | CompressedClassSpaceSize | OOM: Compressed class space |\n| 스레드 스택 | 프레임·지역 변수 | -Xss × 스레드 수 | StackOverflowError |\n| 코드 캐시 | JIT 기계어 | ReservedCodeCacheSize | JIT 중단 경고 |\n| 오프힙 | Direct 버퍼·FFM·JNI | MaxDirectMemorySize | OOM: Direct buffer memory |\n## 3. 객체 헤더와 세 가지 설정\n~~~text\n기본(JDK 25)   [마크 워드 64비트: hash31 age4 lock..][클래스 워드 32비트] = 12B\nCOH(JEP 519)  [클래스 22 | hash 31 | Valhalla 4 | age 4 | fwd 1 | lock 2] = 8B\n배열          헤더 뒤에 길이 4B (기본 16B, COH 12B)\n~~~\n- 압축 OOP: 참조 32비트, 주소 = base + (값 << 3) → 최대 32GiB. 이를 넘기면 참조 8B로 커지는 \"32GB 경계\".\n- JDK 25에서 -XX:-UseCompressedClassPointers는 deprecated 경고가 나옵니다(실행 확인).\n\n~~~java\n// Java 25 -Xmx512m\nimport java.lang.management.*;\nimport java.nio.ByteBuffer;\nimport java.util.function.Supplier;\n\npublic class Main {\n    static class TwoInts { int x, y; }\n    static class Mixed { byte c; long a; int b; Object r; }\n    static final com.sun.management.ThreadMXBean T =\n        (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();\n    static Object sink;\n\n    static long size(Supplier<Object> s) {           // 스레드 할당 바이트 ÷ 개수 (TLAB 포함 정확)\n        Object[] keep = new Object[100_000];\n        for (int i = 0; i < keep.length; i++) keep[i] = s.get();   // 워밍업\n        long t0 = T.getCurrentThreadAllocatedBytes();\n        for (int i = 0; i < keep.length; i++) keep[i] = s.get();\n        sink = keep;\n        return (T.getCurrentThreadAllocatedBytes() - t0) / keep.length;\n    }\n\n    public static void main(String[] args) {\n        System.out.printf(\"Object=%d TwoInts=%d Mixed=%d Long=%d int[3]=%d%n\",\n            size(Object::new), size(TwoInts::new), size(Mixed::new),\n            size(() -> Long.valueOf(100_000L)), size(() -> new int[3]));\n        // → Object=16 TwoInts=24 Mixed=32 Long=24 int[3]=32\n        var direct = ManagementFactory.getPlatformMXBeans(BufferPoolMXBean.class).stream()\n            .filter(b -> b.getName().equals(\"direct\")).findFirst().orElseThrow();\n        long before = direct.getTotalCapacity();\n        ByteBuffer off = ByteBuffer.allocateDirect(1 << 20);    // 힙 밖 1MiB\n        System.out.println(\"direct +\" + (direct.getTotalCapacity() - before) + \" \" + off.isDirect());\n        // → direct +1048576 true\n    }\n}\n~~~\n- Runtime의 totalMemory−freeMemory 차이로 재면 GC 타이밍 탓에 음수까지 나왔습니다(시험함). 할당 카운터가 정확합니다.\n## 4. 필드 배치·정렬·패딩\n- 규칙: 8B 필드 정렬, 큰 필드 먼저, 헤더 뒤 틈 채우기, 부모 필드 먼저. 선언 순서(c, a, b, r)와 실제 오프셋이 다릅니다.\n\n~~~java\nimport java.nio.file.*;\nimport java.util.*;\n\npublic class Main {\n    static final String PROBE = String.join(\"\\n\",\n        \"import jdk.internal.misc.Unsafe;\",\n        \"public class Probe { static class Mixed { byte c; long a; int b; Object r; }\",\n        \"  public static void main(String[] x) { Unsafe u = Unsafe.getUnsafe(); String s = \\\"\\\";\",\n        \"    for (String f : new String[]{\\\"a\\\", \\\"b\\\", \\\"c\\\", \\\"r\\\"}) s += f + \\\"@\\\" + u.objectFieldOffset(Mixed.class, f) + \\\" \\\";\",\n        \"    System.out.print(s + \\\"ref=\\\" + Unsafe.ARRAY_OBJECT_INDEX_SCALE + \\\" int[]base=\\\" + Unsafe.ARRAY_INT_BASE_OFFSET); } }\");\n\n    public static void main(String[] args) throws Exception {\n        Path dir = Files.createTempDirectory(\"layout\");\n        Files.writeString(dir.resolve(\"Probe.java\"), PROBE);\n        String exp = \"--add-exports=java.base/jdk.internal.misc=ALL-UNNAMED\";\n        javax.tools.ToolProvider.getSystemJavaCompiler().run(null, null, null,\n            exp, \"-d\", dir.toString(), dir.resolve(\"Probe.java\").toString());\n        String java = Path.of(System.getProperty(\"java.home\"), \"bin\", \"java\").toString();\n        for (String opt : new String[]{\"-Xmx1g\", \"-XX:+UseCompactObjectHeaders\", \"-XX:-UseCompressedOops\"}) {\n            Process p = new ProcessBuilder(java, opt, exp, \"-cp\", dir.toString(), \"Probe\")\n                .directory(dir.toFile()).redirectError(ProcessBuilder.Redirect.DISCARD).start();\n            String out = new String(p.getInputStream().readAllBytes());\n            if (p.waitFor() != 0) throw new IllegalStateException(opt);\n            System.out.println(opt + \" -> \" + out);\n        }\n        // → -Xmx1g -> a@16 b@12 c@24 r@28 ref=4 int[]base=16\n        // → -XX:+UseCompactObjectHeaders -> a@8 b@16 c@20 r@24 ref=4 int[]base=12\n        // → -XX:-UseCompressedOops -> a@16 b@12 c@24 r@32 ref=8 int[]base=16\n    }\n}\n~~~\n- 해석: 기본은 int b가 헤더 뒤 틈(12)을 채워 32B, COH는 long이 바로 8에 와서 28 → 32B, 압축 OOP 해제는 참조 8B라 40B.\n## 5. 할당 경로와 크기 산정\n- 할당: TLAB 안 bump-the-pointer → TLAB 교체 → 공유 Eden(CAS) → 큰 객체는 올드/humongous 직행.\n- 산정 예: HashMap 1천만 항목(Long→Long). Node(hash, key, value, next) 32B + Long 24B×2 = 80B, 테이블 2²⁴칸×4B = 64MiB → 약 0.86GB. COH면 24+16×2 = 56B로 약 30% 감소, 압축 OOP 해제면 40+24×2 = 88B에 테이블 128MiB. 원시 데이터(16B/항목) 대비 5배 이상 — 큰 컬렉션은 원시형 배열·전용 맵을 검토합니다.\n## 6. 실무 연결·최신 동향\n- 쿠버네티스: 컨테이너 한도 = 힙 + 비힙. 힙만 보고 한도를 잡으면 OOMKilled(Java 예외가 아닌 커널 종료). NMT로 비힙을 실측합니다.\n- 메타스페이스 누수: 핫 리로드·동적 프록시가 클래스 로더를 놓지 못하는 경우. MaxMetaspaceSize로 조기에 드러냅니다.\n- 동향: COH는 JDK 25에서 제품 기능, JDK 27(JEP 534)에서 기본값이 되어 같은 힙에 더 많은 객체가 들어갑니다. 헤더 비트에 의존하는 도구·에이전트는 호환성을 확인합니다.\n> 기술사 포인트: \"객체 크기 = 헤더(12B 또는 COH 8B) + 필드 + 8B 정렬 패딩\"을 공식처럼 쓰고, 압축 OOP 32GB 경계와 COH(JEP 450→519→534) 단계를 비교표로 제시한 뒤 컨테이너 메모리 산정(힙+비힙)으로 실무와 연결하세요.",
 "sum": "HotSpot 객체는 헤더(마크 워드+압축 클래스 포인터 12B, 배열은 16B)·필드·8바이트 정렬 패딩으로 구성되고, JVM은 정렬과 틈 채우기를 위해 필드를 재배치합니다. 압축 OOP는 32GiB까지 참조를 4B로 줄이며, Compact Object Headers는 JEP 450(24) 실험 → 519(25) 제품 → 534(27) 기본값으로 헤더를 8B로 줄입니다. 운영에서는 힙 외에 메타스페이스·스택·코드 캐시·오프힙까지 합쳐 컨테이너 메모리를 산정해야 합니다.",
 "essay": {
  "q": "JVM 객체 메모리 레이아웃에 대하여 가. 객체 헤더 구조와 압축 OOP 나. Compact Object Headers의 원리와 도입 단계 다. 대용량 컬렉션의 힙 산정과 컨테이너 환경 메모리 설계 방안을 설명하시오.",
  "intro": "같은 데이터라도 객체 헤더·참조 크기·정렬 패딩에 따라 힙 사용량이 수십 % 달라지므로, 레이아웃 이해는 용량 산정과 비용의 출발점이다.",
  "body": [
   "헤더 구조: 마크 워드(hash·age·락 태그) + 클래스 워드(압축 시 4B), 배열 길이 필드, 8B 정렬과 필드 재배치(큰 필드 우선·틈 채우기)",
   "압축 OOP: 32비트 값 << 3 + base, 32GiB 경계와 ObjectAlignmentInBytes, 경계를 넘을 때의 역효과",
   "Compact Object Headers: 클래스 포인터를 마크 워드에 통합(22비트 클래스, 31비트 hash) → 8B, JEP 450(24)·519(25)·534(27), SPECjbb2015 힙 약 22% 감소 보고",
   "힙 산정: HashMap Node 32B + 박싱 Long 24B×2 + 테이블, COH·원시형 컬렉션으로 절감",
   "컨테이너 설계: 힙 + 메타스페이스 + 스택 + 코드 캐시 + 오프힙, MaxRAMPercentage, NMT 실측, OOMKilled 대응"
  ],
  "concl": "레이아웃 지식은 \"힙을 얼마로 잡을까\"를 추측이 아닌 계산으로 바꾸며, JDK 25 이상에서는 COH 적용과 32GB 경계 회피를 용량 계획의 기본 점검 항목으로 둔다는 것이 본인의 견해다.",
  "kw": [
   "마크 워드",
   "압축 OOP",
   "32GB",
   "Compact Object Headers",
   "JEP 519",
   "패딩",
   "TLAB",
   "메타스페이스",
   "NMT"
  ]
 },
 "rel": [
  "jv-jvm-arch",
  "jv-gc-basics",
  "jv-gc-tuning"
 ]
},
{
 "id": "jv-gc-basics",
 "s": "jv",
 "area": "메모리·GC",
 "title": "가비지 컬렉션 원리",
 "kw": [
  "GC 루트·도달 가능성",
  "참조 카운팅 vs 추적 GC",
  "약한 세대 가설·승격",
  "Mark-Sweep·Mark-Compact·Copying",
  "카드 테이블·기억 집합",
  "쓰기 장벽",
  "삼색 마킹·SATB",
  "STW·세이프포인트"
 ],
 "cues": [
  [
   "GC 루트에는 무엇이 있고, \"살아 있는 객체\"는 어떻게 판정하나?",
   "GC 루트는 ① 스레드 스택의 지역 변수·피연산자 ② 클래스의 정적 필드 ③ JNI 참조 ④ 동기화 모니터로 잡힌 객체 등입니다. 루트에서 참조를 따라 도달 가능한(reachable) 객체만 살아 있고 나머지는 쓰레기입니다. 즉 \"아직 쓸 것인가\"가 아니라 \"도달 가능한가\"로 판단하므로, 쓰지 않는데 컬렉션에 남아 있는 객체(논리적 누수)는 GC가 회수하지 못합니다."
  ],
  [
   "참조 카운팅과 추적(tracing) GC를 비교하면?",
   "참조 카운팅은 참조 수가 0이 되는 즉시 회수해 정지가 짧지만, ① 순환 참조를 회수하지 못하고 ② 참조 대입마다 카운트 갱신(멀티스레드에선 원자 연산) 비용이 듭니다(CPython은 보조 순환 GC를 둠). 추적 GC는 루트에서 도달성을 계산해 순환도 회수하고 대입 비용이 적지만, 수집 시점이 늦고 정지·동시성 처리가 필요합니다. HotSpot의 모든 컬렉터는 추적 방식입니다."
  ],
  [
   "약한 세대 가설과 영/올드 세대 구조, 승격 조건은?",
   "대부분의 객체는 금방 죽고, 오래된 객체가 젊은 객체를 참조하는 경우는 드물다는 가설입니다. 그래서 Eden + 생존자 공간 2개(S0·S1)의 영 세대를 자주·빠르게 복사 수집(마이너 GC)하고, 살아남을 때마다 age를 1씩 올려 MaxTenuringThreshold(기본 최대 15)에 이르거나 생존자 공간이 넘치면 올드 세대로 승격합니다. 올드는 드물게 Mark-Compact나 동시 마킹으로 수집합니다."
  ],
  [
   "Mark-Sweep, Mark-Compact, Copying 알고리즘을 비교하면?",
   "Mark-Sweep: 표시 후 해제, 이동이 없어 빠르지만 단편화와 free-list 할당 비용이 생김. Mark-Compact: 산 객체를 한쪽으로 밀어 단편화가 없고 bump-the-pointer 할당이 가능하지만 이동·참조 갱신 비용이 큼. Copying: 산 객체만 다른 공간으로 복사해 비용이 생존 객체 수에 비례(영 세대에 적합)하나 공간이 2배 필요. 그래서 영 세대는 Copying, 올드는 Mark-Compact를 주로 씁니다."
  ],
  [
   "카드 테이블·기억 집합과 쓰기 장벽이 왜 필요한가?",
   "마이너 GC는 영 세대만 보려 하지만, 올드 객체가 영 객체를 참조하면 그것도 루트로 봐야 합니다. 올드 전체를 훑지 않으려고 힙을 512B 카드로 나눈 카드 테이블에 \"이 카드에 세대 간 참조가 생겼을 수 있음\"을 표시하고, 그 표시를 참조 대입 시마다 실행되는 쓰기 장벽(write barrier)이 합니다. G1은 리전마다 기억 집합(remembered set)으로 \"누가 나를 가리키나\"를 관리합니다."
  ],
  [
   "삼색 마킹에서 동시 마킹 중 객체가 유실되는 조건과 해결책은?",
   "흰색(미방문)·회색(방문, 자식 미처리)·검은색(완료)으로 표시할 때, 애플리케이션이 ① 검은 객체에 흰 객체 참조를 새로 쓰고 ② 그 흰 객체로 가는 모든 회색 경로를 지우면 흰 객체가 산 채로 회수됩니다. 해결은 ①을 막는 증분 갱신(incremental update, CMS) 또는 ②를 막는 SATB(snapshot-at-the-beginning, 지워지기 전 값을 기록 — G1·Shenandoah)입니다. 마킹 시작·종료 같은 짧은 구간은 여전히 세이프포인트에서 STW로 처리합니다."
  ]
 ],
 "notes": "## 1. 개념\n- GC는 **도달할 수 없는 객체의 메모리를 자동 회수**하는 런타임 기능입니다. 판단 기준은 \"참조 그래프에서 루트로부터 도달 가능한가\"입니다.\n- 평가 축은 세 가지이고 동시에 모두 최적화할 수 없습니다: **처리량**(GC에 쓰지 않은 CPU 비율), **지연**(정지 시간), **메모리 사용량**(헤드룸). 컬렉터 선택은 이 삼각형의 어느 꼭짓점을 양보할지 정하는 일입니다.\n## 2. 도달 가능성과 회수 방식\n| 구분 | 참조 카운팅 | 추적 GC |\n|---|---|---|\n| 판정 | 참조 수 = 0 | 루트에서 도달 불가 |\n| 순환 참조 | 회수 못 함(보조 알고리즘 필요) | 회수 |\n| 비용 위치 | 대입마다(원자 증감) | 수집 시점에 몰림 |\n| 정지 | 짧고 분산(연쇄 해제 시 길어짐) | STW 또는 동시 수집 설계 필요 |\n| 사례 | CPython, Swift ARC | HotSpot 전 컬렉터, Go, .NET |\n\n~~~java\n// Java 25 -XX:+UseSerialGC -Xmx64m\nimport java.lang.ref.*;\n\npublic class Main {\n    static class Node { Node next; byte[] payload = new byte[1024]; }\n    static Node root;                                   // GC 루트: 정적 필드\n\n    static boolean collected(WeakReference<?> w, ReferenceQueue<?> q) throws InterruptedException {\n        for (int i = 0; i < 5 && w.get() != null; i++) System.gc();  // Serial에서 System.gc() = 전체 GC\n        return w.get() == null && q.remove(1000) == w;\n    }\n\n    public static void main(String[] args) throws Exception {\n        ReferenceQueue<Node> q = new ReferenceQueue<>();\n        Node a = new Node(), b = new Node();\n        a.next = b; b.next = a;                         // 순환: 참조 카운트라면 둘 다 1\n        WeakReference<Node> wa = new WeakReference<>(a, q);\n        a = null; b = null;                             // 루트에서 끊김\n        System.out.println(\"cycle collected: \" + collected(wa, q));   // → cycle collected: true\n\n        root = new Node(); root.next = new Node();\n        WeakReference<Node> wr = new WeakReference<>(root.next, q);\n        System.gc();\n        System.out.println(\"reachable kept: \" + (wr.get() != null));  // → reachable kept: true\n        root = null;\n        System.out.println(\"after unlink: \" + collected(wr, q));      // → after unlink: true\n    }\n}\n~~~\n## 3. 기본 알고리즘\n| 알고리즘 | 장점 | 단점 | 주 사용처 |\n|---|---|---|---|\n| Mark-Sweep | 이동 없음, 단순 | 단편화, free-list 할당 | CMS(제거됨) 올드 |\n| Mark-Compact | 단편화 없음, 빠른 할당 | 이동·참조 갱신 비용 | Serial·Parallel 올드, 전체 GC |\n| Copying | 비용 ∝ 생존 객체 수 | 공간 2배 필요 | 영 세대(Eden→Survivor) |\n## 4. 세대별 수집\n- 약한 세대 가설 → 영(Eden, S0, S1) / 올드. 마이너 GC에서 살아남을 때마다 age+1, 임계값(MaxTenuringThreshold) 도달 또는 생존자 공간 부족 시 **승격**. 너무 이른 승격(premature promotion)은 올드를 빨리 채워 전체 GC를 부릅니다.\n- **카드 테이블**(512B 카드) + **쓰기 장벽**: 올드→영 참조를 기록해 마이너 GC가 올드 전체를 훑지 않게 합니다. G1은 리전별 **기억 집합**.\n\n~~~java\n// Java 25 -XX:+UseSerialGC -Xms64m -Xmx64m -Xmn16m -XX:MaxTenuringThreshold=1\nimport java.lang.management.*;\nimport java.util.*;\n\npublic class Main {\n    static long gcs(String n) {\n        return ManagementFactory.getGarbageCollectorMXBeans().stream()\n            .filter(g -> g.getName().equals(n)).findFirst().orElseThrow().getCollectionCount();\n    }\n    static long old() {\n        return ManagementFactory.getMemoryPoolMXBeans().stream()\n            .filter(p -> p.getName().equals(\"Tenured Gen\")).findFirst().orElseThrow().getUsage().getUsed();\n    }\n    static Object sink;\n    public static void main(String[] args) {\n        long y0 = gcs(\"Copy\"), f0 = gcs(\"MarkSweepCompact\"), o0 = old();\n        List<byte[]> longLived = new ArrayList<>();\n        for (int i = 0; i < 4_000; i++) longLived.add(new byte[1024]);  // 약 4MB 장수 객체\n        for (int i = 0; i < 400_000; i++) sink = new byte[256];        // 약 100MB 단명 객체\n        System.out.println(\"minor GC ran: \" + (gcs(\"Copy\") > y0) + \", full GC: \" + (gcs(\"MarkSweepCompact\") - f0));\n        // → minor GC ran: true, full GC: 0\n        System.out.println(\"promoted >= 4MB: \" + (old() - o0 >= 4_000L * 1024) + \", kept \" + longLived.size());\n        // → promoted >= 4MB: true, kept 4000\n    }\n}\n~~~\n- 100MB를 할당했지만 전체 GC는 0회: 단명 객체는 마이너 GC가 복사 대상에서 빼고 지나가며, 장수 객체만 올드로 승격됐습니다.\n## 5. 동시 마킹: 삼색 추상화\n- 흰(미방문)·회(방문, 자식 미처리)·검(완료). 유실 조건 = 검→흰 참조 추가 AND 회→흰 경로 모두 삭제. 증분 갱신은 전자를, **SATB**는 후자를 막습니다.\n\n~~~python\ndef mark(heap, barrier):\n    color = {o: 'W' for o in heap}; color['R'] = 'G'; gray = ['R']; step = 0\n    while gray:\n        o = gray.pop(0)                                  # R → A → B 순서\n        for c in heap[o]:\n            if color[c] == 'W': color[c] = 'G'; gray.append(c)\n        color[o] = 'B'; step += 1\n        if step == 2:                                    # A까지 끝낸 시점에 애플리케이션이 개입\n            heap['A'].append('C')                        # ① 검은 A → 흰 C\n            old = heap['B'].pop()                        # ② 회색 B → C 삭제\n            if barrier == 'SATB' and color[old] == 'W':  # 지워지기 전 값을 회색으로\n                color[old] = 'G'; gray.append(old)\n    return color['C']\n\nfor barrier in (None, 'SATB'):\n    heap = {'R': ['A', 'B'], 'A': [], 'B': ['C'], 'C': []}\n    print(barrier, '-> C =', mark(heap, barrier), '(A가 참조 중)')\n# None -> C = W (A가 참조 중)   ← 살아 있는데 흰색: 회수되면 댕글링 참조\n# SATB -> C = B (A가 참조 중)\n~~~\n## 6. STW와 세이프포인트\n- 루트 스캔·마킹 경계는 모든 애플리케이션 스레드를 **세이프포인트**(참조 위치가 알려진 지점: 메서드 반환, 루프 백엣지 폴링)에 세운 뒤 수행합니다. 긴 카운티드 루프가 폴링 없이 컴파일되면 \"세이프포인트 도달 지연(TTSP)\"이 정지 시간을 늘립니다.\n## 7. 실무 연결\n- 논리적 누수(정적 Map 캐시·리스너 미해제·ThreadLocal)는 도달 가능하므로 GC가 못 치웁니다. 힙 덤프의 GC 루트 경로로 찾습니다.\n- 정지 시간 SLO가 있는 서비스는 처리량보다 지연 꼭짓점을 택하고, 비용은 CPU·헤드룸으로 냅니다(컬렉터 비교는 다음 주제).\n> 기술사 포인트: \"도달 가능성 → 알고리즘 3종 비교표 → 세대 가설과 카드 테이블 → 삼색 마킹과 장벽\"의 순서로 쓰고, 처리량·지연·메모리 트레이드오프 삼각형으로 견해를 맺으세요.",
 "sum": "JVM GC는 루트에서 도달 가능한 객체만 살리는 추적 방식으로 순환 참조도 회수하며, Mark-Sweep·Mark-Compact·Copying을 세대 가설에 맞춰 영(복사)·올드(압축/동시 마킹)에 나눠 씁니다. 세대 간 참조는 카드 테이블·기억 집합과 쓰기 장벽으로, 동시 마킹의 객체 유실은 SATB나 증분 갱신 장벽으로 막습니다. 설계는 처리량·지연·메모리 중 무엇을 양보할지의 선택입니다.",
 "essay": {
  "q": "가비지 컬렉션에 대하여 가. 참조 카운팅과 추적 GC 비교 나. 세대별 수집과 카드 테이블·쓰기 장벽 다. 삼색 마킹 기반 동시 수집의 문제와 해결 방안을 설명하시오.",
  "intro": "GC는 메모리 안전성을 주는 대신 CPU·정지 시간·헤드룸을 비용으로 요구하며, 그 비용 구조는 회수 판정 방식과 세대·동시성 설계에서 결정된다.",
  "body": [
   "판정 방식 비교: 참조 카운팅(즉시 회수, 순환 불가, 대입 비용) vs 추적(GC 루트, 순환 회수, 수집 시점 집중)",
   "알고리즘 3종: Mark-Sweep·Mark-Compact·Copying의 단편화·이동 비용·공간 비교",
   "세대별 수집: 약한 세대 가설, Eden·Survivor·승격(age, MaxTenuringThreshold), 카드 테이블과 쓰기 장벽, G1 기억 집합",
   "동시 마킹: 삼색 불변식, 유실 조건 2가지, 증분 갱신 vs SATB, STW·세이프포인트·TTSP"
  ],
  "concl": "GC 원리는 \"어느 비용을 어디로 옮길 것인가\"의 문제이며, 서비스 SLO에 맞춰 지연·처리량·메모리 중 양보할 축을 먼저 정하는 것이 컬렉터 선택보다 앞서야 한다는 것이 본인의 견해다.",
  "kw": [
   "GC 루트",
   "도달 가능성",
   "참조 카운팅",
   "세대 가설",
   "Copying",
   "Mark-Compact",
   "카드 테이블",
   "쓰기 장벽",
   "SATB"
  ]
 },
 "rel": [
  "jv-memory-layout",
  "jv-gc-collectors",
  "jv-gc-tuning"
 ]
},
{
 "id": "jv-gc-collectors",
 "s": "jv",
 "area": "메모리·GC",
 "title": "GC 종류 비교: G1·ZGC·Shenandoah",
 "kw": [
  "Serial·Parallel",
  "G1 리전·혼합 수집",
  "MaxGCPauseMillis",
  "ZGC 컬러 포인터·로드 장벽",
  "세대형 ZGC(JEP 439·474·490)",
  "세대형 Shenandoah(JEP 521)",
  "Epsilon",
  "G1 기본값 확대(JEP 523)"
 ],
 "cues": [
  [
   "HotSpot 컬렉터 6종(Serial·Parallel·G1·ZGC·Shenandoah·Epsilon)의 목표를 한 줄씩?",
   "Serial: 단일 스레드 STW, 작은 힙·단일 CPU용. Parallel: 다중 스레드 STW, 처리량 최대(배치). G1: 리전 기반 세대형, 목표 정지 시간(기본 200ms) 안에서 처리량 균형, JDK 9부터 기본(JEP 248). ZGC: 동시 압축, 힙 크기와 무관한 밀리초 미만 정지 목표. Shenandoah: Brooks 포인터→로드 장벽 기반 동시 압축, 저지연. Epsilon: 할당만 하고 회수하지 않음(성능 시험·초단기 작업, 실험 옵션)."
  ],
  [
   "G1의 동작 원리(리전, 영/혼합 수집, 목표 정지 시간)를 설명하면?",
   "힙을 같은 크기 리전(최대 힙/2048을 2의 거듭제곱으로, 최소 1MB)으로 나누고 리전마다 Eden·Survivor·Old·Humongous 역할을 동적으로 줍니다. 영 수집은 STW 복사, 올드 점유가 IHOP를 넘으면 동시 마킹(SATB)을 하고 이후 혼합 수집에서 쓰레기가 많은 올드 리전부터(Garbage-First) 골라 MaxGCPauseMillis 안에 들어올 만큼만 회수합니다. 리전 절반 이상 객체는 humongous로 연속 리전에 할당됩니다."
  ],
  [
   "ZGC의 컬러 포인터와 로드 장벽은 무엇이고 세대형 ZGC는 어떻게 도입됐나?",
   "참조 포인터의 일부 비트에 마킹·재배치 상태(색)를 담고, 참조를 힙에서 읽을 때마다 로드 장벽이 색을 검사해 옮겨진 객체면 새 주소로 고쳐(self-healing) 돌려줍니다. 그래서 객체 이동을 애플리케이션과 동시에 할 수 있고 STW는 루트 처리 정도만 남습니다. 세대형 ZGC는 JEP 439(JDK 21)로 추가, JEP 474(JDK 23)로 기본 모드, JEP 490(JDK 24)으로 비세대 모드가 제거됐습니다."
  ],
  [
   "Shenandoah와 ZGC의 차이, 세대형 Shenandoah의 현재 상태는?",
   "둘 다 동시 마킹·동시 압축 저지연 컬렉터이지만, Shenandoah는 Red Hat 주도로 객체 전달(forwarding) 정보를 쓰는 로드 참조 장벽을 쓰고 컬러 포인터를 쓰지 않아 압축 OOP와도 동작합니다. ZGC는 Oracle 주도, 64비트 컬러 포인터 기반이라 압축 OOP를 쓰지 않습니다. 세대형 Shenandoah는 JEP 404(JDK 24) 실험 → JEP 521(JDK 25) 제품 기능이 됐고 -XX:ShenandoahGCMode=generational로 켜며 기본 모드는 여전히 단일 세대입니다. Oracle JDK 빌드에는 Shenandoah가 포함되지 않습니다."
  ],
  [
   "JVM은 기본 GC를 어떻게 고르며 컨테이너에서 어떤 함정이 있나? JDK 27의 변화는?",
   "JDK 25까지는 서버급 기계(CPU 2개 이상이고 메모리 약 1.8GB 이상)이면 G1, 아니면 Serial을 고릅니다. 쿠버네티스에서 CPU limit 1(1000m) 이하인 파드는 JVM이 CPU 1개로 인식해 Serial이 선택되고, 힙이 커지면 긴 전체 GC 정지가 납니다(이 환경에서 -XX:ActiveProcessorCount=1로 재현). JDK 27의 JEP 523은 환경과 무관하게 항상 G1을 기본으로 바꿨습니다."
  ],
  [
   "워크로드별 GC 선택 기준을 제시하면?",
   "① 배치·ETL 등 처리량 우선, 정지 허용: Parallel ② 일반 웹/API(힙 수 GB~수십 GB, 정지 수십~수백 ms 허용): G1 ③ 꼬리 지연 SLO가 엄격(p99.9 수 ms)하거나 힙이 매우 큼: 세대형 ZGC 또는 세대형 Shenandoah — 대신 CPU·메모리 헤드룸을 더 씀 ④ 아주 작은 힙·CPU 1개 도구: Serial ⑤ 할당 압력 측정·수명 짧은 작업: Epsilon. 최종 결정은 GC 로그·JFR로 정지 분포와 CPU를 실측해서 합니다."
  ]
 ],
 "notes": "## 1. 개념\n- 컬렉터의 차이는 **무엇을 멈추고(STW) 무엇을 동시에 하는가**, 그 대가로 어떤 장벽 비용과 헤드룸을 쓰는가입니다(원리는 GC 원리 노트).\n## 2. 비교표\n| 컬렉터 | 구조 | 영/올드 방식 | 정지 특성 | 적합 |\n|---|---|---|---|---|\n| Serial | 연속 세대 | 복사 / Mark-Compact, 단일 스레드 | 힙에 비례 | 작은 힙, CPU 1개 |\n| Parallel | 연속 세대 | 복사 / Mark-Compact, 다중 스레드 | 힙에 비례, 처리량 최고 | 배치 |\n| G1 | 리전 세대형 | 복사 / 동시 마킹 + 혼합 수집 | 목표 정지(기본 200ms) | 범용(기본값) |\n| ZGC | 리전, 세대형(JDK 23~ 기본) | 동시 마킹·동시 재배치 | 밀리초 미만 목표, 힙 무관 | 큰 힙·꼬리 지연 |\n| Shenandoah | 리전, 세대형 선택(JDK 25 제품) | 동시 마킹·동시 압축 | 밀리초 수준 | 저지연(OpenJDK 배포판) |\n| Epsilon | 회수 없음 | — | 없음(힙 다 차면 OOM) | 측정·초단기 작업 |\n- 연혁: G1 기본값 JDK 9(JEP 248), CMS 제거 JDK 14(JEP 363), ZGC·Shenandoah 제품화 JDK 15(JEP 377·379), 세대형 ZGC JEP 439(21)→474 기본(23)→490 비세대 제거(24), 세대형 Shenandoah JEP 404 실험(24)→521 제품(25), G1 동기화 감소로 처리량 개선 JEP 522(26), 모든 환경에서 G1 기본 JEP 523(27).\n## 3. 내부 구조 요점\n~~~text\nG1:  [E][E][S][O][O][H][H][ ][O][E] ...  리전 = 최대 힙/2048 (2의 거듭제곱, ≥1MB)\n     영 수집(STW 복사) → IHOP 초과 → 동시 마킹(SATB) → 혼합 수집(쓰레기 많은 올드 리전부터)\nZGC: 참조 읽기 ─▶ 로드 장벽: 색 비트 검사 ─(옮겨짐)─▶ 새 주소로 고쳐 쓰기(self-healing)\n     STW는 마킹 시작·끝, 재배치 시작의 짧은 구간뿐\n~~~\n\n~~~java\nimport java.nio.file.*;\nimport java.util.*;\n\npublic class Main {\n    static final String PROBE = String.join(\"\\n\",\n        \"import java.lang.management.*; import java.util.*;\",\n        \"public class Probe { public static void main(String[] a) {\",\n        \"  var hs = ManagementFactory.getPlatformMXBean(com.sun.management.HotSpotDiagnosticMXBean.class);\",\n        \"  var names = new TreeSet<String>();\",\n        \"  for (var g : ManagementFactory.getGarbageCollectorMXBeans()) names.add(g.getName());\",\n        \"  long r = Long.parseLong(hs.getVMOption(\\\"G1HeapRegionSize\\\").getValue()) >> 20;\",\n        \"  System.out.print(names + (r > 0 ? \\\" region=\\\" + r + \\\"MB\\\" : \\\"\\\")); } }\");\n\n    public static void main(String[] args) throws Exception {\n        Path dir = Files.createTempDirectory(\"gc\");\n        Files.writeString(dir.resolve(\"Probe.java\"), PROBE);\n        javax.tools.ToolProvider.getSystemJavaCompiler().run(null, null, null,\n            \"-d\", dir.toString(), dir.resolve(\"Probe.java\").toString());\n        String java = Path.of(System.getProperty(\"java.home\"), \"bin\", \"java\").toString();\n        String[] configs = {\n            \"-XX:+UseSerialGC\", \"-XX:+UseParallelGC\", \"-XX:+UseZGC\",\n            \"-XX:+UseShenandoahGC -XX:ShenandoahGCMode=generational\",\n            \"-XX:+UnlockExperimentalVMOptions -XX:+UseEpsilonGC\",\n            \"-XX:+UseG1GC -Xmx16g\", \"-XX:ActiveProcessorCount=1\",\n        };\n        for (String c : configs) {\n            List<String> cmd = new ArrayList<>(List.of(java, \"-Xmx256m\"));\n            cmd.addAll(List.of(c.split(\" \")));\n            cmd.addAll(List.of(\"-cp\", dir.toString(), \"Probe\"));\n            Process p = new ProcessBuilder(cmd).directory(dir.toFile())\n                .redirectError(ProcessBuilder.Redirect.DISCARD).start();\n            String out = new String(p.getInputStream().readAllBytes());\n            if (p.waitFor() != 0) throw new IllegalStateException(c);\n            System.out.println(c.replace(\"-XX:+UnlockExperimentalVMOptions \", \"\") + \" -> \" + out);\n        }\n        // → -XX:+UseSerialGC -> [Copy, MarkSweepCompact]\n        // → -XX:+UseParallelGC -> [PS MarkSweep, PS Scavenge]\n        // → -XX:+UseZGC -> [ZGC Major Cycles, ZGC Major Pauses, ZGC Minor Cycles, ZGC Minor Pauses]\n        // → -XX:+UseShenandoahGC -XX:ShenandoahGCMode=generational -> [Shenandoah Cycles, Shenandoah Pauses]\n        // → -XX:+UseEpsilonGC -> [Epsilon Heap]\n        // → -XX:+UseG1GC -Xmx16g -> [G1 Concurrent GC, G1 Old Generation, G1 Young Generation] region=8MB\n        // → -XX:ActiveProcessorCount=1 -> [Copy, MarkSweepCompact]\n    }\n}\n~~~\n- G1 리전 = 16g/2048 = 8MB. 마지막 줄이 함정: CPU가 1개로 보이면 JDK 25는 Serial을 고릅니다(쿠버네티스 CPU limit 1000m 이하 파드).\n- ZGC MXBean은 \"Cycles\"(동시 사이클)와 \"Pauses\"(STW)로 나뉩니다. Cycles 시간을 정지 시간으로 오해하지 마세요.\n\n~~~java\n// Java 25 -XX:+UseZGC -Xmx128m\nimport java.lang.management.*;\n\npublic class Main {\n    static Object sink;\n    static GarbageCollectorMXBean bean(String n) {\n        return ManagementFactory.getGarbageCollectorMXBeans().stream()\n            .filter(g -> g.getName().equals(n)).findFirst().orElseThrow();\n    }\n    public static void main(String[] args) {\n        for (int i = 0; i < 3_000_000; i++) sink = new byte[128];   // 약 450MB 단명 객체\n        var cycles = bean(\"ZGC Minor Cycles\"); var pauses = bean(\"ZGC Minor Pauses\");\n        System.out.println(\"minor cycles ran: \" + (cycles.getCollectionCount() > 0));   // → minor cycles ran: true\n        System.out.println(\"pauses >= 2 per cycle: \" + (pauses.getCollectionCount() >= 2 * cycles.getCollectionCount()));\n        // → pauses >= 2 per cycle: true\n        System.out.println(\"pause ms < cycle ms: \" + (pauses.getCollectionTime() < cycles.getCollectionTime()));\n        // → pause ms < cycle ms: true\n    }\n}\n~~~\n## 4. 선택 기준과 튜닝 첫 단추\n- G1: MaxGCPauseMillis(목표일 뿐 보장 아님)·힙 크기·IHOP부터. humongous가 잦으면 G1HeapRegionSize 조정.\n- ZGC: 동시 사이클 동안 할당을 받아낼 **헤드룸**이 핵심. 가상의 예로 할당률 500MB/s, 사이클 2초면 사이클 중 1GB가 새로 필요하므로 그만큼 여유 힙이 없으면 할당 정지(allocation stall)가 납니다.\n- 저지연의 대가: 장벽 비용과 동시 GC 스레드 CPU.\n## 5. 실무 연결·최신 동향\n- 쿠버네티스: GC를 명시하거나 CPU limit을 2 이상으로. JDK 27(JEP 523)부터는 항상 G1이지만 25 LTS에서는 여전히 유효한 함정입니다.\n- 마이그레이션: JDK 21→25 전환 시 -XX:+ZGenerational 같은 폐기 옵션은 경고나 기동 실패를 부르니 정리합니다.\n- 관측: GC 로그(-Xlog:gc*)·JFR·MXBean으로 정지 분포(p99)를 SLO와 비교합니다.\n> 기술사 포인트: 6종 비교표(구조·정지 특성·적합 워크로드)를 중심에 두고 G1 리전·혼합 수집, ZGC 컬러 포인터·로드 장벽을 그림으로 설명한 뒤, 컨테이너 기본 GC 함정과 JEP 523(JDK 27)으로 최신 동향을 마무리하세요.",
 "sum": "Serial·Parallel은 STW 중심(처리량), G1은 리전·혼합 수집으로 목표 정지 시간 내 균형(JDK 9부터 기본), ZGC·Shenandoah는 로드 장벽 기반 동시 압축으로 힙 크기와 무관한 저지연을, Epsilon은 회수 없이 측정용을 제공합니다. ZGC는 JDK 21 세대형 도입·23 기본·24 비세대 제거, Shenandoah는 JDK 25에서 세대형이 제품 기능이 됐습니다. JDK 25까지는 CPU 1개 환경에서 Serial이 기본이므로 컨테이너에서 GC를 명시해야 하고, JDK 27(JEP 523)부터는 항상 G1이 기본입니다.",
 "essay": {
  "q": "JVM 가비지 컬렉터에 대하여 가. Serial·Parallel·G1·ZGC·Shenandoah 비교 나. G1과 ZGC의 동작 원리 다. 쿠버네티스 환경에서의 GC 선택 기준과 고려사항을 설명하시오.",
  "intro": "컬렉터는 같은 애플리케이션의 처리량·꼬리 지연·메모리 비용을 바꾸는 운영 변수이며, 컨테이너 환경에서는 에르고노믹스가 의도와 다른 컬렉터를 고를 수 있다.",
  "body": [
   "비교표: 구조(연속 세대/리전), 영·올드 수집 방식, 정지 특성, 장벽 비용, 적합 워크로드, Epsilon 포함",
   "G1: 리전(최대 힙/2048), 영 수집, IHOP·SATB 동시 마킹, 혼합 수집, MaxGCPauseMillis, humongous",
   "ZGC: 컬러 포인터·로드 장벽·self-healing, 동시 재배치, 세대형(JEP 439→474→490), Shenandoah와 차이(JEP 521)",
   "쿠버네티스: CPU 1개 시 Serial 선택 함정(JDK 25), GC 명시·CPU request, 헤드룸과 할당 정지, MaxRAMPercentage",
   "관측과 최신 동향: GC 로그·JFR·MXBean(Cycles vs Pauses), JEP 522·523(G1 개선·기본값 확대)"
  ],
  "concl": "컬렉터 선택은 \"기본값 G1에서 출발해 정지 분포를 실측하고, SLO가 요구할 때만 CPU·헤드룸을 더 내고 ZGC로 간다\"는 데이터 기반 절차여야 하며, JDK 27 이전에는 컨테이너에서 GC를 반드시 명시해야 한다는 것이 본인의 견해다.",
  "kw": [
   "G1",
   "리전",
   "혼합 수집",
   "ZGC",
   "컬러 포인터",
   "로드 장벽",
   "Shenandoah",
   "JEP 523",
   "Serial"
  ]
 },
 "rel": [
  "jv-gc-basics",
  "jv-gc-tuning",
  "md-cloud-native"
 ]
}
);
