/* Java 코넬 노트 데이터 (lc6) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "lc-lambda",
 "s": "lc",
 "area": "컬렉션·함수형·I/O",
 "title": "람다·함수형 인터페이스·메서드 참조",
 "kw": [
  "함수형 인터페이스(SAM)",
  "java.util.function",
  "invokedynamic·LambdaMetafactory",
  "effectively final",
  "메서드 참조 4종",
  "함수 합성",
  "기본형 특수화",
  "람다의 this"
 ],
 "cues": [
  [
   "함수형 인터페이스의 정의와 @FunctionalInterface의 역할은?",
   "추상 메서드가 정확히 1개인 인터페이스(SAM, Single Abstract Method)입니다. default·static 메서드와 Object의 public 메서드(equals 등)를 다시 선언한 것은 개수에 넣지 않습니다. @FunctionalInterface는 없어도 람다 대상이 되지만, 붙이면 추상 메서드가 2개 이상일 때 컴파일 오류를 내 API 계약을 고정합니다."
  ],
  [
   "java.util.function의 4대 계열과 시그니처는?",
   "① Supplier<T>: () → T (get) ② Consumer<T>: T → void (accept) ③ Function<T,R>: T → R (apply) ④ Predicate<T>: T → boolean (test). 여기서 Bi 계열(인자 2개), UnaryOperator·BinaryOperator(입출력 같은 타입), 기본형 특수화(IntFunction, ToIntFunction, IntUnaryOperator, ObjIntConsumer 등)가 파생되어 모두 43개입니다."
  ],
  [
   "람다와 익명 클래스는 컴파일·실행 방식이 어떻게 다른가?",
   "익명 클래스는 컴파일 시 별도 클래스 파일(Main$1)이 생기고 new로 인스턴스를 만듭니다. 람다는 본문이 private 합성 메서드(lambda$main$0)로 컴파일되고 호출 지점에는 invokedynamic이 놓여, 처음 실행될 때 부트스트랩 메서드 LambdaMetafactory.metafactory가 구현 클래스(JDK 15+ hidden class)를 만들어 CallSite에 연결합니다. 그래서 클래스 파일 수와 메타스페이스 사용이 줄고, 구현 전략을 JDK가 바꿀 수 있습니다."
  ],
  [
   "람다 안의 this와 익명 클래스 안의 this의 차이는?",
   "람다는 새 스코프를 만들지 않는 어휘적(lexical) 스코프라 this가 람다를 둘러싼 인스턴스를 가리키고, 바깥 지역 변수와 같은 이름의 변수를 다시 선언할 수 없습니다. 익명 클래스는 자체 클래스이므로 this가 익명 객체 자신이고, 바깥 객체는 Outer.this로 접근하며 필드·메서드로 이름을 가릴(shadowing) 수 있습니다."
  ],
  [
   "effectively final 제약이 있는 이유와 우회의 위험은?",
   "람다는 지역 변수의 값을 복사해 캡처합니다. 지역 변수는 스택 프레임과 함께 사라지지만 람다는 다른 스레드에서 나중에 실행될 수 있으므로, 변경을 허용하면 어느 값이 보이는지 모호해지고 경쟁 조건이 생깁니다. 배열·AtomicInteger로 감싸 바꾸는 우회는 단일 스레드에서는 동작하지만 병렬 스트림·비동기 콜백에서 경쟁이 되므로, 누적은 reduce·collect로 표현해야 합니다."
  ],
  [
   "메서드 참조 4종과 bound 참조의 함정은?",
   "① 정적 메서드(Integer::parseInt) ② 특정 객체의 인스턴스 메서드, bound(str::concat) ③ 임의 객체의 인스턴스 메서드, unbound(String::length, 첫 인자가 수신자) ④ 생성자(ArrayList::new, int[]::new). bound 참조는 생성 시점에 수신자 식을 평가하므로 수신자가 null이면 그 자리에서 NPE가 나고, 같은 람다 () -> s.length()는 호출 시점에 NPE가 납니다. 이후 수신자 변수가 바뀌어도 참조는 처음 객체를 붙잡습니다."
  ]
 ],
 "notes": "## 1. 개념\n- **람다**: 함수형 인터페이스 인스턴스를 만드는 식. 타입은 문맥의 대상 타입(target type)으로 정해지며, 람다 자체는 독립 타입이 없습니다(Java 8, JSR 335).\n- **함수형 인터페이스**: 추상 메서드 1개(SAM). Runnable·Comparator·Callable처럼 기존 인터페이스도 그대로 대상이 됩니다.\n| 계열 | 시그니처 | 대표 파생 |\n|---|---|---|\n| Supplier | () → T | BooleanSupplier, IntSupplier |\n| Consumer | T → void | BiConsumer, ObjIntConsumer |\n| Function | T → R | UnaryOperator, BiFunction, ToIntFunction |\n| Predicate | T → boolean | BiPredicate, IntPredicate |\n## 2. 람다 vs 익명 클래스: 내부 동작\n~~~text\njavac: 본문 → private static lambda$main$0(...)   (this 쓰면 인스턴스 메서드)\n호출 지점: invokedynamic #0 (부트스트랩 = LambdaMetafactory.metafactory)\n첫 실행: 부트스트랩 → hidden class 생성 → CallSite 연결 → 이후 바로 호출\n~~~\n| 항목 | 익명 클래스 | 람다 |\n|---|---|---|\n| 클래스 파일 | Main$1.class 생성 | 없음(런타임 hidden class) |\n| this | 익명 객체 자신 | 둘러싼 인스턴스 |\n| 상태(필드) | 가능 | 불가 |\n| 인스턴스 | new마다 생성 | 비캡처면 재사용(구현 동작) |\n| 대상 | 클래스·다중 메서드 인터페이스 가능 | 함수형 인터페이스만 |\n\n~~~java\nimport java.util.*;\nimport java.util.function.*;\n\npublic class Main {\n    String name = \"outer\";\n    void demo() {\n        Runnable anon = new Runnable() {\n            String name = \"anon\";\n            public void run() { System.out.println(\"anon: \" + this.name); }\n        };\n        Runnable lam = () -> System.out.println(\"lambda: \" + this.name);\n        anon.run();   // → anon: anon\n        lam.run();    // → lambda: outer\n        System.out.println(anon.getClass().getName() + \" \" + lam.getClass().isHidden()); // → Main$1 true\n    }\n    public static void main(String[] args) {\n        new Main().demo();\n        Set<Object> plain = Collections.newSetFromMap(new IdentityHashMap<>());\n        Set<Object> capt = Collections.newSetFromMap(new IdentityHashMap<>());\n        for (int i = 0; i < 3; i++) {\n            int k = i;                                  // effectively final\n            plain.add((Supplier<String>) () -> \"x\");    // 비캡처\n            capt.add((IntSupplier) () -> k);            // 캡처: k 값을 복사해 보관\n        }\n        System.out.println(plain.size() + \" \" + capt.size()); // → 1 3\n    }\n}\n~~~\n## 3. 캡처와 effectively final\n- 지역 변수는 **값 복사**로 캡처 → 재대입 없는 변수만 허용(final 키워드는 생략 가능).\n- this를 쓰는 람다는 바깥 객체를 붙잡음 → 오래 사는 리스너·캐시에 등록하면 **메모리 누수**.\n## 4. 메서드 참조 4종과 합성\n| 종류 | 예 | 등가 람다 |\n|---|---|---|\n| 정적 | Integer::parseInt | s → Integer.parseInt(s) |\n| bound | \"Mr. \"::concat | s → \"Mr. \".concat(s) |\n| unbound | String::length | s → s.length() |\n| 생성자 | Person::new | (n, a) → new Person(n, a) |\n\n~~~java\nimport java.util.function.*;\n\npublic class Main {\n    record Person(String name, int age) {}\n    static boolean isAdult(Person p) { return p.age() >= 20; }\n    public static void main(String[] args) {\n        Predicate<Person> adult = Main::isAdult;                // ① 정적\n        UnaryOperator<String> mr = \"Mr. \"::concat;              // ② bound\n        Function<Person, String> name = Person::name;           // ③ unbound\n        BiFunction<String, Integer, Person> make = Person::new; // ④ 생성자\n        Person kim = make.apply(\"Kim\", 17);\n        System.out.println(name.andThen(mr).apply(kim) + \" \" + adult.test(kim)); // → Mr. Kim false\n        Predicate<Person> teen = adult.negate().and(p -> p.age() >= 13);\n        Function<Integer, Integer> inc = x -> x + 1, dbl = x -> x * 2;\n        System.out.println(teen.test(kim) + \" \" + inc.andThen(dbl).apply(3) + \" \" + inc.compose(dbl).apply(3)); // → true 8 7\n        String s = null;\n        Supplier<Integer> lazy = () -> s.length();              // 호출 시 평가\n        try { Supplier<Integer> eager = s::length; }            // 생성 시 수신자 평가\n        catch (NullPointerException e) { System.out.println(\"bound: NPE at creation\"); } // → bound: NPE at creation\n        try { lazy.get(); }\n        catch (NullPointerException e) { System.out.println(\"lambda: NPE at call\"); }    // → lambda: NPE at call\n    }\n}\n~~~\n- 합성: andThen(f 다음 g), compose(g 먼저), Predicate.and·negate, Comparator.comparing().thenComparing().\n- **기본형 특수화**: Function<Integer,Integer>는 호출마다 박싱 → IntUnaryOperator, ToIntFunction, mapToInt로 박싱·GC 압력 제거.\n## 5. 고차 함수와 부작용 함정\n~~~java\nimport java.util.*;\nimport java.util.function.*;\n\npublic class Main {\n    static Map<Integer, Long> memo = new HashMap<>();\n    static long fibBad(int n) {   // 매핑 함수 안에서 같은 맵을 다시 수정\n        return n < 2 ? n : memo.computeIfAbsent(n, k -> fibBad(k - 1) + fibBad(k - 2));\n    }\n    static long fib(int n, Map<Integer, Long> m) {   // 조회·저장 분리\n        if (n < 2) return n;\n        Long v = m.get(n);\n        if (v != null) return v;\n        long r = fib(n - 1, m) + fib(n - 2, m);\n        m.put(n, r);\n        return r;\n    }\n    public static void main(String[] args) {\n        Function<Integer, Function<Integer, IntUnaryOperator>> f = a -> b -> c -> a * b + c;\n        IntUnaryOperator g = f.apply(3).apply(1);       // 커링 + 부분 적용\n        System.out.println(g.applyAsInt(10));           // → 13\n        try { fibBad(20); }\n        catch (ConcurrentModificationException e) { System.out.println(\"CME\"); } // → CME\n        System.out.println(fib(90, new HashMap<>()));   // → 2880067194370816120\n    }\n}\n~~~\n- HashMap.computeIfAbsent는 JDK 9부터 매핑 함수 안의 구조 변경을 감지해 CME를 던집니다 → 람다는 부작용 없는 순수 함수로.\n- 표준 함수형 인터페이스는 checked 예외를 못 던짐 → UncheckedIOException 래핑 또는 전용 인터페이스.\n## 6. 실무 연결·최신 동향\n- 장애 분석: 스택 트레이스의 lambda$handle$3 은 합성 메서드 → 줄 번호로 추적.\n- 전략·커맨드 패턴이 클래스 대신 람다 한 줄로 바뀌었습니다(상세는 행위 패턴 노트).\n- 람다 직렬화는 깨지기 쉬워 피합니다.\n> 기술사 포인트: \"람다 = 익명 클래스 문법 설탕\"이라 쓰면 감점 요인입니다. invokedynamic·LambdaMetafactory·hidden class로 이어지는 연결 과정, this의 어휘적 스코프, 값 캡처 이유를 비교표와 함께 제시하세요.",
 "sum": "람다는 함수형 인터페이스(SAM)의 인스턴스를 만드는 식으로, 본문은 합성 메서드가 되고 invokedynamic과 LambdaMetafactory가 첫 실행 때 hidden class 구현을 연결합니다. 지역 변수는 값으로 캡처되어 effectively final이어야 하고, this는 둘러싼 인스턴스를 가리킵니다. 메서드 참조 4종·함수 합성·기본형 특수화를 쓰되 부작용 없는 순수 함수로 유지하는 것이 핵심입니다.",
 "essay": {
  "q": "Java 람다 표현식에 대하여 가. 함수형 인터페이스와 java.util.function 주요 계열 나. 람다와 익명 클래스의 구현 방식(invokedynamic) 비교 다. 변수 캡처 규칙과 적용 시 유의사항을 설명하시오.",
  "intro": "Java 8은 함수를 값으로 다루기 위해 새 함수 타입 대신 기존 인터페이스 체계 위에 함수형 인터페이스와 람다를 얹는 방식을 택했다.",
  "body": [
   "함수형 인터페이스: SAM 정의, @FunctionalInterface 컴파일 검사, Supplier·Consumer·Function·Predicate와 Bi·Operator·기본형 특수화",
   "구현 비교: 익명 클래스(별도 클래스 파일, new, this=자신) vs 람다(합성 메서드 + invokedynamic, LambdaMetafactory, hidden class, this=둘러싼 인스턴스) 비교표",
   "캡처: 값 복사와 effectively final 이유(수명·스레드 안전), this 캡처로 인한 누수, 배열·Atomic 우회의 경쟁 위험",
   "적용: 메서드 참조 4종·합성(andThen·compose), 박싱 회피, checked 예외 처리, computeIfAbsent 재귀 CME 같은 부작용 함정"
  ],
  "concl": "람다는 문법 설탕이 아니라 JVM 수준의 지연 연결 메커니즘이며, 순수 함수 원칙과 기본형 특수화를 지킬 때 가독성과 성능을 함께 얻는다고 본다.",
  "kw": [
   "함수형 인터페이스",
   "SAM",
   "invokedynamic",
   "LambdaMetafactory",
   "hidden class",
   "effectively final",
   "메서드 참조",
   "this",
   "기본형 특수화"
  ]
 },
 "rel": [
  "lc-stream",
  "jv-bytecode",
  "md-behavioral"
 ]
},
{
 "id": "lc-stream",
 "s": "lc",
 "area": "컬렉션·함수형·I/O",
 "title": "스트림 API와 Gatherers",
 "kw": [
  "스트림 파이프라인",
  "지연 평가·단락",
  "상태 있는 연산",
  "Collectors",
  "병렬 스트림·공통 풀",
  "Stream Gatherers(JEP 485)",
  "Optional",
  "Spliterator"
 ],
 "cues": [
  [
   "스트림 파이프라인의 3요소와 지연 평가의 의미는?",
   "① 소스(컬렉션·배열·Stream.of·iterate·Files.lines) ② 중간 연산(filter·map·sorted 등, 새 Stream 반환, 지연) ③ 최종 연산(collect·forEach·findFirst 등, 실행 트리거). 최종 연산이 호출될 때에야 원소가 소스에서 하나씩 끌려와 모든 단계를 수직으로 통과(loop fusion)하므로, 중간 결과 컬렉션이 생기지 않고 단락(findFirst·limit·anyMatch)으로 무한 스트림도 다룰 수 있습니다. 스트림은 1회용이라 재사용하면 IllegalStateException입니다."
  ],
  [
   "상태 없는 연산과 상태 있는 연산의 차이와 성능 영향은?",
   "상태 없는 연산(filter·map·flatMap·peek)은 원소 하나만 보고 처리합니다. 상태 있는 연산(sorted·distinct·limit·skip)은 앞선 원소를 기억해야 해서 sorted는 전체를 버퍼링하는 배리어가 되고, 병렬에서는 limit·skip이 순서 유지 비용으로 크게 느려질 수 있습니다. 순서가 필요 없으면 unordered()로 제약을 풀 수 있습니다."
  ],
  [
   "groupingBy·partitioningBy·toMap의 차이와 toMap 함정은?",
   "groupingBy는 분류 함수 결과별 Map<K, List> (하위 수집기로 counting·summingInt·mapping 등 지정), partitioningBy는 Predicate로 true/false 두 키의 Map입니다. toMap은 키 중복 시 IllegalStateException을 던지므로 병합 함수(3번째 인자)를 주고, 값이 null이면 NPE가 나며, 순서가 필요하면 4번째 인자로 TreeMap::new·LinkedHashMap::new를 지정합니다."
  ],
  [
   "병렬 스트림을 써도 되는 조건과 대표 함정은?",
   "조건: ① 데이터가 크고 원소당 연산 비용이 큼 ② 소스가 잘 분할됨(ArrayList·배열·IntStream.range 좋음, LinkedList·Stream.iterate 나쁨) ③ 연산이 무상태·부작용 없음·결합법칙 성립 ④ 블로킹 I/O 없음. 함정: 기본 실행기가 JVM 전역 ForkJoinPool.commonPool이라 블로킹 작업이 다른 병렬 작업까지 막고, reduce의 identity가 항등원이 아니면 분할 수만큼 결과가 틀어지며, 공유 컬렉션에 add하면 경쟁 조건이 됩니다."
  ],
  [
   "Stream Gatherers(JEP 485)는 무엇이고 구성요소는?",
   "Collector가 최종 연산의 확장점이듯, Gatherer는 사용자 정의 중간 연산의 확장점입니다(stream.gather(g)). JDK 22(JEP 461)·23(JEP 473) 프리뷰를 거쳐 JDK 24에서 변경 없이 정식화됐습니다. 구성: initializer(상태), integrator(원소 처리, false 반환 시 단락), combiner(병렬용), finisher(끝에서 남은 원소 방출). 내장: fold, scan, windowFixed, windowSliding, mapConcurrent."
  ],
  [
   "Optional의 올바른 사용 원칙은?",
   "① 반환 타입에서 \"값 없음\"을 표현할 때만 쓰고 필드·매개변수·컬렉션 원소에는 쓰지 않음 ② get() 대신 orElseThrow·orElse·map·ifPresentOrElse ③ orElse(f())는 값이 있어도 f()를 먼저 평가하므로 비용이 크면 orElseGet ④ Optional<List> 대신 빈 리스트 반환 ⑤ 기본형은 OptionalInt 등 사용."
  ]
 ],
 "notes": "## 1. 개념과 구조\n- **스트림**: 데이터 소스에 대한 선언적 연산 파이프라인(Java 8). 컬렉션이 \"저장\"이라면 스트림은 \"계산\"이며 1회 소비됩니다.\n- 내부: 소스는 Spliterator(분할 반복자, 특성 SIZED·ORDERED·SORTED·SUBSIZED)로 추상화되고, 중간 연산은 연결 리스트(AbstractPipeline)로 쌓였다가 최종 연산 때 Sink 체인으로 원소를 하나씩 밀어 넣습니다.\n| 분류 | 연산 | 특징 |\n|---|---|---|\n| 무상태 중간 | filter, map, flatMap, mapMulti, peek | 원소 단위, 병렬 친화 |\n| 상태 있는 중간 | sorted, distinct, limit, skip | 버퍼링·배리어 |\n| 단락 | findFirst, anyMatch, limit, takeWhile | 무한 스트림 가능 |\n| 최종 | collect, reduce, toList, forEach | 실행 트리거 |\n\n~~~java\nimport java.util.*;\nimport java.util.stream.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        List<String> log = new ArrayList<>();\n        int r = Stream.of(1, 2, 3, 4, 5, 6)\n            .filter(x -> { log.add(\"f\" + x); return x % 2 == 0; })\n            .map(x -> { log.add(\"m\" + x); return x * 10; })\n            .findFirst().orElseThrow();\n        System.out.println(log + \" \" + r);          // → [f1, f2, m2] 20\n        log.clear();\n        Stream<Integer> s = Stream.of(3, 1, 2).peek(x -> log.add(\"p\" + x));\n        System.out.println(log);                    // → []\n        int min = s.sorted().map(x -> { log.add(\"m\" + x); return x; }).findFirst().orElseThrow();\n        System.out.println(log + \" \" + min);        // → [p3, p1, p2, m1] 1\n        try { s.count(); } catch (IllegalStateException e) { System.out.println(\"reused\"); } // → reused\n        log.clear();\n        Optional.of(\"v\").orElse(def(log));          // 인자 먼저 평가\n        Optional.of(\"v\").orElseGet(() -> def(log)); // 비었을 때만 호출\n        System.out.println(log);                    // → [def]\n    }\n    static String def(List<String> log) { log.add(\"def\"); return \"d\"; }\n}\n~~~\n- filter·map이 원소 단위로 번갈아 실행되고 2에서 멈춤(수직 처리 + 단락). sorted는 배리어라 peek 3회 뒤 map.\n## 2. Collectors\n~~~java\nimport java.util.*;\nimport static java.util.stream.Collectors.*;\n\npublic class Main {\n    record Emp(String name, String dept, int pay) {}\n    public static void main(String[] args) {\n        var es = List.of(new Emp(\"a\", \"dev\", 500), new Emp(\"b\", \"ops\", 400),\n                         new Emp(\"c\", \"dev\", 700), new Emp(\"d\", \"sec\", 600));\n        Map<String, Integer> pay = es.stream().collect(groupingBy(Emp::dept, TreeMap::new, summingInt(Emp::pay)));\n        Map<Boolean, List<String>> hi = es.stream().collect(partitioningBy(e -> e.pay() >= 500, mapping(Emp::name, toList())));\n        System.out.println(pay + \" \" + hi);   // → {dev=1200, ops=400, sec=600} {false=[b], true=[a, c, d]}\n        try { es.stream().collect(toMap(Emp::dept, Emp::name)); }\n        catch (IllegalStateException e) { System.out.println(\"duplicate key\"); } // → duplicate key\n        Map<String, String> m = es.stream().collect(toMap(Emp::dept, Emp::name, (x, y) -> x + \"+\" + y, TreeMap::new));\n        long avg = es.stream().collect(teeing(summingInt(Emp::pay), counting(), (s, n) -> s / n));\n        System.out.println(m + \" \" + avg);    // → {dev=a+c, ops=b, sec=d} 550\n    }\n}\n~~~\n- groupingBy 기본 맵은 HashMap(순서 미보장) → 테스트는 TreeMap 지정. teeing(JDK 12)은 두 수집기 결합.\n## 3. 병렬 스트림과 Gatherers\n- 병렬: Spliterator가 trySplit으로 분할 → commonPool(병렬도 기본 CPU 수 − 1)이 Fork/Join으로 처리 → combiner로 병합. 컨테이너에서는 cgroup CPU 한도가 CPU 수로 인식됩니다.\n- **Gatherers**(JEP 485, JDK 24 정식): 중간 연산 확장점. initializer·integrator·combiner·finisher, andThen으로 합성.\n| 내장 Gatherer | 유형 | 동작 |\n|---|---|---|\n| fold | 다대일 | 누적 후 끝에서 1개 방출 |\n| scan | 일대일 | 누적 중간값을 매번 방출 |\n| windowFixed / windowSliding | 다대다 | 고정·슬라이딩 창 리스트 |\n| mapConcurrent | 일대일 | 동시성 한도 내 병렬 매핑, 순서 유지 |\n\n~~~java\nimport java.util.*;\nimport java.util.stream.*;\n\npublic class Main {\n    static Gatherer<Integer, int[], Integer> untilSumOver(int limit) {   // 사용자 정의\n        return Gatherer.ofSequential(() -> new int[1],                    // initializer: 상태\n            (st, e, down) -> (st[0] += e) <= limit && down.push(e));      // integrator: false면 단락\n    }\n    public static void main(String[] args) {\n        var xs = List.of(1, 2, 3, 4, 5, 6, 7);\n        System.out.println(xs.stream().gather(Gatherers.windowFixed(3)).toList()); // → [[1, 2, 3], [4, 5, 6], [7]]\n        System.out.println(xs.stream().gather(Gatherers.scan(() -> 0, Integer::sum)).toList()); // → [1, 3, 6, 10, 15, 21, 28]\n        System.out.println(Stream.iterate(1, x -> x + 1).gather(untilSumOver(10)).toList()); // → [1, 2, 3, 4]\n        System.out.println(xs.stream().gather(Gatherers.mapConcurrent(3, x -> x * x)).toList()); // → [1, 4, 9, 16, 25, 36, 49]\n        int seq = IntStream.rangeClosed(1, 100).boxed().reduce(10, Integer::sum);\n        int par = IntStream.rangeClosed(1, 100).boxed().parallel().reduce(10, Integer::sum);\n        System.out.println(seq + \" \" + (par >= seq && (par - 5050) % 10 == 0)); // → 5060 true\n    }\n}\n~~~\n- 마지막 줄: identity 10이 분할 조각마다 더해져 병렬 결과는 5050 + 10×(조각 수). identity는 반드시 항등원(덧셈 0)이어야 합니다.\n## 4. 반복문 vs 스트림\n| 기준 | for 반복문 | 스트림 |\n|---|---|---|\n| 표현 | 명령형(어떻게) | 선언형(무엇을) |\n| 제어 흐름 | break·continue·checked 예외 자유 | 단락 연산만, checked 예외 불편 |\n| 지역 변수 변경 | 가능 | effectively final만 |\n| 병렬화 | 직접 구현 | parallel() 한 줄(조건부) |\n| 디버깅 | 쉬움 | 스택이 깊음, peek로 관찰 |\n## 5. 실무 연결·최신 동향\n- 장애 사례 유형: 웹 요청 처리 중 parallelStream으로 원격 호출 → commonPool 고갈로 무관한 병렬 작업까지 지연. 블로킹 작업은 전용 Executor나 가상 스레드(mapConcurrent)로 분리합니다.\n- toList()(JDK 16)는 수정 불가 리스트, collect(Collectors.toList())는 수정 가능성 미보장 — 결과를 수정하는 코드가 있으면 마이그레이션 때 UnsupportedOperationException.\n- 핫 루프는 IntStream으로 박싱 회피, 성능 판단은 JMH로.\n> 기술사 포인트: 지연 평가·수직 처리를 실행 추적으로 보이고, 병렬 스트림은 \"분할 가능성·무상태·결합법칙·공통 풀\" 4조건으로, Gatherers는 \"Collector의 중간 연산판\"과 4구성요소로 정리하세요.",
 "sum": "스트림은 소스·지연 중간 연산·최종 연산으로 이루어진 1회용 선언형 파이프라인이며, 원소를 하나씩 수직 처리하고 단락으로 무한 스트림도 다룹니다. Collectors로 그룹화·분할·병합을 표현하고, 병렬 스트림은 분할 가능성·무상태·결합법칙·공통 풀 영향을 따져 씁니다. JDK 24에 정식화된 Gatherers(JEP 485)는 사용자 정의 중간 연산을 가능하게 합니다.",
 "essay": {
  "q": "Java Stream API에 대하여 가. 파이프라인 구조와 지연 평가 나. 병렬 스트림의 동작 원리와 적용 조건·함정 다. Stream Gatherers(JEP 485)의 개념과 활용을 설명하시오.",
  "intro": "스트림은 컬렉션 처리를 \"어떻게\"가 아닌 \"무엇을\"로 기술하게 해 가독성과 병렬화 가능성을 높이기 위해 Java 8에 도입됐다.",
  "body": [
   "구조: 소스(Spliterator)·중간 연산(무상태·상태 있는)·최종 연산, Sink 체인을 통한 수직 처리와 단락, 1회용 특성",
   "병렬: trySplit 분할 → ForkJoinPool.commonPool → combiner 병합, 적용 조건(데이터 크기·분할 가능 소스·무상태·결합법칙), 함정(공통 풀 블로킹, identity 오류, 부작용)",
   "Collectors: groupingBy·partitioningBy·toMap 병합 함수·teeing, 순서 보장 맵 지정",
   "Gatherers: JEP 461·473 프리뷰 → JDK 24 정식, initializer·integrator·combiner·finisher, 내장 fold·scan·window·mapConcurrent, 사용자 정의 단락"
  ],
  "concl": "스트림은 데이터 변환의 표준 어휘가 됐지만 병렬화는 측정 후 선택적으로 적용해야 하며, Gatherers로 표현력의 마지막 빈칸이 채워졌다고 본다.",
  "kw": [
   "지연 평가",
   "단락",
   "Spliterator",
   "상태 있는 연산",
   "Collectors",
   "commonPool",
   "결합법칙",
   "Gatherer",
   "JEP 485"
  ]
 },
 "rel": [
  "lc-lambda",
  "jv-forkjoin",
  "lc-collections"
 ]
},
{
 "id": "lc-io-serialization",
 "s": "lc",
 "area": "컬렉션·함수형·I/O",
 "title": "I/O·NIO와 직렬화",
 "kw": [
  "바이트·문자 스트림",
  "데코레이터",
  "NIO 채널·버퍼·셀렉터",
  "직접 버퍼·메모리 매핑",
  "serialVersionUID",
  "역직렬화 취약점",
  "직렬화 필터(JEP 290·415)",
  "Protobuf·JSON"
 ],
 "cues": [
  [
   "java.io의 바이트 스트림·문자 스트림 구조와 데코레이터 패턴 적용은?",
   "바이트 스트림(InputStream·OutputStream)과 문자 스트림(Reader·Writer)이 축이고, InputStreamReader·OutputStreamWriter가 Charset으로 둘을 잇는 브리지입니다. FileOutputStream 같은 기반 스트림을 BufferedWriter·DataOutputStream 같은 필터 스트림이 감싸 기능(버퍼링·인코딩·기본형 쓰기)을 덧붙이는 구조가 데코레이터 패턴입니다. 문자 변환 시 Charset을 명시하지 않으면 플랫폼 기본값에 의존했으나 JDK 18(JEP 400)부터 기본이 UTF-8입니다."
  ],
  [
   "NIO의 채널·버퍼·셀렉터는 각각 무엇이고 java.io와 무엇이 다른가?",
   "채널은 양방향 I/O 연결(FileChannel·SocketChannel), 버퍼는 position·limit·capacity를 가진 고정 크기 메모리 블록(flip으로 쓰기→읽기 전환, compact·clear), 셀렉터는 여러 논블로킹 채널의 준비 이벤트를 한 스레드가 감시하는 다중화기(리눅스에서는 epoll)입니다. java.io는 스트림 지향·블로킹이라 연결당 스레드가 필요하지만, NIO는 버퍼 지향·논블로킹으로 소수 스레드가 많은 연결을 처리합니다(Netty의 기반)."
  ],
  [
   "직접 버퍼와 메모리 매핑 파일의 장점과 운영상 주의점은?",
   "allocateDirect 버퍼는 힙 밖 네이티브 메모리라 OS I/O 시 힙→네이티브 복사를 줄이고, MappedByteBuffer는 파일을 페이지 캐시째 주소 공간에 매핑해 큰 파일 임의 접근이 빠릅니다. 주의: 해제가 GC(Cleaner)에 의존해 시점이 불확정하고, -XX:MaxDirectMemorySize를 넘으면 OutOfMemoryError(Direct buffer memory)가 나며, 컨테이너 메모리 한도 산정 시 힙 외에 포함해야 합니다. 결정적 해제가 필요하면 FFM API의 Arena를 씁니다."
  ],
  [
   "Java 직렬화의 동작 방식과 serialVersionUID의 역할은?",
   "ObjectOutputStream이 매직 0xACED 뒤에 클래스 기술자(이름·serialVersionUID·필드 목록)와 필드 값을 쓰고, 역직렬화 시 직렬화 가능 클래스의 생성자는 호출하지 않고 객체를 만든 뒤 필드를 채웁니다(첫 비직렬화 상위 클래스의 무인자 생성자만 호출). transient·static 필드는 제외됩니다. serialVersionUID는 클래스 버전 식별자로, 스트림 값과 로컬 클래스 값이 다르면 InvalidClassException이 납니다. 선언하지 않으면 클래스 구조로 계산되어 사소한 변경·컴파일러 차이로 바뀌므로 명시합니다."
  ],
  [
   "역직렬화 취약점의 원리와 JEP 290·415의 대응은?",
   "역직렬화는 생성자 검증을 우회하고, 클래스패스에 있는 클래스의 readObject 등이 데이터만으로 연쇄 호출되므로 공격자가 가젯 체인(예: Apache Commons Collections)을 엮으면 원격 코드 실행이 됩니다. JEP 290(JDK 9, 8u121 등 백포트)은 ObjectInputFilter로 클래스 허용·거부 패턴과 깊이·크기 한도를 스트림별·전역(jdk.serialFilter)으로 거는 기능을, JEP 415(JDK 17)는 전역 필터 팩토리로 문맥마다 다른 필터를 고르는 기능을 추가했습니다. 근본 대책은 신뢰할 수 없는 데이터를 Java 직렬화로 받지 않는 것입니다."
  ],
  [
   "Java 직렬화의 대안 형식을 비교하면?",
   "① JSON(Jackson 등): 사람이 읽기 쉽고 언어 중립, 스키마 없음, 크기·속도 불리, 다형 타입 기능을 켜면 역직렬화 취약점 재현 위험 ② Protocol Buffers: IDL 스키마·필드 번호로 하위·상위 호환 진화, 작고 빠름, gRPC 표준 ③ Avro: 스키마 레지스트리 기반, Kafka 생태계 ④ Java 직렬화: 설정 없이 객체 그래프 전체를 다루지만 Java 전용·버전 취약·보안 위험. 서비스 간 통신과 저장에는 스키마 기반 형식을 권장합니다."
  ]
 ],
 "notes": "## 1. java.io: 스트림과 데코레이터\n| 계층 | 바이트 | 문자 |\n|---|---|---|\n| 추상 | InputStream / OutputStream | Reader / Writer |\n| 필터(데코레이터) | BufferedInputStream, DataInputStream, GZIPInputStream | BufferedReader, PrintWriter |\n| 브리지 | InputStreamReader / OutputStreamWriter (Charset) | |\n- 데코레이터: 같은 타입으로 내부 스트림을 감싸 기능 추가(구조 패턴 노트). JEP 400(JDK 18)부터 기본 문자셋 UTF-8.\n## 2. NIO와 NIO.2\n| 구분 | java.io | NIO (JDK 1.4) | NIO.2 (JDK 7) |\n|---|---|---|---|\n| 단위 | 스트림(순차) | 버퍼·채널 | Path·Files |\n| 모델 | 블로킹, 연결당 스레드 | 논블로킹 + Selector(Netty 기반) | 비동기 채널, WatchService |\n- 버퍼: 0 ≤ position ≤ limit ≤ capacity. put → flip(limit=position, position=0) → get → compact 또는 clear.\n- 셀렉터: select()가 준비된 채널만 반환 → 루프 하나로 수만 연결(epoll).\n\n~~~java\nimport java.io.*;\nimport java.nio.*;\nimport java.nio.channels.FileChannel;\nimport java.nio.file.*;\nimport static java.nio.charset.StandardCharsets.UTF_8;\nimport static java.nio.file.StandardOpenOption.READ;\n\npublic class Main {\n    static String st(ByteBuffer b) { return b.position() + \"/\" + b.limit() + \"/\" + b.capacity(); }\n    public static void main(String[] args) throws IOException {\n        Path f = Files.createTempDirectory(\"io\").resolve(\"a.txt\");\n        try (Writer w = new BufferedWriter(new OutputStreamWriter(new FileOutputStream(f.toFile()), UTF_8))) {\n            w.write(\"자바 IO\\n\");                        // 6문자, 한글은 UTF-8 3바이트\n        }\n        System.out.println(Files.size(f) + \" \" + Files.readString(f).length()); // → 10 6\n        ByteBuffer b = ByteBuffer.allocate(8).put((byte) 1).put((byte) 2).put((byte) 3);\n        String t = st(b);\n        b.flip(); t += \" \" + st(b);\n        b.get(); t += \" \" + st(b);\n        b.compact(); t += \" \" + st(b);\n        System.out.println(t);   // → 3/8/8 0/3/8 1/3/8 2/8/8\n        try (FileChannel ch = FileChannel.open(f, READ)) {\n            MappedByteBuffer m = ch.map(FileChannel.MapMode.READ_ONLY, 0, ch.size()); // 페이지 캐시 매핑\n            System.out.println(m.isDirect() + \" \" + (char) m.get(7));               // → true I\n        }\n    }\n}\n~~~\n- **직접 버퍼·매핑**: 힙 밖 메모리로 복사를 줄이나 해제가 GC 의존, MaxDirectMemorySize 초과 시 OOM. 결정적 해제는 FFM Arena.\n## 3. 직렬화 동작과 취약점\n- Serializable(마커) → 0xACED + 클래스 기술자(이름·SUID·필드) + 값(transient 제외). readResolve로 싱글턴 보존.\n- 역직렬화는 생성자를 건너뜀 → 검증 무력화(record는 정규 생성자 경유). SUID 불일치는 InvalidClassException.\n- 가젯 체인: 스트림이 클래스를 지정 → 클래스패스의 readObject 등이 연쇄 호출되어 원격 코드 실행(상세는 Java 보안 노트).\n- **JEP 290**(JDK 9, 8u121 등 백포트): ObjectInputFilter 패턴(\"패키지.*;모듈/*;!*\")과 maxdepth·maxbytes 한도, jdk.serialFilter 전역 설정.\n- **JEP 415**(JDK 17): 전역 필터 팩토리가 스트림마다 문맥별 필터 선택.\n\n~~~java\nimport java.io.*;\nimport java.util.*;\n\npublic class Main {\n    static final List<String> SIDE = new ArrayList<>();\n    static class Account implements Serializable {\n        private static final long serialVersionUID = 1L;\n        final long balance; transient String session = \"tok\";\n        Account(long b) { if (b < 0) throw new IllegalArgumentException(); balance = b; }\n        private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {\n            in.defaultReadObject(); SIDE.add(\"readObject\");      // 가젯이면 여기서 명령 실행\n        }\n    }\n    record Money(long amount) implements Serializable {\n        Money { if (amount < 0) throw new IllegalArgumentException(); }\n    }\n    static byte[] ser(Object o) throws IOException {\n        var bos = new ByteArrayOutputStream();\n        try (var out = new ObjectOutputStream(bos)) { out.writeObject(o); }\n        return bos.toByteArray();\n    }\n    static Object de(byte[] b, ObjectInputFilter f) throws Exception {\n        try (var in = new ObjectInputStream(new ByteArrayInputStream(b))) {\n            if (f != null) in.setObjectInputFilter(f);           // JEP 290 스트림별 필터\n            return in.readObject();\n        }\n    }\n    static byte[] patch(byte[] src, long from, long to) {   // 공격 흉내\n        byte[] b = src.clone();\n        var bb = java.nio.ByteBuffer.wrap(b);\n        for (int i = 0; i + 8 <= b.length; i++) if (bb.getLong(i) == from) { bb.putLong(i, to); return b; }\n        throw new AssertionError();\n    }\n    public static void main(String[] args) throws Exception {\n        byte[] a = ser(new Account(100));\n        Account back = (Account) de(a, null);\n        System.out.printf(\"%02X%02X %d %s %s%n\", a[0], a[1], back.balance, back.session, SIDE); // → ACED 100 null [readObject]\n        System.out.println(((Account) de(patch(a, 100, -5), null)).balance);  // → -5\n        try { de(patch(ser(new Money(100)), 100, -5), null); }\n        catch (InvalidObjectException e) { System.out.println(\"record: rejected\"); } // → record: rejected\n        SIDE.clear();\n        var allow = ObjectInputFilter.Config.createFilter(\"maxdepth=5;Main$Money;java.base/*;!*\");\n        System.out.println(de(ser(new Money(7)), allow));                     // → Money[amount=7]\n        try { de(a, allow); }\n        catch (InvalidClassException e) { System.out.println(\"filter: REJECTED \" + SIDE); } // → filter: REJECTED []\n    }\n}\n~~~\n- -5: 생성자 검증 우회, record는 거부. 필터는 readObject 전에 차단. 원칙은 허용 목록 + !*.\n## 4. 대안 형식 비교\n| 기준 | Java 직렬화 | JSON | Protobuf |\n|---|---|---|---|\n| 스키마 | 클래스 자체 | 없음(선택적) | .proto IDL, 필드 번호 |\n| 버전 진화 | SUID 규칙, 취약 | 모르는 필드 무시 | 필드 추가·삭제 호환 |\n| 보안 | 가젯 RCE 위험 | 다형 타입 기능 끄면 안전 | 데이터만 전달 |\n## 5. 실무 연결\n- 컨테이너 메모리 = 힙 + 메타스페이스 + 직접 버퍼 + 스레드 스택. 직접 버퍼를 빼고 산정하면 힙은 여유인데 OOMKilled.\n- Redis 세션에 Java 직렬화 객체 → 배포 후 역직렬화 실패 → JSON으로.\n> 기술사 포인트: I/O는 \"데코레이터 + 블로킹/논블로킹 비교표\", 직렬화는 \"생성자 우회 → 가젯 체인 → JEP 290·415 필터 → 스키마 기반 대안\" 흐름으로.",
 "sum": "java.io는 바이트·문자 스트림을 데코레이터로 조합하는 블로킹 모델이고, NIO는 채널·버퍼·셀렉터로 논블로킹 다중화를, NIO.2는 Path·Files로 파일 시스템 조작을 제공합니다. Java 직렬화는 생성자를 건너뛰고 객체를 복원해 가젯 체인 공격에 취약하므로 JEP 290 허용 목록 필터와 JEP 415 필터 팩토리로 방어하고, 근본적으로는 JSON·Protobuf 같은 스키마 기반 형식으로 대체합니다.",
 "essay": {
  "q": "Java I/O와 직렬화에 대하여 가. java.io와 NIO의 구조 비교(데코레이터, 채널·버퍼·셀렉터) 나. Java 직렬화의 동작 원리와 serialVersionUID 다. 역직렬화 취약점의 원리와 대응 방안(JEP 290·415 포함)을 설명하시오.",
  "intro": "Java I/O는 블로킹 스트림에서 논블로킹 NIO로 진화했고, 객체 직렬화는 편의성 때문에 널리 쓰였으나 역직렬화 원격 코드 실행의 주요 원인이 되었다.",
  "body": [
   "java.io: 바이트·문자 스트림, 브리지와 Charset(JEP 400 UTF-8 기본), 데코레이터 패턴 구조",
   "NIO: 채널·버퍼(position·limit·capacity, flip)·셀렉터(epoll), 블로킹 vs 논블로킹 비교표, 직접 버퍼·메모리 매핑과 해제 문제",
   "직렬화: 0xACED 스트림 형식, 생성자 우회, transient, readObject·readResolve, SUID 불일치와 명시 이유, record의 정규 생성자 경유",
   "대응: 가젯 체인 원리, JEP 290 허용 목록·한도 필터, JEP 415 필터 팩토리, 신뢰 불가 입력 금지, JSON·Protobuf 대체"
  ],
  "concl": "I/O 모델은 서비스의 동시성 구조를 결정하므로 의도적으로 선택해야 하고, Java 직렬화는 신뢰 경계를 넘는 데이터에 쓰지 않는 것을 원칙으로 삼아야 한다고 본다.",
  "kw": [
   "데코레이터",
   "채널",
   "버퍼",
   "셀렉터",
   "직접 버퍼",
   "serialVersionUID",
   "가젯 체인",
   "ObjectInputFilter",
   "JEP 415"
  ]
 },
 "rel": [
  "md-security",
  "md-structural",
  "md-ffm-vector"
 ]
}
);
