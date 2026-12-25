/* Java 코넬 노트 데이터 (jv4) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "jv-gc-tuning",
 "s": "jv",
 "area": "메모리·GC",
 "title": "GC 튜닝과 메모리 문제 해결",
 "kw": [
  "튜닝 절차(목표→측정→조정)",
  "MaxRAMPercentage",
  "컨테이너 인식",
  "-Xlog:gc",
  "OOM 유형",
  "메모리 누수",
  "참조 4종",
  "Cleaner"
 ],
 "cues": [
  [
   "GC 튜닝의 표준 절차를 단계별로 설명하면?",
   "① 목표 설정: 지연(p99 정지 시간)·처리량(GC 시간 비율)·풋프린트(메모리) 중 우선순위와 수치(SLO)를 정함 ② 측정: GC 로그(-Xlog:gc*), JFR, 힙·할당률 메트릭으로 기준선 확보 ③ 원인 분류: 할당률 과다, 승격 과다, 힙 부족, 누수 중 무엇인지 판단 ④ 한 번에 한 변수만 조정(힙 크기 → GC 선택 → 목표 정지 시간 순) ⑤ 재측정·부하 시험으로 회귀 확인. 플래그보다 할당을 줄이는 코드 수정이 먼저입니다."
  ],
  [
   "컨테이너에서 JVM 기본 힙 크기는 어떻게 정해지며, 무엇을 조심해야 하나?",
   "UseContainerSupport(JDK 10, 8u191 백포트)가 켜져 있어 cgroup 메모리 한도를 물리 메모리로 봅니다. 기본 최대 힙은 MaxRAMPercentage 25%로 1GiB 한도면 256MiB뿐이고, 아주 작은 한도에서는 MinRAMPercentage(50%)가 적용돼 128MiB 한도면 64MiB가 됩니다(이 환경 실측). 보통 MaxRAMPercentage를 50~75%로 올리되, 메타스페이스·스레드 스택·코드 캐시·직접 메모리 같은 비힙 영역 몫을 남겨야 OOMKilled를 피합니다."
  ],
  [
   "OutOfMemoryError 메시지 유형별 원인과 첫 조치는?",
   "① Java heap space: 힙 부족 또는 누수 → 힙 덤프 분석 ② GC overhead limit exceeded: GC에 시간 대부분을 쓰고 회수 거의 없음(Parallel GC) ③ Metaspace / Compressed class space: 클래스 로더 누수, 동적 프록시·리플렉션 과다 ④ Direct buffer memory: NIO 직접 버퍼 한도(MaxDirectMemorySize) 초과 ⑤ unable to create native thread: 스레드 수·ulimit·pids 한도 ⑥ Requested array size exceeds VM limit: 배열 길이 한계. 컨테이너가 프로세스를 죽인 OOMKilled(종료 코드 137)는 JVM 메시지 없이 끝나므로 비힙 사용량을 봐야 합니다."
  ],
  [
   "Java 메모리 누수의 대표 패턴과 탐지 방법은?",
   "GC가 있어도 \"도달 가능하지만 다시 쓰지 않는 객체\"가 쌓이면 누수입니다. 패턴: ① static 컬렉션·캐시에 넣고 지우지 않음 ② 리스너·콜백 등록 후 해제 누락 ③ ThreadLocal을 스레드 풀에서 remove하지 않음 ④ 클래스 로더 누수(재배포 시 메타스페이스 증가) ⑤ equals/hashCode가 잘못된 키. 탐지: GC 후 올드 세대 사용량이 계속 오르는지 확인 → jcmd GC.heap_dump 또는 -XX:+HeapDumpOnOutOfMemoryError → MAT 등에서 dominator tree·GC 루트 경로 분석, JFR OldObjectSample."
  ],
  [
   "강·소프트·약·팬텀 참조의 차이와 용도는?",
   "① 강한 참조: 일반 변수, 도달 가능하면 회수 안 됨 ② SoftReference: 메모리 압박 시 회수, OOM 던지기 전에 반드시 비워짐 보장 → 메모리 민감 캐시 ③ WeakReference: 다음 GC에서 회수 → WeakHashMap(키가 약함), 정규화 맵 ④ PhantomReference: get()이 항상 null, 회수 확정 후 ReferenceQueue로 통지 → 자원 정리(Cleaner의 기반). 강도 순서: 강 > 소프트 > 약 > 팬텀."
  ],
  [
   "finalize() 대신 Cleaner와 try-with-resources를 쓰는 이유는?",
   "finalize는 실행 시점·순서·실행 여부가 보장되지 않고, 객체 부활이 가능하며, 할당·회수 비용을 늘리고 예외를 삼킵니다. JEP 421(JDK 18)로 제거 예정 폐기(deprecated for removal) 상태입니다. 자원은 AutoCloseable + try-with-resources로 결정적으로 닫고, Cleaner(JDK 9, 팬텀 참조 기반)는 close를 잊었을 때의 안전망으로만 씁니다. 정리 동작이 대상 객체를 참조하면 영원히 회수되지 않는 점에 주의합니다."
  ]
 ],
 "notes": "## 1. 개념\n- **GC 튜닝**: 지연(latency)·처리량(throughput)·풋프린트(footprint) 중 우선 목표를 정하고 측정값으로 힙·GC 종류·목표를 조정하는 활동. 셋은 상충합니다(수집기 비교는 GC 종류 주제).\n- 원칙: 측정 없이 플래그 없다. 문제 대부분은 할당률·객체 수명·누수에서 옵니다.\n## 2. 튜닝 절차\n| 단계 | 할 일 | 도구 |\n|---|---|---|\n| ① 목표 | p99 정지 ≤ 200ms, GC 시간 ≤ 5% 등 수치화 | SLO |\n| ② 측정 | 할당률·승격률·정지 분포·GC 후 라이브 셋 | -Xlog:gc*, JFR |\n| ③ 진단 | 힙 부족·승격 과다·누수 구분 | 힙 덤프 |\n| ④ 조정 | 한 번에 하나: 힙 → GC 선택 → MaxGCPauseMillis | 부하 시험 |\n| ⑤ 검증 | 기준선 대비 회귀 확인 | APM |\n- 힙 출발점: GC 직후 라이브 셋의 3~4배(경험칙).\n## 3. 컨테이너 인식과 힙 산정\n- JDK 10부터 cgroup 한도 인식(UseContainerSupport). 기본 최대 힙 = 한도 × MaxRAMPercentage(25%). -XX:MaxRAM으로 한도를 흉내 낸 실측:\n\n~~~java\nimport java.util.*;\n\npublic class Main {\n    static long maxHeapMb(String... opts) throws Exception {\n        List<String> cmd = new ArrayList<>(List.of(System.getProperty(\"java.home\") + \"/bin/java\", \"-XX:+UseSerialGC\"));\n        cmd.addAll(List.of(opts)); cmd.addAll(List.of(\"-XX:+PrintFlagsFinal\", \"-version\"));\n        ProcessBuilder pb = new ProcessBuilder(cmd);\n        pb.environment().remove(\"JAVA_TOOL_OPTIONS\");\n        String out = new String(pb.start().getInputStream().readAllBytes());\n        for (String line : out.split(\"\\n\"))\n            if (line.contains(\" MaxHeapSize \")) return Long.parseLong(line.trim().split(\"\\\\s+\")[3]) >> 20;\n        throw new IllegalStateException();\n    }\n    public static void main(String[] args) throws Exception {\n        System.out.println(\"128m 한도 -> \" + maxHeapMb(\"-XX:MaxRAM=128m\") + \"MB\"); // → 128m 한도 -> 64MB\n        System.out.println(\"1g 한도   -> \" + maxHeapMb(\"-XX:MaxRAM=1g\") + \"MB\");   // → 1g 한도   -> 256MB\n        System.out.println(\"1g + 75%  -> \" + maxHeapMb(\"-XX:MaxRAM=1g\", \"-XX:MaxRAMPercentage=75\") + \"MB\"); // → 1g + 75%  -> 768MB\n    }\n}\n~~~\n- 128MB → 64MB: 작은 메모리는 MinRAMPercentage(50%) 적용.\n- 산정식: 한도 ≥ 힙 + 메타스페이스 + 코드 캐시 + 스레드 × 스택 + 직접 메모리 + 기타 네이티브. 가상의 예: 2048MiB, 비힙 828(160 + 240 + 200 + 128 + 100) → 힙 ≤ 1220MiB ≈ 59%, 70%면 OOMKilled(137) 위험.\n## 4. GC 로그 읽기(-Xlog:gc, JDK 9 통합 로깅)\n~~~text\n-Xlog:gc*:file=/var/log/gc.log:uptime,level,tags:filecount=5,filesize=20m\n[12.345s][info][gc] GC(41) Pause Young (Normal) (G1 Evacuation Pause) 412M->98M(1024M) 7.812ms\n                    번호   종류                원인                  전->후(전체)   정지 시간\n~~~\n- \"후\"(라이브 셋)가 계속 오르면 누수, Young이 잦으면 할당률, Pause Full이면 힙 부족 의심.\n## 5. OOM 유형 재현과 참조 4종\n~~~java\n// Java 25 -XX:+UseSerialGC -Xmx32m -XX:MaxDirectMemorySize=4m\nimport java.lang.ref.SoftReference;\nimport java.nio.ByteBuffer;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        SoftReference<byte[]> cache = new SoftReference<>(new byte[4 << 20]);\n        List<byte[]> hog = new ArrayList<>();\n        try { while (true) hog.add(new byte[1 << 20]); }\n        catch (OutOfMemoryError e) { hog = null; System.out.println(\"1) \" + e.getMessage() + \", soft cleared=\" + (cache.get() == null)); }\n        // → 1) Java heap space, soft cleared=true\n        try { int[] a = new int[Integer.MAX_VALUE]; }\n        catch (OutOfMemoryError e) { System.out.println(\"2) \" + e.getMessage()); } // → 2) Requested array size exceeds VM limit\n        List<ByteBuffer> bufs = new ArrayList<>();\n        try { while (true) bufs.add(ByteBuffer.allocateDirect(1 << 20)); }\n        catch (OutOfMemoryError e) { System.out.println(\"3) \" + e.getMessage()); }\n        // → 3) Cannot reserve 1048576 bytes of direct buffer memory (allocated: 4194304, limit: 4194304)\n    }\n}\n~~~\n- 소프트 참조는 OOM 전 비움이 명세로 보장됩니다. 메타스페이스 OOM은 주로 클래스 로더 누수(MaxMetaspaceSize 기본 무제한).\n\n| 참조 | 회수 시점 | 용도 |\n|---|---|---|\n| 강 | 도달 불가 시 | 일반 변수 |\n| 소프트 | 메모리 압박 시(OOM 전 보장) | 메모리 민감 캐시 |\n| 약 | 다음 GC | WeakHashMap |\n| 팬텀(get은 항상 null) | 회수 확정 후 큐 통지 | Cleaner, 자원 정리 |\n\n~~~java\n// Java 25 -XX:+UseSerialGC\nimport java.lang.ref.*;\nimport java.util.*;\nimport java.util.concurrent.*;\n\npublic class Main {\n    static final Map<Object, String> LEAKY = new HashMap<>();\n    public static void main(String[] args) throws Exception {\n        Map<Object, String> weak = new WeakHashMap<>();\n        for (int i = 0; i < 1000; i++) { LEAKY.put(new Object(), \"v\"); weak.put(new Object(), \"v\"); }\n        var q = new ReferenceQueue<Object>();\n        Object a = new Object(), b = new Object();\n        WeakReference<Object> wr = new WeakReference<>(a);\n        PhantomReference<Object> pr = new PhantomReference<>(b, q);\n        CountDownLatch cleaned = new CountDownLatch(1);\n        Cleaner.create().register(new Object(), cleaned::countDown);\n        a = null; b = null;\n        for (int i = 0; i < 20 && (weak.size() > 0 || wr.get() != null); i++) { System.gc(); Thread.sleep(10); }\n        System.out.println(\"HashMap=\" + LEAKY.size() + \" WeakHashMap=\" + weak.size()); // → HashMap=1000 WeakHashMap=0\n        System.out.println(\"weak cleared=\" + (wr.get() == null));                     // → weak cleared=true\n        System.out.println(\"phantom enqueued=\" + (q.remove(5000) == pr) + \" get=\" + pr.get()); // → phantom enqueued=true get=null\n        System.out.println(\"cleaner ran=\" + cleaned.await(5, TimeUnit.SECONDS));     // → cleaner ran=true\n    }\n}\n~~~\n## 6. 실무 연결·최신 동향\n- 운영 기본 세트: MaxRAMPercentage, HeapDumpOnOutOfMemoryError, ExitOnOutOfMemoryError, GC 로그 회전, JFR 상시 녹화.\n- 장애 사례: 1GiB 파드에 기본 25% 힙 → 잦은 GC, -Xmx = 한도 → OOMKilled. 비힙은 NMT(jcmd VM.native_memory)로 봅니다.\n- JDK 27은 G1을 모든 환경의 기본 GC로 바꿨습니다(JEP 523). 전에는 작은 환경에서 Serial이 선택될 수 있었으므로 작은 파드는 업그레이드 후 GC가 바뀔 수 있습니다.\n\n> 기술사 포인트: 절차도(목표→측정→진단→조정→검증), 파드 메모리 = 힙 + 비힙 산정식, OOM 유형표를 묶고 \"플래그보다 할당·누수 제거가 먼저\"라는 견해로 마무리.",
 "sum": "GC 튜닝은 지연·처리량·풋프린트 중 목표를 수치로 정하고 GC 로그·JFR로 측정한 뒤 한 번에 한 변수씩 조정하는 절차입니다. 컨테이너에서는 기본 힙이 한도의 25%(작은 한도는 50%)이므로 MaxRAMPercentage를 비힙 몫까지 계산해 정하고, OOM은 메시지 유형별로 힙·메타스페이스·직접 메모리·스레드를 구분해 힙 덤프와 참조 경로로 누수를 찾습니다.",
 "essay": {
  "q": "쿠버네티스에서 운영하는 Java 서비스의 메모리 문제에 대하여 가. GC 튜닝 절차와 측정 지표 나. 컨테이너 환경의 힙 크기 산정 방법과 OutOfMemoryError 유형별 원인 다. 메모리 누수 탐지 방법과 참조 유형(소프트·약·팬텀) 활용을 설명하시오.",
  "intro": "GC 튜닝은 플래그 조정이 아니라 지연·처리량·풋프린트 목표를 정하고 측정으로 원인을 좁히는 절차이며, 컨테이너에서는 힙과 비힙을 함께 산정해야 한다.",
  "body": [
   "튜닝 절차: 목표(p99 정지·GC 시간 비율) → 측정(GC 로그·JFR·할당률·라이브 셋) → 진단 → 한 변수씩 조정 → 회귀 검증",
   "힙 산정: UseContainerSupport, MaxRAMPercentage 기본 25%·소형 한도 MinRAMPercentage 50%, 파드 한도 = 힙 + 메타스페이스·스택·코드 캐시·직접 메모리, OOMKilled 137",
   "OOM 유형표: Java heap space, GC overhead, Metaspace, Direct buffer memory, native thread, 배열 한계와 각 조치",
   "누수 탐지: 올드 세대 GC 후 사용량 추세, HeapDumpOnOutOfMemoryError, dominator tree·GC 루트 경로, 패턴(static 캐시·리스너·ThreadLocal·클래스 로더)",
   "참조 4종: SoftReference 캐시(OOM 전 비움 보장), WeakHashMap, PhantomReference·Cleaner 안전망, finalize 폐기(JEP 421)"
  ],
  "concl": "플랫폼 팀은 MaxRAMPercentage·힙 덤프·GC 로그·JFR을 표준 베이스 이미지에 넣고, 튜닝보다 할당 감소와 누수 제거를 먼저 하도록 관측 체계를 갖추는 것이 바람직하다.",
  "kw": [
   "목표 설정",
   "GC 로그",
   "MaxRAMPercentage",
   "비힙",
   "OOMKilled",
   "Metaspace",
   "힙 덤프",
   "WeakHashMap",
   "Cleaner"
  ]
 },
 "rel": [
  "jv-gc-collectors",
  "jv-monitoring",
  "md-cloud-native"
 ]
},
{
 "id": "jv-thread-basics",
 "s": "jv",
 "area": "동시성 기초",
 "title": "스레드 기초와 생명주기",
 "kw": [
  "프로세스 vs 스레드",
  "Thread.State 6가지",
  "start vs run",
  "인터럽트 협력 모델",
  "데몬 스레드",
  "ThreadLocal 누수",
  "Thread.Builder",
  "플랫폼 스레드 비용"
 ],
 "cues": [
  [
   "프로세스와 스레드의 차이, 그리고 Java 플랫폼 스레드의 구현 방식은?",
   "프로세스는 독립된 주소 공간·자원을 가진 실행 단위이고, 스레드는 같은 프로세스 안에서 힙·메서드 영역을 공유하고 스택·PC 레지스터만 따로 갖는 실행 흐름입니다. 스레드는 생성·전환이 가볍지만 공유 메모리 때문에 동기화가 필요하고 장애 격리가 약합니다. HotSpot의 플랫폼 스레드는 OS 스레드와 1:1로 매핑되며 스케줄링은 OS가 합니다(가상 스레드는 M:N)."
  ],
  [
   "Thread를 만드는 방법들과 start()와 run()의 차이는?",
   "① Thread 상속 후 run 재정의 ② Runnable을 Thread에 전달(작업과 실행 분리, 권장) ③ Callable + ExecutorService(결과·예외를 Future로) ④ Thread.Builder(JDK 21: Thread.ofPlatform()/ofVirtual()로 이름·데몬·스택 지정). start()는 새 OS 스레드를 만들어 그 위에서 run을 호출하고, run()을 직접 부르면 현재 스레드에서 일반 메서드처럼 실행될 뿐입니다. 같은 Thread를 두 번 start하면 IllegalThreadStateException."
  ],
  [
   "Thread.State 6가지와 BLOCKED·WAITING·TIMED_WAITING의 차이는?",
   "NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, TERMINATED. BLOCKED는 synchronized 모니터 진입을 기다리는 상태, WAITING은 Object.wait()·join()·LockSupport.park()처럼 다른 스레드의 신호를 무기한 기다리는 상태, TIMED_WAITING은 sleep·wait(ms)·join(ms)처럼 시간 제한이 있는 대기입니다. RUNNABLE은 OS에서 실제로 실행 중이거나 소켓 I/O로 막혀 있어도 JVM 관점에서는 RUNNABLE로 보입니다."
  ],
  [
   "Java의 인터럽트가 \"협력 모델\"인 이유와 InterruptedException 처리 원칙은?",
   "interrupt()는 대상 스레드를 강제로 멈추지 않고 인터럽트 플래그만 세웁니다. sleep·wait·join 같은 차단 메서드는 플래그를 보고 InterruptedException을 던지면서 플래그를 지우고, 계산 루프는 isInterrupted()를 스스로 확인해야 합니다. 원칙: 예외를 삼키지 말고 ① 상위로 전파하거나 ② Thread.currentThread().interrupt()로 플래그를 복원합니다. 강제 종료 Thread.stop()은 락이 잡힌 상태로 불변식을 깨뜨려 폐기됐고 JDK 20부터 UnsupportedOperationException을 던집니다."
  ],
  [
   "데몬 스레드란 무엇이며 운영에서 주의할 점은?",
   "JVM은 데몬이 아닌 스레드가 모두 끝나면 종료하며, 남은 데몬 스레드는 finally 블록도 실행되지 않은 채 사라집니다. 데몬 여부는 생성한 스레드에서 상속되고 start 전에만 setDaemon으로 바꿀 수 있습니다(이후 IllegalThreadStateException). 가상 스레드는 항상 데몬입니다. 로그 플러시·파일 쓰기처럼 끝까지 완료돼야 하는 작업은 데몬에 맡기지 말고 종료 훅·정상 종료 절차로 처리합니다."
  ],
  [
   "ThreadLocal이 스레드 풀에서 누수와 정보 노출을 일으키는 원리와 대책은?",
   "값은 각 Thread의 ThreadLocalMap에 저장되고 키(ThreadLocal)는 약한 참조, 값은 강한 참조입니다. 풀 스레드는 재사용되므로 remove하지 않으면 ① 다음 요청이 이전 사용자 값을 보는 정보 노출 ② 값과 그 클래스 로더가 회수되지 않는 메모리·메타스페이스 누수가 생깁니다. 대책: try/finally에서 remove, 프레임워크 필터에서 정리, 불변 컨텍스트 전달에는 JDK 25에서 정식화된 ScopedValue(JEP 506)를 씁니다."
  ]
 ],
 "notes": "## 1. 개념\n- **스레드**: 프로세스 안의 실행 흐름. 힙·메서드 영역은 공유, JVM 스택·PC는 스레드별.\n| 구분 | 프로세스 | 스레드(플랫폼) |\n|---|---|---|\n| 메모리 | 독립 주소 공간 | 힙 공유, 스택만 별도 |\n| 생성·전환 | 무거움 | 가벼움 |\n| 통신 | IPC | 공유 변수 + 동기화 |\n| 장애 격리 | 강함 | 약함 |\n| Java 매핑 | JVM 1개 | OS 스레드와 1:1 |\n- 플랫폼 스레드 비용: 스택 예약(Linux x64 기본 1024KB), 커널 스케줄링, 전환. 수천 개 이상이면 풀 또는 가상 스레드(가상 스레드 주제).\n## 2. 생성 방식\n- Thread 상속 / Runnable / Callable + ExecutorService / Thread.Builder(JDK 21). start()만 새 스레드를 만들고 run() 직접 호출은 현재 스레드에서 실행.\n## 3. 생명주기: 6가지 상태\n~~~text\nNEW --start()--> RUNNABLE --run 종료--> TERMINATED\n                   |  ^\n                   |  +-- 복귀: 락 획득, notify/unpark, 시간 만료, interrupt\n                   +--> BLOCKED       : synchronized 진입 대기\n                   +--> WAITING       : wait(), join(), park()\n                   +--> TIMED_WAITING : sleep(ms), wait(ms), join(ms)\n~~~\n\n~~~java\npublic class Main {\n    static void await(Thread t, Thread.State s) { while (t.getState() != s) Thread.onSpinWait(); }\n    public static void main(String[] args) throws Exception {\n        Object lock = new Object();\n        Thread t = new Thread(() -> {\n            synchronized (lock) { }                                   // BLOCKED 지점\n            synchronized (lock) { try { lock.wait(); } catch (InterruptedException e) { } }\n            try { Thread.sleep(60_000); } catch (InterruptedException e) { }\n        }, \"worker\");\n        System.out.println(t.getState());                    // → NEW\n        System.out.println(Thread.currentThread().getState()); // → RUNNABLE\n        synchronized (lock) {\n            t.start();\n            await(t, Thread.State.BLOCKED);\n            System.out.println(t.getState());                // → BLOCKED\n        }\n        await(t, Thread.State.WAITING);\n        System.out.println(t.getState());                    // → WAITING\n        synchronized (lock) { lock.notify(); }\n        await(t, Thread.State.TIMED_WAITING);\n        System.out.println(t.getState());                    // → TIMED_WAITING\n        t.interrupt(); t.join();\n        System.out.println(t.getState());                    // → TERMINATED\n    }\n}\n~~~\n- jcmd Thread.print의 상태가 이 값입니다. BLOCKED가 많으면 락 경합, WAITING이 많으면 풀 고갈·신호 누락 의심.\n## 4. 인터럽트 협력 모델과 데몬 스레드\n~~~java\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        List<String> log = Collections.synchronizedList(new ArrayList<>());\n        Thread sleeper = Thread.ofPlatform().start(() -> {\n            try { Thread.sleep(60_000); }\n            catch (InterruptedException e) {\n                log.add(\"caught=\" + Thread.currentThread().isInterrupted()); // 예외와 함께 플래그 해제\n                Thread.currentThread().interrupt();                         // 복원\n                log.add(\"restored=\" + Thread.currentThread().isInterrupted());\n            }\n        });\n        while (sleeper.getState() != Thread.State.TIMED_WAITING) Thread.onSpinWait();\n        sleeper.interrupt(); sleeper.join();\n        Thread loop = Thread.ofPlatform().start(() -> {    // 계산 루프는 스스로 확인\n            while (!Thread.currentThread().isInterrupted()) Thread.onSpinWait();\n            log.add(\"loop stopped\");\n        });\n        loop.interrupt(); loop.join();\n        System.out.println(log);    // → [caught=false, restored=true, loop stopped]\n        boolean[] child = new boolean[1];\n        Thread.ofPlatform().daemon(true).start(() -> child[0] = new Thread(() -> {}).isDaemon()).join();\n        System.out.println(child[0] + \" \" + Thread.ofVirtual().unstarted(() -> {}).isDaemon()); // → true true\n        try { Thread.currentThread().setDaemon(true); }\n        catch (IllegalThreadStateException e) { System.out.println(\"start 후 setDaemon 불가\"); } // → start 후 setDaemon 불가\n    }\n}\n~~~\n- 데몬 여부는 부모에서 상속되고(첫 true), 가상 스레드는 항상 데몬(둘째 true). Thread.stop()은 JDK 20부터 UnsupportedOperationException.\n## 5. ThreadLocal과 누수\n~~~java\nimport java.util.concurrent.*;\n\npublic class Main {\n    static final ThreadLocal<String> USER = new ThreadLocal<>();\n    static final ScopedValue<String> CTX = ScopedValue.newInstance();\n    public static void main(String[] args) throws Exception {\n        ExecutorService pool = Executors.newFixedThreadPool(1);   // 스레드 1개를 재사용\n        pool.submit(() -> USER.set(\"alice\")).get();               // 요청 A: remove 누락\n        System.out.println(\"B sees: \" + pool.submit(USER::get).get());      // → B sees: alice\n        pool.submit(() -> { USER.set(\"bob\"); try { } finally { USER.remove(); } }).get(); // 올바른 패턴\n        System.out.println(\"after remove: \" + pool.submit(USER::get).get()); // → after remove: null\n        pool.shutdown();\n\n        String r = ScopedValue.where(CTX, \"carol\").call(() -> CTX.get()); // 범위 밖에서 자동 해제\n        System.out.println(r + \" bound=\" + CTX.isBound());        // → carol bound=false\n    }\n}\n~~~\n- ThreadLocalMap은 키가 약한 참조, 값이 강한 참조라 값이 스레드 수명 동안 남습니다(재배포 시 클래스 로더 누수의 단골 원인).\n| 비교 | ThreadLocal | ScopedValue(JDK 25, JEP 506) |\n|---|---|---|\n| 변경 | set으로 언제든 | 범위 안에서 불변 |\n| 수명 | remove 전까지 | where().run/call 범위 |\n| 누수 위험 | 높음(풀 재사용) | 구조적으로 없음 |\n## 6. 실무 연결·최신 동향\n- 스레드 덤프: kubectl exec로 jcmd 1 Thread.print, 상태별 개수 추세로 락 경합·풀 고갈을 찾습니다. 이름을 의미 있게(Builder.name(\"io-\", 0)) 지으면 분석이 쉬워집니다.\n- \"unable to create native thread\" OOM은 스레드 누수나 pids 한도에서 납니다 → 스레드 수 메트릭을 경보에.\n- 가상 스레드(JDK 21 JEP 444)도 ThreadLocal을 지원하지만 수가 많으면 메모리가 커져 ScopedValue가 권장됩니다.\n\n> 기술사 포인트: 상태 전이도(6상태 + 전이 조건)를 반드시 그리고, BLOCKED vs WAITING 구분, 인터럽트 협력 모델, ThreadLocal 누수 원리(약한 키·강한 값)를 적용 사례와 함께 쓰면 차별화됩니다.",
 "sum": "스레드는 힙을 공유하고 스택만 따로 갖는 실행 흐름이며, HotSpot 플랫폼 스레드는 OS 스레드와 1:1이라 비용이 큽니다. 상태는 NEW·RUNNABLE·BLOCKED·WAITING·TIMED_WAITING·TERMINATED 6가지이고, 종료는 interrupt 플래그를 통한 협력 모델로 처리하며, 풀에서 쓰는 ThreadLocal은 반드시 remove하거나 ScopedValue로 대체합니다.",
 "essay": {
  "q": "Java 스레드에 대하여 가. 프로세스와 스레드의 차이 및 Java 스레드 생성 방식 나. 스레드 상태 6가지와 상태 전이도 다. 인터럽트 협력 모델과 ThreadLocal 사용 시 문제점 및 대책을 설명하시오.",
  "intro": "Java 스레드는 OS 스레드와 1:1로 매핑되는 플랫폼 스레드가 기본이며, 생명주기와 종료 방식을 정확히 이해해야 장애 분석과 안전한 종료가 가능하다.",
  "body": [
   "프로세스 vs 스레드 비교표(주소 공간·비용·통신·격리), 생성 방식 4가지와 start vs run",
   "상태 전이도: NEW→RUNNABLE→BLOCKED/WAITING/TIMED_WAITING→TERMINATED, 전이 조건(모니터, wait/join/park, sleep)",
   "인터럽트 협력 모델: 플래그 설정, 차단 메서드의 InterruptedException과 플래그 해제, 전파·복원, Thread.stop 폐기",
   "데몬 스레드와 JVM 종료 조건, ThreadLocal 누수(약한 키·강한 값, 풀 재사용)와 remove·ScopedValue 대책"
  ],
  "concl": "플랫폼 스레드는 비싼 자원이므로 풀이나 가상 스레드로 관리하고, 스레드 이름·상태 메트릭·덤프 분석을 운영 표준에 넣어 동시성 장애를 조기에 탐지해야 한다.",
  "kw": [
   "1:1 매핑",
   "start",
   "BLOCKED",
   "WAITING",
   "TIMED_WAITING",
   "interrupt",
   "InterruptedException",
   "데몬",
   "ThreadLocal"
  ]
 },
 "rel": [
  "jv-sync",
  "jv-executors",
  "md-virtual-threads"
 ]
},
{
 "id": "jv-sync",
 "s": "jv",
 "area": "동시성 기초",
 "title": "synchronized·모니터와 wait/notify",
 "kw": [
  "모니터(monitor)",
  "monitorenter/monitorexit",
  "ACC_SYNCHRONIZED",
  "재진입(reentrancy)",
  "경쟁 조건",
  "조건 대기와 while 루프",
  "바이어스드 락 제거(JEP 374)",
  "경량 락"
 ],
 "cues": [
  [
   "모니터(monitor)란 무엇이며 Java에서는 어떻게 제공되나?",
   "모니터는 상호 배제(한 번에 한 스레드만 임계 구역 실행)와 조건 대기(조건이 맞을 때까지 기다렸다 신호로 깨어남)를 묶은 동기화 구조입니다. Java는 모든 객체에 모니터를 연결해 synchronized로 진입·퇴장하고, wait/notify/notifyAll로 조건 대기를 합니다. 진입 대기 스레드는 엔트리 셋(BLOCKED), wait 중인 스레드는 웨이트 셋(WAITING)에 있고, 신호를 받아도 락을 다시 얻어야 진행하는 Mesa 방식입니다."
  ],
  [
   "synchronized 메서드와 synchronized 블록은 바이트코드에서 어떻게 다른가?",
   "메서드는 메서드 접근 플래그 ACC_SYNCHRONIZED로 표시되고 JVM이 호출 시 this(정적 메서드는 Class 객체)의 모니터를 잡습니다. 블록은 monitorenter와 monitorexit 명령으로 컴파일되며, 예외가 나도 락을 풀도록 예외 경로용 monitorexit가 하나 더 생깁니다. 블록은 임계 구역을 최소화하고 외부에 노출되지 않는 private final 락 객체를 쓸 수 있어 더 유연합니다."
  ],
  [
   "synchronized의 재진입성이란 무엇이고 왜 필요한가?",
   "락을 가진 스레드가 같은 모니터를 다시 요청하면 막히지 않고 진입 횟수만 늘어나는 성질입니다(소유 스레드 + 재진입 카운트, 카운트가 0이 되면 해제). 재진입이 없다면 synchronized 메서드가 같은 객체의 다른 synchronized 메서드나 부모 클래스의 synchronized super 메서드를 호출할 때 자기 자신과 교착에 빠집니다."
  ],
  [
   "wait()를 if가 아니라 while 루프 안에서 호출해야 하는 이유는?",
   "① 허위 깨어남(spurious wakeup)이 명세상 허용됨 ② notifyAll로 여러 스레드가 깨어나면 다른 스레드가 먼저 조건을 소비할 수 있음 ③ 하나의 모니터에 여러 조건(가득 참·비어 있음)이 섞여 엉뚱한 신호에 깨어날 수 있음. 그래서 깨어난 뒤 조건을 다시 검사해야 합니다. 또한 wait/notify는 해당 모니터를 잡은 상태에서만 호출할 수 있고, 아니면 IllegalMonitorStateException이 납니다."
  ],
  [
   "HotSpot 락 구현은 어떻게 진화했나? (바이어스드 락·경량 락)",
   "① 바이어스드 락: 한 스레드만 쓰는 락의 CAS 비용을 없애려던 최적화였으나 해제(revocation) 비용과 복잡성 때문에 JEP 374로 JDK 15에서 기본 비활성·플래그 폐기, JDK 18에서 플래그가 없어졌습니다 ② 경량 락: 경합이 없으면 CAS로 마크 워드만 바꾸고, 경합이 생기면 ObjectMonitor로 팽창(inflation) ③ JDK 21에 새 경량 락(LM_LIGHTWEIGHT)이 들어와 JDK 23에서 기본값이 됐고, LockingMode 옵션은 JDK 24에서 폐기 예고됐습니다 ④ JDK 24의 JEP 491로 가상 스레드가 synchronized 안에서도 캐리어에서 내려올 수 있게 됐습니다."
  ],
  [
   "synchronized가 보장하는 가시성(visibility)은 무엇이며 흔한 실수는?",
   "JMM에서 한 모니터의 unlock은 같은 모니터의 이후 lock과 happens-before 관계이므로, 락을 풀기 전에 쓴 값은 다음에 그 락을 잡은 스레드에게 반드시 보입니다. 흔한 실수는 쓰기만 synchronized로 하고 읽기는 락 없이 하는 것, 서로 다른 락 객체를 쓰는 것, 종료 플래그를 volatile 없이 루프에서 읽어 영원히 안 멈추는 것입니다(상세는 JMM 주제)."
  ]
 ],
 "notes": "## 1. 개념\n- **경쟁 조건(race condition)**: 결과가 실행 순서에 따라 달라지는 상황. count++는 읽기·더하기·쓰기 3단계라 원자적이지 않음.\n- **모니터**: 상호 배제 + 조건 대기. 모든 객체가 모니터를 가지며 synchronized로 진입, wait/notify로 대기(Mesa 방식: 신호 후 락 재획득).\n~~~text\nlock 요청 --> [Entry Set: BLOCKED] --획득--> [Owner: 1개] --unlock--> 퇴장\n                     ^                         |\n                     |                       wait()\n                     +--notify/notifyAll-- [Wait Set: WAITING]\n~~~\n## 2. 경쟁 조건 재현과 해결\n~~~java\npublic class Main {\n    static int unsafe = 0, safe = 0;\n    static final Object LOCK = new Object();\n    public static void main(String[] args) throws Exception {\n        final int T = 4, N = 200_000;\n        Thread[] ts = new Thread[T];\n        for (int i = 0; i < T; i++) {\n            ts[i] = new Thread(() -> {\n                for (int j = 0; j < N; j++) {\n                    unsafe++;                         // 잃어버린 갱신 가능\n                    synchronized (LOCK) { safe++; }\n                }\n            });\n            ts[i].start();\n        }\n        for (Thread t : ts) t.join();\n        System.out.println(\"safe = \" + safe);         // → safe = 800000\n        System.out.println(\"unsafe <= 800000 : \" + (unsafe <= T * N)); // → unsafe <= 800000 : true\n        assert safe == T * N && unsafe <= T * N;      // unsafe 값은 실행마다 다를 수 있음\n    }\n}\n~~~\n## 3. 메서드 vs 블록: 바이트코드와 락 구현\n| 구분 | synchronized 메서드 | synchronized 블록 |\n|---|---|---|\n| 바이트코드 | ACC_SYNCHRONIZED 플래그 | monitorenter + monitorexit ×2 |\n| 락 대상 | this 또는 Class 객체 | 지정한 객체 |\n| 범위·캡슐화 | 메서드 전체, 외부에서도 같은 락 가능 | 필요한 구간만, private 락 |\n- ClassFile API(JDK 24 정식)로 확인:\n\n~~~java\nimport java.lang.classfile.*;\nimport java.lang.classfile.instruction.MonitorInstruction;\nimport java.lang.management.ManagementFactory;\nimport java.lang.reflect.AccessFlag;\nimport java.nio.file.*;\nimport java.util.*;\nimport javax.tools.ToolProvider;\nimport com.sun.management.HotSpotDiagnosticMXBean;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Path dir = Files.createTempDirectory(\"sync\"), src = dir.resolve(\"C.java\");\n        Files.writeString(src, \"class C { int n; final Object lock = new Object();\"\n            + \" synchronized void incM() { n++; } void incB() { synchronized (lock) { n++; } } }\");\n        ToolProvider.getSystemJavaCompiler().run(null, null, null, \"-d\", dir.toString(), src.toString());\n        for (MethodModel m : ClassFile.of().parse(dir.resolve(\"C.class\")).methods()) {\n            String name = m.methodName().stringValue();\n            if (!name.startsWith(\"inc\")) continue;\n            List<String> mon = new ArrayList<>();\n            m.code().ifPresent(c -> c.forEach(e -> { if (e instanceof MonitorInstruction mi) mon.add(mi.opcode().name().toLowerCase()); }));\n            System.out.println(name + \" ACC_SYNCHRONIZED=\" + m.flags().has(AccessFlag.SYNCHRONIZED) + \" \" + mon);\n        }\n        // → incM ACC_SYNCHRONIZED=true []\n        // → incB ACC_SYNCHRONIZED=false [monitorenter, monitorexit, monitorexit]\n        var hs = ManagementFactory.getPlatformMXBean(HotSpotDiagnosticMXBean.class);\n        System.out.println(\"LockingMode=\" + hs.getVMOption(\"LockingMode\").getValue()); // → LockingMode=2\n        try { hs.getVMOption(\"UseBiasedLocking\"); }\n        catch (IllegalArgumentException e) { System.out.println(\"UseBiasedLocking 옵션 없음\"); } // → UseBiasedLocking 옵션 없음\n    }\n}\n~~~\n- 둘째 monitorexit는 예외 경로. LockingMode=2는 경량 락(LM_LIGHTWEIGHT), 경합 시 ObjectMonitor로 팽창.\n\n| 시기 | 변화 |\n|---|---|\n| JDK 6 무렵 | 바이어스드 락·경량 락·적응형 스핀 |\n| JDK 15 | JEP 374: 바이어스드 락 기본 비활성·플래그 폐기 |\n| JDK 18 | 바이어스드 락 플래그 제거(위 실행에서 확인) |\n| JDK 21→23 | 새 경량 락 도입 → JDK 23 기본값 |\n| JDK 24 | LockingMode 폐기 예고, JEP 491 |\n- LockingMode의 JDK 26 obsolete·27 제거는 OpenJDK 이슈상 계획(확인 필요).\n## 4. 재진입과 wait/notify 조건 대기\n~~~java\nimport java.util.*;\n\npublic class Main {\n    final Deque<Integer> q = new ArrayDeque<>();\n    synchronized void put(int v) throws InterruptedException {\n        while (q.size() == 2) wait();            // if가 아니라 while: 깨어난 뒤 재검사\n        q.addLast(v); notifyAll();               // 두 조건(가득 참·비어 있음)이 한 모니터 공유 → notifyAll\n    }\n    synchronized int take() throws InterruptedException {\n        while (q.isEmpty()) wait();\n        int v = q.removeFirst(); notifyAll(); return v;\n    }\n    synchronized void outer() { inner(); }       // 재진입: 같은 락 재획득 가능\n    synchronized void inner() { System.out.println(\"reentrant holdsLock=\" + Thread.holdsLock(this)); }\n\n    public static void main(String[] args) throws Exception {\n        Main buf = new Main();\n        buf.outer();                                             // → reentrant holdsLock=true\n        long[] sum = new long[1];\n        Thread consumer = new Thread(() -> {\n            try { for (int i = 0; i < 1000; i++) sum[0] += buf.take(); } catch (InterruptedException e) { }\n        });\n        consumer.start();\n        for (int i = 1; i <= 1000; i++) buf.put(i);\n        consumer.join();\n        System.out.println(\"sum=\" + sum[0]);                     // → sum=500500\n    }\n}\n~~~\n- 락 없이 wait/notify를 부르면 IllegalMonitorStateException. 실무는 BlockingQueue나 ReentrantLock + Condition 2개가 명확(Lock 주제).\n## 5. 실무 연결·최신 동향\n- 스레드 덤프에서 \"waiting to lock\"이 몰린 객체가 경합 지점. JFR jdk.JavaMonitorEnter로 오래 막힌 락을 찾습니다.\n- 공개 객체(this, String 리터럴, 박싱 Integer)를 락으로 쓰면 외부와 얽혀 교착 → private final 락.\n- 가상 스레드의 synchronized 피닝은 JDK 24(JEP 491)에서 해소됐지만 운영 JDK가 21이면 여전히 해당됩니다.\n\n> 기술사 포인트: 모니터 구조도, 메서드 vs 블록 바이트코드 비교, while 루프 이유 3가지, 바이어스드 락 제거(JEP 374)·경량 락 진화를 함께 쓰면 원리와 최신 동향이 갖춰집니다.",
 "sum": "synchronized는 객체 모니터를 이용해 상호 배제와 가시성(unlock → 이후 lock happens-before)을 함께 보장하며, 메서드는 ACC_SYNCHRONIZED, 블록은 monitorenter/monitorexit로 구현되고 재진입이 가능합니다. 조건 대기는 락을 쥔 채 while 루프 안에서 wait하고 notifyAll로 깨우며, HotSpot은 바이어스드 락을 제거(JEP 374)하고 경량 락을 기본으로 삼는 방향으로 진화했습니다.",
 "essay": {
  "q": "Java의 synchronized에 대하여 가. 모니터의 개념과 구조 나. synchronized 메서드와 블록의 구현 차이 및 재진입성 다. wait/notify를 이용한 조건 대기의 올바른 사용법과 HotSpot 락 구현의 진화를 설명하시오.",
  "intro": "synchronized는 객체마다 존재하는 모니터를 통해 상호 배제·가시성·조건 대기를 언어 차원에서 제공하는 Java 동시성의 기본 수단이다.",
  "body": [
   "모니터 구조: 엔트리 셋(BLOCKED)·오너·웨이트 셋(WAITING), Mesa 방식 신호, 경쟁 조건(count++) 예",
   "메서드(ACC_SYNCHRONIZED, this/Class) vs 블록(monitorenter/monitorexit, 예외 경로 exit), 재진입 카운트와 필요성",
   "조건 대기: 락 보유 필수(IllegalMonitorStateException), while 재검사 이유(허위 깨어남·조건 소비·다중 조건), notify vs notifyAll, 유계 버퍼 예",
   "락 구현 진화: 바이어스드 락 JEP 374(JDK 15 비활성), 경량 락과 팽창, JDK 23 LM_LIGHTWEIGHT 기본, JEP 491 가상 스레드 피닝 해소"
  ],
  "concl": "단순한 상호 배제는 synchronized로 충분하지만, 타임아웃·다중 조건·공정성이 필요하면 java.util.concurrent의 Lock·Condition·BlockingQueue를 선택하는 것이 유지보수와 장애 분석에 유리하다.",
  "kw": [
   "모니터",
   "상호 배제",
   "monitorenter",
   "ACC_SYNCHRONIZED",
   "재진입",
   "wait",
   "notifyAll",
   "허위 깨어남",
   "JEP 374"
  ]
 },
 "rel": [
  "jv-locks-atomic",
  "jv-jmm",
  "jv-thread-basics"
 ]
}
);
