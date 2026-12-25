/* Java 코넬 노트 데이터 (lc5) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "lc-reflection-annotation",
 "s": "lc",
 "area": "예외·제네릭·리플렉션",
 "title": "리플렉션·애너테이션과 메타프로그래밍",
 "kw": [
  "Class 객체",
  "리플렉션 API",
  "MethodHandle·VarHandle",
  "보존 정책(RetentionPolicy)",
  "메타 애너테이션",
  "애너테이션 처리기(JSR 269)",
  "강한 캡슐화(JEP 403)",
  "final 필드 변경 제한(JEP 500)"
 ],
 "cues": [
  [
   "리플렉션이란 무엇이며, Class 객체를 얻는 방법과 리플렉션으로 할 수 있는 일은?",
   "실행 중에 타입 정보를 조회(introspection)하고 조작(intercession)하는 기능입니다. JVM은 클래스를 로딩할 때 클래스마다 java.lang.Class 객체 하나를 만들어 메타데이터의 입구로 씁니다. 얻는 법: ① X.class 리터럴 ② obj.getClass() ③ Class.forName(\"완전한 이름\")(기본적으로 초기화까지 수행), ClassLoader.loadClass(초기화 안 함). 할 수 있는 일: 필드·메서드·생성자 조회, 동적 호출·인스턴스 생성, 애너테이션·제네릭 시그니처 읽기, setAccessible로 접근 검사 끄기."
  ],
  [
   "Method.invoke가 느린 이유와 MethodHandle·VarHandle은 무엇이 다른가?",
   "Method.invoke는 호출마다 접근 검사, 인자 Object[] 배열 생성과 박싱, 예외를 InvocationTargetException으로 감싸는 비용이 있고 JIT 인라이닝이 어렵습니다. MethodHandle(JDK 7, JSR 292)은 조회 시점에 접근 검사를 한 번만 하고 타입이 정해진 직접 참조라, static final에 두면 JIT이 상수로 보고 인라인합니다. VarHandle(JDK 9, JEP 193)은 필드·배열 요소에 plain·volatile·acquire/release·CAS 접근을 제공해 sun.misc.Unsafe를 대체합니다. JDK 18 JEP 416부터 코어 리플렉션 자체가 MethodHandle 위에서 다시 구현됐습니다."
  ],
  [
   "애너테이션 보존 정책 SOURCE·CLASS·RUNTIME의 차이와 예는?",
   "SOURCE는 컴파일 후 버려져 컴파일러·처리기만 봅니다(@Override, @SuppressWarnings, Lombok @Getter). CLASS(지정하지 않으면 기본값)는 클래스 파일에 RuntimeInvisibleAnnotations로 남지만 리플렉션에는 보이지 않아 바이트코드 도구용입니다. RUNTIME은 RuntimeVisibleAnnotations로 남아 getAnnotation으로 읽힙니다(@Deprecated, JPA @Entity, Spring @Component). 런타임 프레임워크가 읽을 애너테이션을 RUNTIME으로 지정하지 않는 것이 흔한 실수입니다."
  ],
  [
   "메타 애너테이션 5가지와 각각의 역할은?",
   "① @Retention: 보존 범위(SOURCE·CLASS·RUNTIME) ② @Target: 붙일 수 있는 위치(TYPE, FIELD, METHOD, PARAMETER, TYPE_USE, RECORD_COMPONENT 등) ③ @Documented: javadoc에 포함 ④ @Inherited: 클래스에 붙은 애너테이션을 하위 클래스가 물려받음(인터페이스·메서드에는 적용 안 됨) ⑤ @Repeatable(JDK 8): 컨테이너 애너테이션을 통해 같은 애너테이션을 여러 번 붙임."
  ],
  [
   "애너테이션 처리기(APT)는 어떻게 동작하며 Lombok은 무엇이 다른가?",
   "JSR 269(Java 6) 플러그인 처리 API입니다. javac가 소스를 파싱한 뒤 라운드마다 처리기의 process()를 호출하고, 처리기는 Element·TypeMirror로 코드 모델을 읽어 Filer로 새 소스·리소스를 생성합니다(기존 소스는 수정 불가). 새 파일이 생기면 다음 라운드가 돌고, MapStruct·Dagger·AutoValue가 이 방식입니다. Lombok은 처리기로 등록되지만 javac 내부 API로 AST를 직접 고쳐 기존 클래스에 메서드를 넣으므로 JDK 업그레이드에 취약합니다. JDK 23부터 javac는 -processor, --processor-path, -proc:full 같은 명시적 옵션 없이는 처리기를 돌리지 않습니다."
  ],
  [
   "모듈의 강한 캡슐화가 리플렉션에 준 제약과 대응 방법은?",
   "JDK 9 모듈 시스템에서 exports는 public 접근만 허용하고, private 멤버에 대한 깊은 리플렉션은 opens가 있어야 합니다. JDK 16(JEP 396)에서 기본 거부, JDK 17(JEP 403)에서 --illegal-access가 무력화되어 JDK 내부 private 필드에 setAccessible(true)를 하면 InaccessibleObjectException이 납니다. 대응: 공개 API로 이전, 꼭 필요하면 --add-opens나 Add-Opens 매니페스트, 라이브러리 업그레이드. JDK 26의 JEP 500은 final 필드를 리플렉션으로 바꾸면 경고하며 이후 기본 거부로 바뀔 예정입니다."
  ]
 ],
 "notes": "## 1. 개념\n- **리플렉션(reflection)**: 실행 중 Class·Method·Field 객체로 타입을 조회·호출. **애너테이션(annotation)**: 코드에 붙이는 메타데이터. 둘이 만나 선언적 프레임워크(Spring DI, JPA, JUnit, Jackson)가 됩니다.\n- 시점: ① 컴파일(처리기 코드 생성) ② 로딩(Java 에이전트·바이트코드 조작) ③ 실행(리플렉션·동적 프록시, md-structural).\n## 2. 리플렉션 API와 보존 정책\n| 구분 | SOURCE | CLASS(기본) | RUNTIME |\n|---|---|---|---|\n| 클래스 파일 | 없음 | RuntimeInvisibleAnnotations | RuntimeVisibleAnnotations |\n| getAnnotation | 안 보임 | 안 보임 | 보임 |\n| 주 사용자 | javac·처리기·Lombok | 바이트코드 도구 | Spring·JPA·JUnit |\n- Class 객체: X.class, obj.getClass(), Class.forName(초기화 수행). getDeclaredMethods(private 포함·상속 제외) vs getMethods(public·상속 포함).\n## 3. 비용과 MethodHandle·VarHandle, 캡슐화\n| 항목 | Method.invoke | MethodHandle | VarHandle |\n|---|---|---|---|\n| 접근 검사 | 호출마다 | 조회 시 1회 | 조회 시 1회 |\n| 인자 | Object[]·박싱 | 시그니처 타입 그대로 | 필드 타입 그대로 |\n| JIT | 인라인 어려움 | static final이면 상수 접기 | 메모리 순서 모드·CAS |\n- JEP 403(JDK 17): JDK 내부 private은 --add-opens 없이 닫힘. record·static final은 setAccessible 후에도 변경 불가, 일반 final 인스턴스 필드는 JDK 26(JEP 500)부터 경고(--illegal-final-field-mutation, 이후 거부 예정).\n\n~~~java\nimport java.lang.annotation.*;\nimport java.lang.invoke.*;\nimport java.lang.reflect.*;\n\npublic class Main {\n    @Retention(RetentionPolicy.RUNTIME) @interface Rt {}\n    @Retention(RetentionPolicy.CLASS) @interface Cl {}\n    @Rt @Cl static class Box { private int n; private final int id = 1; private String hi(String s) { return \"hi \" + s; } }\n    record Point(int x) {}\n\n    public static void main(String[] args) throws Throwable {\n        System.out.println(Box.class.getAnnotations().length);  // → 1 (CLASS인 Cl 제외)\n        var lk = MethodHandles.privateLookupIn(Box.class, MethodHandles.lookup());\n        MethodHandle mh = lk.findVirtual(Box.class, \"hi\", MethodType.methodType(String.class, String.class));\n        System.out.println((String) mh.invokeExact(new Box(), \"mh\"));  // → hi mh\n        VarHandle vh = lk.findVarHandle(Box.class, \"n\", int.class);\n        var b = new Box();\n        System.out.println(vh.compareAndSet(b, 0, 10) + \" \" + vh.compareAndSet(b, 0, 20) + \" \" + (int) vh.get(b)); // → true false 10\n        try { String.class.getDeclaredField(\"value\").setAccessible(true); }\n        catch (InaccessibleObjectException e) { System.out.println(\"IOE\"); }  // → IOE (JEP 403)\n        Field px = Point.class.getDeclaredField(\"x\"); px.setAccessible(true);\n        try { px.setInt(new Point(1), 9); } catch (IllegalAccessException e) { System.out.println(\"IAE\"); }  // → IAE (record)\n        Field id = Box.class.getDeclaredField(\"id\"); id.setAccessible(true);\n        id.setInt(b, 7);  // JDK 25: 허용(JDK 26부터 경고)\n        System.out.println(id.getInt(b));  // → 7\n    }\n}\n~~~\n## 4. 애너테이션 처리기(JSR 269)\n- javac: 파싱 → 라운드마다 process() → Filer로 새 소스를 만들면 다음 라운드 → 바이트코드 생성. 기존 AST 수정은 공개 API로 불가.\n\n~~~java\nimport javax.annotation.processing.*;\nimport javax.lang.model.SourceVersion;\nimport javax.lang.model.element.*;\nimport javax.tools.*;\nimport java.net.*;\nimport java.nio.file.*;\nimport java.util.*;\n\npublic class Main {\n    @SupportedAnnotationTypes(\"GenInfo\")\n    static class InfoProcessor extends AbstractProcessor {\n        @Override public SourceVersion getSupportedSourceVersion() { return SourceVersion.latestSupported(); }\n        @Override public boolean process(Set<? extends TypeElement> annos, RoundEnvironment env) {\n            for (TypeElement a : annos) for (Element e : env.getElementsAnnotatedWith(a)) {\n                String cls = e.getSimpleName() + \"Info\";\n                List<String> fs = e.getEnclosedElements().stream()\n                    .filter(x -> x.getKind() == ElementKind.FIELD).map(x -> x.getSimpleName().toString()).toList();\n                try (var w = processingEnv.getFiler().createSourceFile(cls, e).openWriter()) {\n                    w.write(\"public class \" + cls + \" { public static String fields() { return \\\"\" + fs + \"\\\"; } }\");\n                } catch (Exception ex) { throw new RuntimeException(ex); }\n            }\n            return true;\n        }\n    }\n    public static void main(String[] args) throws Exception {\n        Path dir = Files.createTempDirectory(\"apt\");\n        Files.writeString(dir.resolve(\"GenInfo.java\"),\n            \"import java.lang.annotation.*; @Retention(RetentionPolicy.SOURCE) public @interface GenInfo {}\");\n        Files.writeString(dir.resolve(\"Order.java\"), \"@GenInfo public class Order { int id; String item; long price; }\");\n        JavaCompiler javac = ToolProvider.getSystemJavaCompiler();\n        try (var fm = javac.getStandardFileManager(null, null, null)) {\n            var task = javac.getTask(null, fm, null, List.of(\"-d\", dir.toString(), \"-s\", dir.toString()), null,\n                fm.getJavaFileObjects(dir.resolve(\"GenInfo.java\"), dir.resolve(\"Order.java\")));\n            task.setProcessors(List.of(new InfoProcessor()));\n            System.out.println(\"compiled=\" + task.call());  // → compiled=true\n        }\n        try (var cl = new URLClassLoader(new URL[]{dir.toUri().toURL()})) {\n            System.out.println(cl.loadClass(\"OrderInfo\").getMethod(\"fields\").invoke(null)); // → [id, item, price]\n        }\n    }\n}\n~~~\n## 5. 실무 연결·최신 동향\n- **시작 시간**: 스캔·리플렉션이 많으면 기동이 느리고 네이티브 이미지는 별도 설정 필요 → Micronaut·Dagger는 빌드 시점 생성(jv-aot-startup).\n- **업그레이드 장애**: JDK 17 전환 시 구버전 Lombok·Mockito 등의 InaccessibleObjectException, JDK 23의 처리기 기본 꺼짐(빌드에 처리기 경로 명시 필요), JDK 26의 final 필드 변경 경고(JFR jdk.FinalFieldMutation 이벤트로 추적).\n> 기술사 포인트: 리플렉션을 \"유연성 ↔ 성능·캡슐화·타입 안전성\"의 맞교환으로 정리하고, 대안(컴파일 시점 생성 → MethodHandle)과 JEP 403·500의 무결성 강화 흐름을 견해로 제시.",
 "sum": "리플렉션은 Class 객체를 통해 실행 중 타입을 조회·호출하는 기능이고, RUNTIME 보존 애너테이션과 결합해 프레임워크의 선언적 프로그래밍을 가능하게 합니다. 비용(접근 검사·박싱·인라인 불가)과 캡슐화 위반 때문에 MethodHandle·VarHandle, 컴파일 시점 애너테이션 처리기로 대체되는 추세이며, JEP 403(JDK 17)과 JEP 500(JDK 26)이 깊은 리플렉션을 점점 제한합니다.",
 "essay": {
  "q": "Java 메타프로그래밍에 대하여 가. 리플렉션의 개념과 비용 나. 애너테이션 보존 정책과 애너테이션 처리기 동작 다. 모듈 강한 캡슐화 이후 프레임워크 설계 방향을 설명하시오.",
  "intro": "선언적 프레임워크(Spring·JPA·JUnit)의 기반인 리플렉션·애너테이션은 유연성과 성능·무결성을 맞바꾸는 기술임을 제시",
  "body": [
   "가. Class 객체·리플렉션 API, Method.invoke 비용(접근 검사·박싱·인라인 불가)과 MethodHandle·VarHandle 비교표, JEP 416",
   "나. SOURCE·CLASS·RUNTIME과 메타 애너테이션, JSR 269 라운드 처리·Filer 생성, Lombok의 AST 조작 차이, JDK 23 기본 비활성",
   "다. JEP 396·403(InaccessibleObjectException, --add-opens), JEP 500(final 필드 변경 경고→거부 예정)",
   "라. 대응: 빌드 시점 코드 생성(Micronaut·Dagger), MethodHandles.privateLookupIn, 네이티브 이미지 리플렉션 설정"
  ],
  "concl": "런타임 리플렉션은 최후 수단으로 두고 컴파일 시점 생성과 공개 API 중심으로 설계해 업그레이드 안정성과 시작 성능을 함께 확보해야 한다는 견해",
  "kw": [
   "Class 객체",
   "MethodHandle",
   "VarHandle",
   "RetentionPolicy",
   "메타 애너테이션",
   "JSR 269",
   "JEP 403",
   "InaccessibleObjectException",
   "JEP 500"
  ]
 },
 "rel": [
  "lc-generics",
  "md-structural",
  "md-modules"
 ]
},
{
 "id": "lc-collections",
 "s": "lc",
 "area": "컬렉션·함수형·I/O",
 "title": "컬렉션 프레임워크 구조와 선택",
 "kw": [
  "Collection·Map 계층",
  "시간복잡도 비교",
  "ArrayList vs LinkedList",
  "ArrayDeque",
  "시퀀스드 컬렉션(JEP 431)",
  "불변·변경 불가 뷰",
  "fail-fast·CME",
  "Comparator와 equals 일관성"
 ],
 "cues": [
  [
   "컬렉션 프레임워크의 계층 구조는? Map이 Collection을 상속하지 않는 이유는?",
   "Iterable ← Collection ← List·Set·Queue, Queue ← Deque, Set ← SortedSet ← NavigableSet이고, Map ← SortedMap ← NavigableMap은 별도 계층입니다. JDK 21부터 SequencedCollection(List·Deque·LinkedHashSet·SortedSet)과 SequencedMap(LinkedHashMap·SortedMap)이 추가됐습니다. Map은 원소가 아니라 키-값 쌍의 매핑이라 add(E) 같은 Collection 계약이 맞지 않으므로 분리하고, keySet·values·entrySet 뷰로 Collection 세계와 연결합니다."
  ],
  [
   "ArrayList, LinkedList, ArrayDeque를 비교하면? LinkedList를 거의 쓰지 않는 이유는?",
   "ArrayList는 연속 배열로 인덱스 O(1), 끝 추가는 1.5배 증가로 분할상환 O(1), 중간 삽입·삭제 O(n)이지만 System.arraycopy라 빠릅니다. LinkedList는 이중 연결 리스트로 양끝 O(1), 인덱스 접근 O(n)이고 노드마다 객체 헤더와 포인터 2개가 붙어 메모리가 크고 캐시 지역성이 나쁩니다. ArrayDeque는 원형 배열 덱으로 양끝 O(1), null 불가이며 Javadoc이 스택으로는 Stack보다, 큐로는 LinkedList보다 빠를 가능성이 높다고 명시합니다. 중간 삽입도 위치 탐색이 O(n)이라 LinkedList의 이점은 반복자로 위치를 이미 쥔 경우뿐입니다."
  ],
  [
   "시퀀스드 컬렉션(JEP 431)의 등장 배경과 주요 메서드는?",
   "JDK 21 이전에는 \"순서가 있는 컬렉션\"의 공통 타입이 없어 첫·마지막 원소를 얻는 방법이 list.get(0), deque.getFirst(), sortedSet.first(), LinkedHashSet은 반복자 등으로 제각각이었고 역순 뷰도 일관되지 않았습니다. JEP 431은 SequencedCollection(addFirst·addLast·getFirst·getLast·removeFirst·removeLast·reversed), SequencedSet, SequencedMap(putFirst·putLast·firstEntry·lastEntry·pollFirstEntry·pollLastEntry·sequencedKeySet 등)을 추가했습니다. 정렬 컬렉션(TreeSet)의 addFirst처럼 의미가 맞지 않는 연산은 UnsupportedOperationException입니다."
  ],
  [
   "불변 컬렉션(List.of), 변경 불가 뷰(Collections.unmodifiableList), Arrays.asList의 차이는?",
   "List.of·Set.of·Map.of(JDK 9, JEP 269)와 List.copyOf(JDK 10)는 진짜 불변으로 수정 시 UOE, null 원소는 NPE, Set.of·Map.of는 중복 시 IllegalArgumentException이며 반복 순서는 지정되지 않습니다(Stream.toList도 불변이지만 null 허용). unmodifiableList는 원본의 읽기 전용 뷰라 원본이 바뀌면 함께 바뀝니다. Arrays.asList는 배열 기반 고정 크기 리스트로 set은 되고 add·remove는 UOE이며 배열과 쓰기를 공유합니다."
  ],
  [
   "fail-fast 반복자의 동작 원리와 반복 중 안전하게 삭제하는 방법은?",
   "구조 변경 때마다 modCount가 증가하고, 반복자는 생성 시 값을 expectedModCount로 기억해 next()마다 비교해서 다르면 ConcurrentModificationException을 던집니다. 단일 스레드에서도 발생하며 최선 노력(best-effort)이라 보장은 아닙니다(끝에서 두 번째 원소를 지우면 hasNext()가 false가 되어 예외 없이 끝나고 마지막 원소를 건너뜀). 해결: Iterator.remove, removeIf(JDK 8), 새 컬렉션으로 수집, 멀티스레드는 CopyOnWriteArrayList(스냅숏 반복)나 ConcurrentHashMap(약한 일관성 반복)을 씁니다."
  ],
  [
   "컬렉션 선택 기준을 질문 순서로 설명하면?",
   "① 키로 찾는가 → Map(순서 무관 HashMap, 삽입·접근 순서 LinkedHashMap, 정렬·범위 질의 TreeMap, 동시성 ConcurrentHashMap, enum 키 EnumMap) ② 순서·중복 허용 → List(기본 ArrayList) ③ 유일성 → HashSet·LinkedHashSet·TreeSet·EnumSet ④ 양끝·FIFO·LIFO → ArrayDeque ⑤ 우선순위 → PriorityQueue(이진 힙, offer·poll O(log n)) ⑥ 공유·반환용 → List.of·copyOf. 이어서 예상 크기(초기 용량), null 허용, 스레드 안전성, equals·hashCode·compareTo 일관성을 확인합니다."
  ]
 ],
 "notes": "## 1. 개념과 계층\n- **컬렉션 프레임워크(JDK 1.2)**: 인터페이스(계약) + 구현체 + 알고리즘(Collections·Arrays)을 분리한 설계. 코드는 인터페이스 타입(List·Map)에 의존하고 구현은 바꿔 끼웁니다.\n~~~text\nIterable\n └ Collection\n    ├ SequencedCollection(21) ─┬ List ─ ArrayList, LinkedList, CopyOnWriteArrayList\n    │                          ├ Deque ─ ArrayDeque, LinkedList   (Queue ← Deque)\n    │                          └ SequencedSet ─ LinkedHashSet, SortedSet ─ NavigableSet ─ TreeSet\n    ├ Set ─ HashSet, EnumSet\n    └ Queue ─ PriorityQueue\nMap ─ HashMap, EnumMap, SequencedMap(21) ─ LinkedHashMap, SortedMap ─ NavigableMap ─ TreeMap\n~~~\n## 2. 구현체별 시간복잡도\n| 구현체 | 구조 | 조회 | 삽입·삭제 | 순서 | null |\n|---|---|---|---|---|---|\n| ArrayList | 동적 배열(1.5배) | get O(1) | 끝 O(1)*, 중간 O(n) | 삽입 순 | 허용 |\n| LinkedList | 이중 연결 | get O(n) | 양끝 O(1) | 삽입 순 | 허용 |\n| ArrayDeque | 원형 배열 | 양끝 O(1) | 양끝 O(1)* | 삽입 순 | 불가 |\n| HashSet | HashMap 기반 | O(1) 평균 | O(1) 평균 | 없음 | 1개 |\n| TreeSet | 레드블랙 트리 | O(log n) | O(log n) | 정렬 | 불가(기본) |\n| PriorityQueue | 이진 힙 배열 | peek O(1) | offer·poll O(log n) | 힙 순 | 불가 |\n- *분할상환(amortized). 자료구조 원리(배열·연결 리스트·힙·트리)는 컴퓨터구조·자료구조 노트, 해시는 HashMap 주제.\n- 빅오가 같아도 상수가 다릅니다: 연속 메모리(ArrayList·ArrayDeque)는 CPU 캐시에 유리하고, LinkedList·TreeMap은 노드 객체마다 헤더·포인터 비용과 GC 부담이 있습니다.\n## 3. 시퀀스드 컬렉션(JEP 431, JDK 21)과 불변 컬렉션\n\n~~~java\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        List<Integer> list = new ArrayList<>(List.of(1, 2, 3));\n        list.addFirst(0); list.addLast(4);\n        System.out.println(list.getFirst() + \" \" + list.getLast() + \" \" + list.reversed()); // → 0 4 [4, 3, 2, 1, 0]\n        var lhm = new LinkedHashMap<String, Integer>();\n        lhm.put(\"b\", 2); lhm.put(\"c\", 3); lhm.putFirst(\"a\", 1);\n        System.out.println(lhm + \" \" + lhm.lastEntry());              // → {a=1, b=2, c=3} c=3\n        try { new TreeSet<>(List.of(3, 1)).addFirst(0); }\n        catch (UnsupportedOperationException e) { System.out.println(\"TreeSet.addFirst: UOE\"); }  // → TreeSet.addFirst: UOE\n        List<String> src = new ArrayList<>(List.of(\"x\"));\n        List<String> view = Collections.unmodifiableList(src), copy = List.copyOf(src);\n        src.add(\"y\");\n        System.out.println(view + \" \" + copy);                         // → [x, y] [x]\n        try { List.of(\"a\", null); } catch (NullPointerException e) { System.out.println(\"List.of(null): NPE\"); }  // → List.of(null): NPE\n        List<String> fixed = Arrays.asList(\"p\", \"q\");\n        fixed.set(0, \"P\");\n        try { fixed.add(\"r\"); } catch (UnsupportedOperationException e) { System.out.println(fixed + \" add: UOE\"); } // → [P, q] add: UOE\n    }\n}\n~~~\n| 종류 | 수정 | 원본 변경 반영 | null |\n|---|---|---|---|\n| List.of·copyOf | 불가(UOE) | 해당 없음(복사) | 불가 |\n| Collections.unmodifiableList | 불가(UOE) | 반영됨(뷰) | 원본 따름 |\n| Arrays.asList | set만 가능 | 배열과 공유 | 허용 |\n## 4. fail-fast 반복자와 일관성 함정\n\n~~~java\nimport java.util.*;\nimport java.util.concurrent.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        List<Integer> a = new ArrayList<>(List.of(1, 2, 3, 4));\n        try { for (Integer x : a) if (x == 1) a.remove(x); }\n        catch (ConcurrentModificationException e) { System.out.println(\"CME\"); }      // → CME\n        List<Integer> b = new ArrayList<>(List.of(1, 2, 3, 4));\n        for (Integer x : b) if (x == 3) b.remove(x);   // 끝에서 두 번째: hasNext()=false로 조용히 종료\n        System.out.println(b);                                                      // → [1, 2, 4]\n        List<Integer> c = new ArrayList<>(List.of(1, 2, 3, 4));\n        c.removeIf(x -> x % 2 == 0);\n        System.out.println(c);                                                      // → [1, 3]\n        List<Integer> cow = new CopyOnWriteArrayList<>(List.of(1, 2, 3));\n        for (Integer x : cow) cow.add(x * 10);                                      // 스냅숏 반복\n        System.out.println(cow);                                                    // → [1, 2, 3, 10, 20, 30]\n        Set<String> ci = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);              // 중복 판정 = compare()==0\n        ci.addAll(List.of(\"Java\", \"JAVA\", \"java\"));\n        System.out.println(ci.size() + \" \" + new HashSet<>(List.of(\"Java\", \"JAVA\", \"java\")).size()); // → 1 3\n        PriorityQueue<Integer> pq = new PriorityQueue<>(List.of(5, 1, 4, 2));\n        StringBuilder sb = new StringBuilder();\n        while (!pq.isEmpty()) sb.append(pq.poll());\n        System.out.println(sb);                                                     // → 1245\n    }\n}\n~~~\n- TreeSet·TreeMap은 equals가 아니라 compareTo·Comparator로 같음을 판정 → \"equals와 일관된 정렬\"이 아니면 Set 계약이 깨집니다(BigDecimal 1.0과 1.00: HashSet 2개, TreeSet 1개).\n- PriorityQueue의 iterator·toString은 힙 배열 순서라 정렬돼 보이지 않습니다. 정렬 순서는 poll()로만.\n## 5. 실무 연결·최신 동향\n- **장애 패턴**: 공유 ArrayList·HashMap을 여러 스레드가 수정(데이터 유실, CME), API가 Arrays.asList를 반환해 호출자 add에서 UOE, Set.of 반복 순서에 의존한 테스트가 실행마다 흔들림(순서는 JVM 실행마다 달라질 수 있음).\n- **메모리**: 대량 원시값은 박싱 컬렉션(List<Integer>) 대신 int[]·전용 라이브러리, 크기를 알면 초기 용량 지정. 동시성 컬렉션은 동시성 컬렉션 주제(jv-concurrent-collections).\n> 기술사 포인트: \"인터페이스로 선언, 요구(순서·유일성·키 조회·양끝·우선순위·불변)로 구현 선택\"을 흐름도로 그리고, 비교표에 시간복잡도와 함께 메모리·캐시 지역성·null·스레드 안전성 열을 넣으면 고득점 답안이 됩니다.",
 "sum": "컬렉션 프레임워크는 Collection(List·Set·Queue·Deque)과 Map 두 계층으로 나뉘며, JDK 21 시퀀스드 컬렉션이 순서 있는 컬렉션의 공통 API(getFirst·reversed 등)를 정리했습니다. 구현 선택은 순서·유일성·키 조회·양끝 접근·우선순위·불변 요구와 시간복잡도·메모리·스레드 안전성으로 결정하고, fail-fast CME·불변과 뷰의 차이·compareTo 기반 중복 판정 같은 함정을 알아야 합니다.",
 "essay": {
  "q": "Java 컬렉션 프레임워크에 대하여 가. 인터페이스 계층과 시퀀스드 컬렉션(JEP 431) 나. 주요 구현체의 시간복잡도·특성 비교 다. 반복 중 수정 문제와 불변 컬렉션 활용 방안을 설명하시오.",
  "intro": "인터페이스와 구현의 분리로 요구에 맞는 자료구조를 교체 가능하게 한 설계임을 제시",
  "body": [
   "가. Iterable·Collection·List·Set·Queue·Deque, 별도 Map 계층, SequencedCollection·SequencedSet·SequencedMap 추가 배경",
   "나. ArrayList·LinkedList·ArrayDeque·HashSet·TreeSet·PriorityQueue 시간복잡도 표, 캐시 지역성·메모리 비교",
   "다. modCount 기반 fail-fast, CME 재현과 removeIf·Iterator.remove·CopyOnWriteArrayList 대응",
   "라. List.of·copyOf 불변 vs unmodifiableList 뷰 vs Arrays.asList, 선택 흐름도"
  ],
  "concl": "기본은 ArrayList·HashMap·ArrayDeque, 공유 데이터는 불변 컬렉션으로 두고 측정 근거가 있을 때만 특수 구현을 쓰는 것이 바람직하다는 견해",
  "kw": [
   "Collection",
   "SequencedCollection",
   "JEP 431",
   "ArrayList",
   "ArrayDeque",
   "시간복잡도",
   "fail-fast",
   "ConcurrentModificationException",
   "List.of"
  ]
 },
 "rel": [
  "lc-hashmap",
  "jv-concurrent-collections",
  "lc-object-contract"
 ]
},
{
 "id": "lc-hashmap",
 "s": "lc",
 "area": "컬렉션·함수형·I/O",
 "title": "HashMap 내부 구조와 해시",
 "kw": [
  "해시 분산(h ^ h>>>16)",
  "버킷 인덱스 (n-1) & hash",
  "TREEIFY_THRESHOLD 8",
  "MIN_TREEIFY_CAPACITY 64",
  "적재율 0.75·리사이즈",
  "해시 충돌 공격",
  "LinkedHashMap LRU",
  "가변 키 함정"
 ],
 "cues": [
  [
   "HashMap의 put 동작을 단계별로 설명하면?",
   "① hash(key) = h ^ (h >>> 16)로 상위 16비트를 하위에 섞음(null 키는 0이라 버킷 0) ② 테이블이 없으면 resize()로 지연 생성(기본 16) ③ 인덱스 = (n − 1) & hash ④ 빈 버킷이면 Node 저장, 아니면 hash 비교 후 equals로 같은 키를 찾아 있으면 값만 교체하고 이전 값 반환 ⑤ 없으면 리스트 꼬리에 추가(JDK 8부터 tail 삽입), 버킷 길이가 TREEIFY_THRESHOLD(8)를 넘으면 treeifyBin ⑥ ++size가 threshold(용량 × 0.75)를 넘으면 2배로 리사이즈."
  ],
  [
   "테이블 크기가 2의 거듭제곱인 이유와 h ^ (h >>> 16)를 하는 이유는?",
   "크기가 2의 거듭제곱이면 hash % n을 (n − 1) & hash 비트 마스크로 바꿔 나눗셈 없이 인덱스를 구합니다. 대신 하위 비트만 쓰므로 하위 비트가 비슷한 hashCode가 한 버킷에 몰릴 수 있어, 상위 16비트를 XOR로 섞어 싼 비용으로 분산을 개선합니다. 리사이즈 때 각 노드는 hash & oldCap 비트 하나로 원래 인덱스 j 또는 j + oldCap으로만 이동하므로 재해시 없이 리스트를 둘로 나눕니다(순서 유지)."
  ],
  [
   "트리화(treeify) 조건과 임계값이 8·6·64인 이유는?",
   "한 버킷의 노드가 8개(TREEIFY_THRESHOLD)를 넘으려 할 때 레드블랙 트리(TreeNode)로 바꾸되, 테이블 길이가 64(MIN_TREEIFY_CAPACITY) 미만이면 트리 대신 리사이즈합니다. 리사이즈로 쪼개진 트리가 6개(UNTREEIFY_THRESHOLD) 이하가 되면 리스트로 되돌려 8/6 히스테리시스로 진동을 막습니다. OpenJDK 소스 주석: 좋은 해시라면 버킷 길이는 평균 0.5인 포아송 분포를 따라 길이 8의 확률이 약 0.00000006이고, TreeNode는 일반 노드의 약 2배 크기이므로 트리는 비정상 충돌 대비용입니다(JEP 180, JDK 8, 최악 O(n) → O(log n))."
  ],
  [
   "적재율 0.75의 의미와 예상 원소 수로 초기 용량을 정하는 방법은?",
   "threshold = 용량 × 적재율이고 0.75는 충돌(시간)과 빈 버킷(공간)의 절충값입니다. n개를 넣을 때 new HashMap<>(n)은 용량을 n 이상 2의 거듭제곱으로 잡을 뿐이라 임계값이 n보다 작아 리사이즈가 생길 수 있습니다(100 → 용량 128, 임계 96). 필요한 용량은 ⌈n ÷ 0.75⌉ 이상 2의 거듭제곱(100 → 134 → 256)이며, JDK 19의 HashMap.newHashMap(n)이 이 계산을 대신합니다."
  ],
  [
   "해시 충돌 공격(Hash DoS)의 원리와 Java의 대응은?",
   "공격자가 hashCode가 같은 키를 대량으로 보내면(예: \"Aa\"와 \"BB\"는 모두 2112라 조합하면 2^k개의 충돌 문자열) 한 버킷에 몰려 삽입·조회가 O(n), 전체 O(n²) CPU를 소모합니다. String.hashCode는 명세로 고정돼 시드 무작위화가 불가능하므로, JDK 8은 버킷 트리화로 최악 O(log n)을 보장합니다(키가 Comparable이면 compareTo, 아니면 클래스 이름·identityHashCode로 순서 결정). 운영에서는 요청 파라미터 수·JSON 키 수 제한을 함께 둡니다."
  ],
  [
   "가변 키 함정과 LinkedHashMap으로 LRU 캐시를 만드는 방법은?",
   "키를 넣은 뒤 hashCode에 쓰인 필드를 바꾸면 노드는 예전 버킷에 남아 get(변경된 키)도 get(원래 값과 같은 새 키)도 null이고 containsValue는 true인 유령 엔트리가 됩니다 → 키는 String·record 같은 불변 객체로. LRU는 new LinkedHashMap<>(cap, 0.75f, true)로 접근 순서를 유지하고 removeEldestEntry가 size() > 최대일 때 true를 반환하게 하면 put 직후 가장 오래 안 쓴 엔트리가 축출됩니다. 스레드 안전하지 않으므로 공유 캐시는 동기화하거나 전용 캐시 라이브러리를 씁니다."
  ]
 ],
 "notes": "## 1. 개념\n- **HashMap**: 배열(table) + 버킷(연결 리스트 또는 레드블랙 트리)으로 키→값을 평균 O(1)에 찾는 해시 테이블. 해시 테이블 일반론(체이닝 vs 개방 주소법)은 컴퓨터구조·자료구조 노트.\n- 정확성은 equals·hashCode 계약(같은 객체 → 같은 해시), 성능은 해시 분산에 달려 있습니다.\n## 2. 구조와 put 흐름\n~~~text\nkey ─hashCode()─> h ─ h ^ (h>>>16) ─> hash ─ (n-1) & hash ─> table[i]\ntable: [0][1]...[i] → Node(hash,key,value,next) → Node → ...   (길이 ≤ 8, 리스트)\n                [j] → TreeNode(레드블랙)                        (길이 > 8 이고 n ≥ 64)\nsize > n × 0.75 → resize(2n): 노드는 j 또는 j + oldCap 으로 분할 이동\n~~~\n| 상수(OpenJDK) | 값 | 의미 |\n|---|---|---|\n| DEFAULT_INITIAL_CAPACITY | 16 | 첫 put 때 지연 생성 |\n| DEFAULT_LOAD_FACTOR | 0.75 | threshold = 용량 × 0.75 |\n| TREEIFY_THRESHOLD | 8 | 버킷이 이보다 길어지면 트리화 시도 |\n| UNTREEIFY_THRESHOLD | 6 | 분할 후 이 이하면 리스트로 |\n| MIN_TREEIFY_CAPACITY | 64 | 이보다 작으면 트리 대신 리사이즈 |\n- 아래는 상수를 리플렉션으로 읽고 충돌 키로 \"리사이즈 2번 → 트리화\"를 관찰(--add-opens는 학습용).\n\n~~~java\n// Java 25 --add-opens=java.base/java.util=ALL-UNNAMED\nimport java.lang.reflect.*;\nimport java.util.*;\n\npublic class Main {\n    static Field f(String n) throws Exception { Field f = HashMap.class.getDeclaredField(n); f.setAccessible(true); return f; }\n    static int len(HashMap<?, ?> m) throws Exception { return ((Object[]) f(\"table\").get(m)).length; }\n    static String bin(HashMap<?, ?> m, Object k) throws Exception {\n        Object[] t = (Object[]) f(\"table\").get(m);\n        int h = k.hashCode(), i = (t.length - 1) & (h ^ (h >>> 16));  // hash() + 인덱스\n        return \"len=\" + t.length + \" idx=\" + i + \" \" + t[i].getClass().getSimpleName();\n    }\n    public static void main(String[] args) throws Exception {\n        for (String n : List.of(\"DEFAULT_INITIAL_CAPACITY\", \"DEFAULT_LOAD_FACTOR\", \"TREEIFY_THRESHOLD\", \"UNTREEIFY_THRESHOLD\", \"MIN_TREEIFY_CAPACITY\"))\n            System.out.print(f(n).get(null) + \" \");\n        System.out.println();  // → 16 0.75 8 6 64\n        List<String> keys = new ArrayList<>(List.of(\"\"));\n        for (int r = 0; r < 4; r++) {  // \"Aa\"·\"BB\" 조합 → 2^4개 충돌 키\n            List<String> nx = new ArrayList<>();\n            for (String s : keys) { nx.add(s + \"Aa\"); nx.add(s + \"BB\"); }\n            keys = nx;\n        }\n        System.out.println(keys.size() + \" \" + keys.get(0).hashCode() + \" \" + keys.get(15).hashCode()); // → 16 -540425984 -540425984\n        HashMap<String, Integer> m = new HashMap<>();\n        for (int i = 0; i < 11; i++) {\n            m.put(keys.get(i), i);\n            if (i >= 7) System.out.println((i + 1) + \": \" + bin(m, keys.get(0)));\n        }\n        // → 8: len=16 idx=9 Node\n        // → 9: len=32 idx=9 Node      (n < 64 → 트리 대신 리사이즈)\n        // → 10: len=64 idx=9 Node\n        // → 11: len=64 idx=9 TreeNode (트리화)\n        HashMap<Integer, Integer> a = new HashMap<>(100), b = HashMap.newHashMap(100);\n        a.put(0, 0); b.put(0, 0);\n        int la = len(a), lb = len(b);\n        for (int i = 1; i < 100; i++) { a.put(i, i); b.put(i, i); }\n        System.out.println(la + \"->\" + len(a) + \" \" + lb + \"->\" + len(b)); // → 128->256 256->256\n    }\n}\n~~~\n## 3. 함정과 응용: 가변 키, LRU, TreeMap\n\n~~~java\nimport java.util.*;\n\npublic class Main {\n    static class Lru<K, V> extends LinkedHashMap<K, V> {\n        private final int cap;\n        Lru(int cap) { super(16, 0.75f, true); this.cap = cap; }  // accessOrder = true\n        @Override protected boolean removeEldestEntry(Map.Entry<K, V> e) { return size() > cap; }\n    }\n    static final class Key {\n        int id; Key(int id) { this.id = id; }\n        @Override public boolean equals(Object o) { return o instanceof Key k && k.id == id; }\n        @Override public int hashCode() { return Integer.hashCode(id); }\n    }\n    public static void main(String[] args) {\n        Lru<String, Integer> lru = new Lru<>(3);\n        lru.put(\"a\", 1); lru.put(\"b\", 2); lru.put(\"c\", 3);\n        lru.get(\"a\");  // a를 최근으로\n        lru.put(\"d\", 4);  // 가장 오래 안 쓴 b 축출\n        System.out.println(lru.keySet());  // → [c, a, d]\n        Map<Key, String> m = new HashMap<>();\n        Key k = new Key(1); m.put(k, \"v\");\n        k.id = 2;  // 저장 후 키 변경\n        System.out.println(m.get(k) + \" \" + m.get(new Key(1)) + \" \" + m.containsValue(\"v\") + \" \" + m.size()); // → null null true 1\n        TreeMap<Integer, String> tm = new TreeMap<>(Map.of(10, \"a\", 20, \"b\", 30, \"c\"));\n        System.out.println(tm.floorKey(25) + \" \" + tm.headMap(20) + \" \" + tm.descendingMap()); // → 20 {10=a} {30=c, 20=b, 10=a}\n    }\n}\n~~~\n## 4. Map 구현 비교\n| 구분 | HashMap | LinkedHashMap | TreeMap | ConcurrentHashMap | Hashtable |\n|---|---|---|---|---|---|\n| 구조 | 배열+리스트/트리 | HashMap+이중 연결 | 레드블랙 트리 | 배열+CAS·버킷 잠금 | 배열+리스트 |\n| 순서 | 없음 | 삽입·접근 순 | 키 정렬 | 없음 | 없음 |\n| 연산 | O(1) 평균 | O(1) 평균 | O(log n) | O(1) 평균 | O(1), 전체 동기화 |\n| null | 키 1개·값 허용 | 허용 | 키 불가(기본) | 불가 | 불가 |\n- ConcurrentHashMap은 빈 버킷에 CAS, 충돌 버킷은 첫 노드 단위 잠금으로 동시 갱신하고 null을 금지합니다(get 결과 null의 모호성 제거). 상세는 jv-concurrent-collections.\n- 단일 스레드 HashMap을 공유하면 갱신 유실·크기 불일치가 납니다(JDK 7 이전에는 리사이즈 중 head 삽입으로 순환 리스트 → 무한 루프 장애가 유명).\n## 5. 실무 연결·최신 동향\n- **Hash DoS**: 2011년 해시 충돌 DoS 공개 이후 서버는 파라미터 수 제한(예: Tomcat maxParameterCount)을 두고, JDK 8 트리화가 최악을 O(log n)으로 묶었습니다. 키가 Comparable이면 트리 탐색이 효율적입니다.\n- **용량 산정**: 대량 적재 배치·캐시 워밍업은 newHashMap(n)으로 리사이즈를 없애 GC 압력과 지연 스파이크를 줄입니다. 대형 맵은 엔트리당 Node 객체(헤더+hash+key+value+next) 비용을 힙 산정에 반영하세요.\n> 기술사 포인트: put 흐름(해시 분산 → 인덱스 → equals → 트리화·리사이즈)을 그림으로 그리고 8·6·64·0.75 상수의 근거(포아송 분포, TreeNode 2배 크기, 히스테리시스)를 쓰면 \"원리 이해\"를 보여 줄 수 있습니다.",
 "sum": "HashMap은 hashCode를 h ^ (h >>> 16)로 섞고 2의 거듭제곱 테이블에 (n − 1) & hash로 배치하며, 충돌은 리스트로 잇다가 버킷이 8개를 넘고 테이블이 64 이상이면 레드블랙 트리로 바꿔 최악 O(log n)을 보장합니다. 적재율 0.75 초과 시 2배 리사이즈하므로 예상 크기를 알면 newHashMap(n)으로 산정하고, 키는 불변으로 두며 LRU는 접근 순서 LinkedHashMap으로 구현합니다.",
 "essay": {
  "q": "Java HashMap에 대하여 가. 내부 구조와 put 동작 원리 나. 충돌 처리와 트리화(JDK 8) 및 리사이즈 다. 해시 충돌 공격과 가변 키 등 운영상 문제와 대책을 설명하시오.",
  "intro": "평균 O(1) 조회를 해시 분산·적재율 관리·충돌 대비 트리화로 달성하는 대표적 해시 테이블 구현임을 제시",
  "body": [
   "가. table·Node 구조, hash = h ^ (h>>>16), (n−1) & hash 인덱스, equals 비교, 지연 생성과 put 흐름도",
   "나. 체이닝 → TREEIFY_THRESHOLD 8·MIN_TREEIFY_CAPACITY 64·UNTREEIFY 6 히스테리시스, 포아송 근거, 리사이즈 j / j+oldCap 분할",
   "다. Hash DoS(같은 hashCode 대량 키), 트리화로 O(log n), 파라미터 수 제한, 가변 키 유령 엔트리, 공유 사용 시 갱신 유실",
   "라. 초기 용량 산정(⌈n÷0.75⌉, newHashMap), LinkedHashMap LRU, TreeMap·ConcurrentHashMap 비교"
  ],
  "concl": "해시 구조의 성능은 키 설계(불변·좋은 hashCode·Comparable)와 용량 산정에 달려 있으므로 코드 리뷰 체크리스트로 관리해야 한다는 견해",
  "kw": [
   "hash 분산",
   "(n-1) & hash",
   "TREEIFY_THRESHOLD",
   "MIN_TREEIFY_CAPACITY",
   "적재율 0.75",
   "리사이즈",
   "Hash DoS",
   "LinkedHashMap",
   "가변 키"
  ]
 },
 "rel": [
  "lc-collections",
  "lc-object-contract",
  "jv-concurrent-collections"
 ]
}
);
