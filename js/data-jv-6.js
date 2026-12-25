/* Java 코넬 노트 데이터 (jv6) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "jv-concurrent-collections",
 "s": "jv",
 "area": "동시성 심화·JMM",
 "title": "동시성 컬렉션과 생산자-소비자",
 "kw": [
  "ConcurrentHashMap",
  "CAS + 버킷 락",
  "compute·merge",
  "CopyOnWriteArrayList",
  "BlockingQueue",
  "생산자-소비자·배압",
  "ConcurrentSkipListMap",
  "약한 일관성 반복자"
 ],
 "cues": [
  [
   "ConcurrentHashMap의 구조는 JDK 7과 JDK 8에서 어떻게 달라졌나?",
   "JDK 7까지는 Segment 배열(각 Segment가 ReentrantLock을 상속한 작은 해시 테이블, 기본 16개)로 락을 나눠 동시 쓰기 수가 Segment 수로 제한됐습니다. JDK 8부터는 단일 Node 배열로 바꿔 ① 빈 버킷 삽입은 CAS ② 충돌 버킷은 첫 노드에 synchronized ③ 버킷 길이 8 이상이고 테이블 64 이상이면 레드-블랙 트리(TreeBin)로 바꿉니다. 조회는 volatile 읽기로 락이 없고, 리사이즈는 여러 스레드가 나눠 옮기며(ForwardingNode), 크기는 LongAdder식 CounterCell로 셉니다."
  ],
  [
   "ConcurrentHashMap에서 get 후 put으로 카운트를 올리면 왜 틀리고, 무엇으로 바꿔야 하나?",
   "get과 put은 각각은 스레드 안전하지만 둘 사이에 다른 스레드가 끼어들 수 있는 read-modify-write 복합 연산이라 갱신이 유실됩니다. merge(k, 1L, Long::sum), compute, computeIfAbsent, putIfAbsent처럼 한 번의 호출로 원자적으로 처리하는 메서드를 써야 합니다. 이때 함수는 버킷 락을 쥔 채 실행되므로 짧고 부수 효과 없이, 같은 맵의 다른 키를 수정하지 않게 써야 합니다."
  ],
  [
   "ConcurrentHashMap이 null 키·값을 금지하는 이유는?",
   "get(k)가 null을 돌려줄 때 \"키가 없음\"인지 \"값이 null\"인지 구분하려면 containsKey를 따로 불러야 하는데, 동시성 환경에서는 두 호출 사이에 상태가 바뀌어 판단이 모호해집니다. 그래서 null을 아예 금지해 null 반환이 곧 부재를 뜻하게 했고, put에 null을 넣으면 NullPointerException이 납니다. HashMap에서 옮길 때 흔히 걸리는 호환성 문제입니다."
  ],
  [
   "CopyOnWriteArrayList는 어떻게 동작하며 언제 쓰고 언제 쓰면 안 되나?",
   "쓰기 때마다 내부 배열 전체를 복사해 새 배열로 교체하고(쓰기는 락), 읽기·반복은 시작 시점 배열 스냅숏을 락 없이 봅니다. 그래서 반복 중 수정해도 ConcurrentModificationException이 없고 반복자의 remove는 지원하지 않습니다. 읽기가 압도적이고 원소가 적은 리스너 목록·설정 목록에 적합하고, 쓰기가 잦거나 원소가 많으면 O(n) 복사와 GC 압박으로 부적합합니다."
  ],
  [
   "BlockingQueue 구현체 5가지(Array·Linked·Priority·Delay·Synchronous)의 차이를 용량·락·용도로 비교하면?",
   "① ArrayBlockingQueue: 유계 배열, 락 1개 + 조건 2개, 공정성 옵션 ② LinkedBlockingQueue: 기본 Integer.MAX_VALUE(사실상 무계), putLock·takeLock 분리로 처리량 높음, 노드 할당 비용 ③ PriorityBlockingQueue: 무계 힙, 우선순위 순 take ④ DelayQueue: 무계, 지연이 만료된 Delayed 원소만 take(타이머·재시도) ⑤ SynchronousQueue: 용량 0, 넘겨받는 쪽이 있어야 전달(newCachedThreadPool이 사용)."
  ],
  [
   "생산자-소비자 패턴에서 유계 큐를 쓰는 이유와 종료 처리 방법은?",
   "유계 큐는 생산자가 빠를 때 put에서 블로킹시켜 자연스러운 배압(back-pressure)을 만들고 메모리 폭증(OOM)을 막습니다. 무계 큐는 소비 지연이 곧 힙 증가로 이어집니다. 종료는 ① 소비자 수만큼 독약(poison pill) 원소 투입 ② 인터럽트로 take를 깨우기 ③ 플래그 + poll(timeout) 방식이 있고, 생산 완료를 join 등으로 확인한 뒤 독약을 넣어야 유실이 없습니다."
  ]
 ],
 "notes": "## 1. 개념\n- **동시성 컬렉션**: 외부 락 없이 여러 스레드가 동시에 쓰도록 설계된 java.util.concurrent(JSR 166, JDK 5~) 컬렉션. 하나의 락으로 감싼 **동기화 컬렉션**(synchronizedXxx, Vector, Hashtable)과 달리 락을 나누거나(lock striping) CAS로 동작합니다.\n- 반복자는 대부분 **약한 일관성**: CME가 없고, 생성 이후 변경은 보일 수도 안 보일 수도 있습니다.\n## 2. ConcurrentHashMap 구조 진화\n| 항목 | JDK 7 이전 | JDK 8 이후 |\n|---|---|---|\n| 구조 | Segment[](기본 16) → 각자 HashEntry[] | 단일 Node[] 테이블 |\n| 쓰기 잠금 | Segment 단위 ReentrantLock | 빈 버킷은 CAS, 충돌 버킷은 첫 노드 synchronized |\n| 충돌 처리 | 연결 리스트 | 리스트 → 8개 이상(테이블 64 이상)이면 TreeBin |\n| 동시 쓰기 상한 | concurrencyLevel(Segment 수) | 사실상 버킷 수 |\n| size() | Segment 순회·재시도 | CounterCell 합산(근사), mappingCount() |\n| 리사이즈 | Segment별 | 여러 스레드가 나눠 이전(ForwardingNode) |\n~~~text\ntable: [ null | Node(A) | ForwardingNode | TreeBin ]\n         CAS삽입  sync(첫 노드)  리사이즈 협력   트리 버킷     get()=volatile 읽기(락 없음)\n~~~\n- 해시 테이블 일반론은 컴퓨터구조·자료구조 노트, HashMap 세부는 lc-hashmap.\n- **원자 복합 연산**: putIfAbsent, computeIfAbsent, compute, merge, replace(k, old, new). 함수는 버킷 락 안에서 돌므로 I/O나 같은 맵의 다른 키 갱신을 넣지 마세요(재귀 갱신 → IllegalStateException·교착 위험).\n\n~~~java\nimport java.util.*;\nimport java.util.concurrent.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        String[] words = {\"jvm\", \"gc\", \"jit\", \"gc\", \"jvm\", \"gc\"};\n        var freq = new ConcurrentHashMap<String, Long>();\n        var naive = new ConcurrentHashMap<String, Long>();\n        try (ExecutorService pool = Executors.newFixedThreadPool(4)) {   // close()가 완료 대기(JDK 19+)\n            for (int t = 0; t < 4; t++) pool.submit(() -> {\n                for (int r = 0; r < 10_000; r++) for (String w : words) {\n                    freq.merge(w, 1L, Long::sum);                         // 원자적 read-modify-write\n                    Long old = naive.get(w); naive.put(w, old == null ? 1 : old + 1); // 경쟁 조건\n                }\n            });\n        }\n        System.out.println(new TreeMap<>(freq));            // → {gc=120000, jit=40000, jvm=80000}\n        boolean lostOk = naive.get(\"gc\") <= 120_000;        // 유실 여부는 실행마다 다르니 불변식만\n        System.out.println(\"get+put ≤ 기대값: \" + lostOk);   // → get+put ≤ 기대값: true\n        var groups = new ConcurrentHashMap<String, List<Integer>>();\n        for (int i = 0; i < 6; i++)\n            groups.computeIfAbsent(i % 2 == 0 ? \"even\" : \"odd\", k -> new CopyOnWriteArrayList<>()).add(i);\n        System.out.println(new TreeMap<>(groups));          // → {even=[0, 2, 4], odd=[1, 3, 5]}\n        try { freq.put(\"x\", null); } catch (NullPointerException e) { System.out.println(\"null 값 → NPE\"); } // → null 값 → NPE\n        List<String> cow = new CopyOnWriteArrayList<>(List.of(\"a\", \"b\"));\n        for (String s : cow) cow.add(s + \"'\");              // 스냅숏 순회: CME·무한 루프 없음\n        System.out.println(cow);                            // → [a, b, a', b']\n    }\n}\n~~~\n## 3. BlockingQueue 구현체 비교\n| 구현체 | 용량 | 내부 동기화 | 대표 용도 |\n|---|---|---|---|\n| ArrayBlockingQueue | 유계(필수) | 락 1개 + notEmpty·notFull 조건 | 고정 버퍼, 배압 |\n| LinkedBlockingQueue | 기본 MAX_VALUE | putLock·takeLock 분리 | newFixedThreadPool 작업 큐 |\n| PriorityBlockingQueue | 무계 | 락 1개 + 힙 | 우선순위 작업 |\n| DelayQueue | 무계 | 락 1개 + 리더 스레드 대기 | 만료·재시도 스케줄 |\n| SynchronousQueue | 0 | 직접 전달(handoff) | newCachedThreadPool |\n- 메서드 4쌍: 예외(add·remove) / 특수값(offer·poll) / 블로킹(put·take) / 타임아웃.\n- 정렬·범위 탐색은 **ConcurrentSkipListMap·Set**(락 없는 스킵 리스트, 평균 O(log n)) — 동시 TreeMap 대용. LinkedTransferQueue는 transfer로 전달 완료까지 기다립니다.\n- **synchronizedXxx**: 모든 메서드가 한 모니터를 쓰고, 순회·복합 연산은 호출자가 synchronized(map)로 직접 잠가야 합니다.\n\n~~~java\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n    static final Integer POISON = Integer.MIN_VALUE;\n    public static void main(String[] args) throws Exception {\n        BlockingQueue<Integer> q = new ArrayBlockingQueue<>(8);   // 유계 = put 대기로 배압\n        AtomicLong sum = new AtomicLong(); AtomicInteger count = new AtomicInteger();\n        Thread[] ps = new Thread[2], cs = new Thread[3];\n        for (int p = 0; p < ps.length; p++) {\n            int base = p * 1000;\n            ps[p] = Thread.ofPlatform().start(() -> {\n                try { for (int i = 1; i <= 1000; i++) q.put(base + i); }\n                catch (InterruptedException e) { Thread.currentThread().interrupt(); }\n            });\n        }\n        for (int c = 0; c < cs.length; c++) cs[c] = Thread.ofPlatform().start(() -> {\n            try {\n                for (Integer v = q.take(); !v.equals(POISON); v = q.take()) { sum.addAndGet(v); count.incrementAndGet(); }\n            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }\n        });\n        for (Thread t : ps) t.join();                 // 생산 완료 확인 후\n        for (Thread t : cs) q.put(POISON);            // 소비자 수만큼 독약\n        for (Thread t : cs) t.join();\n        System.out.println(\"consumed=\" + count + \" sum=\" + sum);   // → consumed=2000 sum=2001000\n        System.out.println(\"SynchronousQueue offer=\" + new SynchronousQueue<String>().offer(\"x\")); // → SynchronousQueue offer=false\n    }\n}\n~~~\n## 4. 실무 연결·최신 동향\n- **풀의 큐 선택이 장애를 결정**: newFixedThreadPool은 무계 LinkedBlockingQueue라 다운스트림이 느려지면 작업이 쌓여 힙이 부풀고(파드는 OOMKilled), newCachedThreadPool은 SynchronousQueue라 폭주 시 스레드가 무한히 늘어납니다. ThreadPoolExecutor에 유계 큐 + 거부 정책을 명시하고 큐 길이를 메트릭으로 노출하세요(jv-executors).\n- 가상 스레드에서도 배압 원리는 같습니다. 스레드가 싸졌을 뿐 메모리·다운스트림 용량은 그대로이므로 Semaphore·유계 큐로 동시성을 제한합니다.\n> 기술사 포인트: CHM은 \"세그먼트 락 → CAS + 버킷 단위 synchronized + 트리화\" 진화를 표로, 생산자-소비자는 \"유계 큐 = 배압, 독약 = 종료\"를 구조도로 그리고, Executors 기본 큐가 부르는 장애(OOM·스레드 폭증)를 견해로 연결하세요.",
 "sum": "JDK 8 ConcurrentHashMap은 빈 버킷 CAS, 충돌 버킷 synchronized, 트리화로 락 경합을 버킷 단위로 줄였고, merge·compute 같은 원자 복합 연산으로 check-then-act를 대체한다. CopyOnWriteArrayList는 읽기 위주 소규모 목록용 스냅숏 컬렉션이며, BlockingQueue는 용량·락 구조별로 골라 유계 큐로 배압을 걸고 독약으로 종료하는 생산자-소비자 패턴을 구성한다.",
 "essay": {
  "q": "Java 동시성 컬렉션에 대하여 가. ConcurrentHashMap의 구조 진화(JDK 7 → 8)와 원자 연산 나. BlockingQueue 구현체 비교 다. 생산자-소비자 패턴 구현 시 고려사항(배압·종료·스레드 풀 큐 선택)을 설명하시오.",
  "intro": "멀티코어 서버에서 공유 컬렉션은 단일 락의 동기화 컬렉션으로는 확장되지 않아, JSR 166은 락 분할과 CAS 기반의 동시성 컬렉션을 도입했다.",
  "body": [
   "동기화 컬렉션 vs 동시성 컬렉션: 단일 모니터, 복합 연산·순회 시 외부 락 필요, fail-fast vs 약한 일관성 반복자",
   "CHM 진화 표: Segment(ReentrantLock, concurrencyLevel) → Node[] + CAS + 첫 노드 synchronized + TreeBin(8/64) + 협력 리사이즈 + CounterCell, null 금지 이유, merge·compute 원자성과 주의점",
   "BlockingQueue 비교표: Array(유계·락1)·Linked(락2)·Priority(힙)·Delay(만료)·Synchronous(용량0)·LinkedTransfer, 메서드 4쌍",
   "생산자-소비자: 유계 큐 배압, 독약·인터럽트 종료, 생산 완료 후 종료 신호, Executors 기본 큐의 OOM·스레드 폭증 위험과 유계 큐+거부 정책"
  ],
  "concl": "동시성 컬렉션은 \"스레드 안전한 단일 연산\"을 줄 뿐 업무 불변식은 원자 복합 연산과 유계 설계로 지켜야 하며, 큐 길이·거부 수를 관측 지표로 삼는 것이 운영 안정성의 핵심이다.",
  "kw": [
   "ConcurrentHashMap",
   "Segment",
   "CAS",
   "TreeBin",
   "merge",
   "CopyOnWriteArrayList",
   "BlockingQueue",
   "배압",
   "독약"
  ]
 },
 "rel": [
  "jv-locks-atomic",
  "jv-executors",
  "lc-hashmap"
 ]
},
{
 "id": "jv-concurrency-hazards",
 "s": "jv",
 "area": "동시성 심화·JMM",
 "title": "교착상태·라이브락·기아와 동시성 버그",
 "kw": [
  "교착상태 4조건",
  "락 순서화",
  "tryLock 타임아웃",
  "findDeadlockedThreads",
  "라이브락",
  "기아·우선순위 역전",
  "check-then-act",
  "jcstress"
 ],
 "cues": [
  [
   "교착상태(deadlock)의 4가지 필요조건과 각각을 깨는 Java 예방 기법은?",
   "① 상호 배제: 불변 객체·락 없는 자료구조(CAS)로 공유 자체를 줄임 ② 점유와 대기: 필요한 락을 한 번에 얻거나 실패 시 모두 반납(tryLock) ③ 비선점: 타임아웃·인터럽트로 포기 가능한 Lock.tryLock(timeout)·lockInterruptibly ④ 순환 대기: 전역 락 순서(예: 계좌 id 오름차순) 강제. 실무에서는 ④ 락 순서화가 가장 효과적입니다."
  ],
  [
   "synchronized로 생긴 교착과 ReentrantLock으로 생긴 교착은 복구 측면에서 어떻게 다른가?",
   "synchronized 진입 대기(BLOCKED)는 타임아웃이 없고 인터럽트에도 반응하지 않아 JVM 재시작 외에는 풀 방법이 없습니다. ReentrantLock은 tryLock(timeout)으로 대기 상한을 두거나 lockInterruptibly로 대기 중 인터럽트를 받아 포기·반납할 수 있습니다. 탐지는 둘 다 ThreadMXBean.findDeadlockedThreads(모니터 + ownable synchronizer)로 가능하고, findMonitorDeadlockedThreads는 모니터만 봅니다."
  ],
  [
   "운영 중인 JVM에서 교착상태를 탐지하는 방법 3가지는?",
   "① 스레드 덤프: jstack <pid> 또는 jcmd <pid> Thread.print — \"Found one Java-level deadlock\" 섹션과 각 스레드가 기다리는 락·소유자를 보여 줌 ② JMX: ThreadMXBean.findDeadlockedThreads를 주기 점검해 헬스 체크·알람에 연결 ③ JFR·APM으로 장시간 BLOCKED/WAITING 스레드와 락 경합 이벤트 관찰. 가상 스레드는 jcmd <pid> Thread.dump_to_file로 덤프를 뜹니다."
  ],
  [
   "라이브락, 기아, 우선순위 역전을 각각 정의하고 대응책을 말하면?",
   "① 라이브락: 스레드가 블로킹되지 않고 계속 양보·재시도하지만 진전이 없는 상태 → 무작위 백오프, 재시도 상한 ② 기아: 불공정 락·높은 우선순위 스레드 때문에 특정 스레드가 계속 자원을 못 얻음 → 공정 락(new ReentrantLock(true)), 큐 기반 스케줄링 ③ 우선순위 역전: 낮은 우선순위가 쥔 락을 높은 우선순위가 기다리는 동안 중간 우선순위가 CPU를 차지 → 우선순위 상속·상한 프로토콜(Mars Pathfinder 사례)."
  ],
  [
   "경쟁 조건의 대표 유형 두 가지와 Java에서의 올바른 해결은?",
   "① check-then-act: \"없으면 넣기\"(if (!map.containsKey(k)) map.put(k, v)), 지연 초기화 → putIfAbsent·computeIfAbsent, 홀더 클래스 관용구 ② read-modify-write: count++ , get 후 put → AtomicLong·LongAdder, merge·compute, 또는 같은 락으로 묶기. 핵심은 \"검사와 행동, 읽기와 쓰기를 하나의 원자 단위로\" 만드는 것이며, 개별 연산이 스레드 안전해도 조합은 안전하지 않습니다."
  ],
  [
   "동시성 버그 테스트가 어려운 이유와 jcstress의 접근은?",
   "동시성 버그는 스레드 스케줄링·CPU 메모리 모델·JIT 최적화에 따라 드물게 재현되어(하이젠버그) 일반 단위 테스트로는 잡기 어렵습니다. OpenJDK의 jcstress는 짧은 동시 동작을 수많은 반복·다양한 JIT 모드로 실행해 관찰된 결과 조합을 집계하고, 각 결과를 ACCEPTABLE·FORBIDDEN 등으로 미리 선언해 금지된 결과가 나오면 실패로 판정합니다. 코드 리뷰 체크리스트와 정적 분석을 함께 씁니다."
  ]
 ],
 "notes": "## 1. 개념\n- **활동성(liveness) 위험**: \"언젠가는 진전한다\"가 깨짐 — 교착상태, 라이브락, 기아. **안전성(safety) 위험**: 잘못된 결과 — 경쟁 조건, 가시성(jv-jmm).\n- 교착상태: 서로 상대가 쥔 자원을 기다리며 영원히 멈춘 상태. 코프만(Coffman) 4조건이 모두 성립해야 생깁니다.\n## 2. 4조건과 대응 전략\n| 조건 | 의미 | Java 예방 기법 |\n|---|---|---|\n| 상호 배제 | 자원을 한 번에 하나만 사용 | 불변 객체, CAS·동시성 컬렉션으로 락 제거 |\n| 점유와 대기 | 쥔 채로 다른 자원 대기 | 한꺼번에 획득, 실패 시 전부 반납 |\n| 비선점 | 남이 강제로 못 뺏음 | tryLock(timeout), lockInterruptibly |\n| 순환 대기 | A→B→A 대기 사슬 | 전역 락 순서(id·해시 순) 강제 |\n- 전략: 예방·회피(은행원 알고리즘)·탐지·복구·무시.\n- 흔한 Java 교착: ① 다른 순서의 synchronized 중첩 ② 락을 쥔 채 외부 콜백 호출(alien method) ③ **스레드 풀 기아 교착**: 유계 풀의 작업이 같은 풀에 하위 작업을 내고 get()으로 대기 ④ 클래스 static 초기화 순환.\n\n~~~java\nimport java.lang.management.*;\nimport java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.locks.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        ReentrantLock a = new ReentrantLock(), b = new ReentrantLock();\n        CountDownLatch bothHold = new CountDownLatch(2);\n        Thread t1 = worker(\"T1\", a, b, bothHold), t2 = worker(\"T2\", b, a, bothHold); // 반대 순서 → 순환 대기\n        ThreadMXBean mx = ManagementFactory.getThreadMXBean();\n        long[] ids = null;\n        for (int i = 0; i < 250 && ids == null; i++) { Thread.sleep(20); ids = mx.findDeadlockedThreads(); }\n        assert ids != null : \"교착이 탐지되어야 함\";\n        List<String> desc = new ArrayList<>();\n        for (ThreadInfo ti : mx.getThreadInfo(ids, true, true))\n            desc.add(ti.getThreadName() + \"→\" + ti.getLockOwnerName() + \"(\" + ti.getThreadState() + \")\");\n        Collections.sort(desc);\n        System.out.println(\"deadlocked \" + desc);   // → deadlocked [T1→T2(WAITING), T2→T1(WAITING)]\n        t1.interrupt(); t2.interrupt();             // lockInterruptibly이므로 포기하고 반납 = 복구\n        t1.join(); t2.join();\n        System.out.println(\"recovered=\" + (mx.findDeadlockedThreads() == null)); // → recovered=true\n    }\n    static Thread worker(String name, Lock first, Lock second, CountDownLatch bothHold) {\n        return Thread.ofPlatform().name(name).start(() -> {\n            first.lock();\n            try {\n                bothHold.countDown(); bothHold.await();    // 둘 다 첫 락을 쥔 뒤 진행 → 교착 확정\n                second.lockInterruptibly();\n                second.unlock();\n            } catch (InterruptedException e) { /* 대기 포기 */ } finally { first.unlock(); }\n        });\n    }\n}\n~~~\n- WAITING은 AQS 락의 park 대기 때문. synchronized 교착은 BLOCKED이고 interrupt로 안 풀립니다.\n## 3. 라이브락·기아·우선순위 역전\n| 현상 | 스레드 상태 | 원인 예 | 대응 |\n|---|---|---|---|\n| 라이브락 | RUNNABLE, 진전 없음 | 동시에 양보·재시도 반복 | 무작위 백오프, 재시도 상한 |\n| 기아 | 일부만 계속 대기 | 불공정 락, 독점 작업 | 공정 락, 작업 분할 |\n| 우선순위 역전 | 고우선 스레드 대기 | 저우선이 락 점유 중 중간 우선순위 선점 | 우선순위 상속 |\n- 가상 스레드: JDK 21~23은 synchronized 안 블로킹이 캐리어를 고정(pinning)해 캐리어가 모두 묶이면 멈출 수 있었고, JEP 491(JDK 24)이 이를 없앴습니다(네이티브 프레임 경유는 여전히 고정).\n\n~~~java\nimport java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.concurrent.locks.*;\n\npublic class Main {\n    record Account(int id, long[] bal, ReentrantLock lock) {}\n    static void move(Account f, Account t) { f.bal()[0]--; t.bal()[0]++; }\n    static void ordered(Account f, Account t) {                 // ① 전역 순서(id 오름차순)\n        Account a = f.id() < t.id() ? f : t, b = a == f ? t : f;\n        a.lock().lock();\n        try { b.lock().lock(); try { move(f, t); } finally { b.lock().unlock(); } } finally { a.lock().unlock(); }\n    }\n    static boolean tryBoth(Account f, Account t) throws InterruptedException { // ② tryLock + 반납 + 백오프\n        for (int n = 0; n < 10_000; n++) {\n            if (f.lock().tryLock(1, TimeUnit.MILLISECONDS)) {\n                try {\n                    if (t.lock().tryLock(1, TimeUnit.MILLISECONDS)) { try { move(f, t); return true; } finally { t.lock().unlock(); } }\n                } finally { f.lock().unlock(); }\n            }\n            LockSupport.parkNanos((Thread.currentThread().threadId() % 7 + 1) * 10_000L);\n        }\n        return false;\n    }\n    public static void main(String[] args) throws Exception {\n        Account[] acc = new Account[4];\n        for (int i = 0; i < 4; i++) acc[i] = new Account(i, new long[]{1000}, new ReentrantLock());\n        AtomicInteger failed = new AtomicInteger();\n        try (ExecutorService pool = Executors.newFixedThreadPool(4)) {\n            for (int t = 0; t < 4; t++) {\n                Random r = new Random(42 + t);\n                pool.submit(() -> {\n                    for (int i = 0; i < 2000; i++) {\n                        Account x = acc[r.nextInt(4)], y = acc[r.nextInt(4)];\n                        if (x == y) continue;\n                        if (i % 2 == 0) ordered(x, y);\n                        else try { if (!tryBoth(x, y)) failed.incrementAndGet(); } catch (InterruptedException e) { return; }\n                    }\n                });\n            }\n        }\n        long total = Arrays.stream(acc).mapToLong(a -> a.bal()[0]).sum();\n        System.out.println(\"total=\" + total + \" failed=\" + failed);   // → total=4000 failed=0\n    }\n}\n~~~\n## 4. 경쟁 조건·테스트·실무\n- 유형: check-then-act, read-modify-write(count++), 안전하지 않은 공개(jv-jmm).\n- 재현이 드물어 불변식 assert, 반복 실행, jcstress(결과를 ACCEPTABLE·FORBIDDEN으로 선언하고 대량 실행)를 조합합니다.\n- 리뷰: 전역 락 순서, 락 쥔 채 콜백·I/O 금지, 대기마다 타임아웃, 같은 유계 풀 안 하위 작업 대기 금지.\n- 실무: 헬스 엔드포인트가 findDeadlockedThreads·핵심 풀 진행을 확인해 교착된 JVM을 probe가 잡게 하고, 재시작 전 jcmd Thread.print를 남깁니다.\n> 기술사 포인트: \"4조건 표 → 조건별 예방 → 탐지(스레드 덤프·ThreadMXBean)·복구(lockInterruptibly) → 라이브락·기아 비교표\" 순으로 쓰고, synchronized에 타임아웃·인터럽트가 없다는 점을 Lock 선택 근거로 드세요.",
 "sum": "교착상태는 상호 배제·점유와 대기·비선점·순환 대기가 모두 성립할 때 생기며, Java에서는 전역 락 순서와 tryLock 타임아웃·lockInterruptibly로 예방하고 스레드 덤프·ThreadMXBean.findDeadlockedThreads로 탐지한다. 라이브락은 무작위 백오프, 기아는 공정 락, 경쟁 조건은 검사와 갱신을 원자 단위로 묶어 해결하며, 재현이 어려운 만큼 jcstress·불변식 검증·리뷰 체크리스트를 병행한다.",
 "essay": {
  "q": "멀티스레드 프로그램의 활동성 문제에 대하여 가. 교착상태 발생 조건과 예방·회피·탐지 기법 나. Java에서의 교착 재현·탐지·복구 방법 다. 라이브락·기아·우선순위 역전과 경쟁 조건 대응 방안을 설명하시오.",
  "intro": "멀티코어와 대규모 동시 요청 환경에서 락 기반 동기화는 정확성을 지키는 대신 교착·기아 같은 활동성 위험을 만들며, 이는 재현이 어려운 운영 장애로 이어진다.",
  "body": [
   "코프만 4조건 표와 조건별 예방(락 제거, 일괄 획득, 타임아웃, 전역 순서), 회피(은행원 알고리즘)·탐지·복구 전략 비교",
   "Java 교착 유형(중첩 synchronized, alien method, 스레드 풀 기아 교착, 클래스 초기화 순환), ThreadMXBean.findDeadlockedThreads·jstack 탐지, synchronized(BLOCKED, 인터럽트 불가) vs ReentrantLock(tryLock·lockInterruptibly) 복구",
   "라이브락(무작위 백오프)·기아(공정 락)·우선순위 역전(우선순위 상속) 비교표, 가상 스레드 pinning과 JEP 491",
   "경쟁 조건 유형(check-then-act, read-modify-write, 안전하지 않은 공개)과 원자 연산, jcstress·리뷰 체크리스트"
  ],
  "concl": "교착은 사후 탐지보다 락 순서 규약과 대기 상한이라는 설계 규칙으로 막아야 하며, 운영에서는 스레드 덤프 자동 수집과 진행 기반 헬스 체크로 탐지 시간을 줄이는 것이 바람직하다.",
  "kw": [
   "상호 배제",
   "점유와 대기",
   "비선점",
   "순환 대기",
   "락 순서",
   "tryLock",
   "findDeadlockedThreads",
   "라이브락",
   "기아"
  ]
 },
 "rel": [
  "jv-sync",
  "jv-locks-atomic",
  "jv-monitoring"
 ]
},
{
 "id": "jv-forkjoin",
 "s": "jv",
 "area": "동시성 심화·JMM",
 "title": "Fork/Join 프레임워크와 병렬 처리",
 "kw": [
  "분할 정복",
  "작업 훔치기(work-stealing)",
  "RecursiveTask·RecursiveAction",
  "공통 풀(commonPool)",
  "병렬 스트림·Spliterator",
  "순차 임계값",
  "암달의 법칙",
  "구스타프슨의 법칙"
 ],
 "cues": [
  [
   "Fork/Join 프레임워크의 핵심 아이디어와 작업 훔치기(work-stealing) 동작은?",
   "큰 작업을 임계값 이하가 될 때까지 재귀 분할(fork)하고 결과를 합치는(join) 분할 정복 병렬화입니다(JDK 7, JSR 166). 워커마다 양방향 덱(deque)을 두고 ① 자기 작업은 덱 머리에서 LIFO로 넣고 꺼내 캐시 지역성을 살리고 ② 할 일이 없는 워커는 다른 워커 덱의 꼬리에서 FIFO로 훔칩니다. 꼬리 쪽은 오래되고 큰 작업이라 한 번 훔치면 일감이 많고, 머리·꼬리가 달라 경합도 적습니다."
  ],
  [
   "RecursiveTask의 compute()를 작성할 때 fork·compute·join의 올바른 순서는?",
   "① 범위가 임계값 이하이면 순차 계산 ② 아니면 둘로 나눠 왼쪽 left.fork()로 덱에 넣고 ③ 오른쪽은 현재 스레드가 right.compute()로 직접 계산한 뒤 ④ 마지막에 left.join()으로 합칩니다. 둘 다 fork하고 기다리면 현재 스레드가 놀고, join을 fork 직후에 부르면 병렬성이 사라집니다. 여러 개면 invokeAll을 씁니다. 결과가 없으면 RecursiveAction을 씁니다."
  ],
  [
   "공통 풀(ForkJoinPool.commonPool)은 누가 쓰며 어떤 주의가 필요한가?",
   "병렬 스트림, 실행기를 지정하지 않은 CompletableFuture의 *Async 메서드(병렬도가 2 이상일 때), Arrays.parallelSort 등이 공유합니다. 기본 병렬도는 대체로 가용 CPU − 1이고 호출 스레드도 작업에 참여합니다. JVM 전체가 공유하므로 여기서 블로킹 I/O를 하면 다른 모든 병렬 작업이 굶습니다. 블로킹이 불가피하면 전용 풀이나 ManagedBlocker, I/O 동시성은 가상 스레드를 씁니다."
  ],
  [
   "순차 임계값(threshold)은 어떻게 정하나?",
   "분할·작업 객체 생성·스케줄링 오버헤드보다 잎 작업의 계산량이 충분히 커야 합니다. ForkJoinTask 문서는 한 작업이 대략 100~10,000개 기본 연산 단계를 수행하도록 권합니다. 너무 작으면 오버헤드가 지배하고, 너무 크면 부하 불균형으로 코어가 놉니다. 흔히 전체 크기 ÷ (병렬도 × 4) 정도로 조각을 만들고 측정(JMH)으로 조정합니다."
  ],
  [
   "암달의 법칙과 구스타프슨의 법칙을 식으로 쓰고, 병렬 비율 90%·코어 16개일 때 값을 구하면?",
   "암달(고정 문제 크기): S = 1 / ((1−p) + p/n) → 1 / (0.1 + 0.9/16) = 6.4배, 상한은 1/(1−p) = 10배. 구스타프슨(코어 수에 맞춰 문제 크기 확대): S = (1−p) + p·n → 0.1 + 0.9×16 = 14.5배. 암달은 직렬 구간이 확장성의 천장임을, 구스타프슨은 데이터가 커지면 병렬 효율이 유지될 수 있음을 보여 줍니다."
  ],
  [
   "병렬 스트림이 오히려 느리거나 틀리는 경우는?",
   "① 분할이 어려운 소스(LinkedList, Stream.iterate, 파일 줄 읽기) ② 원소 수·원소당 연산량이 작음 ③ 박싱·sorted·distinct·limit 같은 순서 의존 연산 ④ 공유 가변 상태(forEach에서 ArrayList.add) — 경쟁 조건 ⑤ 결합 법칙이 없거나 항등원이 아닌 identity로 reduce(예: reduce(10, sum)은 조각 수만큼 10이 더해짐) ⑥ 공통 풀 안에서 블로킹. 적합: 배열·IntStream.range, 무거운 CPU 연산, 결합적 연산."
  ]
 ],
 "notes": "## 1. 개념\n- **Fork/Join**: 분할 정복 알고리즘을 멀티코어에서 병렬로 돌리는 프레임워크(JDK 7, JSR 166, Doug Lea 논문 \"A Java Fork/Join Framework\" 2000). 알고리즘 분석은 알고리즘 노트 참고.\n- 구성: ForkJoinPool(워커 + 덱) / ForkJoinTask(경량 작업) / RecursiveTask<V>(결과 반환)·RecursiveAction(결과 없음)·CountedCompleter.\n## 2. 작업 훔치기 구조\n~~~text\n Worker-1 덱                Worker-2 덱(비어 있음)\n [머리] T8 T7 T4 T2 [꼬리]   []\n   ↑ push/pop (LIFO)            Worker-2가 Worker-1의 꼬리에서 T2를 훔침(FIFO)\n   자기 작업: 최근·작은 작업     → 오래되고 큰 작업 = 더 쪼갤 일감이 많음\n~~~\n| 비교 | ThreadPoolExecutor | ForkJoinPool |\n|---|---|---|\n| 작업 큐 | 공유 큐 1개 | 워커별 덱 + 외부 제출 큐 |\n| 적합 작업 | 독립적·블로킹 가능 요청 | 재귀 분할되는 CPU 작업 |\n| 대기 방식 | get()이 스레드를 막음 | join()이 기다리는 동안 다른 작업을 대신 실행 |\n| 대표 사용처 | 웹 요청 처리 | 병렬 스트림, parallelSort, 가상 스레드 스케줄러 |\n- asyncMode=true면 join 없는 이벤트형 작업을 FIFO로 처리합니다(가상 스레드 스케줄러가 FIFO 모드 ForkJoinPool, JEP 444).\n- **공통 풀**: 병렬 스트림, 실행기 없는 CompletableFuture.*Async, Arrays.parallelSort가 공유. 기본 병렬도는 대체로 CPU − 1, 호출 스레드도 참여. 설정은 속성 java.util.concurrent.ForkJoinPool.common.parallelism 또는 setParallelism(JDK 19+).\n\n~~~java\nimport java.util.concurrent.*;\nimport java.util.stream.*;\n\npublic class Main {\n    static final class SumTask extends RecursiveTask<Long> {\n        static final int THRESHOLD = 10_000;\n        final long[] a; final int lo, hi;\n        SumTask(long[] a, int lo, int hi) { this.a = a; this.lo = lo; this.hi = hi; }\n        @Override protected Long compute() {\n            if (hi - lo <= THRESHOLD) { long s = 0; for (int i = lo; i < hi; i++) s += a[i]; return s; }\n            int mid = (lo + hi) >>> 1;\n            SumTask left = new SumTask(a, lo, mid);\n            left.fork();                                     // 왼쪽은 덱에 → 도둑질 대상\n            long right = new SumTask(a, mid, hi).compute();  // 오른쪽은 현재 스레드가 직접\n            return right + left.join();                      // join은 마지막에\n        }\n    }\n    public static void main(String[] args) {\n        long[] a = LongStream.rangeClosed(1, 1_000_000).toArray();\n        try (ForkJoinPool pool = new ForkJoinPool(4)) {\n            long s = pool.invoke(new SumTask(a, 0, a.length));\n            System.out.println(\"fork/join sum=\" + s);                       // → fork/join sum=500000500000\n            long ps = pool.submit(() -> LongStream.of(a).parallel().sum()).join(); // 이 풀 안에서 병렬 스트림\n            System.out.println(\"parallel stream equal=\" + (s == ps));        // → parallel stream equal=true\n        }\n        int seq = IntStream.rangeClosed(1, 10).reduce(0, (x, y) -> x - y);  // 결합 법칙 없음: 순차 결과만 신뢰\n        System.out.println(\"sequential subtraction=\" + seq);                // → sequential subtraction=-55\n        int good = IntStream.rangeClosed(1, 1000).parallel().reduce(0, Integer::sum);\n        int bad = IntStream.rangeClosed(1, 1000).parallel().reduce(10, Integer::sum); // 10은 항등원 아님\n        boolean extra = (bad - good) % 10 == 0 && bad - good >= 10;        // 조각(잎) 수 × 10만큼 더해짐\n        System.out.println(\"good=\" + good + \" bad has extra 10s=\" + extra); // → good=500500 bad has extra 10s=true\n    }\n}\n~~~\n## 3. 병렬화 적합성 판단과 암달의 법칙\n- 암달: S(n) = 1 / ((1−p) + p/n), 상한 1/(1−p). 구스타프슨: S(n) = (1−p) + p·n(문제를 키울 때).\n- 분할·병합 오버헤드 c·n까지 넣은 모형 T(n) = T(1−p) + Tp/n + c·n은 최적 코어 수 n* ≈ √(Tp/c)를 줍니다. 코어를 더 넣으면 오히려 느려지는 구간이 있다는 뜻입니다(아래 수치는 가상의 예).\n\n~~~java\nimport java.util.Locale;\n\npublic class Main {\n    static double amdahl(double p, int n) { return 1.0 / ((1 - p) + p / n); }\n    static double gustafson(double p, int n) { return (1 - p) + p * n; }\n    public static void main(String[] args) {\n        double p = 0.9;\n        for (int n : new int[]{2, 4, 8, 16, 64})\n            System.out.printf(Locale.ROOT, \"n=%2d amdahl=%.2f eff=%.0f%% gustafson=%.1f%n\", n, amdahl(p, n), 100 * amdahl(p, n) / n, gustafson(p, n));\n        // → n= 2 amdahl=1.82 eff=91% gustafson=1.9\n        // → n= 4 amdahl=3.08 eff=77% gustafson=3.7\n        // → n= 8 amdahl=4.71 eff=59% gustafson=7.3\n        // → n=16 amdahl=6.40 eff=40% gustafson=14.5\n        // → n=64 amdahl=8.77 eff=14% gustafson=57.7\n        System.out.printf(Locale.ROOT, \"limit=%.1f%n\", 1 / (1 - p));           // → limit=10.0\n        double T = 1000, c = 5; int best = 1; double bestT = Double.MAX_VALUE;  // 가상의 예: 1000ms 작업, 코어당 조정 비용 5ms\n        for (int n = 1; n <= 64; n++) { double t = T * (1 - p) + T * p / n + c * n; if (t < bestT) { bestT = t; best = n; } }\n        System.out.printf(Locale.ROOT, \"best n=%d time=%.1fms speedup=%.2f sqrt-rule=%.1f%n\", best, bestT, T / bestT, Math.sqrt(T * p / c));\n        // → best n=13 time=234.2ms speedup=4.27 sqrt-rule=13.4\n    }\n}\n~~~\n| 판단 기준 | 병렬화 유리 | 병렬화 불리 |\n|---|---|---|\n| 데이터 소스 | 배열, ArrayList, IntStream.range | LinkedList, Stream.iterate, I/O 줄 |\n| 원소 수 × 원소당 비용 | 큼(CPU 집약) | 작음(오버헤드 지배) |\n| 연산 성질 | 무상태·결합적(sum, max) | 순서 의존(limit, sorted), 공유 가변 상태 |\n| 작업 성격 | 계산 위주 | 블로킹 I/O(→ 가상 스레드) |\n| 병합 비용 | 작음(숫자 합) | 큼(큰 컬렉션 병합) |\n## 4. 실무 연결·최신 동향\n- 컨테이너에서 병렬도는 JVM이 인식한 CPU 수(cgroup 할당량)를 따릅니다. CPU limit 1~2코어 파드는 공통 풀 병렬도가 1 수준이라 이득이 거의 없으니 -XX:ActiveProcessorCount로 명시하거나 전용 풀을 씁니다.\n- 서버는 요청 간 병렬성이 이미 코어를 채우므로 요청 경로의 병렬 스트림은 공통 풀 경합만 부릅니다. 요청 내부 병렬화는 배치·분석 작업에 한정하세요.\n- JDK 24에서 정식화된 Stream Gatherers의 mapConcurrent는 가상 스레드로 I/O형 변환을 동시에 수행해, I/O에 병렬 스트림을 쓰던 관행을 대체합니다. JDK 25 API 문서 기준 ForkJoinPool은 ScheduledExecutorService도 구현합니다(schedule 계열 @since 25).\n> 기술사 포인트: \"분할 정복 + 워커별 덱 + 꼬리 도둑질\" 구조도와 ThreadPoolExecutor 비교표를 그리고, 암달 수치 계산(p=0.9, n=16 → 6.4배, 상한 10배)과 오버헤드 모형으로 \"코어를 늘린다고 비례해 빨라지지 않는다\"는 견해를 정량으로 제시하세요.",
 "sum": "Fork/Join은 작업을 임계값까지 재귀 분할하고 워커별 덱에서 LIFO로 처리하며 유휴 워커가 다른 덱의 꼬리를 훔치는 작업 훔치기로 부하를 분산한다. 공통 풀은 병렬 스트림·CompletableFuture가 공유하므로 블로킹을 피해야 하고, 병렬화 이득은 암달의 법칙(직렬 비율이 상한 결정)과 분할 오버헤드, 데이터 소스의 분할 용이성으로 판단한다.",
 "essay": {
  "q": "Fork/Join 프레임워크에 대하여 가. 분할 정복과 작업 훔치기(work-stealing) 동작 원리 나. 공통 풀과 병렬 스트림 사용 시 주의사항 다. 암달의 법칙을 이용한 병렬화 효과 산정(병렬 비율 90%, 코어 4·16개)과 적합성 판단 기준을 설명하시오.",
  "intro": "클럭 향상이 멈춘 멀티코어 시대에 CPU 집약 작업의 처리 시간을 줄이려면 작업을 잘게 나눠 코어에 고르게 분배해야 하며, Java는 이를 위해 Fork/Join 프레임워크를 제공한다.",
  "body": [
   "구성(ForkJoinPool, ForkJoinTask, RecursiveTask·RecursiveAction)과 compute 패턴(임계값, left.fork → right.compute → left.join, invokeAll)",
   "작업 훔치기 구조도: 워커별 덱, 머리 LIFO·꼬리 FIFO 도둑질, join 중 다른 작업 실행, ThreadPoolExecutor 비교표, asyncMode와 가상 스레드 스케줄러",
   "공통 풀(CPU−1, 병렬 스트림·CompletableFuture 공유), 블로킹 금지·ManagedBlocker, 병렬 스트림 함정(분할 어려운 소스, 공유 가변 상태, 비결합 reduce), 컨테이너 CPU 할당",
   "암달 S=1/((1−p)+p/n): n=4 → 3.08배, n=16 → 6.4배, 상한 10배; 구스타프슨 14.5배; 오버헤드 모형과 최적 n≈√(Tp/c), 적합성 판단표"
  ],
  "concl": "Fork/Join은 CPU 집약·분할 용이 작업에 한정해 측정 기반으로 적용하고, I/O 동시성은 가상 스레드로 분리하는 것이 JDK 21 이후의 바람직한 역할 분담이다.",
  "kw": [
   "분할 정복",
   "작업 훔치기",
   "덱",
   "RecursiveTask",
   "공통 풀",
   "병렬 스트림",
   "임계값",
   "암달의 법칙",
   "구스타프슨"
  ]
 },
 "rel": [
  "jv-executors",
  "lc-stream",
  "md-virtual-threads"
 ]
}
);
