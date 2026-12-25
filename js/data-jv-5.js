/* Java 코넬 노트 데이터 (jv5) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "jv-locks-atomic",
 "s": "jv",
 "area": "동시성 기초",
 "title": "Lock·원자 변수와 CAS",
 "kw": [
  "ReentrantLock",
  "tryLock·Condition",
  "ReadWriteLock·StampedLock",
  "CAS",
  "ABA 문제",
  "LongAdder",
  "VarHandle",
  "락 프리·대기 프리"
 ],
 "cues": [
  [
   "synchronized 대신 ReentrantLock을 쓰는 이유 4가지와 대가는?",
   "① tryLock()·tryLock(timeout)으로 대기 포기(교착 회피) ② lockInterruptibly()로 인터럽트 가능한 대기 ③ 공정성(fair) 선택 ④ 하나의 락에 여러 Condition(notFull·notEmpty)을 둘 수 있음. 대가는 unlock을 finally에서 직접 호출해야 하는 책임(누락 시 영구 잠금)과 코드 장황함입니다. 기능이 필요 없으면 synchronized가 더 단순하고, JDK 24(JEP 491)부터 가상 스레드 고정(pinning) 문제도 대부분 사라졌습니다."
  ],
  [
   "CAS(Compare-And-Swap)의 동작 원리와 하드웨어 대응은?",
   "\"메모리 값이 기대값과 같을 때만 새 값으로 바꾸고 성공 여부를 반환\"하는 원자적 명령입니다. x86은 LOCK CMPXCHG(덧셈은 LOCK XADD), ARMv8은 LDXR/STXR 쌍 또는 LSE의 CAS 명령으로 구현됩니다. 실패하면 최신 값을 다시 읽어 재시도하는 루프(낙관적 동시성)를 돌며, 경합이 심하면 재시도가 늘어 성능이 떨어집니다."
  ],
  [
   "ABA 문제란 무엇이고 Java에서 어떻게 해결하나?",
   "스레드1이 값 A를 읽은 뒤 스레드2가 A→B→A로 바꾸면, 값만 비교하는 CAS는 변화를 못 알아채고 성공합니다. 락 프리 스택에서 노드를 재사용할 때 구조가 깨지는 원인입니다. 해결: AtomicStampedReference(참조+int 버전 스탬프를 함께 CAS), AtomicMarkableReference(boolean 표시). GC가 있는 Java에서는 노드 메모리 재사용으로 인한 ABA는 드물지만 값 기반 상태 머신에서는 여전히 생깁니다."
  ],
  [
   "AtomicLong과 LongAdder의 차이와 선택 기준은?",
   "AtomicLong은 하나의 변수에 CAS하므로 경합 시 재시도와 캐시 라인 핑퐁이 생깁니다. LongAdder(JDK 8)는 경합이 감지되면 스레드별로 다른 Cell(@Contended로 패딩)에 더해 경합을 분산하고 sum()에서 합칩니다. 쓰기가 많은 카운터·메트릭에는 LongAdder, 정확한 순간값이나 compareAndSet이 필요한 시퀀스·상태에는 AtomicLong을 씁니다. sum()은 원자적 스냅숏이 아닙니다."
  ],
  [
   "ReentrantReadWriteLock과 StampedLock을 비교하면?",
   "RRWL은 읽기 공유·쓰기 배타, 재진입 가능, Condition 지원, 쓰기→읽기 다운그레이드 가능(읽기→쓰기 업그레이드는 불가)입니다. StampedLock(JDK 8)은 long 스탬프 기반으로 낙관적 읽기(tryOptimisticRead 후 validate)를 제공해 읽기 위주에서 더 빠르지만, 재진입 불가·Condition 없음·사용이 까다롭다는 단점이 있습니다."
  ],
  [
   "락 프리(lock-free)와 대기 프리(wait-free)의 차이는?",
   "락 프리는 어떤 스레드가 멈춰도 시스템 전체로는 유한 단계 안에 누군가 진행함을 보장(개별 스레드는 굶을 수 있음)하고, 대기 프리는 모든 스레드가 각자 유한 단계 안에 완료함을 보장하는 더 강한 성질입니다. CAS 재시도 루프 기반 ConcurrentLinkedQueue(Michael-Scott 큐)는 락 프리이고, getAndAdd처럼 단일 원자 명령으로 끝나는 연산은 하드웨어 수준에서 대기 프리에 가깝습니다."
  ]
 ],
 "notes": "## 1. 개념\n- **명시적 락(java.util.concurrent.locks)**: JDK 5(JSR-166)에서 도입. synchronized(모니터, 상세는 synchronized 노트)가 못 하는 시간 제한·인터럽트·공정성·다중 조건 대기를 API로 제공. 내부는 AQS(AbstractQueuedSynchronizer): volatile int state + CAS + 대기 스레드 CLH 변형 큐 + LockSupport.park.\n- **원자 변수(java.util.concurrent.atomic)**: 락 없이 CAS 하나로 읽기-수정-쓰기를 원자화. 블로킹이 없어 문맥 교환이 없고 교착이 불가능.\n## 2. 락 종류 비교\n| 구분 | synchronized | ReentrantLock | ReentrantReadWriteLock | StampedLock |\n|---|---|---|---|---|\n| 재진입 | 가능 | 가능(holdCount) | 가능 | 불가 |\n| 시간 제한·인터럽트 | 불가 | tryLock(t), lockInterruptibly | 가능 | tryXxx(t) |\n| 공정성 | 비공정 | 선택(기본 비공정) | 선택 | 없음 |\n| 조건 변수 | wait/notify 1개 | Condition 여러 개 | 쓰기 락만 | 없음 |\n| 읽기 동시성 | 없음 | 없음 | 읽기 공유 | 낙관적 읽기(락 없음) |\n| 해제 | 블록 종료 시 자동 | finally에서 unlock 필수 | 필수 | 스탬프로 해제 |\n- 공정 락은 FIFO로 기아를 막지만 깨어난 스레드에 넘기는 비용 때문에 처리량이 낮음. 비공정(기본)은 막 도착한 스레드가 끼어들기(barging) 허용.\n- RRWL: 쓰기→읽기 다운그레이드 가능, 읽기→쓰기 업그레이드는 불가(두 읽기 스레드가 서로 기다려 교착). StampedLock은 tryOptimisticRead → 복사 → validate, 실패 시 readLock으로 폴백.\n\n~~~java\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.concurrent.locks.*;\n\npublic class Main {\n    static int plain, locked;\n    public static void main(String[] args) throws Exception {\n        AtomicInteger atomic = new AtomicInteger();\n        LongAdder adder = new LongAdder();\n        ReentrantLock lock = new ReentrantLock();\n        Thread[] ts = new Thread[4];\n        for (int i = 0; i < 4; i++) {\n            ts[i] = Thread.ofPlatform().start(() -> {\n                for (int k = 0; k < 100_000; k++) {\n                    plain++;                    // 비원자적 읽기-수정-쓰기\n                    atomic.incrementAndGet();   // CAS\n                    adder.increment();          // Cell 분산\n                    lock.lock();\n                    try { locked++; } finally { lock.unlock(); }\n                }\n            });\n        }\n        for (Thread t : ts) t.join();\n        assert plain <= 400_000;               // 잃어버린 갱신 가능(값은 매번 다름)\n        System.out.println(atomic.get() + \" \" + adder.sum() + \" \" + locked); // → 400000 400000 400000\n\n        lock.lock(); lock.lock();              // 재진입\n        var other = new CompletableFuture<Boolean>();\n        Thread.ofPlatform().start(() -> {\n            try { other.complete(lock.tryLock(50, TimeUnit.MILLISECONDS)); }\n            catch (InterruptedException e) { other.complete(false); }\n        }).join();\n        System.out.println(\"hold=\" + lock.getHoldCount() + \" otherGot=\" + other.get()); // → hold=2 otherGot=false\n        lock.unlock(); lock.unlock();\n    }\n}\n~~~\n## 3. CAS와 ABA\n- CAS(V, A, B): V==A이면 V←B, 아니면 실패. x86 LOCK CMPXCHG, ARMv8 LDXR/STXR 또는 LSE CAS. 실패 시 재읽기-재시도 루프.\n- **ABA**: A를 읽은 사이 A→B→A로 바뀌면 값 비교 CAS가 성공. 해결은 버전 스탬프(AtomicStampedReference).\n- **VarHandle**(JDK 9, JEP 193): 필드·배열 원소에 대한 CAS·getAndAdd·메모리 순서 모드를 표준 API로 제공(sun.misc.Unsafe 대체). 모드 비교는 JMM 노트.\n\n~~~java\nimport java.lang.invoke.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n    volatile int max;\n    static final VarHandle MAX;\n    static {\n        try { MAX = MethodHandles.lookup().findVarHandle(Main.class, \"max\", int.class); }\n        catch (ReflectiveOperationException e) { throw new ExceptionInInitializerError(e); }\n    }\n    void updateMax(int v) {                    // CAS 재시도 루프\n        int cur;\n        do { cur = (int) MAX.getVolatile(this); if (v <= cur) return; }\n        while (!MAX.compareAndSet(this, cur, v));\n    }\n    public static void main(String[] args) {\n        String a = \"A\", b = \"B\";\n        AtomicReference<String> ref = new AtomicReference<>(a);\n        String seen = ref.get();               // 스레드1: A 관찰\n        ref.set(b); ref.set(a);                // 스레드2: A→B→A\n        System.out.println(\"plain CAS: \" + ref.compareAndSet(seen, \"C\"));   // → plain CAS: true\n\n        AtomicStampedReference<String> sr = new AtomicStampedReference<>(a, 0);\n        sr.compareAndSet(a, b, 0, 1); sr.compareAndSet(b, a, 1, 2);\n        System.out.println(\"stamped CAS: \" + sr.compareAndSet(a, \"C\", 0, 1)); // → stamped CAS: false\n\n        Main m = new Main();\n        for (int v : new int[]{3, 9, 4, 7}) m.updateMax(v);\n        System.out.println(\"max=\" + m.max + \" witness=\" + (int) MAX.compareAndExchange(m, 5, 100)); // → max=9 witness=9\n    }\n}\n~~~\n## 4. 경합 분산과 진행 보장\n- **LongAdder**: base + Cell[](@Contended로 캐시 라인 분리). 경합 시 스레드 해시로 다른 셀에 더하고 sum()에서 합산 → 거짓 공유·CAS 실패 감소. 대신 메모리 증가, sum()은 스냅숏 아님. 캐시 라인·거짓 공유 원리는 컴퓨터구조 노트.\n| 진행 보장 | 정의 | 예 |\n|---|---|---|\n| 블로킹 | 락 보유자가 멈추면 모두 멈춤 | synchronized, ReentrantLock |\n| 장애 자유(obstruction-free) | 혼자 실행하면 완료 | 일부 STM |\n| 락 프리 | 시스템 전체는 항상 진행 | CAS 루프, ConcurrentLinkedQueue |\n| 대기 프리 | 모든 스레드가 유한 단계 완료 | 단일 getAndAdd, 일부 큐 알고리즘 |\n## 5. 실무 연결·최신 동향\n- 장애 패턴: unlock 누락(예외 경로) → 영구 대기, lock()을 try 안에 넣어 획득 실패 시 unlock하는 IllegalMonitorStateException, 공정 락 남용으로 처리량 저하, 핫 카운터 AtomicLong 경합(메트릭 라이브러리는 LongAdder 계열 사용).\n- 진단: 스레드 덤프의 \"parking to wait for <...ReentrantLock$NonfairSync>\"와 \"Locked ownable synchronizers\"로 보유자 추적(jcmd Thread.print -l).\n- 가상 스레드: JDK 21에서는 synchronized 안 블로킹이 캐리어를 고정(pinning)해 ReentrantLock 전환이 권장됐으나, JDK 24의 JEP 491로 synchronized도 언마운트 가능해짐. 네이티브 프레임 경유 블로킹 등 일부 고정은 남음.\n\n> 기술사 포인트: \"블로킹 락 vs 논블로킹 CAS\"를 축으로 비교표(재진입·공정성·조건·읽기 동시성)를 그리고, CAS의 하드웨어 명령·ABA·경합 시 재시도 비용과 LongAdder의 분산 해법을 한 흐름으로 쓰면 고득점.",
 "sum": "명시적 락(ReentrantLock·RRWL·StampedLock)은 AQS 위에서 시간 제한·인터럽트·공정성·다중 조건을 제공하고, 원자 변수는 하드웨어 CAS로 락 없이 원자적 갱신을 한다. CAS는 ABA와 경합 시 재시도 비용이 약점이며 각각 스탬프와 LongAdder의 셀 분산으로 대응한다.",
 "essay": {
  "q": "Java의 동기화 기법에 대하여 가. synchronized와 ReentrantLock·ReadWriteLock·StampedLock 비교 나. CAS의 원리와 ABA 문제 및 해결 방안 다. 고경합 카운터 설계 시 AtomicLong과 LongAdder의 선택 기준을 설명하시오.",
  "intro": "멀티코어 환경의 공유 상태 보호는 블로킹 락과 논블로킹 CAS 두 축으로 나뉘며, 경합 수준과 필요한 기능에 따라 선택해야 한다.",
  "body": [
   "AQS 구조(state·CAS·대기 큐·park)와 synchronized·ReentrantLock·RRWL·StampedLock 비교표(재진입·tryLock·공정성·Condition·낙관적 읽기)",
   "CAS 정의와 LOCK CMPXCHG·LDXR/STXR, 재시도 루프, ABA 시나리오와 AtomicStampedReference, VarHandle(JEP 193)",
   "AtomicLong 경합 시 CAS 실패·캐시 라인 핑퐁 vs LongAdder Cell 분산·@Contended, sum() 비원자성",
   "진행 보장(블로킹·락 프리·대기 프리)과 장애 패턴(unlock 누락, 공정 락 남용), JEP 491 이후 가상 스레드 지침"
  ],
  "concl": "기본은 synchronized로 단순하게, 기능이 필요할 때 ReentrantLock, 읽기 위주는 StampedLock, 고경합 집계는 LongAdder로 가되 모든 선택은 부하 테스트와 스레드 덤프로 검증해야 한다.",
  "kw": [
   "ReentrantLock",
   "AQS",
   "tryLock",
   "StampedLock",
   "CAS",
   "ABA",
   "AtomicStampedReference",
   "LongAdder",
   "락 프리"
  ]
 },
 "rel": [
  "jv-sync",
  "jv-jmm",
  "jv-concurrent-collections"
 ]
},
{
 "id": "jv-executors",
 "s": "jv",
 "area": "동시성 기초",
 "title": "Executor·스레드 풀과 CompletableFuture",
 "kw": [
  "ThreadPoolExecutor",
  "작업 큐·거부 정책",
  "풀 크기 산정",
  "리틀의 법칙",
  "CompletableFuture",
  "thenCompose·allOf",
  "commonPool",
  "종료 절차"
 ],
 "cues": [
  [
   "ThreadPoolExecutor가 새 작업을 받을 때의 처리 순서는?",
   "① 실행 중 스레드 수 < corePoolSize이면 새 스레드 생성 ② 아니면 작업 큐에 넣기(offer) ③ 큐가 가득 차고 스레드 수 < maximumPoolSize이면 스레드 추가 ④ 그래도 안 되면 RejectedExecutionHandler 호출. 즉 큐가 차기 전에는 max까지 늘지 않으므로, 무한 큐를 쓰면 maximumPoolSize는 의미가 없습니다."
  ],
  [
   "Executors.newFixedThreadPool과 newCachedThreadPool의 운영 위험은?",
   "newFixedThreadPool은 무한 LinkedBlockingQueue를 써서 처리가 밀리면 작업이 무한히 쌓여 메모리 부족(OOM)과 지연 폭증이 납니다. newCachedThreadPool은 SynchronousQueue + 최대 Integer.MAX_VALUE 스레드라 부하 시 스레드 폭증(네이티브 메모리·문맥 교환)이 납니다. 운영에서는 유한 큐·상한·거부 정책·스레드 이름을 명시한 ThreadPoolExecutor를 직접 만듭니다."
  ],
  [
   "거부 정책 4가지와 CallerRunsPolicy가 배압이 되는 이유는?",
   "AbortPolicy(기본, RejectedExecutionException), CallerRunsPolicy(제출 스레드가 직접 실행), DiscardPolicy(조용히 버림), DiscardOldestPolicy(가장 오래된 작업 버리고 재시도). CallerRuns는 제출자가 작업을 실행하는 동안 새 작업을 제출하지 못하므로 유입 속도가 자연히 처리 속도로 줄어드는 배압(back-pressure)이 됩니다. 단, 요청 스레드 지연이 늘어납니다."
  ],
  [
   "스레드 풀 크기 산정 공식과 리틀의 법칙 적용은?",
   "CPU 바운드는 코어 수 N 또는 N+1, I/O 바운드는 N × 목표 사용률 U × (1 + W/C)(W 대기 시간, C 계산 시간)입니다. 리틀의 법칙 L = λ × W로 필요한 동시성(초당 1,200건 × 50ms = 60)을 구합니다. 하류 자원(DB 커넥션 풀)이 상한이면 스레드를 늘려도 처리량은 늘지 않으므로 병목 자원 기준으로 맞춥니다."
  ],
  [
   "thenApply와 thenCompose의 차이, allOf 사용법은?",
   "thenApply는 결과를 동기 함수로 변환(map)하고, thenCompose는 결과로 또 다른 CompletableFuture를 반환하는 함수를 평탄화(flatMap)해 비동기 호출을 순차 연결합니다. thenApply에 비동기 함수를 넣으면 CompletableFuture<CompletableFuture<T>>가 됩니다. allOf는 CompletableFuture<Void>를 반환하므로 완료 후 각 future를 join해 결과를 모읍니다."
  ],
  [
   "ExecutorService의 올바른 종료 절차는?",
   "① shutdown()으로 새 작업을 거부하고 남은 작업은 수행 ② awaitTermination(timeout)으로 유한 대기 ③ 시간 초과 시 shutdownNow()로 인터럽트를 보내고 대기 작업 목록 반환 ④ 다시 awaitTermination. JDK 19부터 ExecutorService가 AutoCloseable이라 try-with-resources의 close()가 shutdown 후 완료까지 기다립니다. 쿠버네티스에서는 SIGTERM 후 terminationGracePeriodSeconds 안에 끝나도록 설계합니다."
  ]
 ],
 "notes": "## 1. 개념\n- **Executor 프레임워크**(JDK 5): \"작업 제출\"과 \"실행 방식(스레드 생성·재사용·스케줄)\"을 분리. Executor → ExecutorService(생명주기·Future) → ScheduledExecutorService.\n- 목적: 스레드 생성 비용 상각, 동시성 상한(자원 보호), 큐로 버스트 흡수. 가상 스레드(JDK 21, JEP 444)는 \"풀링 대신 작업당 하나\"가 원칙이라 상한은 Semaphore로(상세는 가상 스레드 노트).\n## 2. ThreadPoolExecutor 구조\n| 파라미터 | 의미 | 함정 |\n|---|---|---|\n| corePoolSize | 유지 스레드 수 | prestartAllCoreThreads로 미리 생성 |\n| maximumPoolSize | 상한 | 큐가 가득 찬 뒤에만 증가 |\n| keepAliveTime | 초과 스레드 유휴 종료 | allowCoreThreadTimeOut으로 core도 종료 |\n| workQueue | 대기 큐 | 무한 큐면 max 무의미·OOM |\n| ThreadFactory | 이름·데몬 | 이름 없으면 덤프 분석 곤란 |\n| RejectedExecutionHandler | 포화 시 정책 | Discard는 유실을 숨김 |\n- 예외: execute는 UncaughtExceptionHandler로, submit은 Future 안에 갇혀 get() 전까지 안 보임(로그 누락 단골).\n- 거부 정책: Abort(기본·예외), CallerRuns(제출자가 실행 → 배압), Discard(유실 숨김), DiscardOldest.\n\n~~~java\nimport java.util.concurrent.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        CountDownLatch gate = new CountDownLatch(1);      // 작업을 붙잡아 둠\n        ThreadPoolExecutor pool = new ThreadPoolExecutor(2, 4, 30, TimeUnit.SECONDS,\n            new ArrayBlockingQueue<>(2), Thread.ofPlatform().name(\"worker-\", 1).factory(),\n            new ThreadPoolExecutor.AbortPolicy());\n        for (int i = 1; i <= 7; i++) {\n            try {\n                pool.execute(() -> { try { gate.await(); } catch (InterruptedException e) { } });\n                System.out.println(\"t\" + i + \" pool=\" + pool.getPoolSize() + \" queue=\" + pool.getQueue().size());\n            } catch (RejectedExecutionException e) { System.out.println(\"t\" + i + \" REJECTED\"); }\n        }\n        // → t1 pool=1 queue=0 / t2 pool=2 queue=0   (core까지 스레드)\n        // → t3 pool=2 queue=1 / t4 pool=2 queue=2   (큐 적재)\n        // → t5 pool=3 queue=2 / t6 pool=4 queue=2   (큐 포화 → max까지)\n        // → t7 REJECTED\n        gate.countDown();\n        pool.shutdown();\n        if (!pool.awaitTermination(5, TimeUnit.SECONDS)) pool.shutdownNow();\n        System.out.println(\"completed=\" + pool.getCompletedTaskCount()); // → completed=6\n    }\n}\n~~~\n## 3. 풀 크기 산정\n- CPU 바운드: N 또는 N+1(페이지 폴트 등 멈춤 대비). I/O 바운드: N × U × (1 + W/C). 리틀의 법칙 L = λW로 동시성 검산, 병렬화 한계는 암달의 법칙.\n\n~~~python\ncores, u, w, c = 8, 0.8, 45.0, 5.0       # 가상의 서비스: 대기 45ms, 계산 5ms\nprint(cores + 1, round(cores * u * (1 + w / c)))   # → 9 64\nlam, lat = 1200, (w + c) / 1000          # 초당 1,200건, 50ms\nprint(round(lam * lat))                  # → 60  (필요 동시성 L)\nprint(round(20 / lat))                   # → 400 (요청이 커넥션을 50ms 쥘 때 DB 풀 20개의 처리량 상한)\ns = 0.1                                  # 암달: 직렬 10%\nprint([round(1 / (s + (1 - s) / n), 2) for n in (4, 16, 64)])  # → [3.08, 6.4, 8.77]\n~~~\n- 컨테이너: availableProcessors()는 cgroup CPU limit(quota)을 반영. JDK 19부터 CPU shares(request)는 계산에서 제외(JDK-8281181, 11·17 업데이트에 백포트). 고정하려면 -XX:ActiveProcessorCount.\n## 4. CompletableFuture 조합\n| 메서드 | 의미 | 비유 |\n|---|---|---|\n| thenApply | 결과 변환 | map |\n| thenCompose | 비동기 호출 순차 연결 | flatMap |\n| thenCombine | 독립 작업 2개 병합 | zip |\n| allOf / anyOf | 전부 / 하나 완료 | 팬아웃·팬인 |\n| exceptionally / handle | 실패 복구 / 성공·실패 공통 처리 | catch / finally+값 |\n| orTimeout / completeOnTimeout | 시한(JDK 9) | 타임아웃 |\n- Async 메서드에 Executor를 안 주면 ForkJoinPool.commonPool(병렬도 = 코어−1) 사용 → 블로킹 I/O를 넣으면 병렬 스트림까지 굶음. 전용 Executor 전달.\n- cancel(true)는 실행 중 작업을 인터럽트 안 함. 예외는 join이 CompletionException, get이 ExecutionException으로 감쌈.\n\n~~~java\nimport java.util.concurrent.*;\nimport java.util.stream.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        try (ExecutorService io = Executors.newFixedThreadPool(4)) {    // 전용 풀\n            var user = CompletableFuture.supplyAsync(() -> \"user7\", io);\n            var orders = user.thenCompose(u -> CompletableFuture.supplyAsync(() -> u.length() * 10, io));\n            var price = CompletableFuture.supplyAsync(() -> 1200, io)\n                .thenCombine(CompletableFuture.supplyAsync(() -> 0.9, io), (p, r) -> (int) (p * r));\n            System.out.println(orders.join() + \" \" + price.join());      // → 50 1080\n\n            var fs = IntStream.rangeClosed(1, 3).mapToObj(i -> CompletableFuture.supplyAsync(() -> \"u\" + i, io)).toList();\n            String all = CompletableFuture.allOf(fs.toArray(CompletableFuture[]::new))\n                .thenApply(v -> fs.stream().map(CompletableFuture::join).collect(Collectors.joining(\",\"))).join();\n            System.out.println(all);                                       // → u1,u2,u3\n\n            String r = CompletableFuture.<String>supplyAsync(() -> { throw new IllegalStateException(\"db down\"); }, io)\n                .thenApply(s -> s + \"!\")                 // 실패 시 건너뜀\n                .exceptionally(ex -> \"fallback(\" + ex.getCause().getMessage() + \")\").join();\n            System.out.println(r);                                         // → fallback(db down)\n\n            var never = new CompletableFuture<String>();\n            System.out.println(never.completeOnTimeout(\"default\", 50, TimeUnit.MILLISECONDS).join()); // → default\n        }\n    }\n}\n~~~\n## 5. 실무 연결·최신 동향\n- 장애 패턴: 무한 큐 적체로 지연 폭증·OOM, 같은 풀에 하위 작업을 제출하고 get()으로 기다리는 풀 교착(thread starvation deadlock), commonPool 블로킹, submit 예외 유실, ThreadLocal(MDC) 누수.\n- 관측: 활성 스레드·큐 길이·완료 수를 메트릭으로 노출(큐 길이는 오토스케일 신호). 종료는 SIGTERM → shutdown/awaitTermination을 grace period 안에.\n- 구조적 동시성(StructuredTaskScope, JDK 27에서 7차 프리뷰 JEP 533)이 CompletableFuture의 취소·예외 전파 문제를 대체하는 방향(상세는 구조적 동시성 노트).\n\n> 기술사 포인트: TPE 처리 순서(core → 큐 → max → 거부)를 그림으로 그리고, 풀 크기를 \"공식 + 리틀의 법칙 + 병목 자원\" 세 단계로 계산해 보이면 계산형·설계형 문제 모두 대응된다.",
 "sum": "ThreadPoolExecutor는 core → 큐 → max → 거부 정책 순으로 작업을 받으며, 유한 큐와 명시적 거부 정책·스레드 이름이 운영의 기본이다. 풀 크기는 N×U×(1+W/C)와 리틀의 법칙, 병목 자원으로 정하고, CompletableFuture는 전용 Executor 위에서 thenCompose·allOf·exceptionally로 조합한다.",
 "essay": {
  "q": "Java 스레드 풀에 대하여 가. ThreadPoolExecutor의 구성 요소와 작업 처리 순서 나. I/O 바운드 서비스의 스레드 풀 크기 산정 방법(리틀의 법칙 포함) 다. CompletableFuture를 이용한 비동기 조합과 운영 시 고려사항을 설명하시오.",
  "intro": "스레드 풀은 스레드 생성 비용을 상각하고 동시성 상한으로 자원을 보호하는 장치로, 큐·상한·거부 정책 설계가 장애 내성을 좌우한다.",
  "body": [
   "TPE 파라미터 표(core·max·keepAlive·workQueue·ThreadFactory·거부 정책)와 처리 순서 그림, Executors 팩토리의 무한 큐·무제한 스레드 위험",
   "풀 크기: CPU 바운드 N+1, I/O 바운드 N×U×(1+W/C), L=λW 검산, DB 커넥션 등 병목 자원 상한, 컨테이너 CPU limit과 availableProcessors",
   "CompletableFuture: thenApply/thenCompose/thenCombine/allOf/exceptionally/orTimeout, commonPool 블로킹 금지와 전용 Executor",
   "운영: 거부 정책과 배압(CallerRuns), submit 예외 유실, 풀 교착, 종료 절차(shutdown→awaitTermination→shutdownNow)와 grace period, 큐 길이 메트릭"
  ],
  "concl": "풀은 \"유한하고, 이름 있고, 관측되고, 정상 종료되는\" 자원이어야 하며, I/O 중심 서비스는 가상 스레드와 구조적 동시성으로 옮기되 하류 자원 보호용 상한은 계속 유지해야 한다.",
  "kw": [
   "ThreadPoolExecutor",
   "corePoolSize",
   "작업 큐",
   "거부 정책",
   "CallerRunsPolicy",
   "리틀의 법칙",
   "thenCompose",
   "commonPool",
   "awaitTermination"
  ]
 },
 "rel": [
  "jv-forkjoin",
  "md-virtual-threads",
  "jv-concurrency-hazards"
 ]
},
{
 "id": "jv-jmm",
 "s": "jv",
 "area": "동시성 심화·JMM",
 "title": "자바 메모리 모델(JMM)과 happens-before",
 "kw": [
  "가시성·원자성·순서",
  "재정렬",
  "happens-before",
  "volatile",
  "이중 검사 잠금(DCL)",
  "final 필드 의미론",
  "안전한 공개",
  "VarHandle 메모리 순서 모드"
 ],
 "cues": [
  [
   "JMM이 필요한 이유와 다루는 세 가지 문제는?",
   "컴파일러(JIT)와 CPU는 단일 스레드 결과만 같으면 명령을 재정렬하고, 코어별 캐시·스토어 버퍼 때문에 쓰기가 다른 코어에 늦게 보입니다. JMM(JLS 17장, JSR-133으로 JDK 5에서 개정)은 어떤 쓰기가 어떤 읽기에 보이는지 규정해 ① 가시성 ② 원자성(long/double 비volatile 쓰기 분할 허용 포함) ③ 순서(재정렬) 문제를 플랫폼 독립적으로 정의합니다."
  ],
  [
   "happens-before 규칙 6가지 이상?",
   "① 프로그램 순서: 같은 스레드에서 앞선 동작 ② 모니터 락: unlock → 이후 같은 락의 lock ③ volatile: 쓰기 → 이후 같은 변수 읽기 ④ 스레드 시작: start() → 그 스레드의 모든 동작 ⑤ 스레드 종료: 스레드의 모든 동작 → join() 반환 ⑥ 인터럽트: interrupt() → 인터럽트 감지 ⑦ 생성자 종료 → finalizer ⑧ 이행성(A→B, B→C면 A→C). java.util.concurrent의 큐 put → take, Future 완료 → get도 happens-before를 보장합니다."
  ],
  [
   "volatile이 보장하는 것과 보장하지 않는 것은?",
   "보장: 쓰기가 즉시 다른 스레드의 읽기에 보이는 가시성, volatile 쓰기 이전의 쓰기들이 그 쓰기 뒤로, volatile 읽기 이후의 읽기들이 그 읽기 앞으로 재정렬되지 않는 순서(release/acquire + 전체 순서), long/double 쓰기의 원자성. 미보장: count++ 같은 복합 연산의 원자성(읽기-수정-쓰기 사이에 끼어듦) → AtomicInteger나 락이 필요합니다."
  ],
  [
   "이중 검사 잠금(DCL)에서 volatile이 없으면 무엇이 깨지나?",
   "instance = new X()는 ① 메모리 할당 ② 생성자 실행 ③ 참조 대입으로 나뉘는데, ②와 ③이 재정렬되면 다른 스레드가 락 없이 첫 번째 null 검사에서 non-null 참조를 보고 필드가 기본값인 미완성 객체를 사용할 수 있습니다. instance를 volatile로 선언하면 volatile 쓰기의 release 의미로 생성자 쓰기가 먼저 보입니다. 더 간단한 대안은 홀더 관용구나 enum 싱글턴입니다."
  ],
  [
   "final 필드 의미론과 안전한 공개(safe publication) 방법은?",
   "생성자가 끝날 때 final 필드가 고정(freeze)되어, 생성 중 this가 새지 않았다면 어떤 스레드든 동기화 없이도 final 필드의 완성된 값(및 그것이 가리키는 객체 그래프)을 봅니다. 안전한 공개 방법: ① static 초기화자 ② volatile 필드나 AtomicReference에 저장 ③ final 필드에 저장 ④ 락으로 보호된 필드에 저장 ⑤ 동시성 컬렉션(ConcurrentHashMap, BlockingQueue)에 넣기."
  ],
  [
   "VarHandle의 메모리 순서 모드 4가지를 강도 순으로 설명하면?",
   "① plain: 일반 필드 접근, 순서·가시성 보장 없음 ② opaque: 같은 변수에 대한 일관성(쓰기가 결국 보이고 역행하지 않음)만, 다른 변수와의 순서 없음 ③ acquire/release: release 쓰기 이전 동작이 acquire 읽기 이후에 보이는 인과 순서(메시지 전달용, 전체 순서 없음) ④ volatile: 순차 일관성(SC) 전체 순서. 약한 모드일수록 펜스가 적어 빠르지만 추론이 어렵습니다."
  ]
 ],
 "notes": "## 1. 개념\n- **JMM(Java Memory Model)**: 멀티스레드 프로그램에서 \"읽기가 어떤 쓰기의 값을 볼 수 있는가\"를 정한 규칙(JLS 17장). JDK 5에서 JSR-133으로 개정되어 volatile·final 의미가 강화됨.\n- 목표: 하드웨어(x86 TSO, ARM·POWER 약한 모델)와 JIT 최적화를 허용하면서, **데이터 경쟁이 없는(data-race-free) 프로그램은 순차 일관성(SC)처럼 동작**함을 보장(DRF-SC).\n## 2. 세 가지 문제와 원인\n| 문제 | 증상 | 원인 | 해결 |\n|---|---|---|---|\n| 가시성 | 다른 스레드의 쓰기가 안 보임, 무한 루프 | 레지스터 보관·JIT 루프 호이스팅, 스토어 버퍼 | volatile, 락, Atomic |\n| 원자성 | count++ 갱신 유실 | 읽기-수정-쓰기 분리, long/double 분할 쓰기 허용 | 락, CAS |\n| 순서 | 미완성 객체 관찰, 플래그만 먼저 보임 | 컴파일러·CPU 재정렬 | happens-before 확보 |\n- 재정렬 예: x=y=0에서 T1(x=1; r1=y), T2(y=1; r2=x) → r1=r2=0이 가능(x86에서도 스토어 버퍼로 발생). 이런 결과는 실행 검사로 재현이 비결정적이라 OpenJDK의 jcstress 같은 도구로 확률적으로 확인.\n- 캐시 일관성(MESI)은 같은 주소의 일관성만 주고, 서로 다른 주소 간 순서는 메모리 장벽이 담당(상세는 컴퓨터구조 노트).\n## 3. happens-before (hb)\n- A hb B이면 A의 결과가 B에 보이고 A가 B보다 앞선 것처럼 보장. 규칙: 프로그램 순서, unlock→lock, volatile 쓰기→읽기, start()→스레드 동작, 스레드 동작→join(), interrupt→감지, 이행성. j.u.c(BlockingQueue put→take, Future 완료→get, CountDownLatch countDown→await 반환)도 hb 제공.\n- **데이터 경쟁**: 두 스레드가 같은 변수에 접근하고 하나 이상이 쓰기이며 hb 관계가 없을 때. 경쟁이 있으면 \"있을 수 없어 보이는\" 값도 허용.\n\n~~~java\nimport java.util.concurrent.atomic.*;\n\npublic class Main {\n    static volatile boolean running = true;   // volatile 없으면 JIT가 읽기를 루프 밖으로 끌어내 멈추지 않을 수 있음\n    static int data;\n    static volatile int vcount;\n\n    public static void main(String[] args) throws Exception {\n        Thread spinner = Thread.ofPlatform().start(() -> { long n = 0; while (running) n++; });\n        Thread.sleep(20);\n        running = false;                       // volatile 쓰기 hb 이후의 volatile 읽기\n        spinner.join(2000);\n        System.out.println(\"stopped=\" + !spinner.isAlive());    // → stopped=true\n\n        data = 41;                             // start() 이전 쓰기 → 새 스레드에 보임\n        Thread t = Thread.ofPlatform().start(() -> data = data + 1);\n        t.join();                              // 스레드의 쓰기 → join 이후 보임\n        System.out.println(\"data=\" + data);   // → data=42\n\n        AtomicInteger acount = new AtomicInteger();\n        Thread[] ts = new Thread[4];\n        for (int i = 0; i < 4; i++)\n            ts[i] = Thread.ofPlatform().start(() -> { for (int k = 0; k < 50_000; k++) { vcount++; acount.incrementAndGet(); } });\n        for (Thread x : ts) x.join();\n        assert vcount <= 200_000;              // volatile++는 원자적이지 않음(값은 매번 다름)\n        System.out.println(\"atomic=\" + acount.get());           // → atomic=200000\n    }\n}\n~~~\n## 4. volatile·DCL·final과 안전한 공개\n- **volatile**: 가시성 + 순서(쓰기 = release, 읽기 = acquire, 전체 순서) + long/double 원자성. 복합 연산 원자성은 없음. x86에서는 volatile 쓰기 뒤에 StoreLoad 장벽(lock 접두 명령)이 들어가 비용이 쓰기 쪽에 몰림.\n- **DCL**: instance 필드가 volatile이어야 생성자 쓰기가 참조 공개보다 먼저 보임. 대안: 홀더 관용구(클래스 초기화 락, JLS 12.4.2), enum 싱글턴(상세는 생성 패턴 노트).\n- **final 필드**: 생성자 종료 시 고정 → this가 새지 않으면 동기화 없이도 완성된 값이 보임. record·불변 객체가 스레드 안전한 근거.\n- **안전한 공개**: static 초기화, volatile·AtomicReference, final 필드, 락 보호 필드, 동시성 컬렉션에 저장.\n~~~text\nDCL (volatile instance)\nif (instance == null)            ← 락 없는 1차 검사(volatile 읽기 = acquire)\n  synchronized (X.class)\n    if (instance == null)        ← 2차 검사\n      instance = new X();        ← 생성자 쓰기 → volatile 쓰기(release)로 공개\n~~~\n## 5. VarHandle 메모리 순서 모드 (JDK 9, JEP 193)\n| 모드 | 메서드 | 보장 | 용도 |\n|---|---|---|---|\n| plain | get/set | 없음(일반 필드) | 단일 스레드·락 내부 |\n| opaque | getOpaque/setOpaque | 변수별 일관성, 진행(결국 보임) | 진행 플래그·통계 |\n| acquire/release | getAcquire/setRelease | 인과 순서(메시지 전달) | 단일 생산자 큐, 락 구현 |\n| volatile | getVolatile/setVolatile, CAS | 전체 순서(SC) | 일반적 공유 변수 |\n- 펜스: fullFence, acquireFence, releaseFence, loadLoadFence, storeStoreFence.\n\n~~~java\nimport java.lang.invoke.*;\n\npublic class Main {\n    int payload;\n    boolean ready;\n    static final VarHandle READY;\n    static {\n        try { READY = MethodHandles.lookup().findVarHandle(Main.class, \"ready\", boolean.class); }\n        catch (ReflectiveOperationException e) { throw new ExceptionInInitializerError(e); }\n    }\n    public static void main(String[] args) throws Exception {\n        Main m = new Main();\n        int[] seen = new int[1];\n        Thread consumer = Thread.ofPlatform().start(() -> {\n            while (!(boolean) READY.getAcquire(m)) Thread.onSpinWait();  // acquire 읽기\n            seen[0] = m.payload;                                           // 반드시 42\n        });\n        m.payload = 42;                        // ① 일반 쓰기\n        READY.setRelease(m, true);             // ② release: ①이 ② 뒤로 가지 않음\n        consumer.join();\n        System.out.println(\"payload=\" + seen[0]);                        // → payload=42\n\n        READY.setOpaque(m, false);\n        boolean cas = READY.compareAndSet(m, false, true);                 // volatile 의미의 CAS\n        System.out.println(\"cas=\" + cas + \" now=\" + (boolean) READY.getVolatile(m)); // → cas=true now=true\n    }\n}\n~~~\n## 6. 실무 연결·최신 동향\n- 장애 패턴: 비volatile 종료 플래그로 Pod가 SIGTERM 후 안 끝남, 초기화 전 설정 객체 공개(DCL 오용), HashMap을 여러 스레드가 갱신해 데이터 손상, 생성자에서 this 누출(리스너 등록·스레드 시작).\n- x86(TSO)에서 우연히 동작하던 코드가 ARM(Graviton·Apple Silicon) 이전 후 깨지는 사례가 있어, 멀티 아키텍처 이미지 전환 시 동시성 코드 점검 대상.\n- 원칙: 공유 가변 상태 최소화 → 불변·스레드 한정 → j.u.c 고수준 도구 → 락 → volatile → VarHandle 약한 모드 순으로 내려갈 것.\n\n> 기술사 포인트: \"가시성·원자성·순서\" 3대 문제를 표로 정리하고, happens-before 규칙과 DCL 재정렬 시나리오를 그림으로 보인 뒤 VarHandle 모드 비교로 마무리하면 원리·적용을 모두 갖춘 답안이 된다.",
 "sum": "JMM은 JIT·CPU의 재정렬과 캐시 지연 속에서 어떤 쓰기가 어떤 읽기에 보이는지를 happens-before로 규정하며, 데이터 경쟁이 없으면 순차 일관성을 보장한다. volatile은 가시성과 순서를 주지만 복합 연산 원자성은 주지 않고, DCL·final 필드·안전한 공개·VarHandle 모드는 모두 이 규칙 위에서 설명된다.",
 "essay": {
  "q": "자바 메모리 모델(JMM)에 대하여 가. 멀티스레드 환경의 가시성·원자성·순서 문제와 원인 나. happens-before 규칙과 volatile의 의미 다. 이중 검사 잠금(DCL) 문제와 안전한 공개 방법을 설명하시오.",
  "intro": "JMM은 하드웨어·컴파일러 최적화를 허용하면서 올바르게 동기화된 프로그램에 순차 일관성을 보장하기 위한 언어 수준의 계약이다.",
  "body": [
   "3대 문제 표: 가시성(캐시·스토어 버퍼·JIT 호이스팅), 원자성(count++, long/double), 순서(컴파일러·CPU 재정렬, r1=r2=0 예), MESI와 메모리 장벽의 역할 구분",
   "happens-before 규칙(프로그램 순서·모니터·volatile·start·join·interrupt·이행성)과 데이터 경쟁, DRF-SC 보장",
   "volatile의 가시성·release/acquire·전체 순서와 비원자성, DCL 재정렬 시나리오와 volatile 해법, 홀더 관용구·enum 대안",
   "final 필드 고정과 안전한 공개 5가지, VarHandle 모드(plain·opaque·acquire/release·volatile) 비교와 ARM 이전 시 점검"
  ],
  "concl": "JMM 지식의 실무적 결론은 \"직접 재정렬을 다루지 말고 불변 객체와 j.u.c 고수준 도구로 happens-before를 얻는 것\"이며, 약한 메모리 모드는 측정으로 필요가 입증된 라이브러리 코드에만 써야 한다.",
  "kw": [
   "가시성",
   "재정렬",
   "happens-before",
   "volatile",
   "데이터 경쟁",
   "DCL",
   "final 필드",
   "안전한 공개",
   "VarHandle"
  ]
 },
 "rel": [
  "jv-locks-atomic",
  "jv-sync",
  "md-creational"
 ]
}
);
