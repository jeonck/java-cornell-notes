/* Java 코넬 노트 데이터 (md4) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "md-creational",
 "s": "md",
 "area": "디자인 패턴",
 "title": "생성 패턴: 싱글턴·빌더·팩토리",
 "kw": [
  "싱글턴 구현 6종",
  "홀더 관용구",
  "enum 싱글턴",
  "readResolve",
  "빌더(점층적 생성자 문제)",
  "정적 팩토리 메서드",
  "추상 팩토리",
  "프로토타입·복사 생성자"
 ],
 "cues": [
  [
   "싱글턴 구현 방식 6가지(이른 초기화·지연·synchronized·DCL·홀더·enum)를 지연 로딩·스레드 안전·비용으로 비교하면?",
   "① 이른 초기화(static final 필드): 클래스 초기화 때 생성, 스레드 안전, 지연 없음 ② 단순 지연(null 검사): 지연되지만 스레드 불안전 ③ synchronized 메서드: 안전하지만 매 호출 락 비용 ④ DCL: volatile 필수(JSR-133 이후), 안전·저비용이나 코드가 복잡 ⑤ 정적 홀더(Initialization-on-demand holder): 내부 클래스 초기화가 첫 접근 때 일어나고 JVM이 클래스 초기화 락으로 안전을 보장, 락 비용 없음 ⑥ enum: 직렬화·리플렉션 공격까지 JVM이 막아 주는 가장 간결한 방식(Effective Java 아이템 3 권장)."
  ],
  [
   "private 생성자 싱글턴을 깨는 두 가지 공격과 각각의 방어는?",
   "① 리플렉션: getDeclaredConstructor().setAccessible(true)로 새 인스턴스 생성 → 생성자에서 두 번째 호출 시 예외를 던지거나 enum을 씀(Constructor.newInstance는 enum이면 IllegalArgumentException \"Cannot reflectively create enum objects\"). ② 직렬화: 역직렬화는 생성자를 거치지 않고 새 객체를 만듦 → readResolve()에서 기존 INSTANCE를 반환하고 필드는 transient로, 또는 enum(이름으로 복원되어 항상 같은 상수)."
  ],
  [
   "점층적 생성자(telescoping constructor) 문제와 자바빈즈 패턴의 한계, 빌더가 이를 어떻게 해결하나?",
   "점층적 생성자는 선택 매개변수 조합마다 생성자를 늘려 인자 순서 실수(같은 타입 int 여러 개)가 컴파일러에 안 잡힙니다. 자바빈즈(기본 생성자+setter)는 객체가 생성 도중 불완전 상태로 노출되고 불변으로 만들 수 없습니다. 빌더는 필수값은 빌더 생성자로, 선택값은 이름 있는 메서드 체이닝으로 받고, build()에서 교차 필드 검증을 한 번에 한 뒤 불변 객체를 만듭니다. 대가는 클래스 수 증가와 약간의 할당 비용입니다."
  ],
  [
   "정적 팩토리 메서드의 장점 4가지와 단점 2가지는? (JDK 예 포함)",
   "장점: ① 이름을 가짐(BigInteger.probablePrime, Duration.ofSeconds) ② 호출마다 새 객체를 만들 필요 없음—캐싱·인스턴스 통제(Integer.valueOf, Boolean.valueOf, List.of()) ③ 반환 타입의 하위 타입 반환—구현 숨김(List.of가 원소 수에 따라 다른 내부 구현, EnumSet.noneOf가 RegularEnumSet/JumboEnumSet) ④ 입력에 따라 다른 클래스 반환, 서비스 제공자 프레임워크(ServiceLoader, JDBC DriverManager). 단점: ① 공개·보호 생성자가 없으면 상속 불가(합성 유도라 장점이기도 함) ② API 문서에서 찾기 어려움 → of·from·valueOf·getInstance·newInstance 명명 규약으로 보완."
  ],
  [
   "팩토리 메서드 패턴과 추상 팩토리 패턴의 차이는?",
   "팩토리 메서드는 상위 클래스가 처리 흐름을 정하고 \"무엇을 생성할지\"만 하위 클래스의 메서드(오버라이딩)에 맡기는 상속 기반 패턴입니다(예: Iterable.iterator()가 컬렉션마다 다른 Iterator 생성). 추상 팩토리는 서로 관련된 제품군(Button+Dialog, Connection+Statement)을 일관되게 만드는 인터페이스를 객체로 주입하는 합성 기반 패턴입니다(예: javax.xml.parsers.DocumentBuilderFactory, JDBC 드라이버). 제품군 전체를 바꿀 때는 추상 팩토리, 한 제품의 변형은 팩토리 메서드가 적합합니다."
  ],
  [
   "프로토타입 패턴을 Java에서 clone()으로 구현할 때의 문제와 대안은?",
   "Cloneable은 메서드가 없는 마커 인터페이스인데 Object.clone()의 동작을 바꾸는 기형적 설계이고, 기본 clone은 얕은 복사라 가변 필드(List 등)를 공유해 원본이 오염됩니다. final 필드와 함께 쓰기 어렵고 생성자를 거치지 않으며 checked 예외(CloneNotSupportedException)를 던집니다. 대안은 복사 생성자나 복사 팩토리(new ArrayList<>(src), List.copyOf)로 깊은 복사 범위를 명시하는 것이며, 불변 객체라면 복사 자체가 필요 없습니다."
  ]
 ],
 "notes": "## 1. 개념\n- **생성 패턴(creational pattern)**: 객체 생성을 캡슐화해 클라이언트를 구체 클래스에서 떼어 냄. GoF 5종(일반론은 소프트웨어공학 노트).\n- 생성자의 세 제약(이름 없음·항상 새 객체·정확히 그 타입)을 푸는 것이 정적 팩토리·싱글턴·빌더.\n## 2. 싱글턴 구현 비교\n| 방식 | 지연 로딩 | 스레드 안전 | 호출 비용 | 직렬화·리플렉션 |\n|---|---|---|---|---|\n| 이른 초기화(static final) | 아니오 | 예(클래스 초기화) | 없음 | 취약(readResolve 필요) |\n| 단순 지연(null 검사) | 예 | 아니오 | 없음 | 취약 |\n| synchronized getInstance | 예 | 예 | 매번 락 | 취약 |\n| DCL + volatile | 예 | 예(volatile 필수) | 생성 후 낮음 | 취약 |\n| 정적 홀더 | 예 | 예(JVM 보장) | 없음 | 취약 |\n| enum | 상수 접근 시 | 예 | 없음 | **JVM이 방어** |\n- DCL은 volatile이 없으면 재배치로 덜 초기화된 객체가 보임(JMM 노트). 홀더는 \"첫 사용 때 한 번, 초기화 락\"(JLS 12.4)을 이용.\n\n~~~java\nimport java.io.*;\nimport java.lang.reflect.*;\n\npublic class Main {\n    static final StringBuilder log = new StringBuilder();\n    static class Holder {                                  // 정적 홀더 관용구\n        private static class Lazy { static final Holder I = new Holder(); static { log.append(\"[init]\"); } }\n        static Holder get() { return Lazy.I; }\n        static void touch() { log.append(\"[touch]\"); }\n    }\n    static class Plain implements Serializable { static final Plain I = new Plain(); private Plain() {} }\n    static class Safe implements Serializable {\n        static final Safe I = new Safe(); private Safe() {}\n        @Serial private Object readResolve() { return I; } // 역직렬화 결과를 기존 인스턴스로 교체\n    }\n    enum Reg { I }\n    static Object copy(Object o) throws Exception {\n        var bos = new ByteArrayOutputStream();\n        try (var out = new ObjectOutputStream(bos)) { out.writeObject(o); }\n        try (var in = new ObjectInputStream(new ByteArrayInputStream(bos.toByteArray()))) { return in.readObject(); }\n    }\n    public static void main(String[] args) throws Exception {\n        Holder.touch(); Holder.get();\n        System.out.println(log);                           // → [touch][init]  (첫 get 때 초기화)\n        System.out.println((copy(Plain.I) == Plain.I) + \" \" + (copy(Safe.I) == Safe.I) + \" \" + (copy(Reg.I) == Reg.I)); // → false true true\n        Constructor<Plain> c = Plain.class.getDeclaredConstructor();\n        c.setAccessible(true);\n        System.out.println(c.newInstance() == Plain.I);    // → false  (리플렉션 공격 성공)\n        try {\n            var ec = Reg.class.getDeclaredConstructor(String.class, int.class);\n            ec.setAccessible(true); ec.newInstance(\"X\", 1);\n        } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); } // → Cannot reflectively create enum objects\n    }\n}\n~~~\n## 3. 빌더·정적 팩토리·팩토리 메서드·추상 팩토리·프로토타입\n- **빌더**: 필수값은 빌더 생성자, 선택값은 체이닝, 검증은 build()에서 한 번, 결과는 불변. JDK 25 유연한 생성자 본문(JEP 513)으로 super() 앞 인자 검증도 가능.\n- **정적 팩토리**(of·from·valueOf·getInstance): 캐싱과 구현 은닉(List.of가 원소 수별 다른 내부 클래스).\n- **팩토리 메서드**는 상속(하위 클래스가 생성 결정), **추상 팩토리**는 합성(제품군 팩토리 주입). 실무는 Map<String, Supplier<T>> 등록형 팩토리로 switch 제거.\n- **프로토타입**: clone()은 얕은 복사·생성자 우회 → 복사 생성자로 깊은 복사 범위를 명시.\n\n~~~java\nimport java.util.*;\n\npublic class Main {\n    record Spec(String url, String method, int timeoutSec, List<String> headers) {\n        static Builder builder(String url) { return new Builder(url); }\n        static final class Builder {\n            private final String url; private String method = \"GET\"; private int timeout = 30;\n            private final List<String> headers = new ArrayList<>();\n            Builder(String url) { this.url = Objects.requireNonNull(url); }\n            Builder method(String m) { method = m; return this; }\n            Builder timeout(int s) { timeout = s; return this; }\n            Builder header(String h) { headers.add(h); return this; }\n            Spec build() {                                 // 교차 필드 검증은 한곳에서\n                if (timeout <= 0) throw new IllegalStateException(\"timeout must be > 0\");\n                return new Spec(url, method, timeout, List.copyOf(headers));\n            }\n        }\n    }\n    static final class PodTemplate {                       // 프로토타입: clone 대신 복사 생성자\n        final List<String> env;\n        PodTemplate(List<String> env) { this.env = env; }\n        PodTemplate(PodTemplate src) { this(new ArrayList<>(src.env)); }\n    }\n    public static void main(String[] args) {\n        System.out.println(Spec.builder(\"/v1/pods\").method(\"POST\").timeout(5).header(\"Content-Type: json\").build());\n        // → Spec[url=/v1/pods, method=POST, timeoutSec=5, headers=[Content-Type: json]]\n        try { Spec.builder(\"/x\").timeout(0).build(); }\n        catch (IllegalStateException e) { System.out.println(e.getMessage()); }  // → timeout must be > 0\n        System.out.println(List.of(1).getClass().getSimpleName() + \" \" + List.of(1, 2, 3).getClass().getSimpleName()); // → List12 ListN\n        var base = new PodTemplate(new ArrayList<>(List.of(\"ENV=prod\")));\n        var deep = new PodTemplate(base); deep.env.add(\"DEBUG=1\");\n        new PodTemplate(base.env).env.add(\"LEAK=1\");      // 얕은 공유\n        System.out.println(base.env + \" \" + deep.env);     // → [ENV=prod, LEAK=1] [ENV=prod, DEBUG=1]\n    }\n}\n~~~\n## 4. 실무 연결·최신 동향\n- JDK 사례: 싱글턴 Runtime.getRuntime(), 팩토리 메서드 Iterable.iterator()·Calendar.getInstance(), 추상 팩토리 DocumentBuilderFactory, 빌더 HttpRequest.newBuilder(), 프로토타입 복사 생성자.\n- 싱글턴 = 전역 상태 → 테스트 격리를 깸. 실무는 DI 컨테이너가 \"하나만\"을 보장(DI·AOP 노트). static 싱글턴은 \"클래스 로더당\" 하나(핫 리디플로이에서 중복).\n- 지연 상수: JDK 25 Stable Values(JEP 502, 프리뷰) → JDK 26 Lazy Constants(JEP 526, 2차 프리뷰). 홀더처럼 한 번만 초기화하는 표준 API.\n\n> 기술사 포인트: 싱글턴은 6종 비교표 + \"직렬화·리플렉션 공격과 enum 방어\"까지 써야 만점권. 빌더는 점층적 생성자·자바빈즈와 3자 비교, 정적 팩토리는 JDK 예(Integer.valueOf, List.of)로 장점을 증명하세요.",
 "sum": "생성 패턴은 생성자의 세 제약(이름 없음·항상 새 객체·정확히 그 타입)을 푸는 기법입니다. 싱글턴은 홀더 관용구나 enum이 안전하며, enum은 직렬화·리플렉션 공격까지 JVM이 막아 줍니다. 선택 매개변수가 많으면 빌더, 캐싱·구현 은닉이 필요하면 정적 팩토리, 제품군 교체는 추상 팩토리, 복사는 clone 대신 복사 생성자를 씁니다.",
 "essay": {
  "q": "싱글턴(Singleton) 패턴에 대하여 가. 개념과 적용 대상 나. Java 구현 방식 비교(이른 초기화, synchronized, DCL, 정적 홀더, enum) 다. 싱글턴을 깨는 공격과 방어, 실무에서의 대안을 설명하시오.",
  "intro": "싱글턴은 인스턴스를 하나로 제한하고 전역 접근점을 제공하는 생성 패턴으로, 설정·레지스트리·풀처럼 공유 자원 관리에 쓰이지만 전역 상태의 부작용이 있다.",
  "body": [
   "가. 개념: private 생성자 + 정적 접근점, 적용 대상(설정, 캐시, 커넥션 풀 관리자), 클래스 로더당 하나라는 범위",
   "나. 구현 비교표: 지연 로딩·스레드 안전·호출 비용, DCL의 volatile 필요성(JMM 재배치), 홀더 관용구의 클래스 초기화 락 활용",
   "다. 공격과 방어: 리플렉션(setAccessible) → 생성자 재진입 검사 또는 enum, 직렬화 → readResolve·transient 또는 enum",
   "라. 대안: DI 컨테이너 싱글턴 스코프 + 생성자 주입으로 테스트 용이성 확보, Stable Values·Lazy Constants 동향"
  ],
  "concl": "신규 코드는 enum 또는 홀더 관용구로 구현하되, 애플리케이션 수준에서는 DI 컨테이너에 \"하나만\"을 맡겨 전역 상태와 테스트 결합을 피하는 것이 바람직하다.",
  "kw": [
   "private 생성자",
   "정적 홀더",
   "DCL",
   "volatile",
   "enum 싱글턴",
   "readResolve",
   "리플렉션",
   "클래스 로더",
   "의존성 주입"
  ]
 },
 "rel": [
  "md-structural",
  "lc-enum",
  "md-di-aop"
 ]
},
{
 "id": "md-structural",
 "s": "md",
 "area": "디자인 패턴",
 "title": "구조 패턴: 어댑터·데코레이터·프록시",
 "kw": [
  "어댑터(Arrays.asList)",
  "데코레이터(java.io)",
  "동적 프록시(java.lang.reflect.Proxy)",
  "InvocationHandler",
  "자기 호출 문제",
  "컴포지트",
  "플라이웨이트(Integer 캐시)",
  "퍼사드"
 ],
 "cues": [
  [
   "어댑터·데코레이터·프록시는 모두 객체를 감싸는데, 의도와 인터페이스 관점에서 어떻게 구분하나?",
   "① 어댑터: 인터페이스를 \"바꿈\"—호환되지 않는 기존 클래스를 클라이언트가 기대하는 인터페이스로 변환(InputStreamReader: 바이트 스트림 → 문자 Reader) ② 데코레이터: 인터페이스는 \"같게\" 두고 기능을 \"추가\"하며 여러 겹 중첩 가능(BufferedInputStream(GZIPInputStream(...))) ③ 프록시: 인터페이스는 같고 \"접근을 통제\"—지연 로딩·권한·원격·로깅·트랜잭션(java.lang.reflect.Proxy, Hibernate 지연 로딩 프록시). 구조는 비슷해도 의도가 다릅니다."
  ],
  [
   "Arrays.asList가 어댑터인 이유와 대표 함정 3가지는?",
   "배열을 복사하지 않고 List 인터페이스로 감싼 뷰(Arrays$ArrayList)를 반환하므로 어댑터입니다. 함정: ① 고정 크기라 add/remove는 UnsupportedOperationException ② set은 원본 배열에 반영(쓰기 전달), 원본 배열 변경도 리스트에 보임 ③ int[] 같은 기본형 배열을 넘기면 원소가 아니라 배열 하나를 원소로 하는 List<int[]>(크기 1)가 됨. 독립적인 가변 리스트가 필요하면 new ArrayList<>(Arrays.asList(...)), 불변이면 List.of."
  ],
  [
   "java.io가 데코레이터 패턴으로 설계된 이유와 그 단점은?",
   "소스(File·ByteArray·Socket)와 기능(버퍼링·압축·암호화·데이터 타입·체크섬)의 조합을 상속으로 만들면 클래스가 곱으로 폭증합니다. FilterInputStream/FilterOutputStream을 공통 기반으로 기능별 데코레이터를 겹쳐 쌓으면 합으로 해결됩니다. 단점: ① 작은 객체가 많아 디버깅이 어렵고 ② 쌓는 순서가 의미를 바꾸며(압축 후 암호화 vs 반대) ③ 바깥쪽만 close해야 안쪽까지 flush·close가 전파되는데 이를 놓치면 데이터가 잘립니다."
  ],
  [
   "JDK 동적 프록시(java.lang.reflect.Proxy)의 동작 원리와 제약은?",
   "Proxy.newProxyInstance(클래스로더, 인터페이스 배열, InvocationHandler)가 런타임에 해당 인터페이스를 구현한 프록시 클래스를 생성하고, 모든 메서드 호출(equals·hashCode·toString 포함)을 handler.invoke(proxy, method, args)로 보냅니다. 제약: ① 인터페이스만 프록시 가능(클래스는 CGLIB·ByteBuddy 같은 하위 클래스 생성 방식 필요, final 메서드 불가) ② 리플렉션 호출 시 원래 예외가 InvocationTargetException으로 감싸지므로 getCause()로 벗겨 다시 던져야 함 ③ 대상 내부의 this 호출은 프록시를 거치지 않음(자기 호출 문제)."
  ],
  [
   "Spring의 @Transactional이 같은 클래스 내부 메서드 호출에서 동작하지 않는 이유는?",
   "프록시 기반 AOP는 외부에서 프록시 참조로 호출할 때만 부가 기능(트랜잭션 시작·커밋)을 끼워 넣습니다. 대상 객체 내부에서 this.method()로 부르면 프록시를 거치지 않고 실제 객체를 직접 호출하므로 어드바이스가 적용되지 않습니다(자기 호출, self-invocation). 해결: 메서드를 다른 빈으로 분리, 자기 자신을 프록시로 주입, 또는 AspectJ 위빙(컴파일·로드 타임)으로 바이트코드에 직접 삽입합니다."
  ],
  [
   "플라이웨이트 패턴과 Integer 캐시, 그리고 이로 인한 함정은?",
   "플라이웨이트는 변하지 않는 내재 상태(intrinsic)를 공유 객체로 두고 변하는 외재 상태(extrinsic)는 밖에서 넘겨 객체 수를 줄입니다. Integer.valueOf는 -128~127(상한은 -XX:AutoBoxCacheMax로 조정)을 캐시해 오토박싱 시 같은 객체를 반환합니다. 함정: 박싱 타입을 ==로 비교하면 127은 true, 128은 false가 되어 테스트 데이터 범위에 따라 버그가 숨습니다. 값 비교는 equals 또는 기본형으로 해야 하며, 공유 객체는 반드시 불변이어야 합니다."
  ]
 ],
 "notes": "## 1. 개념\n- **구조 패턴(structural pattern)**: 클래스·객체를 조합해 더 큰 구조를 만드는 방법. GoF 7종. 대부분 **상속 대신 합성(감싸기)**(상속보다 합성 노트).\n- 구분 기준은 구조가 아니라 **의도**: 바꾸는가(어댑터), 더하는가(데코레이터), 통제하는가(프록시), 단순화(퍼사드), 공유(플라이웨이트).\n## 2. 비교표\n| 패턴 | 인터페이스 | 의도 | 중첩 | JDK 사례 |\n|---|---|---|---|---|\n| 어댑터 | 다른 것으로 변환 | 호환성 | 보통 1겹 | Arrays.asList, InputStreamReader |\n| 데코레이터 | 동일 | 기능 추가 | 여러 겹 | BufferedInputStream, Collections.synchronizedList |\n| 프록시 | 동일 | 접근 통제·지연·횡단 관심사 | 보통 1겹 | java.lang.reflect.Proxy, RMI 스텁 |\n| 퍼사드 | 새 단순 인터페이스 | 복잡도 은닉 | — | java.net.http.HttpClient |\n| 컴포지트 | 부분·전체 동일 | 트리 일관 처리 | 재귀 | java.awt.Container |\n| 플라이웨이트 | 동일 | 공유로 메모리 절감 | — | Integer.valueOf, String 리터럴 풀 |\n- java.io는 소스×기능 조합이 상속으론 곱으로 늘어 데코레이터로 설계됨. 바깥만 close하면 안쪽까지 전파.\n\n~~~java\nimport java.io.*;\nimport java.nio.charset.StandardCharsets;\nimport java.util.*;\nimport java.util.zip.*;\n\npublic class Main {\n    static final class Legacy { double fahrenheit() { return 212.0; } }       // 어댑티\n    interface CelsiusSensor { double celsius(); }                             // 타깃\n    record Adapter(Legacy t) implements CelsiusSensor {                       // 객체 어댑터\n        public double celsius() { return (t.fahrenheit() - 32) * 5 / 9; }\n    }\n    static final class Counting extends FilterOutputStream {                  // 데코레이터\n        long count;\n        Counting(OutputStream out) { super(out); }\n        @Override public void write(int b) throws IOException { out.write(b); count++; }\n        @Override public void write(byte[] b, int off, int len) throws IOException { out.write(b, off, len); count += len; }\n    }\n    public static void main(String[] args) throws IOException {\n        System.out.println(new Adapter(new Legacy()).celsius());  // → 100.0\n        String[] arr = {\"a\", \"b\", \"c\"};\n        List<String> view = Arrays.asList(arr);                   // 복사 아닌 어댑터 뷰\n        view.set(0, \"z\");\n        System.out.println(arr[0]);                               // → z\n        try { view.add(\"d\"); } catch (UnsupportedOperationException e) { System.out.println(\"고정 크기\"); } // → 고정 크기\n        System.out.println(Arrays.asList(new int[]{1, 2, 3}).size()); // → 1  (List<int[]>)\n        Integer a = 127, b = 127, c = 128, d = 128;               // 플라이웨이트: -128~127 캐시\n        System.out.println((a == b) + \" \" + (c == d));            // → true false\n\n        var sink = new ByteArrayOutputStream();\n        var zipped = new Counting(sink);\n        var plain = new Counting(new BufferedOutputStream(new GZIPOutputStream(zipped)));\n        try (plain) { plain.write(\"log line\\n\".repeat(1000).getBytes(StandardCharsets.UTF_8)); }\n        System.out.println(plain.count + \" \" + (zipped.count < plain.count / 10)); // → 9000 true\n        try (var r = new BufferedReader(new InputStreamReader(     // InputStreamReader = byte→char 어댑터\n                new GZIPInputStream(new ByteArrayInputStream(sink.toByteArray())), StandardCharsets.UTF_8))) {\n            System.out.println(r.lines().count());                // → 1000\n        }\n    }\n}\n~~~\n## 3. 동적 프록시와 자기 호출 함정\n- Proxy.newProxyInstance가 런타임에 인터페이스 구현 클래스를 만들고 모든 호출(equals·toString 포함)을 InvocationHandler.invoke로 보냄. 클래스는 CGLIB·ByteBuddy 하위 클래스 방식(DI·AOP 노트).\n\n~~~java\nimport java.lang.reflect.*;\nimport java.util.*;\n\npublic class Main {\n    interface OrderService {\n        String place(String item, int qty);\n        default String bulk(String item) { return place(item, 1) + \",\" + place(item, 1); } // 내부 호출\n    }\n    static final class Real implements OrderService {\n        public String place(String item, int qty) {\n            if (qty <= 0) throw new IllegalArgumentException(\"qty must be > 0\");\n            return item + \"x\" + qty;\n        }\n    }\n    static final class Logging implements InvocationHandler {\n        private final Object target; final List<String> log = new ArrayList<>();\n        Logging(Object target) { this.target = target; }\n        public Object invoke(Object proxy, Method m, Object[] args) throws Throwable {\n            log.add(\"-> \" + m.getName() + Arrays.toString(args));\n            try {\n                Object r = m.invoke(target, args);\n                log.add(\"<- \" + r);\n                return r;\n            } catch (InvocationTargetException e) { throw e.getCause(); }  // 감싼 예외를 벗김\n        }\n    }\n    public static void main(String[] args) {\n        var h = new Logging(new Real());\n        OrderService svc = OrderService.class.cast(Proxy.newProxyInstance(\n                OrderService.class.getClassLoader(), new Class<?>[]{OrderService.class}, h));\n        System.out.println(svc.place(\"gpu\", 2) + \" \" + h.log);  // → gpux2 [-> place[gpu, 2], <- gpux2]\n        try { svc.place(\"gpu\", 0); } catch (IllegalArgumentException e) { System.out.println(\"원래 예외: \" + e.getMessage()); }\n        // → 원래 예외: qty must be > 0\n        h.log.clear();\n        System.out.println(svc.bulk(\"cpu\") + \" \" + h.log);     // → cpux1,cpux1 [-> bulk[cpu], <- cpux1,cpux1]\n        // 내부 place 두 번은 기록 안 됨 = 자기 호출(self-invocation) 문제\n        System.out.println(Proxy.isProxyClass(svc.getClass()) + \" \" + (svc instanceof Real)); // → true false\n    }\n}\n~~~\n## 4. 실무 연결·최신 동향\n- 장애 사례: ① @Transactional·@Async가 내부 호출에서 무시 ② final 클래스라 CGLIB 프록시 실패 ③ GZIP 바깥 close 누락으로 파일 손상 ④ 박싱 == 비교가 캐시 범위 밖에서만 실패.\n- 리플렉션·프록시는 GraalVM 네이티브 이미지에서 사전 등록 메타데이터가 필요 → 프레임워크가 빌드 타임 AOT로 이동(신기술 노트).\n\n> 기술사 포인트: 세 감싸기 패턴은 \"변환·추가·통제\" 의도와 JDK 사례(InputStreamReader, BufferedInputStream, Proxy)로 비교표를 만들고, 프록시는 자기 호출 한계와 AspectJ 위빙 대안까지 써야 실무형 답안이 됩니다.",
 "sum": "구조 패턴은 합성으로 객체를 감싸 인터페이스를 바꾸거나(어댑터), 기능을 더하거나(데코레이터), 접근을 통제(프록시)합니다. java.io는 데코레이터, Arrays.asList는 어댑터, Integer 캐시는 플라이웨이트의 대표 사례입니다. JDK 동적 프록시는 인터페이스 기반으로 AOP의 바탕이 되지만, 내부 this 호출은 가로채지 못하는 자기 호출 한계가 있습니다.",
 "essay": {
  "q": "프록시(Proxy) 패턴에 대하여 가. 개념과 유형(가상·보호·원격·스마트) 나. 데코레이터·어댑터 패턴과의 비교 다. Java 동적 프록시의 동작 원리와 AOP 적용 시 한계를 설명하시오.",
  "intro": "프록시는 실제 객체와 같은 인터페이스를 가진 대리 객체를 두어 호출 전후에 접근 통제·지연 로딩·부가 기능을 끼워 넣는 구조 패턴이다.",
  "body": [
   "가. 개념·유형: 가상 프록시(지연 로딩, Hibernate), 보호 프록시(권한, unmodifiable 뷰), 원격 프록시(RMI 스텁·gRPC 스텁), 스마트 프록시(로깅·캐시·트랜잭션)",
   "나. 비교표: 어댑터(인터페이스 변환), 데코레이터(동일 인터페이스·기능 추가·다중 중첩), 프록시(동일 인터페이스·접근 통제), JDK 사례",
   "다. 동적 프록시: Proxy.newProxyInstance, InvocationHandler.invoke, InvocationTargetException 처리, 인터페이스 한정 → CGLIB·ByteBuddy",
   "라. AOP 한계와 대응: 자기 호출 미적용, final 메서드·클래스, 리플렉션 비용·네이티브 이미지 메타데이터 → 빈 분리·AspectJ 위빙·빌드 타임 AOT"
  ],
  "concl": "프록시는 횡단 관심사를 비즈니스 코드에서 분리하는 핵심 수단이지만 \"프록시를 거친 호출만 적용된다\"는 경계를 설계 단계에서 명확히 해야 운영 장애를 막을 수 있다.",
  "kw": [
   "대리 객체",
   "지연 로딩",
   "InvocationHandler",
   "Proxy.newProxyInstance",
   "데코레이터",
   "어댑터",
   "CGLIB",
   "자기 호출",
   "AspectJ"
  ]
 },
 "rel": [
  "md-creational",
  "md-di-aop",
  "lc-composition"
 ]
},
{
 "id": "md-behavioral",
 "s": "md",
 "area": "디자인 패턴",
 "title": "행위 패턴: 전략·옵저버·템플릿 메서드·방문자",
 "kw": [
  "전략(람다·Comparator)",
  "템플릿 메서드 vs 전략",
  "옵저버·Flow API",
  "커맨드(undo)",
  "enum 상태 기계",
  "방문자 vs sealed+패턴 매칭",
  "책임 연쇄(FilterChain)",
  "반복자"
 ],
 "cues": [
  [
   "전략 패턴은 무엇이며 Java 8 람다가 이를 어떻게 바꿨나?",
   "알고리즘군을 인터페이스로 캡슐화해 실행 중에 교체 가능하게 하는 패턴입니다(Comparator, RejectedExecutionHandler). 예전에는 전략마다 클래스나 익명 클래스를 만들었지만, 메서드가 하나인 함수형 인터페이스에는 람다·메서드 참조를 바로 넘길 수 있어 전략이 \"값\"이 됐습니다. Comparator.comparing(...).reversed().thenComparing(...)처럼 전략끼리 조합하는 고차 함수도 가능해졌습니다. 상태를 가지거나 여러 메서드가 필요한 전략은 여전히 클래스가 적합합니다."
  ],
  [
   "템플릿 메서드와 전략 패턴의 차이를 결합 방식·유연성 관점에서 비교하면?",
   "템플릿 메서드는 상위 추상 클래스가 알고리즘 골격(보통 final 메서드)을 정하고 하위 클래스가 단계를 오버라이딩하는 상속 기반이라 컴파일 시점에 고정되고 단일 상속 제약을 받습니다(AbstractList, HttpServlet.service → doGet). 전략은 알고리즘을 인터페이스 객체로 주입하는 합성 기반이라 실행 중 교체·조합이 쉽습니다. 단계가 많고 공통 상태를 공유하면 템플릿 메서드, 변하는 부분이 하나이고 교체가 잦으면 전략(람다)이 낫습니다."
  ],
  [
   "옵저버 패턴의 Java 구현 변천(Observable → 리스너 → Flow API)과 운영상 함정은?",
   "java.util.Observable/Observer는 클래스 상속이 필요하고 스레드·순서 모델이 빈약해 JDK 9에서 deprecated 되었습니다. 이후 EventListener·PropertyChangeListener 같은 리스너 인터페이스와 Consumer 람다가 쓰였고, JDK 9 Flow API(Publisher·Subscriber·Subscription·Processor, Reactive Streams와 같은 계약)가 request(n) 기반 배압을 표준화했습니다. 함정: ① 해지하지 않은 리스너로 인한 메모리 누수(lapsed listener) ② 통지 중 리스너 목록 변경 → CopyOnWriteArrayList ③ 느린 구독자가 발행자를 막거나 버퍼가 넘침 → 배압 필요."
  ],
  [
   "방문자 패턴의 이중 디스패치 원리와, sealed + 패턴 매칭이 이를 대체하는 방식은?",
   "방문자는 element.accept(visitor) → visitor.visitX(this)로 두 번의 동적 디스패치를 거쳐 \"요소 타입 × 연산\"에 맞는 메서드를 고릅니다. 요소 계층을 고치지 않고 연산을 추가할 수 있지만 accept 보일러플레이트가 크고 요소 타입 추가 시 모든 방문자를 고쳐야 합니다. JDK 21의 sealed 인터페이스 + record 패턴 + switch 패턴 매칭(JEP 440·441)은 accept 없이 switch로 분해하고, permits 목록 기반 완전성(exhaustiveness) 검사로 누락 case를 컴파일 오류로 잡습니다. 계층이 닫혀 있으면 패턴 매칭, 외부 확장 계층이면 방문자가 여전히 유효합니다."
  ],
  [
   "커맨드·상태·책임 연쇄 패턴의 Java·JDK 사례를 각각 들면?",
   "① 커맨드: 요청을 객체로 만듦—Runnable·Callable을 Executor에 제출, 되돌리기(undo) 스택, 작업 큐 ② 상태: 상태별 동작을 객체로 분리—enum 상수별 메서드 오버라이딩으로 상태 기계 구현(Thread.State는 상태 열거, 전이 로직은 enum 상수 본문에 둘 수 있음) ③ 책임 연쇄: 처리기 체인에서 처리하거나 다음으로 넘김—서블릿 FilterChain.doFilter, Spring Security 필터 체인, java.util.logging Logger의 부모 핸들러 전파."
  ],
  [
   "모던 Java 기능(람다·enum·record·sealed)이 GoF 행위 패턴을 어떻게 바꿨는지 요약하면?",
   "① 전략·커맨드·옵저버: 단일 메서드 인터페이스 → 람다·메서드 참조로 클래스 제거 ② 템플릿 메서드: 상속 대신 함수 인자를 받는 고차 메서드(JdbcTemplate의 콜백) ③ 상태: enum 상수별 본문으로 타입 안전 상태 기계 ④ 방문자: sealed + record 패턴 switch로 대체, 컴파일러 완전성 검사 ⑤ 반복자: Iterable·Spliterator·Stream으로 내부 반복 ⑥ 책임 연쇄: Function.andThen 조합. 패턴의 의도는 그대로이고 구현 비용이 줄었습니다."
  ]
 ],
 "notes": "## 1. 개념\n- **행위 패턴(behavioral pattern)**: 객체 사이 책임 분배와 알고리즘·통신 방식을 캡슐화. 실무 빈도가 높은 것은 전략·템플릿 메서드·옵저버·커맨드·상태·반복자·방문자·책임 연쇄(일반론은 SW공학 노트).\n- \"함수 하나를 객체로 감싸는\" 패턴이 많아 **람다(JDK 8)·enum·sealed(JDK 17)·패턴 매칭(JDK 21)** 이 구현 비용을 낮춤.\n## 2. 모던 Java로 바뀐 패턴\n| 패턴 | 모던 Java 구현 | JDK·프레임워크 사례 |\n|---|---|---|\n| 전략 | 람다·Comparator 조합 | Comparator, RejectedExecutionHandler |\n| 템플릿 메서드 | 함수 인자를 받는 고차 메서드 | AbstractList, HttpServlet |\n| 옵저버 | Consumer 리스너, Flow API(배압) | SubmissionPublisher (Observable은 JDK 9 deprecated) |\n| 커맨드 | Runnable·Callable 람다, undo 스택 | ExecutorService.submit |\n| 상태 | enum 상수별 메서드 | 상태 기계 |\n| 방문자 | sealed + record 패턴 switch | ElementVisitor(javax.lang.model) |\n| 반복자 | Iterable·Stream | Spliterator |\n| 책임 연쇄 | Function.andThen, 필터 리스트 | 서블릿 FilterChain, Spring Security |\n- Flow API(JDK 9): onSubscribe → request(n) → onNext × n → onComplete. 요청한 만큼만 받는 **배압(back-pressure)** 이 고전 옵저버와의 차이.\n\n~~~java\nimport java.util.*;\nimport java.util.concurrent.*;\nimport java.util.function.*;\n\npublic class Main {\n    record Pod(String name, int cpu, int restarts) {}\n    static abstract class Report {                        // 템플릿 메서드: 골격 final, 단계는 하위 클래스\n        final String render(List<Pod> ps) { return \"<\" + body(ps) + \">\"; }\n        abstract String body(List<Pod> ps);\n    }\n    static String render(List<Pod> ps, Function<List<Pod>, String> body) { return \"<\" + body.apply(ps) + \">\"; } // 전략\n    public static void main(String[] args) throws InterruptedException {\n        var pods = new ArrayList<>(List.of(new Pod(\"api\", 500, 3), new Pod(\"db\", 2000, 0), new Pod(\"web\", 500, 1)));\n        pods.sort(Comparator.comparingInt(Pod::cpu).reversed().thenComparing(Pod::name)); // 전략 조합\n        System.out.println(pods.stream().map(Pod::name).toList());      // → [db, api, web]\n        pods.sort(Comparator.comparingInt(Pod::restarts).reversed());   // 실행 중 전략 교체\n        Report csv = new Report() { String body(List<Pod> ps) { return String.join(\",\", ps.stream().map(Pod::name).toList()); } };\n        System.out.println(csv.render(pods) + \" \" + render(pods, ps -> ps.size() + \" pods\")); // → <api,web,db> <3 pods>\n        List<Integer> got = Collections.synchronizedList(new ArrayList<>());   // 옵저버 + 배압\n        CountDownLatch done = new CountDownLatch(1);\n        try (var pub = new SubmissionPublisher<Integer>()) {\n            pub.subscribe(new Flow.Subscriber<>() {\n                Flow.Subscription sub;\n                public void onSubscribe(Flow.Subscription s) { sub = s; s.request(1); } // 1개씩 요청\n                public void onNext(Integer x) { got.add(x * x); sub.request(1); }\n                public void onError(Throwable t) { done.countDown(); }\n                public void onComplete() { done.countDown(); }\n            });\n            for (int i = 1; i <= 5; i++) pub.submit(i);\n        }                                                 // close() → onComplete\n        done.await();\n        System.out.println(got);                          // → [1, 4, 9, 16, 25]\n    }\n}\n~~~\n## 3. 방문자 vs sealed + 패턴 매칭\n- 고전 방문자: accept → visitX 이중 디스패치. 연산 추가는 쉽지만 타입 추가 시 모든 방문자 수정.\n- sealed + record 패턴 switch(JEP 440·441, JDK 21): accept 없이 분해, permits 기반 **완전성(exhaustiveness) 검사**로 누락 case를 컴파일 오류로 알림. 닫힌 계층은 패턴 매칭, 열린 계층은 방문자.\n\n~~~java\npublic class Main {\n    interface Expr { <R> R accept(Visitor<R> v); }                     // ① 고전 방문자\n    interface Visitor<R> { R visitNum(Num n); R visitAdd(Add a); }\n    record Num(int v) implements Expr { public <R> R accept(Visitor<R> v) { return v.visitNum(this); } }\n    record Add(Expr l, Expr r) implements Expr { public <R> R accept(Visitor<R> v) { return v.visitAdd(this); } }\n    static final class Eval implements Visitor<Integer> {\n        public Integer visitNum(Num n) { return n.v(); }\n        public Integer visitAdd(Add a) { return a.l().accept(this) + a.r().accept(this); }\n    }\n    sealed interface E permits N, A, M {}                              // ② sealed + 패턴\n    record N(int v) implements E {}\n    record A(E l, E r) implements E {}\n    record M(E l, E r) implements E {}\n    static int eval(E e) {\n        return switch (e) {                               // default 없음: 완전성 검사\n            case N(int v) -> v;\n            case A(E l, E r) -> eval(l) + eval(r);\n            case M(E l, E r) -> eval(l) * eval(r);\n        };\n    }\n    static String show(E e) {\n        return switch (e) {\n            case N(int v) -> Integer.toString(v);\n            case A(E l, E r) -> \"(\" + show(l) + \" + \" + show(r) + \")\";\n            case M(N(int v), E r) when v == 1 -> show(r);  // 중첩 패턴 + 가드: 1*x 단순화\n            case M(E l, E r) -> show(l) + \" * \" + show(r);\n        };\n    }\n    public static void main(String[] args) {\n        System.out.println(new Add(new Num(2), new Num(12)).accept(new Eval()));  // → 14\n        E e = new A(new N(2), new M(new N(1), new M(new N(3), new N(4))));\n        System.out.println(show(e) + \" = \" + eval(e));    // → (2 + 3 * 4) = 14\n    }\n}\n~~~\n## 4. 실무 연결·최신 동향\n- 상태는 enum 상수 본문에 전이 규칙(PENDING.on(\"scheduled\") → RUNNING), 책임 연쇄는 각 필터가 처리하거나 next를 호출(FilterChain.doFilter), 커맨드는 되돌리기 람다를 Deque에 push.\n- 쿠버네티스 컨트롤러 조정 루프 = 옵저버(informer)+커맨드(작업 큐)+상태.\n- 장애 사례: ① 해지 안 한 리스너로 힙 누수(lapsed listener) ② 통지를 호출 스레드에서 동기 실행해 느린 리스너 하나가 전체 지연 ③ 하위 클래스가 템플릿 불변식을 깸(취약한 기반 클래스).\n- JDK 26·27의 기본형 패턴(JEP 530·532, 프리뷰)으로 switch 패턴 적용 범위가 넓어지는 중.\n\n> 기술사 포인트: 행위 패턴 답안은 \"의도 → 고전 구조 → 모던 Java 구현(람다·enum·sealed) → JDK 사례\" 4단으로 쓰고, 방문자 vs 패턴 매칭은 \"연산 추가 vs 타입 추가\" 표현 문제(expression problem) 관점으로 비교하면 깊이가 드러납니다.",
 "sum": "행위 패턴은 책임 분배와 알고리즘 교체를 캡슐화합니다. 전략·커맨드·옵저버는 람다로 클래스 없이 구현되고, 템플릿 메서드는 상속 기반이라 교체가 잦으면 전략이 낫습니다. 옵저버는 Flow API로 배압을 갖췄고, 상태는 enum, 방문자는 sealed + record 패턴 switch의 완전성 검사로 대체되는 추세입니다.",
 "essay": {
  "q": "모던 Java 기능이 GoF 행위 패턴에 미친 영향에 대하여 가. 전략 패턴과 템플릿 메서드 패턴의 비교 나. 람다 도입 후 전략·커맨드·옵저버 구현의 변화 다. 방문자 패턴과 sealed 클래스·패턴 매칭의 비교 및 선택 기준을 설명하시오.",
  "intro": "행위 패턴의 상당수는 \"동작 하나를 객체로 감싸는\" 구조였으며, JDK 8 람다와 JDK 17~21의 sealed·record·패턴 매칭이 그 구현 비용과 형태를 크게 바꿨다.",
  "body": [
   "가. 전략 vs 템플릿 메서드: 합성 vs 상속, 실행 중 교체 vs 컴파일 시 고정, 단일 상속 제약, JDK 사례(Comparator vs AbstractList·HttpServlet)",
   "나. 람다 이후: 함수형 인터페이스로 전략·커맨드(Runnable·Callable)·리스너(Consumer)를 값으로 전달, Comparator 조합, Observable deprecated → Flow API 배압",
   "다. 방문자 vs sealed + 패턴: 이중 디스패치와 accept 보일러플레이트, 완전성 검사, 중첩 record 패턴·가드, 연산 추가 vs 타입 추가(expression problem)",
   "라. 선택 기준과 주의: 닫힌 계층은 패턴 매칭, 열린 계층·구버전은 방문자, 상태를 가진 전략은 클래스, 리스너 해지·배압 등 운영 함정"
  ],
  "concl": "패턴의 의도는 변하지 않았고 언어가 구현 비용을 낮췄을 뿐이므로, 의도를 기준으로 패턴을 선택하고 구현은 최신 언어 기능으로 단순화하는 것이 바람직하다.",
  "kw": [
   "전략",
   "템플릿 메서드",
   "람다",
   "함수형 인터페이스",
   "Flow API",
   "배압",
   "방문자",
   "이중 디스패치",
   "sealed",
   "완전성 검사"
  ]
 },
 "rel": [
  "md-sealed-pattern",
  "lc-lambda",
  "md-structural"
 ]
}
);
