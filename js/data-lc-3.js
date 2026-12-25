/* Java 코넬 노트 데이터 (lc3) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "lc-class-design",
 "s": "lc",
 "area": "객체지향·설계",
 "title": "클래스·인터페이스·추상 클래스와 중첩 클래스",
 "kw": [
  "default 메서드",
  "다이아몬드 문제",
  "추상 클래스 vs 인터페이스",
  "접근 제어자",
  "중첩 클래스 4종",
  "내부 클래스 메모리 누수",
  "객체 초기화 순서",
  "유연한 생성자 본문(JEP 513)"
 ],
 "cues": [
  [
   "인터페이스는 Java 버전별로 어떻게 진화했나? (멤버 종류 포함)",
   "Java 7까지는 public abstract 메서드와 public static final 상수만 가졌습니다. Java 8에서 default 메서드(구현 상속)와 static 메서드, Java 9에서 private 메서드(default 간 공통 코드 추출), Java 17에서 sealed 인터페이스(permits로 구현체 제한)가 추가됐습니다. 상태(인스턴스 필드)와 생성자는 여전히 가질 수 없습니다."
  ],
  [
   "두 인터페이스가 같은 시그니처의 default 메서드를 가질 때(다이아몬드) 해결 규칙 3가지는?",
   "① 클래스 우선: 상위 클래스(또는 자기 클래스)에 선언된 메서드가 default보다 항상 이깁니다. ② 더 구체적인 인터페이스 우선: B extends A이면 B의 default가 선택됩니다. ③ 그래도 모호하면 컴파일 오류이므로 구현 클래스가 재정의하고 X.super.m() 형태로 원하는 쪽을 명시 호출해야 합니다."
  ],
  [
   "추상 클래스와 인터페이스를 선택하는 기준은?",
   "추상 클래스는 상태(필드)·생성자·protected 멤버를 가질 수 있고 단일 상속만 되므로 \"is-a 계층의 골격 구현 + 공통 상태\"가 필요할 때 씁니다. 인터페이스는 상태 없이 다중 구현이 되므로 \"역할·능력(can-do) 계약\"에 씁니다. 실무 정석은 인터페이스로 타입을 정의하고 골격 구현(AbstractList처럼 AbstractXxx)을 선택적으로 제공하는 조합입니다."
  ],
  [
   "중첩 클래스 4종의 차이와 내부 클래스 메모리 누수의 원인은?",
   "① static 중첩 클래스: 바깥 인스턴스 참조 없음 ② 내부(inner) 클래스: 바깥 인스턴스를 숨은 필드(this$0)로 참조 ③ 지역 클래스: 메서드 안에 선언, 사실상 final 지역 변수 캡처 ④ 익명 클래스: 이름 없는 일회성 구현. 내부·익명 클래스 객체가 캐시·리스너·스레드에 오래 남으면 바깥 객체 전체가 GC되지 못합니다. 바깥 상태가 필요 없으면 static 중첩 클래스나 람다를 씁니다."
  ],
  [
   "new Child() 실행 시 객체 초기화 순서는?",
   "① 클래스 최초 사용 시 부모→자식 순으로 static 필드 초기화·static 블록(1회) ② 인스턴스 생성 시 부모 생성자 체인 먼저: 부모의 인스턴스 필드 초기화·인스턴스 초기화 블록 → 부모 생성자 본문 ③ 자식의 인스턴스 필드 초기화·초기화 블록 → 자식 생성자 본문. 부모 생성자에서 재정의 가능한 메서드를 부르면 자식 필드가 아직 기본값(null·0)인 상태로 실행되는 함정이 있습니다."
  ],
  [
   "JEP 513 유연한 생성자 본문(JDK 25)은 무엇을 바꿨나?",
   "super(...)·this(...) 호출 앞에 문장(프롤로그)을 둘 수 있게 했습니다. 프롤로그에서는 인자 검증·계산·예외 발생, 그리고 초기화식이 없는 자기 클래스 필드에 대한 단순 대입이 가능하지만 this를 읽거나 메서드를 호출할 수는 없습니다. 덕분에 불필요한 상위 생성자 실행 전에 빠르게 실패(fail-fast)하고, 상위 생성자가 재정의 메서드를 불러도 자식 필드가 이미 초기화된 상태가 됩니다. JDK 22·23·24 프리뷰를 거쳐 JDK 25에서 정식화됐습니다."
  ]
 ],
 "notes": "## 1. 개념과 인터페이스의 진화\n- **클래스**: 상태+행위, 단일 상속. **추상 클래스**: 인스턴스화 불가, 골격 구현·공통 상태. **인터페이스**: 상태 없는 계약, 다중 구현.\n| 버전 | 인터페이스에 추가된 것 | 목적 |\n|---|---|---|\n| Java 8 | default·static 메서드 | 기존 구현체를 깨지 않고 API 진화(Collection.stream) |\n| Java 9 | private 메서드 | default 메서드 간 공통 코드 추출 |\n| Java 17 | sealed 인터페이스(JEP 409) | 구현체를 닫아 완전성 검사 |\n- default 메서드는 구현의 다중 상속을 허용하지만 상태는 단일 상속이라 C++식 필드 충돌은 없습니다.\n## 2. 다이아몬드 문제 해결 규칙\n- ① 클래스 우선 ② 더 구체적인 인터페이스 우선 ③ 모호하면 컴파일 오류 → 재정의 후 X.super.m()으로 명시.\n- 아래 코드: 세 규칙 + 중첩 클래스의 숨은 바깥 참조(리플렉션).\n\n~~~java\nimport java.util.*;\n\npublic class Main {\n    interface Swimmer { default String move() { return \"swim\"; } }\n    interface Flyer { default String move() { return \"fly\"; } }\n    interface FastSwimmer extends Swimmer { default String move() { return \"fast-swim\"; } }\n    static class Animal { public String move() { return \"walk\"; } }\n    static class Penguin extends Animal implements Swimmer { }              // ① 클래스 우선\n    static class Seal implements Swimmer, FastSwimmer { }                   // ② 더 구체적인 쪽\n    static class Duck implements Swimmer, Flyer {                           // ③ 직접 해결\n        public String move() { return Flyer.super.move() + \"+\" + Swimmer.super.move(); }\n    }\n    int state = 1;\n    class Inner { int get() { return state; } }       // 바깥 필드 사용 → this$0\n    class InnerNoUse { int one() { return 1; } }      // 미사용 → JDK 18+ 생략\n    static class Nested { }\n\n    static List<String> fields(Class<?> c) {\n        return Arrays.stream(c.getDeclaredFields()).map(f -> f.getName() + (f.isSynthetic() ? \"(synthetic)\" : \"\")).toList();\n    }\n    public static void main(String[] args) {\n        System.out.println(new Penguin().move() + \" \" + new Seal().move() + \" \" + new Duck().move()); // → walk fast-swim fly+swim\n        System.out.println(fields(Inner.class) + \" \" + fields(InnerNoUse.class) + \" \" + fields(Nested.class)); // → [this$0(synthetic)] [] []\n        Runnable anon = new Runnable() { public void run() { } };\n        class Local { }\n        System.out.println(anon.getClass().getName() + \" \" + Local.class.getName()); // → Main$1 Main$1Local\n    }\n}\n~~~\n## 3. 추상 클래스 vs 인터페이스\n| 구분 | 추상 클래스 | 인터페이스 |\n|---|---|---|\n| 상속 | 단일(extends) | 다중(implements) |\n| 상태·생성자 | 가능 | 불가(상수만) |\n| 메서드 접근 | 모든 제어자 | public 또는 private |\n| 의미 | is-a 골격 | can-do 역할 계약 |\n| JDK 예 | AbstractList, InputStream | List, Comparable, Runnable |\n## 4. 접근 제어자\n| 제어자 | 같은 클래스 | 같은 패키지 | 하위 클래스 | 전체 |\n|---|---|---|---|---|\n| private | O | X | X | X |\n| (package-private) | O | O | X | X |\n| protected | O | O | O | X |\n| public | O | O | O | O |\n- JDK 9 모듈 이후 exports하지 않은 패키지는 public이어도 밖에서 접근 불가(모듈 시스템 노트).\n## 5. 중첩 클래스 4종과 메모리 누수\n| 종류 | 바깥 인스턴스 참조 | 대표 용도 |\n|---|---|---|\n| static 중첩 | 없음 | 빌더, 헬퍼 |\n| 내부(inner) | 있음(this$0) | 바깥 상태를 쓰는 반복자 |\n| 지역 | 인스턴스 메서드 안이면 있음 | 메서드 안 일회성 타입 |\n| 익명 | 위와 동일 | 콜백(람다 이전 방식) |\n- 누수 시나리오: 요청 객체 안에서 만든 익명 리스너를 전역 이벤트 버스에 등록 → 바깥 객체가 해제되지 않고 힙 덤프에 this$0 경로로 보입니다. javac는 JDK 18부터 바깥 멤버를 안 쓰는 내부 클래스의 this$0를 생략하지만(JDK-8271623) 쓰면 다시 생깁니다. 람다는 this를 쓸 때만 캡처합니다.\n## 6. 객체 초기화 순서\n~~~text\n[클래스 초기화, 1회]  Parent static → Child static\n[new Child()]        Parent 필드·초기화 블록 → Parent() 본문 → Child 필드·초기화 블록 → Child() 본문\n~~~\n\n~~~java\nimport java.util.*;\n\npublic class Main {\n    static final List<String> LOG = new ArrayList<>();\n    static class Parent {\n        static { LOG.add(\"1 Parent static\"); }\n        { LOG.add(\"3 Parent init block\"); }\n        Parent() { LOG.add(\"4 Parent() describe=\" + describe()); }\n        String describe() { return \"parent\"; }\n    }\n    static class Child extends Parent {\n        static { LOG.add(\"2 Child static\"); }\n        private String name = \"child\";\n        { LOG.add(\"5 Child init block name=\" + name); }\n        Child() { LOG.add(\"6 Child()\"); }\n        @Override String describe() { return \"name=\" + name; }   // 부모 생성자에서 호출됨\n    }\n    public static void main(String[] args) {\n        new Child();\n        LOG.forEach(System.out::println);\n        // → 1 Parent static / 2 Child static / 3 Parent init block\n        // → 4 Parent() describe=name=null (자식 필드 아직 기본값) / 5 Child init block name=child / 6 Child()\n        LOG.clear();\n        new Child();\n        System.out.println(LOG.size());   // → 4 (static 블록은 다시 실행되지 않음)\n    }\n}\n~~~\n- JEP 513(JDK 25 정식): super() 앞 프롤로그에서 검증·필드 대입이 가능해 위 함정을 피합니다.\n\n~~~java\npublic class Main {\n    static abstract class Shape {\n        Shape() { System.out.println(\"Shape() -> \" + describe()); }\n        abstract String describe();\n    }\n    static final class Circle extends Shape {\n        private final double r;\n        Circle(double r) {\n            if (r <= 0) throw new IllegalArgumentException(\"r=\" + r);  // super 전 fail-fast\n            this.r = r;                                                // 대입 가능, this 읽기 불가\n            super();\n        }\n        String describe() { return \"Circle r=\" + r; }\n    }\n    public static void main(String[] args) {\n        new Circle(2.0);                                   // → Shape() -> Circle r=2.0\n        try { new Circle(-1); } catch (IllegalArgumentException e) {\n            System.out.println(\"rejected \" + e.getMessage()); // → rejected r=-1.0 (Shape() 미실행)\n        }\n    }\n}\n~~~\n## 7. 실무 연결·최신 동향\n- 생성자에서 재정의 메서드 호출·this 유출(리스너 등록, 스레드 시작) 금지 → 덜 만들어진 객체가 노출됩니다(JMM 노트).\n- API는 인터페이스 + 정적 팩터리(List.of)로 노출하고 구현 클래스는 package-private으로 숨깁니다.\n\n> 기술사 포인트: 진화표(8·9·17) → 다이아몬드 3규칙 → 추상 클래스 vs 인터페이스 표 → 중첩 4종과 누수 → 초기화 순서와 JEP 513 순으로 쓰고, \"타입은 인터페이스, 골격은 추상 클래스, 바깥 상태 불필요 시 static\" 견해로 마무리합니다.",
 "sum": "인터페이스는 Java 8 default·static, 9 private, 17 sealed로 진화해 계약과 일부 구현을 함께 담게 됐고, default 충돌은 클래스 우선·구체적 인터페이스 우선·명시적 X.super 규칙으로 해결합니다. 추상 클래스는 상태 있는 골격, 인터페이스는 역할 계약이며, 내부·익명 클래스의 숨은 this$0는 누수 원인입니다. 초기화는 부모→자식 static, 부모 생성자 체인, 자식 필드 순이고 JEP 513으로 super() 앞 검증·필드 대입이 가능해졌습니다.",
 "essay": {
  "q": "Java의 타입 설계 요소에 대하여 가. 인터페이스의 진화(default·static·private·sealed)와 다이아몬드 문제 해결 규칙 나. 추상 클래스와 인터페이스의 비교 및 선택 기준 다. 중첩 클래스의 종류와 객체 초기화 순서에서 발생하는 문제와 대응을 설명하시오.",
  "intro": "Java는 클래스 단일 상속과 인터페이스 다중 구현으로 다중 상속의 복잡성을 피했고, Java 8 이후 인터페이스가 구현을 품으면서 설계 선택지가 넓어진 만큼 규칙의 이해가 중요해졌다.",
  "body": [
   "인터페이스 진화표(Java 8 default·static, 9 private, 17 sealed)와 다이아몬드 3규칙(클래스 우선, 구체적 인터페이스 우선, X.super.m() 명시)",
   "추상 클래스 vs 인터페이스 비교표(상속 수, 상태·생성자, 접근 제어, 관계 의미)와 \"인터페이스 + 골격 구현\" 조합, 접근 제어자와 모듈 캡슐화",
   "중첩 클래스 4종(static·내부·지역·익명)과 this$0 숨은 참조로 인한 메모리 누수, static 중첩·람다로 대응",
   "초기화 순서(static → 부모 생성자 체인 → 자식 필드·생성자), 생성자 내 재정의 메서드 호출 함정, JEP 513 유연한 생성자 본문(JDK 25)"
  ],
  "concl": "타입은 인터페이스로 정의하고 골격은 추상 클래스로, 바깥 상태가 필요 없는 중첩 타입은 static으로 두며, 생성자는 검증과 필드 대입만 하도록 제한하는 것이 안전한 설계 표준이다.",
  "kw": [
   "default 메서드",
   "다이아몬드",
   "클래스 우선",
   "X.super",
   "추상 클래스",
   "인터페이스",
   "static 중첩 클래스",
   "this$0",
   "초기화 순서"
  ]
 },
 "rel": [
  "lc-oop-principles",
  "lc-composition",
  "jv-classloading"
 ]
},
{
 "id": "lc-composition",
 "s": "lc",
 "area": "객체지향·설계",
 "title": "상속보다 합성과 위임",
 "kw": [
  "상속보다 합성",
  "취약한 기반 클래스",
  "전달(forwarding)",
  "래퍼·데코레이터",
  "is-a vs has-a",
  "LSP 위반",
  "Stack·Properties",
  "default 메서드 믹스인"
 ],
 "cues": [
  [
   "\"상속보다 합성(Favor composition over inheritance)\"의 의미와 근거는?",
   "코드 재사용을 위해 구현 상속(extends)보다 기존 객체를 필드로 갖고(has-a) 그 메서드를 호출(위임)하는 방식을 우선하라는 원칙입니다. 근거: ① 상속은 상위 클래스의 구현 세부에 의존해 캡슐화를 깨고(화이트박스 재사용) ② 컴파일 시점에 관계가 고정되며 ③ 상위 클래스의 모든 public API가 하위에 노출됩니다. 합성은 공개 API에만 의존하고(블랙박스 재사용) 런타임에 구현을 바꿀 수 있습니다. GoF 디자인 패턴과 Effective Java(항목 18)가 제시했고 컴퓨터시스템응용기술사 140회 4교시에 출제됐습니다."
  ],
  [
   "취약한 기반 클래스(fragile base class) 문제를 HashSet 예로 설명하면?",
   "HashSet을 상속해 add·addAll을 재정의하며 추가 횟수를 세면, addAll(3개)이 내부적으로 add를 호출하기 때문에 3이 아닌 6이 셉니다. 하위 클래스가 상위 클래스의 자기 사용(self-use) 구현 세부에 의존한 것이며, 상위 클래스가 다음 버전에서 구현을 바꾸면 하위 클래스가 코드 변경 없이 깨집니다. Set을 필드로 감싸 위임하는 전달 클래스(ForwardingSet)로 바꾸면 정확히 3이 됩니다."
  ],
  [
   "위임(delegation)과 전달(forwarding)의 차이는?",
   "전달은 래퍼가 받은 요청을 내부 객체에 그대로 넘기는 것으로, 내부 객체는 래퍼의 존재를 모릅니다(this는 내부 객체). 엄밀한 의미의 위임은 수신 객체가 요청을 넘기면서 자신(래퍼)의 문맥(self)을 함께 넘겨 내부 객체가 다시 래퍼를 호출할 수 있는 것입니다. Java 실무에서는 둘을 구분하지 않고 \"위임\"이라 부르는 경우가 많으며, 래퍼 방식에는 콜백 시 내부 객체가 래퍼가 아닌 자신을 넘기는 SELF 문제가 있습니다."
  ],
  [
   "정사각형-직사각형 문제는 어떤 원칙을 어떻게 위반하나?",
   "Square extends Rectangle에서 setWidth가 높이도 바꾸면 \"너비를 5, 높이를 4로 설정하면 넓이는 20\"이라는 Rectangle의 사후조건을 깨므로 리스코프 치환 원칙(LSP)을 위반합니다. 수학적 is-a가 행위적 is-a를 보장하지 않는다는 사례입니다. 대응: 가변 setter를 없애고 불변 값으로 만들거나, 공통 인터페이스(Shape)를 두고 둘을 형제 타입으로 둡니다(sealed interface + record)."
  ],
  [
   "JDK 자체의 상속 오용 사례 2가지는?",
   "① Stack extends Vector: Vector의 add(index, e)·get(i)·remove(i)가 노출되어 LIFO 불변식을 깰 수 있습니다. 대안은 Deque(ArrayDeque). ② Properties extends Hashtable<Object,Object>: put으로 문자열이 아닌 값을 넣을 수 있고 getProperty는 그 값을 null로 돌려줍니다. 둘 다 has-a로 설계했어야 할 관계를 is-a로 만든 결과입니다."
  ],
  [
   "상속이 여전히 적합한 경우와 그때의 조건은?",
   "① 진짜 is-a이고 LSP를 지킬 때 ② 같은 패키지·같은 팀이 상위와 하위를 함께 통제할 때 ③ 상속용으로 설계·문서화된 클래스(AbstractList 같은 골격 구현, 템플릿 메서드)일 때입니다. 조건: 자기 사용 패턴을 문서화(@implSpec)하고, 생성자에서 재정의 가능 메서드를 호출하지 않으며, 상속을 의도하지 않으면 final이나 sealed로 막습니다."
  ]
 ],
 "notes": "## 1. 개념: is-a와 has-a\n- **상속**: 상위 구현을 물려받음(is-a). 화이트박스 재사용, 컴파일 시 고정.\n- **합성**: 다른 객체를 필드로 보유(has-a)하고 **위임·전달**로 재사용. 블랙박스 재사용, 런타임 교체.\n- 출제: 컴퓨터시스템응용기술사 140회(2026.8.22) 4교시 \"상속보다 합성\". 출처는 GoF, Effective Java 항목 18. 패턴 일반론은 소프트웨어공학 노트.\n| 구분 | 상속 | 합성·위임 |\n|---|---|---|\n| 관계 | is-a | has-a |\n| 결합도 | 높음(구현 세부 의존) | 낮음(공개 API 의존) |\n| 결합 시점 | 컴파일 시 고정 | 런타임 주입·교체 |\n| API 노출 | 상위의 public 전부 | 필요한 것만 선택 |\n| 코드량 | 적음 | 전달 메서드 작성 필요 |\n| 다형성 | 하위 타입으로 자동 | 인터페이스 구현으로 확보 |\n## 2. 취약한 기반 클래스 문제 재현\n- 하위 클래스가 상위 클래스의 **자기 사용(self-use)** 구현에 의존하면, 상위 클래스의 내부 변경이 하위를 깨뜨립니다.\n\n~~~java\nimport java.util.*;\n\npublic class Main {\n    static class InstrumentedHashSet<E> extends HashSet<E> {      // 상속\n        int addCount = 0;\n        @Override public boolean add(E e) { addCount++; return super.add(e); }\n        @Override public boolean addAll(Collection<? extends E> c) { addCount += c.size(); return super.addAll(c); }\n    }\n    static class ForwardingSet<E> implements Set<E> {             // 합성 + 전달\n        private final Set<E> s;\n        ForwardingSet(Set<E> s) { this.s = Objects.requireNonNull(s); }\n        public int size() { return s.size(); }  public boolean isEmpty() { return s.isEmpty(); }\n        public boolean contains(Object o) { return s.contains(o); }  public Iterator<E> iterator() { return s.iterator(); }\n        public Object[] toArray() { return s.toArray(); }  public <T> T[] toArray(T[] a) { return s.toArray(a); }\n        public boolean add(E e) { return s.add(e); }  public boolean remove(Object o) { return s.remove(o); }\n        public boolean containsAll(Collection<?> c) { return s.containsAll(c); }\n        public boolean addAll(Collection<? extends E> c) { return s.addAll(c); }\n        public boolean retainAll(Collection<?> c) { return s.retainAll(c); }\n        public boolean removeAll(Collection<?> c) { return s.removeAll(c); }  public void clear() { s.clear(); }\n        @Override public boolean equals(Object o) { return s.equals(o); }  @Override public int hashCode() { return s.hashCode(); }\n    }\n    static class InstrumentedSet<E> extends ForwardingSet<E> {      // 래퍼(데코레이터)\n        int addCount = 0;\n        InstrumentedSet(Set<E> s) { super(s); }\n        @Override public boolean add(E e) { addCount++; return super.add(e); }\n        @Override public boolean addAll(Collection<? extends E> c) { addCount += c.size(); return super.addAll(c); }\n    }\n    public static void main(String[] args) {\n        var inh = new InstrumentedHashSet<String>();\n        inh.addAll(List.of(\"a\", \"b\", \"c\"));\n        System.out.println(\"inheritance addCount=\" + inh.addCount);   // → inheritance addCount=6\n        var comp = new InstrumentedSet<String>(new HashSet<>());\n        comp.addAll(List.of(\"a\", \"b\", \"c\"));\n        assert comp.addCount == 3;\n        System.out.println(\"composition addCount=\" + comp.addCount); // → composition addCount=3\n    }\n}\n~~~\n- ForwardingSet은 HashSet·TreeSet 등 어떤 Set이든 감싸고, 계측·동기화·불변 뷰 래퍼가 재사용합니다(JDK Collections.unmodifiableSet도 같은 구조).\n## 3. LSP 위반과 JDK의 상속 오용\n\n~~~java\nimport java.util.*;\n\npublic class Main {\n    static class Rectangle {\n        protected int w, h;\n        void setWidth(int w) { this.w = w; }\n        void setHeight(int h) { this.h = h; }\n        int area() { return w * h; }\n    }\n    static class Square extends Rectangle {                  // 수학적 is-a, 행위적으로는 아님\n        @Override void setWidth(int w) { this.w = w; this.h = w; }\n        @Override void setHeight(int h) { this.w = h; this.h = h; }\n    }\n    static int resize(Rectangle r) { r.setWidth(5); r.setHeight(4); return r.area(); }  // 기대: 20\n\n    sealed interface Shape permits Rect, Sq { int area(); }     // 대안: 형제 타입 + 불변\n    record Rect(int w, int h) implements Shape { public int area() { return w * h; } }\n    record Sq(int side) implements Shape { public int area() { return side * side; } }\n\n    public static void main(String[] args) {\n        System.out.println(resize(new Rectangle()) + \" \" + resize(new Square())); // → 20 16 (LSP 위반)\n        List<Shape> shapes = List.of(new Rect(5, 4), new Sq(4));\n        System.out.println(shapes.stream().mapToInt(Shape::area).sum());          // → 36\n\n        Stack<String> st = new Stack<>();                     // Stack extends Vector\n        st.push(\"A\"); st.push(\"B\"); st.add(0, \"X\");           // Vector API로 LIFO 우회\n        System.out.println(st + \" \" + st.get(0));             // → [X, A, B] X\n        Properties p = new Properties();                      // Properties extends Hashtable\n        p.put(\"timeout\", 30);                                 // 문자열 아닌 값이 들어감\n        System.out.println(p.get(\"timeout\") + \" \" + p.getProperty(\"timeout\")); // → 30 null\n    }\n}\n~~~\n## 4. 상속이 적합한 경우\n- ① 진짜 is-a이며 LSP를 지킴 ② 상·하위를 같은 패키지·팀이 통제 ③ 상속용으로 설계·문서화된 골격 구현(AbstractList, HttpServlet의 템플릿 메서드).\n- 허용한다면 자기 사용 패턴을 @implSpec으로 문서화하고 생성자에서 재정의 메서드를 호출하지 않습니다. 아니면 final·sealed로 막습니다.\n- **default 메서드 믹스인**: 상태 없는 공통 행위는 default로 여러 클래스에 붙입니다(다중 구현). 상태가 필요하면 결국 합성입니다.\n## 5. 실무 연결·최신 동향\n- 래퍼 합성 사례: Spring AOP 프록시, HttpServletRequestWrapper, BufferedInputStream. 단점은 콜백 때 내부 객체가 자신을 넘기는 SELF 문제.\n- Kotlin은 클래스가 기본 final이고 by 키워드로 전달 코드를 자동 생성합니다(언어 비교 노트).\n- Java는 sealed(JDK 17)·record(JDK 16)·패턴 매칭으로 열린 상속 계층 대신 닫힌 대수적 데이터 타입 + 합성 쪽으로 이동했습니다.\n- 운영 관점: 라이브러리 업그레이드 후 깨지는 코드는 흔히 외부 클래스를 extends한 곳입니다. 업그레이드 위험 평가 때 외부 타입 상속 지점을 목록화해 둡니다.\n\n> 기술사 포인트: 비교표 → HashSet addCount 6 vs 3 재현 → LSP 정사각형 → JDK 오용(Stack·Properties) → 상속이 적합한 조건 순으로 쓰고, \"재사용은 합성, 다형성은 인터페이스, 상속은 설계·문서화된 경우에만\" 견해로 마무리합니다.",
 "sum": "상속은 상위 클래스의 구현 세부에 의존해 캡슐화를 깨고(취약한 기반 클래스: HashSet addAll이 6을 세는 문제), 모든 API를 노출하며 컴파일 시점에 고정됩니다. 합성은 필드로 보유하고 전달·위임으로 재사용해 공개 API에만 의존하고 런타임에 교체할 수 있습니다. 상속은 LSP를 지키는 진짜 is-a이며 상속용으로 설계·문서화된 경우에만 쓰고, 나머지는 final·sealed로 막습니다.",
 "essay": {
  "q": "상속보다 합성(Composition over Inheritance)에 대하여 가. 개념과 등장 배경 나. 상속의 문제점(취약한 기반 클래스, LSP 위반 사례 포함) 다. 합성의 적용 방법과 Java 예시 및 상속이 적합한 경우를 설명하시오.",
  "intro": "상속은 코드 재사용의 가장 쉬운 수단이지만 상위 클래스 구현에 대한 강한 결합을 만들므로, 재사용은 합성·위임으로 하고 상속은 제한적으로 쓰라는 원칙이 GoF와 Effective Java 이후 정착했다.",
  "body": [
   "개념: is-a(상속, 화이트박스 재사용) vs has-a(합성, 블랙박스 재사용), 비교표(결합도·결합 시점·API 노출·코드량)",
   "상속의 문제: 취약한 기반 클래스(HashSet addAll 자기 사용으로 addCount 6), 상위 API 전체 노출(Stack extends Vector, Properties extends Hashtable), LSP 위반(정사각형-직사각형)",
   "합성 적용: 전달 클래스(ForwardingSet) + 래퍼(데코레이터), 인터페이스 기반 주입, JDK 예(Collections.unmodifiableSet, BufferedInputStream), 단점(전달 코드, SELF 문제)",
   "상속이 적합한 경우: 진짜 is-a·LSP 준수, 같은 패키지 통제, 상속용 설계·@implSpec 문서화, 그 외 final·sealed로 차단, default 메서드 믹스인"
  ],
  "concl": "재사용은 합성, 다형성은 인터페이스, 상속은 설계·문서화된 골격에만 허용하고, 외부 라이브러리 클래스 상속을 업그레이드 위험 지점으로 관리하는 것이 바람직하다.",
  "kw": [
   "합성",
   "위임",
   "전달",
   "취약한 기반 클래스",
   "is-a",
   "has-a",
   "LSP",
   "래퍼",
   "final"
  ]
 },
 "rel": [
  "lc-solid",
  "md-structural",
  "lc-class-design"
 ]
},
{
 "id": "lc-solid",
 "s": "lc",
 "area": "객체지향·설계",
 "title": "SOLID 원칙과 Java 설계",
 "kw": [
  "SRP",
  "OCP",
  "LSP",
  "ISP",
  "DIP",
  "응집도·결합도",
  "디미터 법칙",
  "생성자 주입·테스트 용이성"
 ],
 "cues": [
  [
   "SOLID 다섯 원칙을 한 문장씩 정의하면?",
   "① SRP(단일 책임): 클래스는 변경 이유(액터)가 하나여야 한다 ② OCP(개방-폐쇄): 확장에는 열려 있고 수정에는 닫혀 있어야 한다 ③ LSP(리스코프 치환): 하위 타입은 상위 타입의 계약(사전조건은 약화만, 사후조건은 강화만, 불변식 유지)을 지켜 대체 가능해야 한다 ④ ISP(인터페이스 분리): 클라이언트가 쓰지 않는 메서드에 의존하지 않게 인터페이스를 작게 나눈다 ⑤ DIP(의존 역전): 고수준 정책과 저수준 세부 모두 추상화에 의존하고, 추상화는 고수준 쪽이 소유한다."
  ],
  [
   "Java에서 OCP를 구현하는 두 방식(열린 인터페이스 vs sealed + switch)의 맞교환은?",
   "열린 인터페이스(전략 패턴)는 새 구현 클래스 추가만으로 기능을 확장해 \"새 타입 추가\"에 닫혀 있습니다. 대신 새 연산을 추가하면 모든 구현을 고쳐야 합니다. sealed 인터페이스 + 패턴 매칭 switch는 새 연산(함수)을 추가하기 쉽고, 새 타입을 추가하면 완전성 검사로 컴파일러가 고칠 곳을 모두 알려 줍니다. 이것이 표현 문제(expression problem)이며, 타입이 자주 늘면 전자, 연산이 자주 늘면 후자를 택합니다."
  ],
  [
   "DIP와 DI(의존성 주입)의 관계는? 테스트 용이성과 어떻게 연결되나?",
   "DIP는 설계 원칙(무엇에 의존할지: 추상화), DI는 그 원칙을 실현하는 기법(의존 객체를 밖에서 넣어 주는 것: 생성자·세터 주입)입니다. 생성자로 Repository 인터페이스와 java.time.Clock을 받으면 테스트에서 인메모리 가짜(fake)와 Clock.fixed를 넣어 DB·시간 없이 결정적으로 검증할 수 있습니다. Spring 같은 IoC 컨테이너는 이 조립(composition root)을 자동화할 뿐입니다."
  ],
  [
   "ISP 관점에서 JDK 컬렉션의 \"선택적 연산(optional operation)\" 설계를 평가하면?",
   "List 인터페이스는 add·remove를 포함하지만 List.of나 Collections.unmodifiableList는 이를 UnsupportedOperationException으로 거부합니다. 읽기 전용 클라이언트도 변경 메서드에 노출되고, List를 받는 메서드가 add를 호출하면 구현체에 따라 런타임에 실패하므로 ISP·LSP 측면에서 타협입니다. 인터페이스 수 폭증을 피하려는 실용적 선택이었으며, 대응으로 매개변수를 Collection·Iterable 같은 좁은 타입으로 받거나 변경 의도를 문서화합니다."
  ],
  [
   "디미터 법칙(최소 지식 원칙)이란? 위반 예와 예외는?",
   "객체는 자신, 매개변수, 자신이 만든 객체, 자신의 필드의 메서드만 호출해야 한다는 원칙입니다. order.getCustomer().getAddress().getCity() 같은 기차 충돌(train wreck)은 중간 객체의 내부 구조에 결합시키므로 order.shippingCity()처럼 묻지 말고 시키기(Tell, Don't Ask)로 바꿉니다. 단 스트림·빌더처럼 같은 추상화를 반환하는 플루언트 API나 record 같은 순수 데이터 구조 탐색은 위반으로 보지 않습니다."
  ],
  [
   "SOLID 원칙 사이의 긴장 관계와 과설계 위험은?",
   "① SRP·ISP를 과하게 적용하면 클래스·인터페이스가 잘게 쪼개져 응집도가 떨어지고 추적이 어려워집니다 ② OCP를 위한 추상화를 미리 만들면 YAGNI 위반(구현 1개짜리 인터페이스 남발) ③ DIP의 간접 계층은 디버깅·성능 비용을 늘립니다. 변경이 실제로 두 번 이상 발생한 축(Rule of Three)에만 추상화를 도입하고, 원칙은 \"변경 비용을 줄이는 수단\"으로 판단해야 합니다."
  ]
 ],
 "notes": "## 1. 개념: SOLID는 \"변경 비용\"을 줄이는 원칙\n- 목표는 **높은 응집도·낮은 결합도**. 원칙 일반론·리팩터링은 소프트웨어공학 노트, 여기서는 **Java 구현과 JDK 사례** 중심.\n| 원칙 | 핵심 질문 | Java 구현 수단 | JDK 사례 |\n|---|---|---|---|\n| SRP | 변경 이유(액터)가 하나인가 | 클래스 분리, record로 데이터 분리 | java.time: 값(LocalDate)과 포맷(DateTimeFormatter) 분리 |\n| OCP | 기존 코드 수정 없이 확장되나 | 인터페이스·전략, 람다, ServiceLoader | Comparator 조합, JDBC 드라이버 SPI |\n| LSP | 하위 타입이 계약을 지키나 | 계약 문서화, 불변 값 | 위반: Stack extends Vector |\n| ISP | 쓰지 않는 메서드에 의존하나 | 작은 함수형 인터페이스 | Supplier·Consumer 등 java.util.function |\n| DIP | 정책이 세부에 의존하나 | 생성자 주입, 인터페이스 소유권 | JDBC DataSource, SLF4J API·구현 분리 |\n## 2. OCP·SRP: 전·후 비교와 표현 문제\n- 전: 등급별 if-else가 서비스 곳곳에 흩어짐 → 등급 추가마다 여러 클래스 수정(산탄총 수술).\n- 후 ①: 열린 인터페이스(전략) → 새 타입 추가에 닫힘. 후 ②: sealed + switch → 새 연산 추가에 닫힘, 새 타입은 컴파일러가 누락을 잡아 줌.\n\n~~~java\nimport java.math.BigDecimal;\nimport java.util.stream.Stream;\n\npublic class Main {\n    interface DiscountPolicy { BigDecimal apply(BigDecimal price); }          // ① 열린 확장점\n    static final DiscountPolicy NONE = p -> p;\n    static final DiscountPolicy VIP = p -> p.multiply(new BigDecimal(\"0.90\"));\n    record Coupon(BigDecimal amount) implements DiscountPolicy {             // 새 정책 = 새 클래스, 기존 코드 수정 0\n        public BigDecimal apply(BigDecimal p) { return p.subtract(amount).max(BigDecimal.ZERO); }\n    }\n    static BigDecimal checkout(BigDecimal price, DiscountPolicy policy) { return policy.apply(price); }\n\n    sealed interface Member permits Regular, Gold { }                         // ② 닫힌 타입 + 연산 추가 쉬움\n    record Regular(String id) implements Member { }\n    record Gold(String id, int years) implements Member { }\n    static int points(Member m) {                       // default 없음 → 타입 추가 시 컴파일 오류로 누락 탐지\n        return switch (m) {\n            case Regular r -> 1;\n            case Gold g when g.years() >= 5 -> 5;\n            case Gold g -> 3;\n        };\n    }\n    public static void main(String[] args) {\n        var price = new BigDecimal(\"10000\");\n        System.out.println(Stream.of(NONE, VIP, new Coupon(new BigDecimal(\"3000\")))\n            .map(p -> checkout(price, p).toString()).toList());               // → [10000, 9000.00, 7000]\n        System.out.println(points(new Regular(\"a\")) + \" \" + points(new Gold(\"b\", 2)) + \" \" + points(new Gold(\"c\", 7))); // → 1 3 5\n    }\n}\n~~~\n## 3. LSP·ISP: 계약과 좁은 인터페이스\n- LSP 계약 규칙: 사전조건은 강화 금지, 사후조건은 약화 금지, 불변식 유지, 상위가 선언하지 않은 예외를 새로 던지지 않음. 정사각형-직사각형 사례는 합성 노트.\n- JDK의 타협: List.of는 add에서 UnsupportedOperationException → \"선택적 연산\"은 ISP·LSP를 희생해 인터페이스 수를 줄인 설계입니다.\n## 4. DIP와 테스트 용이성\n- 고수준 OrderService가 인터페이스(OrderReader·OrderWriter)를 **소유**하고 저수준 JDBC 구현이 이를 구현 → 의존 방향이 세부 → 정책으로 역전.\n- 시간·난수·I/O는 숨은 의존성 → Clock·RandomGenerator 주입으로 결정적 테스트(프레임워크 DI는 의존성 주입·AOP 노트).\n\n~~~java\nimport java.time.*;\nimport java.util.*;\n\npublic class Main {\n    record Order(String id, int amount, Instant createdAt) { }\n    interface OrderWriter { void save(Order o); }                         // ISP: 쓰기 역할\n    interface OrderReader { Optional<Order> find(String id); }             // ISP: 읽기 역할\n    static final class OrderService {                                     // 고수준 정책\n        private final OrderWriter writer; private final Clock clock;\n        OrderService(OrderWriter writer, Clock clock) { this.writer = writer; this.clock = clock; } // 생성자 주입\n        Order place(String id, int amount) {\n            if (amount <= 0) throw new IllegalArgumentException(\"amount\");\n            var o = new Order(id, amount, clock.instant());\n            writer.save(o);\n            return o;\n        }\n    }\n    static final class InMemoryRepo implements OrderWriter, OrderReader { // 테스트용 fake\n        private final Map<String, Order> m = new TreeMap<>();\n        public void save(Order o) { m.put(o.id(), o); }\n        public Optional<Order> find(String id) { return Optional.ofNullable(m.get(id)); }\n    }\n    static int total(Collection<Integer> xs) { return xs.stream().mapToInt(Integer::intValue).sum(); } // 좁은 타입으로 받기\n\n    public static void main(String[] args) {\n        var repo = new InMemoryRepo();\n        var clock = Clock.fixed(Instant.parse(\"2026-01-01T00:00:00Z\"), ZoneOffset.UTC);\n        var svc = new OrderService(repo, clock);                          // composition root(수동 조립)\n        svc.place(\"A-1\", 3000);\n        System.out.println(repo.find(\"A-1\").orElseThrow());   // → Order[id=A-1, amount=3000, createdAt=2026-01-01T00:00:00Z]\n\n        List<Integer> fixed = List.of(1, 2, 3);\n        try { fixed.add(4); } catch (UnsupportedOperationException e) {\n            System.out.println(\"List.of add -> UnsupportedOperationException\");  // 선택적 연산의 대가\n        }\n        System.out.println(total(fixed) + \" \" + total(new ArrayList<>(fixed)));  // → 6 6\n    }\n}\n~~~\n## 5. 디미터 법칙과 응집도·결합도\n- 호출 허용 대상: 자신, 매개변수, 자신이 생성한 객체, 자신의 필드. order.getCustomer().getAddress().getCity()는 위반 → order.shippingCity()(Tell, Don't Ask).\n- 예외: 같은 추상화를 반환하는 플루언트 API(Stream·빌더), record 데이터 탐색.\n| 원칙 간 긴장 | 과하면 생기는 문제 | 판단 기준 |\n|---|---|---|\n| SRP·ISP 대 응집도 | 클래스 파편화, 흐름 추적 곤란 | 함께 바뀌는 것은 함께 둔다 |\n| OCP 대 YAGNI | 구현 1개짜리 인터페이스 남발 | 변경이 실제 반복된 축에만(Rule of Three) |\n| DIP 대 단순성 | 간접 계층, 디버깅·기동 비용 | 경계(I/O·외부 시스템)에만 추상화 |\n## 6. 실무 연결·최신 동향\n- 마이크로서비스 경계도 SRP(액터별 변경 이유)와 DIP(포트·어댑터, 헥사고날 아키텍처)로 설명됩니다.\n- 모던 Java는 람다(ISP), record(SRP), sealed + 패턴 매칭(닫힌 계층의 OCP)으로 원칙 구현 비용을 낮췄습니다.\n- 플랫폼 팀 관점: Clock·외부 호출을 주입받는 코드는 장애 재현(시간 이동, 지연 주입)이 쉽습니다.\n\n> 기술사 포인트: 원칙별 \"정의 → Java 구현 수단 → JDK 사례\" 표를 중심에 두고, OCP는 전략 vs sealed(표현 문제), DIP는 생성자 주입과 Clock 테스트로 구체화한 뒤, 원칙 간 긴장과 과설계 경계를 견해로 제시합니다.",
 "sum": "SOLID는 높은 응집도·낮은 결합도로 변경 비용을 줄이는 원칙으로, Java에서는 클래스·record 분리(SRP), 전략 인터페이스·람다 또는 sealed + switch(OCP, 표현 문제의 맞교환), 계약 준수(LSP), 작은 함수형 인터페이스(ISP), 생성자 주입과 인터페이스 소유권(DIP)으로 구현합니다. 원칙은 서로 긴장 관계에 있으므로 실제로 반복된 변경 축과 I/O 경계에만 추상화를 두어 과설계를 피합니다.",
 "essay": {
  "q": "객체지향 설계 원칙 SOLID에 대하여 가. 각 원칙의 정의와 Java 구현 방법 나. OCP와 DIP를 적용한 설계 전·후 비교(테스트 용이성 포함) 다. 원칙 간 긴장 관계와 적용 시 고려사항을 설명하시오.",
  "intro": "SOLID는 변경에 강한 소프트웨어를 위한 다섯 가지 객체지향 설계 원칙으로, 모던 Java의 람다·record·sealed가 그 구현 비용을 낮추면서 적용 범위를 판단하는 능력이 더 중요해졌다.",
  "body": [
   "원칙별 정의와 Java 구현 수단·JDK 사례 표(SRP-java.time 분리, OCP-Comparator·SPI, LSP-Stack 위반, ISP-java.util.function, DIP-DataSource·SLF4J)",
   "OCP 전·후: if-else 분기 → 전략 인터페이스(타입 추가에 닫힘) vs sealed + 패턴 매칭 switch(연산 추가에 닫힘, 완전성 검사), 표현 문제",
   "DIP 전·후: 구체 클래스 new → 고수준이 소유한 인터페이스 + 생성자 주입, Clock.fixed·인메모리 fake로 결정적 테스트, composition root와 IoC 컨테이너",
   "디미터 법칙, ISP 관점의 선택적 연산(List.of add 예외), 원칙 간 긴장(SRP 대 응집도, OCP 대 YAGNI, DIP 대 단순성)과 Rule of Three"
  ],
  "concl": "원칙은 목적이 아니라 변경 비용을 줄이는 수단이므로, 실제로 반복된 변경 축과 외부 시스템 경계에 추상화를 집중하고 나머지는 단순하게 유지하는 것이 바람직하다.",
  "kw": [
   "SRP",
   "OCP",
   "LSP",
   "ISP",
   "DIP",
   "생성자 주입",
   "응집도",
   "결합도",
   "디미터 법칙"
  ]
 },
 "rel": [
  "lc-composition",
  "md-di-aop",
  "md-behavioral"
 ]
}
);
