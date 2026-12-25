/* Java 코넬 노트 데이터 (lc4) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "lc-immutability",
 "s": "lc",
 "area": "객체지향·설계",
 "title": "불변 객체와 방어적 복사",
 "kw": [
  "불변 클래스 5규칙",
  "final의 의미",
  "방어적 복사",
  "List.of vs unmodifiableList",
  "List.copyOf",
  "record 얕은 불변성",
  "값 기반 클래스",
  "JEP 500 final 강화"
 ],
 "cues": [
  [
   "불변 클래스를 만드는 5가지 규칙은?",
   "① 상태를 바꾸는 메서드(setter 등)를 두지 않는다 ② 클래스를 확장할 수 없게 한다(final 클래스 또는 private 생성자 + 정적 팩토리) ③ 모든 필드를 final로 ④ 모든 필드를 private으로 ⑤ 가변 구성요소(Date·배열·List)는 생성자와 접근자에서 방어적 복사로 외부와 참조를 공유하지 않는다. ⑤가 빠지면 나머지 넷을 지켜도 불변이 깨집니다."
  ],
  [
   "final 키워드가 필드·메서드·클래스·지역 변수에 붙을 때 각각의 의미는?",
   "필드: 한 번만 대입(생성자 종료 시점까지), 참조형이면 참조만 고정되고 가리키는 객체는 변할 수 있음, 그리고 JMM상 생성자 종료 후 안전한 공개 보장. 메서드: 오버라이딩 금지. 클래스: 상속 금지(String·Integer). 지역 변수·매개변수: 재대입 금지이며 람다·익명 클래스 캡처 조건(effectively final)과 연결됩니다. final은 \"재대입 금지\"이지 \"깊은 불변\"이 아닙니다."
  ],
  [
   "방어적 복사는 언제, 어떤 순서로 해야 하며 clone()을 쓰면 안 되는 경우는?",
   "가변 객체를 받는 생성자·세터와 내부 가변 객체를 돌려주는 접근자 양쪽에서 복사합니다. 생성자에서는 \"먼저 복사하고 그 복사본으로 검증\"해야 검증과 대입 사이에 다른 스레드가 원본을 바꾸는 TOCTOU 공격을 막습니다. 매개변수 타입이 final이 아니면(Date 등) 악의적 하위 클래스가 clone()을 재정의할 수 있으므로 생성자(new Date(d.getTime()))로 복사합니다. 가장 좋은 해법은 Instant처럼 애초에 불변 타입을 쓰는 것입니다."
  ],
  [
   "List.of, List.copyOf, Collections.unmodifiableList의 차이는?",
   "unmodifiableList는 원본을 감싼 읽기 전용 \"뷰\"라서 원본이 바뀌면 뷰에도 보입니다. List.of·List.copyOf(JDK 9·10)는 원본과 독립된 진짜 불변 컬렉션이며 null 요소를 거부(NPE)하고, copyOf는 인자가 이미 불변 리스트면 복사를 생략합니다. 세 가지 모두 변경 시도는 UnsupportedOperationException이고, Stream.toList()(JDK 16)도 변경 불가 리스트를 돌려줍니다."
  ],
  [
   "불변 객체가 스레드 안전한 이유와 주의할 점은?",
   "상태가 바뀌지 않으므로 경쟁 조건·가시성 문제가 생길 여지가 없어 동기화 없이 자유롭게 공유됩니다. 단, 필드가 final이어야 JMM의 final 필드 의미론으로 생성자 종료 후 다른 스레드가 초기화된 값을 보장받습니다(상세는 JMM 노트). 생성자에서 this가 새어 나가면(리스너 등록 등) 이 보장이 깨집니다."
  ],
  [
   "record는 불변인가? 값 기반 클래스와 Valhalla는 어떤 방향인가?",
   "record는 private final 필드와 접근자만 생성하므로 \"얕은 불변\"입니다. 구성요소가 List면 압축 생성자에서 List.copyOf로 복사해야 깊은 불변이 됩니다. 값 기반 클래스(Integer·Optional·LocalDate 등)는 동일성(==, synchronized)에 의존하면 안 되는 클래스로 JEP 390(JDK 16)부터 동기화 시 경고가 나옵니다. Valhalla의 JEP 401(값 클래스, 프리뷰)은 동일성 없는 객체로 평탄화를 노리며, JDK 28 통합 여부는 확인 필요입니다."
  ]
 ],
 "notes": "## 1. 개념\n- **불변 객체(immutable object)**: 생성 후 관찰 가능한 상태가 절대 바뀌지 않는 객체. JDK 예: String, Integer 등 래퍼, BigInteger·BigDecimal, java.time 전체(LocalDate·Instant·Duration).\n- 장점: ① 스레드 안전(동기화 불필요) ② 해시 키·캐시 키로 안전 ③ 실패 원자성(예외가 나도 상태 불변) ④ 공유·캐싱 가능(Integer 캐시, String 풀) ⑤ 추론·테스트 쉬움.\n- 비용: 값이 바뀔 때마다 새 객체 → 할당 증가. 단계가 많은 연산은 가변 동반 클래스(String ↔ StringBuilder)로 보완합니다.\n## 2. 불변 클래스 5규칙과 final의 4가지 의미\n| 규칙 | 목적 | 위반 시 |\n|---|---|---|\n| ① 변경자 없음 | 상태 변경 경로 제거 | setter로 상태 변경 |\n| ② 확장 금지(final 클래스) | 하위 클래스가 가변 상태 추가 방지 | 가변 하위 타입이 불변인 척 |\n| ③ 모든 필드 final | 재대입 금지 + 안전한 공개 | 가시성 문제 |\n| ④ 모든 필드 private | 내부 표현 은닉 | 직접 수정 |\n| ⑤ 가변 구성요소 독점 | 참조 공유 차단(방어적 복사) | 외부에서 내부 상태 변경 |\n\n| 위치 | final의 의미 |\n|---|---|\n| 필드 | 한 번만 대입, 생성자 후 안전한 공개(JMM) — 참조 대상은 변할 수 있음 |\n| 메서드 | 오버라이딩 금지 |\n| 클래스 | 상속 금지 |\n| 지역 변수·매개변수 | 재대입 금지, 람다 캡처 조건(effectively final) |\n## 3. 방어적 복사: 두 가지 공격 재현\n- 공격 1: 생성자에 넘긴 가변 인자를 호출자가 나중에 바꿈. 공격 2: 접근자가 돌려준 내부 객체를 바꿈.\n- 생성자에서는 **복사 → 검증** 순서(반대면 그 사이 원본이 바뀌는 TOCTOU 창이 생김).\n\n~~~java\nimport java.util.*;\n\npublic class Main {\n    static final class BadPeriod {  // 가변 Date를 그대로 보관·반환\n        private final Date start, end;\n        BadPeriod(Date start, Date end) {\n            if (start.compareTo(end) > 0) throw new IllegalArgumentException(\"start > end\");\n            this.start = start; this.end = end;\n        }\n        Date start() { return start; }\n        Date end() { return end; }\n    }\n    static final class GoodPeriod {  // 복사 후 검증, 접근자도 복사\n        private final Date start, end;\n        GoodPeriod(Date start, Date end) {\n            this.start = new Date(start.getTime());  // clone() 대신 생성자로 복사\n            this.end = new Date(end.getTime());\n            if (this.start.compareTo(this.end) > 0) throw new IllegalArgumentException(\"start > end\");\n        }\n        Date start() { return new Date(start.getTime()); }\n        Date end() { return new Date(end.getTime()); }\n    }\n    public static void main(String[] args) {\n        Date s = new Date(1_000L), e = new Date(2_000L);\n        BadPeriod bad = new BadPeriod(s, e);\n        e.setTime(500L);  // 공격 1\n        bad.start().setTime(9_000L);  // 공격 2\n        System.out.println(bad.start().getTime() + \" > \" + bad.end().getTime());  // → 9000 > 500\n        Date s2 = new Date(1_000L), e2 = new Date(2_000L);\n        GoodPeriod good = new GoodPeriod(s2, e2);\n        e2.setTime(500L);\n        good.start().setTime(9_000L);\n        System.out.println(good.start().getTime() + \" <= \" + good.end().getTime()); // → 1000 <= 2000\n        assert good.start().before(good.end());\n    }\n}\n~~~\n## 4. 불변 컬렉션과 record의 얕은 불변성\n| API | 원본과 관계 | null 요소 | 비고 |\n|---|---|---|---|\n| Collections.unmodifiableList | 뷰(원본 변경이 보임) | 허용 | JDK 1.2 |\n| List.of(...) | 독립 | NPE | JDK 9 |\n| List.copyOf(c) | 독립(이미 불변이면 그대로 반환) | NPE | JDK 10 |\n| Stream.toList() | 독립 | 허용 | JDK 16 |\n\n~~~java\nimport java.util.*;\nimport java.util.stream.*;\n\npublic class Main {\n    record LooseTeam(String name, List<String> members) {}  // 얕은 불변\n    record Team(String name, List<String> members) {\n        Team { members = List.copyOf(members); }  // 압축 생성자에서 복사\n    }\n    public static void main(String[] args) {\n        List<String> src = new ArrayList<>(List.of(\"a\", \"b\"));\n        List<String> view = Collections.unmodifiableList(src);\n        List<String> copy = List.copyOf(src);\n        src.add(\"c\");\n        System.out.println(view + \" \" + copy);  // → [a, b, c] [a, b]\n        try { view.add(\"x\"); } catch (UnsupportedOperationException ex) { System.out.println(\"view.add → UOE\"); }\n        try { List.of(\"a\", null); } catch (NullPointerException ex) { System.out.println(\"List.of(null) → NPE\"); }\n        System.out.println(List.copyOf(copy) == copy);  // → true\n        List<String> m = new ArrayList<>(List.of(\"kim\"));\n        LooseTeam loose = new LooseTeam(\"sre\", m);\n        Team safe = new Team(\"sre\", m);\n        m.add(\"lee\");\n        System.out.println(loose.members() + \" \" + safe.members());  // → [kim, lee] [kim]\n        List<Integer> t = Stream.of(1, 2).toList();\n        try { t.set(0, 9); } catch (UnsupportedOperationException ex) { System.out.println(\"toList → UOE\"); }\n    }\n}\n~~~\n## 5. final은 리플렉션 앞에서 얼마나 final인가\n- JDK 25에서 직접 실행해 보면 일반 클래스의 private final 인스턴스 필드는 setAccessible(true) + Field.setInt로 바뀌지만, record 필드와 static final 필드는 IllegalAccessException으로 거부됩니다. 직렬화·DI·모킹 도구가 이 구멍을 써 왔고, 그래서 JIT는 일반 final 필드를 상수로 믿고 접기 어렵습니다.\n- JDK 26의 **JEP 500(Prepare to Make Final Mean Final)**은 이런 깊은 리플렉션 변경에 경고를 내기 시작한 단계로, 장차 기본 금지로 가는 준비입니다.\n## 6. 값 기반 클래스와 Valhalla 방향\n- **값 기반 클래스(value-based class)**: Integer·Optional·LocalDate 등. 동일성(==, synchronized, identityHashCode)에 의존하지 말라는 계약. JEP 390(JDK 16)부터 이런 객체로 synchronized 하면 javac·런타임 경고.\n- **JEP 401 Value Classes and Objects(프리뷰)**: value 수식자로 동일성 없는 클래스를 선언, 필드는 암묵적 final, ==는 필드 값 비교, 동기화 불가. JVM이 배열·필드 안에 평탄화할 수 있어 \"불변 = 비싸다\"는 비용 구조를 바꿉니다. JDK 28에 통합됐다는 보도가 있으나 공식 릴리스 페이지로 확인하지 못했습니다 (확인 필요).\n## 7. 실무 연결·최신 동향\n- 설정 객체·도메인 이벤트·메시지 DTO·캐시 키는 record + List.copyOf로 기본 불변. 쿠버네티스 ConfigMap을 읽어 만든 설정을 핫 리로드할 때도 객체를 고치지 말고 새 불변 스냅숏으로 참조를 원자 교체(AtomicReference·volatile)하면 읽는 쪽 락이 필요 없습니다.\n- 장애 패턴: 가변 키를 HashMap에 넣고 필드 변경 → 조회 실패, getter가 내부 List를 그대로 노출 → 다른 모듈이 수정, 단위 테스트는 통과하지만 운영에서 간헐 오류.\n- 할당 비용은 세대 GC에서 짧은 수명 객체가 싸게 회수되므로 대부분 문제되지 않습니다. 핫 루프에서만 측정 후 가변으로 바꿉니다.\n\n> 기술사 포인트: \"불변 = final\"이 아니라 5규칙(특히 방어적 복사)으로 정의하고, 장점(스레드 안전·캐싱)과 비용(할당)을 맞바꾸는 구조로 쓴 뒤 record·List.copyOf·JEP 500·Valhalla로 언어가 불변을 싸고 강하게 만드는 방향을 견해로 제시합니다.",
 "sum": "불변 객체는 변경자 없음·final 클래스·final/private 필드·가변 구성요소 방어적 복사의 5규칙으로 만들며, final은 재대입 금지일 뿐 깊은 불변이 아니다. unmodifiableList는 뷰이고 List.of/copyOf가 진짜 불변이며, record도 구성요소가 가변이면 압축 생성자에서 복사해야 한다. 불변은 스레드 안전·캐싱 이점이 크고, JEP 500과 Valhalla가 final과 값 객체를 더 강하고 싸게 만드는 방향이다.",
 "essay": {
  "q": "불변 객체(Immutable Object)에 대하여 가. 불변 클래스 설계 규칙과 final의 의미 나. 방어적 복사의 필요성과 적용 방법(공격 사례 포함) 다. 불변 컬렉션·record 활용 시 주의점과 최신 동향",
  "intro": "불변 객체는 공유 상태로 인한 동시성 결함과 외부 변경을 원천 차단하는 설계 기법으로, 멀티스레드 서버와 캐시 키에서 특히 중요하다.",
  "body": [
   "불변 클래스 5규칙(변경자 없음·final 클래스·final/private 필드·가변 구성요소 독점)과 final의 필드·메서드·클래스·지역 변수 의미 비교표",
   "방어적 복사: 생성자 인자 변경·접근자 반환값 변경 공격, 복사 후 검증(TOCTOU), clone 대신 생성자 복사, Instant 등 불변 타입 대체",
   "unmodifiableList(뷰) vs List.of/copyOf(독립 불변) 비교, record 얕은 불변과 압축 생성자 List.copyOf",
   "스레드 안전성과 final 필드 의미론, 리플렉션의 final 변경과 JEP 500, 값 기반 클래스(JEP 390)와 Valhalla 값 클래스(JEP 401)"
  ],
  "concl": "불변을 기본값으로 두고 측정된 핫스팟에서만 가변을 허용하는 것이 운영 장애를 줄이는 비용 효율적 설계이며, 언어도 그 방향으로 진화하고 있다.",
  "kw": [
   "변경자 없음",
   "final 클래스",
   "방어적 복사",
   "TOCTOU",
   "unmodifiableList 뷰",
   "List.copyOf",
   "얕은 불변",
   "스레드 안전",
   "값 기반 클래스"
  ]
 },
 "rel": [
  "lc-string",
  "md-records",
  "jv-jmm"
 ]
},
{
 "id": "lc-exception",
 "s": "lc",
 "area": "예외·제네릭·리플렉션",
 "title": "예외 처리 체계와 설계",
 "kw": [
  "Throwable 계층",
  "checked vs unchecked",
  "try-with-resources",
  "suppressed 예외",
  "finally 함정",
  "예외 변환·체이닝",
  "스택 트레이스 비용",
  "Helpful NPE(JEP 358)"
 ],
 "cues": [
  [
   "Throwable 계층을 Error·checked·unchecked로 나눠 설명하면?",
   "Throwable 아래 Error와 Exception이 있습니다. Error(OutOfMemoryError·StackOverflowError 등)는 JVM·환경 문제로 보통 복구하지 않습니다. Exception 중 RuntimeException과 그 하위가 unchecked(프로그래밍 오류: NPE·IllegalArgumentException·IndexOutOfBounds), 나머지가 checked(IOException·SQLException 등 호출자가 대응할 수 있는 외부 조건)이며 컴파일러가 catch나 throws 선언을 강제합니다. Error도 unchecked입니다."
  ],
  [
   "checked 예외 찬반 논쟁의 요지와 실무 경향은?",
   "찬성: 실패 가능성을 시그니처에 드러내 호출자가 대응을 잊지 않게 함. 반대: ① 하위 구현 세부(SQLException)가 상위 API로 새어 캡슐화가 깨짐 ② 빈 catch·throws Exception 남발 ③ 람다·스트림의 함수형 인터페이스가 checked를 못 던져 래핑 필요. Kotlin·C#은 checked가 없고, Spring은 DataAccessException(unchecked)으로 변환합니다. 경향은 \"복구 가능한 계약 조건만 checked, 나머지는 unchecked\"입니다."
  ],
  [
   "try-with-resources의 동작 순서와 suppressed 예외는?",
   "AutoCloseable 자원을 선언 역순으로 자동 close합니다. 본문에서 예외가 나고 close에서도 예외가 나면 본문 예외가 주 예외로 전파되고 close 예외는 addSuppressed로 붙어 getSuppressed()로 볼 수 있습니다. 예전 try-finally에서는 finally의 close 예외가 원래 예외를 덮어써 근본 원인을 잃었는데, 이를 해결한 것입니다(JDK 7)."
  ],
  [
   "finally 블록에서 return 하면 어떤 문제가 생기나? try의 return 값과 finally의 변수 변경은?",
   "finally에서 return 하면 try에서 던진 예외가 조용히 사라지고(삼켜짐) finally의 값이 반환됩니다. 반면 try의 return x는 반환값을 먼저 확정해 두므로 finally에서 x를 바꿔도 반환값은 바뀌지 않습니다(기본형 기준, 참조형은 가리키는 객체 내용 변경이 보임). finally에는 정리 코드만 두고 return·throw를 두지 않습니다."
  ],
  [
   "예외 변환(translation)과 체이닝(chaining)은 왜 하며 어떻게 하나?",
   "하위 계층 예외(IOException)를 상위 계층의 추상화에 맞는 예외(OrderRepositoryException)로 바꿔 던지는 것이 예외 변환이고, 이때 생성자 인자 cause로 원래 예외를 보존하는 것이 체이닝입니다. 계층 간 결합을 끊으면서도 getCause()·스택 트레이스의 Caused by로 근본 원인을 추적할 수 있습니다. cause를 빠뜨리면 장애 분석이 불가능해집니다."
  ],
  [
   "예외가 비싼 이유와 대응, HotSpot의 관련 동작은?",
   "생성 시 fillInStackTrace가 호출 스택 전체를 기록하므로 스택이 깊을수록 비쌉니다. 대응: ① 예외를 흐름 제어에 쓰지 않기 ② 꼭 필요하면 RuntimeException(msg, cause, false, false) 생성자로 스택 트레이스 기록을 끄기 ③ 예외 객체 재사용. HotSpot은 핫 코드에서 반복되는 암묵적 예외(NPE 등)를 스택 트레이스 없이 던지는 최적화(OmitStackTraceInFastThrow, 기본 켜짐)가 있어 로그에 트레이스가 사라질 수 있습니다."
  ]
 ],
 "notes": "## 1. 개념\n- **예외(exception)**: 정상 흐름을 벗어난 상황을 객체로 만들어 처리기(catch)를 찾을 때까지 호출 스택을 거슬러 전파하는 메커니즘. 오류 코드와 달리 무시하기 어렵고 처리 코드를 분리합니다.\n- JVM은 메서드마다 예외 테이블(시작·끝·처리기 위치·타입)을 두고, 던져지면 테이블을 찾고 없으면 프레임을 버리고 호출자로 올라갑니다(스택 되감기).\n## 2. Throwable 계층\n~~~text\nThrowable\n ├─ Error (unchecked)          OutOfMemoryError, StackOverflowError, LinkageError\n └─ Exception (checked)        IOException, SQLException, InterruptedException\n     └─ RuntimeException (unchecked)\n            NullPointerException, IllegalArgumentException, IllegalStateException,\n            ClassCastException, IndexOutOfBoundsException, ArithmeticException\n~~~\n| 구분 | checked | unchecked(RuntimeException) | Error |\n|---|---|---|---|\n| 의미 | 호출자가 대응 가능한 외부 조건 | 프로그래밍 오류·계약 위반 | JVM·자원 고갈 |\n| 컴파일러 강제 | catch 또는 throws 필수 | 없음 | 없음 |\n| 예 | IOException, 파일 없음 | NPE, 잘못된 인자 | OOM, SOE |\n| 처리 | 재시도·대체 경로·사용자 안내 | 코드 수정(예방) | 보통 잡지 않음, 프로세스 재시작 |\n- 논쟁: checked는 실패를 계약에 드러내지만 구현 세부 누출(JDBC → 서비스 계층)·빈 catch·람다 래핑을 낳습니다. 합의는 \"복구 가능한 조건만 checked, 경계에서 unchecked 도메인 예외로 변환, 절대 삼키지 않기\"입니다.\n## 3. try-with-resources와 finally 함정\n- try-with-resources(JDK 7): 선언 역순 close, close 예외는 suppressed로 보존.\n\n~~~java\npublic class Main {\n    static class Res implements AutoCloseable {\n        private final String name;\n        Res(String name) { this.name = name; System.out.println(\"open \" + name); }\n        @Override public void close() { System.out.println(\"close \" + name); throw new IllegalStateException(\"close-\" + name); }\n    }\n    @SuppressWarnings(\"finally\")\n    static int finallyReturn() {\n        try { throw new RuntimeException(\"lost\"); }\n        finally { return 42; }  // 예외가 조용히 사라짐\n    }\n    static int finallyValue() {\n        int x = 1;\n        try { return x; }  // 반환값 1이 먼저 확정\n        finally { x = 99; }\n    }\n    public static void main(String[] args) {\n        try (Res a = new Res(\"A\"); Res b = new Res(\"B\")) {\n            throw new RuntimeException(\"body\");\n        } catch (RuntimeException e) {\n            System.out.println(\"primary=\" + e.getMessage());\n            for (Throwable s : e.getSuppressed()) System.out.println(\"  suppressed=\" + s.getMessage());\n        }\n        System.out.println(finallyReturn() + \" \" + finallyValue());\n    }\n}\n// → open A / open B / close B / close A / primary=body\n// →   suppressed=close-B /   suppressed=close-A / 42 1\n~~~\n## 4. 예외 변환과 체이닝\n- 계층마다 그 추상화 수준의 예외로 바꾸고(변환), cause로 원인을 잇습니다(체이닝). 로그의 Caused by:가 이 체인입니다.\n- multi-catch(catch (A | B e), JDK 7)는 같은 처리를 묶고, catch 순서는 구체 → 일반이어야 컴파일됩니다.\n\n~~~java\nimport java.io.*;\nimport java.util.*;\n\npublic class Main {\n    static class OrderRepositoryException extends RuntimeException {\n        OrderRepositoryException(String msg, Throwable cause) { super(msg, cause); }\n    }\n    static String loadRaw(int id) throws IOException {\n        if (id < 0) throw new FileNotFoundException(\"order-\" + id + \".json\");\n        return \"{id:\" + id + \"}\";\n    }\n    static String findOrder(int id) {\n        try { return loadRaw(id); }\n        catch (IOException e) { throw new OrderRepositoryException(\"조회 실패 id=\" + id, e); }  // 변환 + 체이닝\n    }\n    public static void main(String[] args) {\n        System.out.println(findOrder(7));  // → {id:7}\n        try { findOrder(-1); }\n        catch (OrderRepositoryException e) {\n            List<String> chain = new ArrayList<>();\n            for (Throwable t = e; t != null; t = t.getCause()) chain.add(t.getClass().getSimpleName());\n            System.out.println(String.join(\" <- \", chain));  // → OrderRepositoryException <- FileNotFoundException\n        }\n    }\n}\n~~~\n## 5. 예외 성능과 진단 정보\n- 비용의 대부분은 생성 시 fillInStackTrace(스택 프레임 기록)입니다. 흐름 제어용 예외가 꼭 필요하면 스택 기록을 끈 생성자를 씁니다.\n- **Helpful NullPointerException(JEP 358, JDK 14)**: 어떤 식이 null이었는지 메시지에 표시(JDK 15부터 기본). 지역 변수 이름은 -g로 컴파일해야 보이고, 아니면 <local5>처럼 나옵니다.\n\n~~~java\npublic class Main {\n    static String config;  // null\n    static final class Fast extends RuntimeException {\n        Fast(String m) { super(m, null, false, false); }  // suppression·스택 기록 끔\n    }\n    static int depth(int n) { if (n == 0) throw new RuntimeException(\"deep\"); return depth(n - 1); }\n    public static void main(String[] args) {\n        try { depth(50); } catch (RuntimeException e) {\n            System.out.println(e.getStackTrace().length >= 51);  // → true\n        }\n        Fast f = new Fast(\"no-trace\");\n        f.addSuppressed(new RuntimeException(\"ignored\"));\n        System.out.println(f.getStackTrace().length + \" \" + f.getSuppressed().length);  // → 0 0\n        try { System.out.println(config.length()); }\n        catch (NullPointerException e) { System.out.println(e.getMessage()); }\n        // → Cannot invoke \"String.length()\" because \"Main.config\" is null\n    }\n}\n~~~\n## 6. 예외 설계 원칙\n- 예외는 예외 상황에만, 표준 예외 재사용(IllegalArgumentException·IllegalStateException).\n- 실패 원자성: 예외 후 객체를 호출 전 상태로(검증을 상태 변경보다 먼저).\n- InterruptedException은 다시 던지거나 Thread.currentThread().interrupt()로 상태 복원.\n- catch (Throwable)은 최상위 경계(요청 처리기·스레드 루트)에서만.\n## 7. 실무 연결·최신 동향\n- 쿠버네티스 위 JVM: OOM 후 반쯤 망가진 프로세스를 살려 두지 말고 -XX:+ExitOnOutOfMemoryError로 종료시켜 kubelet이 재시작하게 하는 것이 흔한 운영 정책입니다.\n- 장애 사례: 핫 경로 NPE가 OmitStackTraceInFastThrow로 트레이스 없이 찍힘 → 진단 시 -XX:-OmitStackTraceInFastThrow. 예외 로그 폭주가 로깅 파이프라인을 마비시키기도 합니다.\n- API 경계에서는 예외를 HTTP 상태·gRPC 상태 코드로 매핑하고, 재시도 가능(일시적) vs 불가(영구) 예외를 타입으로 구분하면 재시도·서킷 브레이커 정책이 단순해집니다.\n\n> 기술사 포인트: 계층도 + checked/unchecked/Error 비교표로 정의를 잡고, try-with-resources(suppressed)·finally 함정·예외 변환과 체이닝을 원리로, 스택 트레이스 비용과 운영 정책(ExitOnOutOfMemoryError)을 적용·한계로 쓰면 답안 균형이 맞습니다.",
 "sum": "Throwable은 Error와 Exception으로 나뉘고, RuntimeException 계열과 Error는 unchecked, 나머지는 컴파일러가 처리를 강제하는 checked다. try-with-resources는 close 예외를 suppressed로 보존해 근본 원인을 지키며, finally의 return은 예외를 삼키므로 금지한다. 계층 경계에서는 cause를 보존한 예외 변환을 하고, 스택 트레이스 생성 비용 때문에 예외를 흐름 제어에 쓰지 않는다.",
 "essay": {
  "q": "Java 예외 처리에 대하여 가. Throwable 계층과 checked/unchecked 예외 비교 나. try-with-resources와 suppressed 예외, finally 사용 시 주의점 다. 계층형 아키텍처에서의 예외 설계 원칙(예외 변환·체이닝)과 성능 고려사항",
  "intro": "예외 처리는 오류를 객체로 표현해 정상 흐름과 분리하는 메커니즘으로, 설계에 따라 장애 분석 가능성과 API 결합도가 크게 달라진다.",
  "body": [
   "Throwable·Error·Exception·RuntimeException 계층도와 checked/unchecked/Error 비교표(강제 여부·용도·처리 방식), checked 논쟁",
   "try-with-resources의 역순 close와 suppressed 예외, try-finally에서 원인 예외가 덮이던 문제, finally return이 예외를 삼키는 함정",
   "예외 변환과 체이닝(cause 보존), 표준 예외 재사용, 실패 원자성, InterruptedException 처리, 최상위 경계에서만 포괄 catch",
   "스택 트레이스 생성 비용과 writableStackTrace=false, OmitStackTraceInFastThrow, Helpful NPE, ExitOnOutOfMemoryError 운영 정책"
  ],
  "concl": "복구 가능한 계약 조건만 checked로 두고 계층 경계에서 cause를 보존해 변환하는 것이, 캡슐화와 장애 추적성을 함께 얻는 현실적인 예외 설계다.",
  "kw": [
   "Throwable",
   "checked",
   "unchecked",
   "try-with-resources",
   "suppressed",
   "finally",
   "예외 변환",
   "체이닝",
   "스택 트레이스"
  ]
 },
 "rel": [
  "lc-generics",
  "lc-lambda",
  "jv-monitoring"
 ]
},
{
 "id": "lc-generics",
 "s": "lc",
 "area": "예외·제네릭·리플렉션",
 "title": "제네릭과 타입 소거",
 "kw": [
  "타입 소거",
  "브리지 메서드",
  "와일드카드",
  "PECS",
  "공변 배열·ArrayStoreException",
  "힙 오염·@SafeVarargs",
  "reifiable 타입",
  "타입 추론"
 ],
 "cues": [
  [
   "제네릭의 도입 배경과 타입 소거(type erasure)의 동작은?",
   "JDK 5(JSR 14) 이전 컬렉션은 Object를 담아 꺼낼 때 캐스트가 필요했고 잘못된 타입은 런타임 ClassCastException으로만 드러났습니다. 제네릭은 이를 컴파일 시점 오류로 옮깁니다. 소거 방식으로 구현되어 javac가 ① 타입 매개변수를 경계(없으면 Object)로 바꾸고 ② 필요한 곳에 캐스트를 삽입하며 ③ 다형성 유지용 브리지 메서드를 만듭니다. 런타임에는 List<String>과 List<Integer>가 같은 List 클래스입니다."
  ],
  [
   "왜 소거 방식을 택했으며 그 대가(제약)는?",
   "기존 raw 타입 코드·라이브러리와 바이너리 호환(마이그레이션 호환성)을 지키기 위해서입니다. 대가: ① new T(), new T[] 불가 ② instanceof List<String> 불가 ③ 기본형 타입 인수 불가(List<int>) → 박싱 비용 ④ 소거 후 시그니처가 같은 오버로딩 불가(name clash) ⑤ static 필드에 T 불가 ⑥ catch (T) 불가. C#은 런타임에 타입 인수를 유지(reified)하고 C++ 템플릿은 타입별 코드 생성으로 다릅니다."
  ],
  [
   "브리지 메서드는 왜 필요한가?",
   "class Name implements Comparable<Name>의 compareTo(Name)은 소거 후 인터페이스 메서드 compareTo(Object)와 시그니처가 달라 오버라이딩이 되지 않습니다. javac가 compareTo(Object)를 합성해 (Name)으로 캐스트한 뒤 compareTo(Name)을 호출하게 만들어 동적 디스패치를 유지합니다. 리플렉션에서 Method.isBridge()가 true이며, 스택 트레이스에 같은 메서드가 두 번 보이는 이유이기도 합니다."
  ],
  [
   "배열은 공변, 제네릭은 불공변이라는 말의 의미와 결과는?",
   "배열: String[]은 Object[]의 하위 타입이라 Object[] arr = new String[1]이 허용되고, arr[0] = 1은 런타임에 ArrayStoreException으로 검사합니다(배열은 요소 타입을 런타임에 앎, reified). 제네릭: List<String>은 List<Object>의 하위 타입이 아니어서 대입 자체가 컴파일 오류입니다. 제네릭은 오류를 컴파일 시점으로 당기고, 유연성은 와일드카드로 얻습니다. 그래서 제네릭 배열 생성이 금지됩니다."
  ],
  [
   "PECS 원칙과 ? extends / ? super의 차이는?",
   "Producer-Extends, Consumer-Super. 값을 꺼내기만 하는(생산자) 매개변수는 ? extends T(읽기 가능, null 외 쓰기 불가), 값을 넣기만 하는(소비자) 매개변수는 ? super T(쓰기 가능, 읽으면 Object)로 선언합니다. 예: Collections.copy(List<? super T> dest, List<? extends T> src), Comparator<? super T>. 둘 다 하면 와일드카드 없이 T. 반환 타입에는 와일드카드를 쓰지 않습니다."
  ],
  [
   "힙 오염(heap pollution)이란 무엇이며 @SafeVarargs는 언제 쓰나?",
   "매개변수화 타입 변수가 그 타입이 아닌 객체를 가리키는 상태입니다. raw 타입 우회, 비검사 캐스트, 제네릭 가변 인자(T... 는 실제로 Object[] 등 배열 생성)에서 생기며, 넣을 때는 조용하고 꺼낼 때 엉뚱한 곳에서 ClassCastException이 납니다. @SafeVarargs는 가변 인자 배열에 쓰지 않고 외부로 노출하지도 않는 메서드에만 붙여 경고를 억제하며, static·final·private 메서드와 생성자에만 붙일 수 있습니다(private은 JDK 9)."
  ]
 ],
 "notes": "## 1. 개념과 도입 배경\n- **제네릭(generics)**: 타입을 매개변수로 받아 여러 타입을 타입 안전하게 다루는 기능(JDK 5, JSR 14).\n- 이전에는 꺼낼 때마다 캐스트하고 잘못된 타입은 런타임 ClassCastException이었는데, 제네릭은 이를 **컴파일 시점**으로 당깁니다.\n## 2. 타입 소거와 브리지 메서드\n- 소거 3단계: ① 타입 매개변수를 경계로 치환(Box<T extends Comparable<T>>의 T → Comparable, 경계 없으면 Object) ② 꺼내는 곳에 캐스트 삽입(String s = (String) names.get(0)) ③ 오버라이딩 유지용 **브리지 메서드** 합성(Name의 compareTo(Object) → compareTo((Name) o) 호출).\n| 구현 방식 | Java(소거) | C#(reified) | C++(템플릿) |\n|---|---|---|---|\n| 런타임 타입 인수 | 없음(클래스 하나) | 유지 | 타입별 코드 생성 |\n| 기본형 인수 | 불가(박싱) | 가능 | 가능 |\n| 바이너리 호환 | raw 코드와 호환 | 새 컬렉션 API 필요 | 해당 없음 |\n- 선언의 제네릭 정보는 Signature 속성에 남아 리플렉션으로 읽히지만(슈퍼 타입 토큰), 객체의 타입 인수는 못 읽습니다.\n\n~~~java\nimport java.lang.reflect.*;\nimport java.util.*;\n\npublic class Main {\n    static class Box<T extends Comparable<T>> { T value; T get() { return value; } }\n    static class Name implements Comparable<Name> {\n        final String v; Name(String v) { this.v = v; }\n        @Override public int compareTo(Name o) { return v.compareTo(o.v); }\n    }\n    static abstract class TypeRef<T> {  // 슈퍼 타입 토큰\n        Type type() { return ((ParameterizedType) getClass().getGenericSuperclass()).getActualTypeArguments()[0]; }\n    }\n    public static void main(String[] args) throws Exception {\n        List<String> a = new ArrayList<>(); List<Integer> b = new ArrayList<>();\n        System.out.println(a.getClass() == b.getClass());  // → true\n        Method get = Box.class.getDeclaredMethod(\"get\");\n        System.out.println(get.getReturnType().getSimpleName() + \" / \" + get.getGenericReturnType());  // → Comparable / T\n        List<String> found = new ArrayList<>();\n        for (Method m : Name.class.getDeclaredMethods())\n            if (m.getName().equals(\"compareTo\"))\n                found.add(m.getParameterTypes()[0].getSimpleName() + (m.isBridge() ? \"(bridge)\" : \"\"));\n        Collections.sort(found);\n        System.out.println(found);  // → [Name, Object(bridge)]\n        System.out.println(new TypeRef<List<String>>() {}.type());  // → java.util.List<java.lang.String>\n    }\n}\n~~~\n## 3. 변성: 공변 배열 vs 불공변 제네릭, 힙 오염\n- 배열은 공변·reified → 잘못된 저장은 런타임 ArrayStoreException. 제네릭은 불공변·소거 → 대입을 컴파일 오류로 막음. 둘이 충돌하므로 제네릭 배열(new List<String>[10]) 생성은 금지.\n- **reifiable 타입**: 런타임에 완전히 표현되는 타입(기본형·비제네릭·raw·List<?>). instanceof와 배열 생성은 이것만 가능.\n- **힙 오염**: raw 타입·비검사 캐스트·제네릭 가변 인자로 생기며, 꺼내는 곳에서 터집니다. 방어책은 Collections.checkedList(넣는 순간 검사)와 unchecked 경고 0 유지.\n\n~~~java\nimport java.util.*;\n\npublic class Main {\n    @SuppressWarnings({\"unchecked\", \"rawtypes\"})\n    static void pollute(List<String> list) {\n        List raw = list;  // raw 타입으로 우회\n        raw.add(42);  // 런타임 검사 없음 → 힙 오염\n    }\n    public static void main(String[] args) {\n        Object[] arr = new String[1];  // 배열은 공변\n        try { arr[0] = 1; } catch (ArrayStoreException e) { System.out.println(\"ArrayStoreException: \" + e.getMessage()); }\n        // → ArrayStoreException: java.lang.Integer\n        // List<Object> lo = new ArrayList<String>(); // 컴파일 오류: 제네릭은 불공변\n        List<String> names = new ArrayList<>(List.of(\"a\"));\n        pollute(names);\n        System.out.println(names.size());  // → 2 (넣을 때는 조용함)\n        try { String s = names.get(1); System.out.println(s); }\n        catch (ClassCastException e) { System.out.println(\"CCE at get(1)\"); }  // → CCE at get(1)\n    }\n}\n~~~\n## 4. 와일드카드와 PECS\n| 선언 | 읽기 | 쓰기 | 용도 |\n|---|---|---|---|\n| List<T> | T | T | 읽고 쓰기 모두 |\n| List<? extends T> | T | null만 | 생산자(값을 꺼냄) |\n| List<? super T> | Object | T와 하위 | 소비자(값을 넣음) |\n| List<?> | Object | null만 | 타입 무관 연산(size 등) |\n- 고전 예: <T extends Comparable<? super T>> T max(...). LocalDate는 Comparable<ChronoLocalDate>를 구현하므로 ? super T가 없으면 max에 못 넣습니다.\n\n~~~java\nimport java.time.LocalDate;\nimport java.util.*;\n\npublic class Main {\n    static <T> void copy(List<? super T> dst, List<? extends T> src) { for (T t : src) dst.add(t); }\n    static <T extends Comparable<? super T>> T max(List<? extends T> xs) {\n        T best = xs.get(0);\n        for (T x : xs) if (x.compareTo(best) > 0) best = x;\n        return best;\n    }\n    @SafeVarargs\n    static <T> List<T> listOf(T... xs) { return List.of(xs); }  // 배열을 노출하지 않음\n    public static void main(String[] args) {\n        List<Integer> ints = List.of(3, 1, 2);\n        List<Number> nums = new ArrayList<>(); List<Object> objs = new ArrayList<>();\n        copy(nums, ints); copy(objs, ints);\n        System.out.println(nums + \" \" + objs);  // → [3, 1, 2] [3, 1, 2]\n        System.out.println(max(List.of(LocalDate.of(2026, 1, 1), LocalDate.of(2025, 12, 31))));  // → 2026-01-01\n        List<Integer> sorted = new ArrayList<>(List.of(10, 9, 100));\n        sorted.sort(Comparator.comparing(Object::toString));  // Comparator<? super Integer>\n        System.out.println(sorted);  // → [10, 100, 9]\n        System.out.println(listOf(\"x\", \"y\"));  // → [x, y] (T=String 추론)\n    }\n}\n~~~\n## 5. 제네릭 메서드와 타입 추론\n- 추론 진화: 다이아몬드(JDK 7) → 대상 타이핑(JDK 8) → 익명 클래스 다이아몬드(JDK 9) → var(JDK 10). 실패 시 Main.<String>listOf()로 명시. 재귀적 경계 Enum<E extends Enum<E>>도 같은 기법.\n## 6. 실무 연결·최신 동향\n- Jackson TypeReference·Spring ParameterizedTypeReference는 슈퍼 타입 토큰으로 List<Order> 같은 타입을 역직렬화합니다. Kotlin은 reified 인라인 함수로 호출 지점에 타입을 박아 넣습니다.\n- 장애 패턴: raw 타입 레거시·JSON 매핑에서 List<Long>에 Integer가 섞여 먼 곳에서 CCE → -Xlint:unchecked -Werror.\n- 박싱 비용은 IntStream 같은 특수화로 우회해 왔고, 다음 단계는 Valhalla 값 클래스(JEP 401, 프리뷰)입니다. JDK 28 통합 여부·제네릭 특수화 일정은 (확인 필요).\n\n> 기술사 포인트: \"컴파일 시점 타입 안전성 vs 소거(호환성)\" 맞교환을 축으로 소거 3단계와 제약, 배열 공변 vs 제네릭 불공변, PECS 표를 그리고 슈퍼 타입 토큰 같은 우회책으로 마무리합니다.",
 "sum": "제네릭은 타입 오류를 컴파일 시점으로 당기는 기능이며, 기존 코드와 바이너리 호환을 위해 타입 소거(경계 치환·캐스트 삽입·브리지 메서드)로 구현되어 런타임에는 타입 인수가 없다. 그래서 new T·제네릭 배열·instanceof List<String>·기본형 인수가 불가능하고, raw 타입 등으로 힙 오염이 생길 수 있다. 공변 배열과 달리 제네릭은 불공변이므로 유연성은 PECS(생산자 extends, 소비자 super) 와일드카드로 얻는다.",
 "essay": {
  "q": "Java 제네릭에 대하여 가. 도입 배경과 타입 소거의 동작 원리(브리지 메서드 포함) 나. 공변 배열과 불공변 제네릭 비교 및 와일드카드(PECS) 다. 타입 소거로 인한 제약과 실무 대응 방안",
  "intro": "제네릭은 컬렉션 등에서 런타임 ClassCastException을 컴파일 오류로 바꾸기 위해 JDK 5에 도입됐으며, 하위 호환을 위해 타입 소거 방식을 택했다.",
  "body": [
   "도입 배경(raw 컬렉션의 캐스트와 런타임 오류), 소거 3단계: 경계 치환·캐스트 삽입·브리지 메서드, Signature 속성과 리플렉션",
   "Java 소거 vs C# reified vs C++ 템플릿 비교표, 마이그레이션 호환성이라는 설계 근거",
   "배열 공변과 ArrayStoreException vs 제네릭 불공변, reifiable 타입, 제네릭 배열 금지, ? extends/? super와 PECS 표",
   "제약(new T·instanceof·기본형·오버로딩 충돌)과 대응: Class<T> 토큰, 슈퍼 타입 토큰, 특수화 스트림, @SafeVarargs·checkedList로 힙 오염 대응"
  ],
  "concl": "소거는 생태계 호환을 위한 합리적 선택이었으나 박싱·리플렉션 한계를 남겼고, unchecked 경고 0 유지와 슈퍼 타입 토큰으로 대응하면서 Valhalla의 값 클래스 진행을 지켜봐야 한다.",
  "kw": [
   "타입 소거",
   "브리지 메서드",
   "캐스트 삽입",
   "불공변",
   "ArrayStoreException",
   "PECS",
   "힙 오염",
   "reifiable",
   "슈퍼 타입 토큰"
  ]
 },
 "rel": [
  "lc-collections",
  "lc-reflection-annotation",
  "lc-exception"
 ]
}
);
