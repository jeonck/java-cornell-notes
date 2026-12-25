/* Java 코넬 노트 데이터 (lc2) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "lc-object-contract",
 "s": "lc",
 "area": "언어 기초·타입",
 "title": "Object 계약: equals·hashCode·Comparable",
 "kw": [
  "equals 5규칙",
  "hashCode 계약",
  "가변 키",
  "clone·복사 생성자",
  "finalize 폐기(JEP 421)",
  "Cleaner",
  "compareTo 일관성",
  "Comparator 조합"
 ],
 "cues": [
  [
   "equals가 지켜야 할 5가지 규칙(동치 관계)은?",
   "① 반사성: x.equals(x)는 true ② 대칭성: x.equals(y)와 y.equals(x)가 같음 ③ 추이성: x=y, y=z이면 x=z ④ 일관성: 비교에 쓰는 정보가 바뀌지 않으면 결과도 같음 ⑤ null 아님: x.equals(null)은 false. ①~③은 수학의 동치 관계 조건이고, 이를 어기면 컬렉션(contains·remove·HashMap)이 상대 객체의 equals를 호출하는 순서에 따라 결과가 달라집니다."
  ],
  [
   "hashCode 계약 3가지와, equals만 재정의하고 hashCode를 빠뜨리면 생기는 일은?",
   "① 같은 실행 중 equals 정보가 안 바뀌면 같은 값 ② equals가 true인 두 객체는 같은 hashCode ③ equals가 false여도 hashCode가 같을 수는 있음(충돌, 단 성능 저하). ②를 어기면 HashMap·HashSet이 해시로 버킷을 먼저 고르므로 논리적으로 같은 키를 찾지 못하고, HashSet에 같은 값이 중복 저장됩니다."
  ],
  [
   "HashMap의 키로 가변 객체를 쓰면 왜 위험한가?",
   "HashMap은 삽입 시점의 hash를 엔트리에 저장하고 그 값으로 버킷을 정합니다. 삽입 후 hashCode에 쓰이는 필드를 바꾸면 새 해시로는 다른 버킷을 보고, 옛 값으로 만든 키는 equals에서 실패해 get·remove가 모두 실패합니다. 엔트리는 남아 메모리 누수가 됩니다. 키는 불변(record·String·Integer)으로 설계합니다."
  ],
  [
   "clone()이 문제로 지적되는 이유와 대안은?",
   "① Cloneable은 메서드 없는 마커 인터페이스인데 Object.clone의 동작을 바꾸는 비정상 설계 ② 생성자를 거치지 않아 불변식 검사가 빠짐 ③ 기본은 얕은 복사라 배열·컬렉션 필드를 공유 ④ final 필드와 충돌(깊은 복사 시 재할당 불가) ⑤ checked 예외 CloneNotSupportedException. 대안은 복사 생성자·정적 팩터리(List.copyOf 등), 또는 불변 객체로 복사 자체를 불필요하게 만드는 것입니다. 배열 복사는 clone이 무난합니다."
  ],
  [
   "finalize()가 폐기 예정이 된 이유와 대안(JEP 421)은?",
   "JEP 421(JDK 18)이 finalization을 제거 예정(deprecated for removal)으로 지정했습니다. 이유: ① 실행 시점·실행 여부 보장 없음 ② 객체 부활(resurrection) 가능, 보안 공격 경로 ③ GC가 최소 2사이클 필요해 성능 저하 ④ 실행 스레드가 정해지지 않음. 대안은 try-with-resources(AutoCloseable)로 명시적 해제, 안전망으로 java.lang.ref.Cleaner. --finalization=disabled로 영향을 시험할 수 있습니다."
  ],
  [
   "compareTo와 equals가 일관되지 않으면 어떤 문제가 생기나? 예시는?",
   "Comparable 문서는 (x.compareTo(y)==0) == x.equals(y)를 강력히 권장합니다. 어기면 TreeSet·TreeMap(compareTo 기준)과 HashSet·HashMap(equals 기준)의 결과가 달라집니다. 예: BigDecimal(\"1.0\")과 BigDecimal(\"1.00\")은 equals는 false(스케일 다름), compareTo는 0이라 HashSet 크기는 2, TreeSet 크기는 1입니다. 또한 뺄셈 비교(a - b)는 오버플로로 부호가 뒤집힐 수 있어 Integer.compare를 씁니다."
  ]
 ],
 "notes": "## 1. 개념\n- java.lang.Object의 equals·hashCode·toString·clone·finalize와 Comparable.compareTo는 **컬렉션·프레임워크가 의존하는 암묵적 계약**입니다. 컴파일러가 위반을 못 잡아 \"가끔 캐시 미스\", \"중복 레코드\", \"메모리 누수\"로 드러납니다.\n- 기본 구현: equals는 참조 동일성(==), hashCode는 식별 해시(identity hash, 객체 헤더). 동일성과 동등성(equality) 구분이 출발점입니다. toString에는 토큰·비밀번호를 넣지 않습니다.\n## 2. 계약 정리\n| 메서드 | 핵심 계약 | 위반 시 증상 | 안전한 구현 |\n|---|---|---|---|\n| equals | 반사·대칭·추이·일관·null 아님 | contains 결과가 호출 순서에 좌우 | final 클래스 + instanceof, record |\n| hashCode | equals가 같으면 같은 값, 실행 중 일관 | HashSet 중복, get 실패 | Objects.hash, 불변 필드만 |\n| clone | 대개 같은 클래스의 새 객체 | 얕은 복사로 상태 공유 | 복사 생성자·정적 팩터리 |\n| finalize | 보장 없음(JEP 421 제거 예정) | 지연 해제, 객체 부활 | try-with-resources + Cleaner |\n| compareTo | 부호 대칭·추이, equals와 일관 권장 | TreeSet과 HashSet 불일치 | Comparator 조합 |\n\n## 3. hashCode 누락과 가변 키\n- HashMap 조회: ① hashCode 교란(h ^ h>>>16) → ② 버킷 선택 → ③ 저장된 hash 비교 → ④ equals. ②·③에서 탈락하면 equals는 호출조차 안 됩니다(상세는 HashMap 노트).\n\n~~~java\nimport java.util.*;\n\npublic class Main {\n    static final class NoHash {                    // equals만 재정의\n        final int x;\n        NoHash(int x) { this.x = x; }\n        public boolean equals(Object o) { return o instanceof NoHash p && p.x == x; }\n    }\n    static final class MutKey {                    // hashCode가 가변 필드에 의존\n        int id;\n        MutKey(int id) { this.id = id; }\n        public boolean equals(Object o) { return o instanceof MutKey k && k.id == id; }\n        public int hashCode() { return id; }\n    }\n    record Point(int x, int y) {}                  // equals·hashCode 자동 생성\n\n    public static void main(String[] args) {\n        Set<Object> s = new HashSet<>(List.of(new Point(1, 2)));\n        s.add(new NoHash(1)); s.add(new NoHash(1));\n        System.out.println(s.size() + \" \" + s.contains(new Point(1, 2)));  // → 3 true\n        Map<MutKey, String> m = new HashMap<>();\n        MutKey k = new MutKey(7);\n        m.put(k, \"seven\");\n        k.id = 8;                                   // 삽입 후 키 변경\n        System.out.println(m.get(k) + \" \" + m.get(new MutKey(7)) + \" \" + m.size()); // → null null 1\n    }\n}\n~~~\n## 4. 대칭성·일관성 위반과 Comparator\n- 다른 타입과도 같다고 주장하는 equals는 대칭성을 깹니다. 하위 클래스가 값 필드를 추가하면 equals 규약을 지킬 방법이 없으므로(LSP와 충돌) 합성으로 풉니다(상속보다 합성 노트).\n\n~~~java\nimport java.math.BigDecimal;\nimport java.util.*;\n\npublic class Main {\n    record CI(String s) {                          // String과도 같다고 주장\n        public boolean equals(Object o) {\n            return o instanceof CI c ? s.equalsIgnoreCase(c.s) : o instanceof String t && s.equalsIgnoreCase(t);\n        }\n        public int hashCode() { return s.toLowerCase(Locale.ROOT).hashCode(); }\n    }\n    record Emp(String dept, String name, int age) {}\n\n    public static void main(String[] args) {\n        System.out.println(new CI(\"Java\").equals(\"java\") + \" \" + \"java\".equals(new CI(\"Java\"))); // → true false\n        var a = new BigDecimal(\"1.0\"); var b = new BigDecimal(\"1.00\");\n        System.out.println(a.equals(b) + \" \" + a.compareTo(b) + \" \"\n            + new HashSet<>(List.of(a, b)).size() + \" \" + new TreeSet<>(List.of(a, b)).size()); // → false 0 2 1\n        Comparator<Integer> bad = (x, y) -> x - y;  // 오버플로\n        System.out.println(bad.compare(Integer.MIN_VALUE, 1) + \" \" + Integer.compare(Integer.MIN_VALUE, 1)); // → 2147483647 -1\n        var emps = new ArrayList<>(List.of(new Emp(\"ops\", \"Kim\", 41), new Emp(\"dev\", \"Lee\", 29), new Emp(\"dev\", \"Park\", 29)));\n        emps.sort(Comparator.comparing(Emp::dept).thenComparingInt(Emp::age)\n            .thenComparing(Emp::name, Comparator.reverseOrder()));\n        System.out.println(emps.stream().map(Emp::name).toList()); // → [Park, Lee, Kim]\n    }\n}\n~~~\n## 5. clone의 함정과 Cleaner\n~~~java\nimport java.lang.ref.Cleaner;\nimport java.util.*;\n\npublic class Main {\n    static class Team implements Cloneable {\n        List<String> members;\n        Team(List<String> m) { members = m; }\n        Team(Team o) { this(new ArrayList<>(o.members)); }    // 복사 생성자\n        public Team clone() {                                  // 얕은 복사\n            try { return (Team) super.clone(); } catch (CloneNotSupportedException e) { throw new AssertionError(e); }\n        }\n    }\n    static final Cleaner CLEANER = Cleaner.create();\n    record State(String id) implements Runnable {              // this를 붙잡지 않는 정리 작업\n        public void run() { System.out.println(\"release \" + id); }\n    }\n    static final class Buf implements AutoCloseable {\n        private final Cleaner.Cleanable c;\n        Buf(String id) { c = CLEANER.register(this, new State(id)); }\n        public void close() { c.clean(); }                     // 최대 한 번 실행\n    }\n\n    public static void main(String[] args) {\n        Team t = new Team(new ArrayList<>(List.of(\"kim\")));\n        Team shallow = t.clone(), deep = new Team(t);\n        t.members.add(\"lee\");\n        System.out.println(shallow.members + \" \" + deep.members); // → [kim, lee] [kim]\n        try (Buf b = new Buf(\"b1\")) { System.out.println(\"use\"); } // → use, release b1\n        Buf b2 = new Buf(\"b2\"); b2.close(); b2.close();          // → release b2 (한 번만)\n    }\n}\n~~~\n- 정리 작업이 람다·내부 클래스로 this를 붙잡으면 영원히 정리되지 않습니다.\n## 6. 실무 연결·최신 동향\n- JPA 엔티티 hashCode를 저장 후 생기는 id로 만들면 영속화 뒤 HashSet에서 \"사라짐\" → 불변 비즈니스 키.\n- 파티션 키에 identity hash를 쓰면 노드마다 값이 다릅니다.\n- record(JDK 16)의 배열 컴포넌트는 참조 비교이니 주의합니다.\n- finalize는 JDK 18부터 제거 예정 경고 대상이며, --finalization=disabled로 의존 라이브러리를 미리 찾아 두는 것이 이행 준비입니다.\n\n> 기술사 포인트: \"계약 → 위반 재현(HashSet 중복, 가변 키) → 원인(버킷 선택이 equals보다 먼저) → 대책(record·불변 키·Comparator·Cleaner)\" 순서로 원리와 실무를 함께 보이세요.",
 "sum": "equals는 반사·대칭·추이·일관·null 아님의 동치 관계를, hashCode는 \"equals가 같으면 해시도 같다\"를 지켜야 하며 위반 시 해시 컬렉션이 오동작합니다. compareTo는 equals와 일관되게, 비교는 Integer.compare·Comparator 조합으로 씁니다. clone 대신 복사 생성자, finalize(JEP 421 제거 예정) 대신 try-with-resources와 Cleaner를 씁니다.",
 "essay": {
  "q": "Java Object 클래스의 계약에 대하여 가. equals와 hashCode의 계약 나. 계약 위반 시 HashMap에서 발생하는 문제와 원인 다. clone·finalize의 문제점과 대안 라. compareTo와 equals 일관성",
  "intro": "Object의 메서드는 컬렉션·프레임워크가 의존하는 암묵적 계약으로, 컴파일러가 검증하지 못해 런타임 장애로 드러난다.",
  "body": [
   "equals 5규칙(반사·대칭·추이·일관·null)과 hashCode 3계약, 동일성 vs 동등성",
   "HashMap 조회 단계(해시→버킷→hash 비교→equals)로 hashCode 누락·가변 키 문제 설명, 메모리 누수",
   "clone(마커 인터페이스, 얕은 복사, 생성자 우회)과 finalize(JEP 421, 비결정성·부활) → 복사 생성자, try-with-resources, Cleaner",
   "compareTo 일관성: BigDecimal 1.0/1.00의 HashSet·TreeSet 차이, 뺄셈 비교 오버플로, Comparator.comparing"
  ],
  "concl": "값 객체는 record·불변 키로 설계하고 정적 분석(SpotBugs 등)과 계약 테스트로 위반을 조기에 잡는 것이 바람직하다.",
  "kw": [
   "반사성",
   "대칭성",
   "추이성",
   "hashCode",
   "버킷",
   "가변 키",
   "Cleaner",
   "JEP 421",
   "compareTo"
  ]
 },
 "rel": [
  "lc-hashmap",
  "lc-immutability",
  "md-records"
 ]
},
{
 "id": "lc-enum",
 "s": "lc",
 "area": "언어 기초·타입",
 "title": "열거형(enum)과 상수 설계",
 "kw": [
  "java.lang.Enum",
  "values·valueOf",
  "ordinal 의존 금지",
  "상수별 메서드 구현",
  "EnumSet 비트 벡터",
  "EnumMap",
  "enum 싱글턴",
  "switch 완전성"
 ],
 "cues": [
  [
   "Java enum이 int 상수 패턴보다 나은 점을 3가지 이상?",
   "① 타입 안전: 다른 enum이나 임의의 정수를 넣으면 컴파일 오류 ② 네임스페이스와 의미 있는 toString ③ 필드·메서드·인터페이스 구현이 가능한 완전한 클래스 ④ 상수가 클라이언트 바이트코드에 인라인되지 않아 재컴파일 없이 추가 가능 ⑤ EnumSet·EnumMap, switch 완전성 검사 지원 ⑥ 직렬화·리플렉션에도 인스턴스 유일성 보장."
  ],
  [
   "enum은 컴파일 후 어떤 클래스가 되며, values()·valueOf()는 어디서 오나?",
   "enum E는 java.lang.Enum<E>를 상속하는 클래스로 컴파일되고, 각 상수는 public static final 필드에 담긴 유일 인스턴스로 클래스 초기화(static 초기화) 때 생성됩니다. 상수별 몸체가 없으면 final, 있으면 상수마다 익명 하위 클래스가 생기고 enum은 암묵적으로 sealed입니다. values()와 valueOf(String)는 컴파일러가 합성하는 정적 메서드이며 values()는 매번 배열 복사본을 반환합니다."
  ],
  [
   "ordinal()에 의존하면 안 되는 이유와 대안은?",
   "ordinal은 선언 순서(0부터)라 상수를 중간에 추가·재배치하면 값이 바뀝니다. DB 저장값, 배열 인덱스, 직렬화 포맷에 쓰면 배포 후 데이터가 조용히 어긋납니다(JPA의 EnumType.ORDINAL 장애가 대표적). 대안: 명시적 필드(code)를 생성자로 주입, 이름(name) 저장, 인덱싱은 EnumMap. ordinal은 EnumSet·EnumMap 같은 내부 구현용입니다."
  ],
  [
   "EnumSet과 EnumMap의 내부 구조와 장점은?",
   "EnumSet은 비트 벡터로, 상수 64개 이하면 long 하나(RegularEnumSet), 초과면 long 배열(JumboEnumSet)을 씁니다. contains·add가 비트 연산 O(1)이고 순회는 선언 순서입니다. EnumMap은 ordinal을 인덱스로 하는 배열 기반 Map이라 해싱이 없고 순서가 선언 순서입니다. 둘 다 HashSet·HashMap보다 빠르고 메모리가 적어 권한 집합·상태별 테이블에 적합합니다."
  ],
  [
   "enum 싱글턴이 다른 싱글턴 구현보다 안전한 이유는?",
   "① JVM 클래스 초기화가 스레드 안전하게 인스턴스를 한 번만 생성 ② 직렬화는 이름만 기록하고 역직렬화 시 valueOf로 같은 인스턴스를 돌려주어 readResolve가 필요 없음 ③ 리플렉션으로 생성자를 호출하면 Constructor.newInstance가 IllegalArgumentException(\"Cannot reflectively create enum objects\")을 던짐. 단점: 다른 클래스를 상속할 수 없고 지연 초기화 제어가 제한됩니다."
  ],
  [
   "switch 식에서 enum의 완전성(exhaustiveness) 검사는 어떻게 동작하나?",
   "switch 식(JDK 14, JEP 361)은 모든 상수를 다루면 default 없이 컴파일되고, 하나라도 빠지면 컴파일 오류입니다. 컴파일 후 enum에 상수가 추가되면 컴파일러가 합성한 default가 런타임에 예외를 던지는데, JDK 21(JEP 441)부터 MatchException(이전엔 IncompatibleClassChangeError)입니다. default를 일부러 쓰지 않으면 상수 추가 시 컴파일러가 누락 지점을 알려 줍니다."
  ]
 ],
 "notes": "## 1. 개념\n- **열거형(enum)**: 고정된 상수 집합을 표현하는 특수 클래스(JDK 5). 각 상수는 그 타입의 유일한 인스턴스이며, C의 정수 별칭과 달리 필드·메서드·인터페이스 구현을 가진 **완전한 객체**입니다.\n~~~text\nenum Op { PLUS {..}, TIMES {..} }  ==>  abstract sealed class Op extends java.lang.Enum<Op>\n                                          static final Op PLUS  = new Op$1(\"PLUS\", 0, ..)\n                                          static final Op TIMES = new Op$2(\"TIMES\", 1, ..)\n                                          static Op[] values()  { return $VALUES.clone(); }\n                                          static Op valueOf(String name)\n~~~\n- 상수는 클래스 초기화 때 선언 순서대로 생성되므로 **생성자에서 같은 enum의 static 필드에 접근할 수 없습니다**. 조회용 Map은 static 블록에서 채웁니다.\n## 2. int 상수 패턴과 비교\n| 항목 | int 상수 | enum |\n|---|---|---|\n| 타입 안전 | 없음(아무 int나 전달) | 컴파일 시 검사 |\n| 출력·디버깅 | 숫자만 | name()·toString() |\n| 바이너리 호환 | 호출 측에 인라인 → 재컴파일 필요 | 필드 참조 → 추가해도 안전 |\n| 동작 결합 | switch가 곳곳에 분산 | 상수별 메서드·전략 enum |\n| 집합 연산 | 비트 플래그 수동 관리 | EnumSet(타입 안전 비트 벡터) |\n| 직렬화 | 값 의미가 포맷에 노출 | 이름으로 직렬화, 유일성 유지 |\n\n## 3. 상수별 메서드와 클래스 본질\n~~~java\nimport java.util.*;\n\npublic class Main {\n    enum Op {\n        PLUS(\"+\")  { int apply(int a, int b) { return a + b; } },\n        TIMES(\"*\") { int apply(int a, int b) { return a * b; } };\n        final String sym;\n        Op(String sym) { this.sym = sym; }\n        abstract int apply(int a, int b);\n        static final Map<String, Op> BY_SYM = new HashMap<>();\n        static { for (Op o : values()) BY_SYM.put(o.sym, o); }\n    }\n\n    public static void main(String[] args) {\n        System.out.println(Op.BY_SYM.get(\"*\").apply(4, 5) + \" \" + Op.TIMES.ordinal()); // → 20 1\n        System.out.println(Op.PLUS.getClass() == Op.class);                            // → false\n        System.out.println(Op.PLUS.getDeclaringClass().getSimpleName() + \" \"\n            + Op.class.getSuperclass().getName() + \" sealed=\" + Op.class.isSealed());   // → Op java.lang.Enum sealed=true\n        try { Op.valueOf(\"DIV\"); }\n        catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }    // → No enum constant Main.Op.DIV\n    }\n}\n~~~\n- 상수별 몸체가 있으면 getClass()가 익명 하위 클래스를 돌려주므로 타입 비교·로깅에는 getDeclaringClass()를 씁니다.\n- **전략 enum**: 동작이 일부 상수끼리 공유되면(평일·주말 수당) 내부 enum 필드로 위임해 switch 중복을 없앱니다.\n## 4. EnumSet·EnumMap과 상태 기계\n- EnumSet은 상수 64개 이하면 long 하나(RegularEnumSet), 초과면 long 배열(JumboEnumSet). EnumMap은 ordinal을 인덱스로 쓰는 배열이라 해싱이 없습니다.\n\n~~~java\nimport java.util.*;\n\npublic class Main {\n    enum Perm { READ, WRITE, EXECUTE }\n    enum St { NEW, RUN, DONE }\n\n    static St next(St s, String ev) {\n        return switch (s) {                        // default 없음: 상수 누락 시 컴파일 오류\n            case NEW -> ev.equals(\"start\") ? St.RUN : fail(s, ev);\n            case RUN -> ev.equals(\"stop\") ? St.DONE : fail(s, ev);\n            case DONE -> fail(s, ev);\n        };\n    }\n    static St fail(St s, String ev) { throw new IllegalStateException(s + \"+\" + ev); }\n\n    public static void main(String[] args) {\n        EnumSet<Perm> rw = EnumSet.of(Perm.READ, Perm.WRITE);\n        System.out.println(EnumSet.complementOf(rw) + \" \" + rw.getClass().getSimpleName()); // → [EXECUTE] RegularEnumSet\n        long bits = 0;\n        for (Perm p : rw) bits |= 1L << p.ordinal();    // 내부 비트 벡터 재현\n        System.out.println(Long.toBinaryString(bits));  // → 11\n        Map<St, Integer> seen = new EnumMap<>(St.class);\n        St s = St.NEW;\n        for (String ev : List.of(\"start\", \"stop\")) seen.merge(s = next(s, ev), 1, Integer::sum);\n        System.out.println(seen);                        // → {RUN=1, DONE=1}\n        try { next(St.DONE, \"start\"); }\n        catch (IllegalStateException e) { System.out.println(e.getMessage()); } // → DONE+start\n    }\n}\n~~~\n## 5. enum 싱글턴: 직렬화·리플렉션 방어\n~~~java\nimport java.io.*;\n\npublic class Main {\n    enum Registry { INSTANCE }\n    static class Classic implements Serializable {\n        static final Classic INSTANCE = new Classic();\n        private Classic() {}                         // readResolve 없음\n    }\n    static Object roundTrip(Object o) throws Exception {\n        var bos = new ByteArrayOutputStream();\n        try (var out = new ObjectOutputStream(bos)) { out.writeObject(o); }\n        try (var in = new ObjectInputStream(new ByteArrayInputStream(bos.toByteArray()))) { return in.readObject(); }\n    }\n\n    public static void main(String[] args) throws Exception {\n        System.out.println((roundTrip(Registry.INSTANCE) == Registry.INSTANCE) + \" \"\n            + (roundTrip(Classic.INSTANCE) == Classic.INSTANCE));                 // → true false\n        var c = Registry.class.getDeclaredConstructor(String.class, int.class);\n        c.setAccessible(true);\n        try { c.newInstance(\"FAKE\", 1); }\n        catch (IllegalArgumentException e) { System.out.println(e.getMessage()); } // → Cannot reflectively create enum objects\n    }\n}\n~~~\n## 6. 실무 연결·최신 동향\n- JPA EnumType.ORDINAL은 상수 삽입 시 기존 행의 의미가 바뀌는 대표 장애 → STRING 또는 명시적 code 컬럼 + 변환기.\n- enum.hashCode()는 identity hash라 JVM마다 다릅니다. 샤딩 키에는 name()이나 code의 해시를 씁니다.\n- 구버전 노드가 모르는 상수를 받으면 valueOf가 IllegalArgumentException → 메시지 스키마에 UNKNOWN 폴백을 둡니다.\n- switch 식(JEP 361, JDK 14)과 패턴 매칭 switch(JEP 441, JDK 21)로 완전성 검사가 강화됐고, 상수마다 데이터 모양이 다르면 sealed 인터페이스 + record가 맡습니다(sealed·패턴 매칭 노트).\n\n> 기술사 포인트: enum을 \"인스턴스 수가 고정된 클래스\"로 정의하고, int 상수 비교표 → 상수별 메서드·EnumSet·싱글턴 → ordinal 장애 사례 순으로 쓰면 깊이가 드러납니다.",
 "sum": "enum은 java.lang.Enum을 상속하고 인스턴스 수가 고정된 클래스로, 타입 안전·바이너리 호환·상수별 동작·직렬화 유일성을 제공합니다. EnumSet(비트 벡터)과 EnumMap(ordinal 배열)이 집합·테이블을 효율적으로 처리하고, switch 식은 완전성을 검사합니다. ordinal에 의존한 영속화는 상수 추가 시 데이터를 깨뜨리므로 이름이나 명시적 코드를 씁니다.",
 "essay": {
  "q": "Java 열거형(enum)에 대하여 가. int 상수 패턴 대비 장점 나. 내부 구조(컴파일 결과, values·valueOf, 상수별 메서드) 다. EnumSet·EnumMap의 구현 원리 라. enum 싱글턴과 실무 주의사항(ordinal)",
  "intro": "enum은 고정된 인스턴스 집합을 가진 특수 클래스로, 상수 표현을 타입 시스템 안으로 끌어들인 설계다.",
  "body": [
   "int 상수 패턴의 문제(타입 불안전, 인라인으로 인한 재컴파일, 의미 없는 출력)와 enum 비교표",
   "java.lang.Enum 상속, static final 인스턴스, 합성 메서드 values·valueOf, 상수별 몸체와 sealed, 전략 enum",
   "EnumSet: RegularEnumSet(long 1개, 64개 이하)·JumboEnumSet 비트 연산, EnumMap: ordinal 인덱스 배열",
   "enum 싱글턴의 직렬화·리플렉션 방어, switch 완전성(MatchException), ordinal 영속화 장애와 대책"
  ],
  "concl": "enum은 상태 기계·전략·권한 집합 표현에 우선 고려하되, 외부 계약(DB·API)에는 ordinal이 아닌 안정적 코드를 노출해야 한다.",
  "kw": [
   "java.lang.Enum",
   "타입 안전",
   "values",
   "상수별 메서드",
   "EnumSet",
   "비트 벡터",
   "EnumMap",
   "enum 싱글턴",
   "ordinal"
  ]
 },
 "rel": [
  "lc-object-contract",
  "md-creational",
  "md-sealed-pattern"
 ]
},
{
 "id": "lc-oop-principles",
 "s": "lc",
 "area": "객체지향·설계",
 "title": "객체지향 4대 특성과 다형성",
 "kw": [
  "캡슐화",
  "상속",
  "다형성",
  "추상화",
  "동적 바인딩",
  "vtable",
  "오버로딩 vs 오버라이딩",
  "공변 반환·브리지 메서드"
 ],
 "cues": [
  [
   "객체지향 4대 특성을 Java 언어 요소와 연결해 설명하면?",
   "① 캡슐화: 상태와 행위를 묶고 접근 제어자(private·패키지·protected·public)와 모듈 exports로 내부를 숨김 ② 상속: extends로 구현 재사용, 단일 클래스 상속 ③ 다형성: 같은 메시지에 객체별로 다르게 응답 — 오버라이딩(동적 디스패치), 오버로딩(정적), 제네릭(매개변수 다형성) ④ 추상화: 인터페이스·추상 클래스로 본질만 노출. 4개는 독립이 아니라 추상화를 캡슐화로 지키고, 상속·인터페이스로 다형성을 실현하는 관계입니다."
  ],
  [
   "오버로딩과 오버라이딩의 차이를 결정 시점 중심으로 비교하면?",
   "오버로딩은 같은 이름·다른 매개변수 목록의 메서드로, 컴파일러가 인자의 정적 타입으로 호출 대상을 결정합니다(정적 디스패치, 반환 타입만 다르면 불가). 오버라이딩은 하위 클래스가 같은 시그니처의 인스턴스 메서드를 재정의하는 것으로, 런타임에 수신 객체의 실제 클래스로 결정됩니다(동적 디스패치). 오버라이딩은 접근 범위를 좁힐 수 없고, 더 넓은 checked 예외를 던질 수 없으며, 반환 타입은 공변 가능합니다."
  ],
  [
   "JVM은 동적 바인딩을 어떻게 구현하나? (vtable·인라인 캐시)",
   "invokevirtual은 수신 객체의 클래스에서 메서드를 찾습니다. HotSpot은 클래스마다 가상 메서드 테이블(vtable)을 두어 상위 클래스 메서드 슬롯 번호를 그대로 물려받고 재정의 시 해당 슬롯만 교체하므로 \"객체의 클래스 → 슬롯 인덱스\"로 O(1) 호출합니다. 인터페이스는 itable을 씁니다. JIT은 클래스 계층 분석(CHA)과 인라인 캐시(단형·이형·다형)로 실제 타입이 하나면 직접 호출·인라이닝하고, 다른 클래스가 로딩되면 역최적화합니다."
  ],
  [
   "static 메서드와 필드가 \"다형적이지 않다\"는 말의 의미는?",
   "static 메서드는 하위 클래스에서 같은 시그니처로 선언해도 재정의가 아니라 숨김(hiding)이라, 호출 대상이 참조 변수의 정적 타입으로 결정되고 @Override를 붙이면 컴파일 오류입니다. 필드도 같은 이름으로 선언하면 숨김이며 접근은 정적 타입 기준입니다. 따라서 Animal a = new Dog()에서 a.name은 Animal의 필드를 읽습니다. 필드는 private으로 두고 메서드로 접근해야 다형성이 일관됩니다."
  ],
  [
   "공변 반환 타입과 브리지 메서드란?",
   "공변 반환(JDK 5)은 재정의 메서드가 상위 메서드 반환 타입의 하위 타입을 반환할 수 있게 한 규칙입니다(예: Object value()를 String value()로). JVM은 반환 타입까지 포함한 디스크립터로 메서드를 구분하므로, javac가 상위 디스크립터와 같은 합성 브리지 메서드(ACC_BRIDGE)를 만들어 실제 메서드로 위임합니다. 제네릭 타입 소거에서도 같은 브리지가 생기며, 리플렉션의 Method.isBridge()로 볼 수 있습니다."
  ],
  [
   "업캐스팅·다운캐스팅의 차이와 안전한 다운캐스팅 방법은?",
   "업캐스팅(하위→상위)은 항상 안전해 암묵적이며 다형성의 전제입니다. 다운캐스팅(상위→하위)은 명시적 캐스트가 필요하고, 실제 객체가 그 타입이 아니면 ClassCastException이 납니다. instanceof 패턴 매칭(JDK 16, JEP 394)으로 검사와 캐스트를 한 번에 하거나, sealed 계층 + switch 패턴 매칭으로 완전성까지 검사합니다. 다운캐스팅이 잦으면 다형성 설계(메서드를 상위 타입으로 올리기)가 부족하다는 신호입니다."
  ]
 ],
 "notes": "## 1. 개념\n- **객체지향(OOP)**: 프로그램을 상태와 행위를 가진 객체들의 메시지 교환으로 구성하는 패러다임.\n| 특성 | 정의 | Java 구현 수단 | 잘못 쓰면 |\n|---|---|---|---|\n| 캡슐화 | 상태를 숨기고 행위로만 접근 | private, 패키지 접근, 모듈 exports | getter/setter 남발 |\n| 상속 | 상위 구현 재사용(is-a) | extends(단일), 인터페이스 다중 구현 | 취약한 기반 클래스 |\n| 다형성 | 같은 메시지, 다른 응답 | 오버라이딩, 오버로딩, 제네릭 | instanceof 분기 남발 |\n| 추상화 | 본질만 노출 | interface, abstract, sealed | 누수되는 추상화 |\n- 다형성 분류: ① 서브타입(오버라이딩) ② 임시(ad-hoc, 오버로딩) ③ 매개변수(제네릭) ④ 강제(coercion, 형 변환).\n## 2. 오버로딩 vs 오버라이딩\n| 구분 | 오버로딩 | 오버라이딩 |\n|---|---|---|\n| 시그니처 | 이름 같고 매개변수 다름 | 이름·매개변수 동일 |\n| 반환 타입 | 무관(반환만 다르면 불가) | 같거나 공변 |\n| 결정 시점 | 컴파일 타임(정적 타입) | 런타임(실제 객체) |\n| 접근·예외 | 제약 없음 | 범위 축소·checked 예외 확대 불가 |\n| static·private | 가능 | 불가(static은 숨김) |\n\n## 3. 동적 디스패치 원리\n~~~text\nAnimal vtable           Dog vtable (슬롯 번호 상속)\n[0] toString -> Object  [0] toString -> Object\n[1] sound    -> Animal  [1] sound    -> Dog    <- 재정의: 같은 슬롯 교체\n                        [2] fetch    -> Dog    <- 새 메서드: 뒤에 추가\na.sound() => invokevirtual Animal.sound => a의 실제 클래스 vtable[1]\n~~~\n- 오버로딩 해석은 ① 박싱·가변인자 없이 ② 박싱 허용 ③ 가변인자 순으로 가장 구체적인 메서드를 고릅니다.\n\n~~~java\npublic class Main {\n    static class Animal {\n        String name = \"animal\";                       // 필드: 숨김\n        static String kind() { return \"Animal\"; }     // static: 숨김\n        String sound() { return \"...\"; }\n        Animal self() { return this; }\n    }\n    static class Dog extends Animal {\n        String name = \"dog\";\n        static String kind() { return \"Dog\"; }\n        @Override String sound() { return \"멍\"; }\n        @Override Dog self() { return this; }         // 공변 반환\n    }\n    static String f(Animal a) { return \"f(Animal)\"; } // 오버로딩\n    static String f(Dog d) { return \"f(Dog)\"; }\n\n    public static void main(String[] args) {\n        Animal a = new Dog();                          // 정적 타입 Animal, 동적 타입 Dog\n        System.out.println(a.sound() + \" \" + f(a));    // → 멍 f(Animal)\n        System.out.println(a.name + \" \" + ((Dog) a).name + \" \" + a.kind()); // → animal dog Animal\n        Dog d = new Dog().self();                      // 캐스트 불필요\n        if (a instanceof Dog dog) System.out.println(dog.sound() + d.sound()); // → 멍멍\n        try { System.out.println((Dog) new Animal()); }\n        catch (ClassCastException e) { System.out.println(\"CCE\"); }           // → CCE\n    }\n}\n~~~\n## 4. 생성자 속 재정의 호출과 브리지 메서드\n~~~java\nimport java.lang.reflect.Method;\nimport java.util.*;\n\npublic class Main {\n    static class Base {\n        Base() { System.out.println(\"Base → \" + describe()); }   // 안티패턴\n        String describe() { return \"base\"; }\n        Object value() { return \"base\"; }\n    }\n    static class Derived extends Base {\n        private final String constant = \"const\";  // 상수 변수: 인라인\n        private String label = \"derived\";         // super() 이후 초기화\n        Derived() { System.out.println(\"Derived → \" + describe()); }\n        @Override String describe() { return label + \"/\" + constant; }\n        @Override String value() { return \"derived\"; } // 공변 반환\n    }\n\n    public static void main(String[] args) {\n        new Derived();                            // → Base → null/const, Derived → derived/const\n        List<String> sigs = new ArrayList<>();\n        for (Method m : Derived.class.getDeclaredMethods())\n            if (m.getName().equals(\"value\")) sigs.add(m.getReturnType().getSimpleName() + (m.isBridge() ? \"(bridge)\" : \"\"));\n        Collections.sort(sigs);\n        System.out.println(sigs);                 // → [Object(bridge), String]\n    }\n}\n~~~\n- 생성자에서는 private·final·static 메서드만 호출합니다. JVM은 반환 타입까지 디스크립터로 구분하므로 javac가 브리지를 합성합니다.\n## 5. 바이트코드로 보는 호출 명령\n~~~java\nimport java.io.*;\nimport java.nio.file.*;\nimport java.util.regex.*;\nimport java.util.spi.ToolProvider;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Path dir = Files.createTempDirectory(\"dispatch\"), src = dir.resolve(\"Calls.java\");\n        Files.writeString(src, String.join(\"\\n\",\n            \"class Calls {\",\n            \"  interface Shape { double area(); }\",\n            \"  static int util() { return 2; }\",\n            \"  double run(Shape sh, Object o) {\",\n            \"    java.util.function.Supplier<Calls> f = Calls::new;\",\n            \"    return util() + o.toString().length() + sh.area();\",\n            \"  }\",\n            \"}\"));\n        ToolProvider.findFirst(\"javac\").orElseThrow().run(System.out, System.err, \"-d\", dir.toString(), src.toString());\n        var sw = new StringWriter();\n        ToolProvider.findFirst(\"javap\").orElseThrow().run(new PrintWriter(sw), new PrintWriter(System.err), \"-c\", \"-cp\", dir.toString(), \"Calls\");\n        Matcher m = Pattern.compile(\"(invoke\\\\w+).*// \\\\w+ (#\\\\d+:)?([^:]+)\").matcher(sw.toString());\n        while (m.find()) System.out.println(m.group(1) + \" \" + m.group(3));\n        // → invokespecial java/lang/Object.\"<init>\"\n        // → invokedynamic get\n        // → invokestatic util\n        // → invokevirtual java/lang/Object.toString\n        // → invokevirtual java/lang/String.length\n        // → invokeinterface Calls$Shape.area\n    }\n}\n~~~\n- 생성자·super 호출은 invokespecial, 메서드 참조는 invokedynamic(LambdaMetafactory 부트스트랩)입니다.\n## 6. 실무 연결·최신 동향\n- 한 호출 지점에 구현이 3개 이상 섞이면(메가모픽) 인라이닝이 막혀 핫 경로가 느려질 수 있습니다(JIT 노트).\n- 데이터 모양이 고정되고 연산 추가가 잦으면 sealed + record + 패턴 매칭 switch가 맞습니다(표현 문제).\n- Spring AOP·Hibernate 프록시는 하위 클래스·인터페이스 프록시로 디스패치를 가로챕니다. final·private 메서드는 가로챌 수 없어 트랜잭션이 안 걸립니다(DI·AOP 노트).\n\n> 기술사 포인트: 4대 특성 정의에 \"결정 시점 비교표 + vtable 구조도 + 함정(필드 숨김·생성자 속 재정의 호출)\"을 붙여 원리 수준임을 보여 주세요.",
 "sum": "객체지향 4대 특성은 캡슐화·상속·다형성·추상화이며, Java의 다형성은 컴파일 타임의 오버로딩(정적 타입 기준)과 런타임의 오버라이딩(실제 객체 기준, vtable 동적 디스패치)으로 나뉩니다. static 메서드와 필드는 숨김이라 다형적이지 않고, 공변 반환은 브리지 메서드로 구현됩니다. 다운캐스팅은 instanceof 패턴으로 안전하게 하되, 잦다면 설계를 재검토합니다.",
 "essay": {
  "q": "객체지향 프로그래밍의 다형성에 대하여 가. 객체지향 4대 특성 나. 오버로딩과 오버라이딩 비교 다. JVM의 동적 바인딩 구현 원리 라. 다형성 사용 시 주의사항",
  "intro": "다형성은 하나의 인터페이스로 여러 구현을 다루게 해 변경에 닫히고 확장에 열린 구조를 만드는 객체지향의 핵심 기제다.",
  "body": [
   "캡슐화·상속·다형성·추상화 정의와 Java 구현 수단(접근 제어자, extends, interface, sealed)",
   "오버로딩(정적 디스패치, 컴파일 타임)과 오버라이딩(동적 디스패치, 런타임) 비교표, 공변 반환과 브리지 메서드",
   "invokevirtual·invokeinterface, vtable·itable 슬롯 구조, CHA·인라인 캐시와 역최적화",
   "필드·static 메서드 숨김, 생성자 속 재정의 메서드 호출, 다운캐스팅 남용, 메가모픽 호출 성능"
  ],
  "concl": "다형성은 변경 축을 기준으로 선택해야 하며, 연산 추가가 잦은 영역은 sealed·패턴 매칭과 병행하는 것이 현대 Java의 균형점이다.",
  "kw": [
   "캡슐화",
   "추상화",
   "동적 바인딩",
   "정적 디스패치",
   "vtable",
   "invokevirtual",
   "공변 반환",
   "브리지 메서드",
   "숨김"
  ]
 },
 "rel": [
  "lc-class-design",
  "lc-composition",
  "jv-bytecode"
 ]
}
);
