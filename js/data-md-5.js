/* Java 코넬 노트 데이터 (md5) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "md-di-aop",
 "s": "md",
 "area": "디자인 패턴",
 "title": "의존성 주입·IoC와 AOP 원리",
 "kw": [
  "제어의 역전(IoC)",
  "생성자 주입",
  "DI 컨테이너",
  "빈 생명주기·스코프",
  "BeanPostProcessor",
  "횡단 관심사·어드바이스",
  "JDK 동적 프록시 vs CGLIB",
  "자기 호출 함정"
 ],
 "cues": [
  [
   "IoC와 DI는 어떻게 다르며, DI가 해결하는 문제는?",
   "IoC(Inversion of Control)는 객체 생성·연결·호출 흐름의 제어권을 애플리케이션 코드가 아니라 프레임워크(컨테이너)가 갖는 설계 원칙이고, DI(Dependency Injection)는 그 구현 방식 중 하나로 객체가 의존 대상을 직접 new 하지 않고 외부에서 주입받는 것입니다. 해결하는 문제: ① 구현체와의 강한 결합 제거(DIP) ② 테스트 시 가짜 객체(목·스텁) 교체 ③ 생명주기·설정의 중앙 관리. 다른 IoC 형태로 서비스 로케이터, 템플릿 메서드, 이벤트 콜백이 있습니다."
  ],
  [
   "생성자·세터·필드 주입을 비교하고 권장 방식을 근거와 함께 말하면?",
   "① 생성자 주입: 필수 의존성을 final 필드로 보장, 불변·완전한 객체, 프레임워크 없이 new로 테스트 가능, 생성자 간 순환 의존은 기동 시 바로 드러남 → 기본 권장 ② 세터 주입: 선택적·변경 가능한 의존성, 부분 초기화 상태 노출 위험 ③ 필드 주입: 코드가 짧지만 리플렉션 없이는 주입 불가라 테스트가 어렵고 final 불가, 의존성이 많아도 눈에 띄지 않아 SRP 위반을 숨깁니다."
  ],
  [
   "리플렉션 기반 DI 컨테이너는 내부에서 무엇을 하나? (최소 구성)",
   "① 컴포넌트 등록(클래스패스 스캔 또는 명시 목록) ② 요청 타입에 대입 가능한 구현 후보 탐색, 후보가 0개·2개 이상이면 오류 ③ 생성자 파라미터 타입을 재귀적으로 해석해 의존 객체를 먼저 생성 ④ Constructor.newInstance로 인스턴스화 ⑤ 스코프에 따라 싱글턴 캐시 또는 매번 생성 ⑥ 생성 중 경로를 추적해 순환 의존 탐지 ⑦ 초기화 콜백과 후처리기(프록시 래핑) 적용."
  ],
  [
   "스프링 빈 생명주기와 스코프를 순서대로 설명하면?",
   "생명주기: 인스턴스화 → 의존성 주입 → Aware 콜백 → BeanPostProcessor 전처리 → @PostConstruct·afterPropertiesSet·init-method → BeanPostProcessor 후처리(여기서 AOP 프록시로 교체) → 사용 → 컨테이너 종료 시 @PreDestroy·destroy. 스코프: singleton(기본, 컨테이너당 1개), prototype(요청마다 새로, 소멸 콜백은 컨테이너가 관리 안 함), 웹 스코프 request·session·application·websocket. 싱글턴에 짧은 스코프 빈을 주입하면 스코프 프록시나 Provider가 필요합니다."
  ],
  [
   "AOP의 핵심 용어(애스펙트·조인 포인트·포인트컷·어드바이스·위빙)를 정의하면?",
   "애스펙트는 로깅·트랜잭션·보안 같은 횡단 관심사를 모듈화한 단위, 조인 포인트는 어드바이스를 끼울 수 있는 실행 지점(스프링 AOP는 메서드 실행만), 포인트컷은 조인 포인트를 고르는 식, 어드바이스는 그 지점에서 실행할 코드(Before·AfterReturning·AfterThrowing·After·Around), 위빙은 애스펙트를 대상에 결합하는 과정입니다. 위빙 시점은 컴파일·클래스 로드(AspectJ)와 런타임 프록시(스프링 AOP)로 나뉩니다."
  ],
  [
   "JDK 동적 프록시와 CGLIB 프록시의 차이, 그리고 자기 호출 함정의 원인과 대책은?",
   "JDK 동적 프록시(java.lang.reflect.Proxy)는 인터페이스를 구현한 프록시를 만들어 InvocationHandler로 위임하고, CGLIB·ByteBuddy는 대상 클래스를 상속한 서브클래스를 바이트코드로 생성하므로 final 클래스·final/private 메서드는 가로채지 못합니다. 자기 호출 함정: 빈 내부에서 this.method()로 부르면 프록시를 거치지 않아 @Transactional·@Cacheable 등이 적용되지 않습니다. 대책: 별도 빈으로 분리(권장), 자기 프록시 주입, AopContext.currentProxy()(exposeProxy 설정), AspectJ 위빙."
  ]
 ],
 "notes": "## 1. 개념: IoC → DI → AOP\n- **IoC**: 프레임워크가 내 코드를 부른다(할리우드 원칙). 객체 생성·조립·생명주기 제어를 컨테이너가 가짐.\n- **DI**: IoC의 구현 방식. 인터페이스에만 의존하고 구현체는 외부에서 주입 → DIP(SOLID는 소프트웨어공학 노트).\n- **AOP**: 흩어진 횡단 관심사(트랜잭션·로깅·보안·메트릭)를 애스펙트로 분리. Java에서는 주로 **프록시 패턴**(구조 패턴 주제)으로 구현.\n| 주입 방식 | 장점 | 단점 | 용도 |\n|---|---|---|---|\n| 생성자 | final·불변, 누락 시 기동 오류, 순수 단위 테스트 | 파라미터 과다(설계 신호) | 필수 의존성(기본) |\n| 세터 | 선택·재설정 가능 | 부분 초기화 상태 노출 | 선택 의존성 |\n| 필드 | 코드 짧음 | final 불가, 리플렉션 없이 테스트 어려움 | 테스트 코드 |\n## 2. 미니 DI 컨테이너 — 후보·재귀 해석·스코프·순환 탐지\n\n~~~java\nimport java.lang.annotation.*;\nimport java.util.*;\n\npublic class Main {\n    @Retention(RetentionPolicy.RUNTIME) @interface Prototype {}\n    interface Repo { String find(int id); }\n    static class MemRepo implements Repo { public String find(int id) { return \"order-\" + id; } }\n    record Service(Repo repo) { String get(int id) { return repo.find(id).toUpperCase(); } } // 생성자 주입\n    @Prototype static class Req {}\n    static class A { A(B b) {} }\n    static class B { B(A a) {} }\n\n    static class Container {\n        final List<Class<?>> comps;\n        final Map<Class<?>, Object> singletons = new HashMap<>();\n        final Deque<Class<?>> creating = new ArrayDeque<>();\n        Container(Class<?>... cs) { comps = List.of(cs); }\n        <T> T get(Class<T> type) {\n            var cand = comps.stream().filter(type::isAssignableFrom).toList();\n            if (cand.size() != 1) throw new IllegalStateException(type.getSimpleName() + \" candidates=\" + cand.size());\n            Class<?> impl = cand.get(0);\n            boolean proto = impl.isAnnotationPresent(Prototype.class);\n            if (!proto && singletons.containsKey(impl)) return type.cast(singletons.get(impl));\n            if (creating.contains(impl)) throw new IllegalStateException(\"cycle: \"\n                + creating.reversed().stream().map(Class::getSimpleName).toList() + \" -> \" + impl.getSimpleName());\n            creating.push(impl);\n            try {\n                var c = impl.getDeclaredConstructors()[0];\n                Object bean = c.newInstance(Arrays.stream(c.getParameterTypes()).map(this::get).toArray()); // 재귀 해석\n                if (!proto) singletons.put(impl, bean);\n                return type.cast(bean);\n            } catch (ReflectiveOperationException e) { throw new RuntimeException(e); }\n            finally { creating.pop(); }\n        }\n    }\n    public static void main(String[] args) {\n        var ctx = new Container(MemRepo.class, Service.class, Req.class, A.class, B.class);\n        Service s = ctx.get(Service.class);\n        System.out.println(s.get(7) + \" \" + (ctx.get(Service.class) == s)); // → ORDER-7 true (singleton)\n        System.out.println(ctx.get(Req.class) == ctx.get(Req.class));      // → false (prototype)\n        try { ctx.get(A.class); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }\n        // → cycle: [A, B] -> A\n    }\n}\n~~~\n- 후보 2개 이상 = 스프링 NoUniqueBeanDefinitionException(@Primary·@Qualifier로 해결). Spring Boot 2.6부터 필드·세터 순환 참조도 기본 금지.\n## 3. 빈 생명주기와 프록시가 끼는 지점\n- 인스턴스화 → 주입 → Aware → BPP 전처리 → @PostConstruct → **BPP 후처리(자동 프록시 생성기가 프록시로 교체)** → 사용 → @PreDestroy. 그래서 받은 빈은 프록시일 수 있고 내부 this 호출은 어드바이스를 건너뜁니다.\n| 구분 | JDK 동적 프록시 | CGLIB·ByteBuddy | AspectJ 위빙 |\n|---|---|---|---|\n| 방식 | 인터페이스 구현 + InvocationHandler | 대상 클래스 상속 | 바이트코드 수정(컴파일·로드 시) |\n| 제약 | 인터페이스 타입으로만 | final 클래스·final/private 메서드 불가 | 별도 컴파일러·에이전트 |\n| 자기 호출 | 적용 안 됨 | 적용 안 됨(Spring Boot 기본) | 적용됨 |\n## 4. AOP 프록시 구현 — Around 어드바이스와 자기 호출\n\n~~~java\nimport java.lang.annotation.*;\nimport java.lang.reflect.*;\nimport java.util.*;\n\npublic class Main {\n    @Retention(RetentionPolicy.RUNTIME) @interface Tx {}\n    interface Orders { void place(String id); void audit(String id); }\n    static List<String> log = new ArrayList<>();\n    static class OrdersImpl implements Orders {\n        @Tx public void place(String id) { log.add(\"place \" + id); audit(id); } // this 호출: 프록시 우회\n        @Tx public void audit(String id) { log.add(\"audit \" + id); }\n    }\n    static <T> T tx(Class<T> itf, T target) {\n        InvocationHandler h = (proxy, m, args) -> {\n            if (!target.getClass().getMethod(m.getName(), m.getParameterTypes()).isAnnotationPresent(Tx.class))\n                return m.invoke(target, args);                       // 포인트컷 불일치\n            log.add(\"BEGIN \" + m.getName());\n            try { Object r = m.invoke(target, args); log.add(\"COMMIT\"); return r; }\n            catch (InvocationTargetException e) { log.add(\"ROLLBACK\"); throw e.getCause(); }\n        };\n        return itf.cast(Proxy.newProxyInstance(itf.getClassLoader(), new Class<?>[]{itf}, h));\n    }\n    public static void main(String[] args) {\n        Orders svc = tx(Orders.class, new OrdersImpl());\n        svc.place(\"A1\");\n        System.out.println(log);   // → [BEGIN place, place A1, audit A1, COMMIT]\n        System.out.println(Proxy.isProxyClass(svc.getClass()) + \" \" + (svc instanceof OrdersImpl)); // → true false\n    }\n}\n~~~\n- audit에는 BEGIN이 없음 → \"REQUIRES_NEW를 붙였는데 새 트랜잭션이 안 열린다\"의 원인. 스프링은 기본적으로 체크 예외에는 롤백하지 않는다는 점도 자주 묻습니다.\n## 5. 실무 연결·최신 동향\n- 장애: private·final 메서드의 @Transactional 무시, 프록시를 구현 클래스로 캐스팅해 ClassCastException, 싱글턴 빈의 가변 필드 경쟁 조건, 프로토타입 빈이 싱글턴에 한 번만 주입됨.\n- 런타임 리플렉션 DI는 기동 시간·메모리 비용이 커서 컴파일 타임 DI(Dagger·Micronaut·Quarkus)와 스프링 AOT·네이티브 이미지로 이동하는 추세(시작 시간 최적화 주제).\n- Spring Framework 7.0 GA(2025-11-13): Java 17 기준선 유지, Java 25 지원, JSpecify 널 안전성.\n> 기술사 포인트: DI는 \"결합도↓·테스트 용이성↑\", AOP는 \"프록시가 끼는 지점과 한계(자기 호출·final)\"를 함께 쓰고, 컨테이너 동작 순서(후보 탐색→재귀 해석→스코프→후처리)를 구조도로 그리세요.",
 "sum": "IoC는 제어권을 컨테이너로 넘기는 원칙이고 DI는 의존 객체를 외부에서 주입받는 구현으로, 생성자 주입이 불변성·테스트·순환 탐지 면에서 기본입니다. AOP는 횡단 관심사를 애스펙트로 분리하며 스프링은 BeanPostProcessor 단계에서 JDK 동적 프록시 또는 CGLIB 서브클래스로 빈을 감싸 구현하므로, 자기 호출·final·private 메서드에는 어드바이스가 적용되지 않습니다.",
 "essay": {
  "q": "의존성 주입(DI)과 관점 지향 프로그래밍(AOP)에 대하여 가. IoC·DI의 개념과 주입 방식 비교 나. DI 컨테이너의 동작 원리와 빈 생명주기 다. 프록시 기반 AOP의 구현 방식과 자기 호출 문제 및 대응 방안",
  "intro": "객체 생성·조립 책임을 컨테이너로 옮기는 IoC/DI와 횡단 관심사를 분리하는 AOP는 엔터프라이즈 Java의 결합도·중복을 줄이는 핵심 기반이다.",
  "body": [
   "IoC(할리우드 원칙)·DI 정의, 생성자·세터·필드 주입 비교표(불변성·테스트·순환 탐지), 생성자 주입 권장 근거",
   "DI 컨테이너 동작: 컴포넌트 스캔 → 후보 탐색(유일성) → 생성자 재귀 해석 → 스코프(singleton·prototype·request) → 순환 탐지, 빈 생명주기와 BeanPostProcessor",
   "AOP 용어(애스펙트·조인 포인트·포인트컷·어드바이스·위빙), JDK 동적 프록시 vs CGLIB vs AspectJ 비교표",
   "자기 호출 함정 원인(this 호출은 프록시 우회)과 대책: 빈 분리, 자기 프록시 주입, AopContext, AspectJ 위빙, final·private 제약"
  ],
  "concl": "런타임 리플렉션·프록시의 편의성과 기동 비용·숨은 동작을 맞바꾸므로, 생성자 주입과 명시적 경계를 기본으로 하고 클라우드 환경에서는 컴파일 타임 DI·AOT로의 전환을 검토해야 한다.",
  "kw": [
   "IoC",
   "생성자 주입",
   "순환 의존",
   "싱글턴 스코프",
   "BeanPostProcessor",
   "포인트컷",
   "동적 프록시",
   "CGLIB",
   "자기 호출"
  ]
 },
 "rel": [
  "md-structural",
  "lc-reflection-annotation",
  "md-creational"
 ]
},
{
 "id": "md-build-ecosystem",
 "s": "md",
 "area": "생태계·성능·보안",
 "title": "빌드·의존성 관리와 공급망",
 "kw": [
  "Maven 생명주기",
  "의존성 범위(scope)",
  "nearest wins",
  "BOM·dependencyManagement",
  "Gradle 충돌 해결",
  "시맨틱 버저닝",
  "SBOM(CycloneDX)",
  "재현 가능 빌드"
 ],
 "cues": [
  [
   "Maven 기본 생명주기의 주요 단계와 \"단계 실행\"의 의미는?",
   "default 생명주기는 validate → compile → test → package → verify → install → deploy 순이며, 별도로 clean·site 생명주기가 있습니다. 특정 단계를 실행하면 그 앞 단계가 모두 순서대로 실행되고, 각 단계에는 플러그인 골(예: compiler:compile, surefire:test, jar:jar)이 바인딩됩니다. install은 로컬 저장소(~/.m2), deploy는 원격 저장소에 산출물을 올립니다."
  ],
  [
   "Maven 의존성 범위 compile·provided·runtime·test·import의 차이는?",
   "① compile(기본): 컴파일·테스트·실행 모두, 전이됨 ② provided: 컴파일에는 필요하지만 실행 환경이 제공(서블릿 API 등), 패키지에 안 들어가고 전이 안 됨 ③ runtime: 실행에만 필요(JDBC 드라이버) ④ test: 테스트 컴파일·실행에만(JUnit) ⑤ import: dependencyManagement 안에서 type=pom인 BOM의 관리 버전을 가져올 때만 씀. system은 로컬 경로 지정이라 비권장."
  ],
  [
   "전이 의존성 버전 충돌을 Maven과 Gradle은 각각 어떻게 해결하나?",
   "Maven은 nearest wins: 의존성 트리에서 루트에 가장 가까운(깊이가 얕은) 버전을 고르고, 깊이가 같으면 먼저 선언된 것을 고릅니다. 그래서 더 깊은 곳의 높은 버전이 무시돼 NoSuchMethodError가 날 수 있습니다. Gradle은 기본적으로 그래프 전체에서 요청된 가장 높은 버전을 고릅니다. 둘 다 BOM·dependencyManagement(Gradle은 platform·constraints·strictly)로 버전을 명시 고정하는 것이 해법이며, mvn dependency:tree·gradle dependencyInsight로 확인합니다."
  ],
  [
   "BOM이란 무엇이고 왜 쓰나?",
   "BOM(Bill of Materials)은 서로 호환되는 라이브러리 묶음의 버전만 dependencyManagement에 선언한 pom 타입 아티팩트입니다(예: spring-boot-dependencies, jackson-bom, junit-bom). 사용하는 쪽은 scope=import로 가져오고 개별 의존성에서는 버전을 생략합니다. 효과: ① 모듈 간 버전 정렬 ② 전이 의존성 버전 고정으로 nearest wins 문제 차단 ③ 업그레이드를 BOM 버전 한 줄로 관리."
  ],
  [
   "시맨틱 버저닝 규칙과 그것만 믿으면 안 되는 이유는?",
   "MAJOR.MINOR.PATCH에서 하위 호환을 깨면 MAJOR, 호환되는 기능 추가는 MINOR, 호환되는 버그 수정은 PATCH를 올립니다. 그러나 ① 라이브러리가 규칙을 지킨다는 보장이 없고 ② 바이너리 호환(클래스 파일 수준)과 소스 호환이 다르며 ③ 버전 문자열을 사전순으로 비교하면 1.10 < 1.9처럼 틀립니다. 그래서 잠금 파일(dependency locking), 범위 버전 지양, 호환성 검사 도구로 보완합니다."
  ],
  [
   "SBOM과 재현 가능 빌드는 공급망 보안에 어떻게 기여하나?",
   "SBOM은 산출물에 들어간 모든 컴포넌트·버전·라이선스·해시 목록으로, 새 CVE가 공개될 때 영향받는 서비스를 즉시 찾게 해 줍니다(Java는 CycloneDX Maven/Gradle 플러그인으로 생성, CycloneDX 1.6은 ECMA-424 표준). 재현 가능 빌드는 같은 소스·환경이면 비트 단위로 같은 산출물이 나오게 하는 것으로(타임스탬프·파일 순서 고정), 제3자가 다시 빌드해 해시를 비교함으로써 빌드 서버 변조를 탐지합니다. 서명(PGP·Sigstore)과 함께 쓰면 출처와 무결성을 모두 검증합니다."
  ]
 ],
 "notes": "## 1. 개념: 빌드 도구가 하는 일\n- 컴파일·테스트·패키징·배포의 **표준화된 생명주기** + 의존성 **해석(resolution)** + 저장소(Maven Central·사내 Nexus/Artifactory) 연동.\n| 항목 | Maven | Gradle |\n|---|---|---|\n| 모델 | 고정 생명주기 + 플러그인 골 | 작업 DAG, 증분 빌드·빌드 캐시 |\n| 설정 | pom.xml(XML) | build.gradle(.kts) |\n| 버전 충돌 기본 | nearest wins(가까운 것) | 요청된 최고 버전 |\n| 버전 고정 | dependencyManagement·BOM import | platform·constraints·strictly, 잠금 파일 |\n| 최근 | Maven 4 RC 단계(rc-5 확인), GA (확인 필요) | Gradle 9.0(2025-07-31), 실행에 Java 17 이상 |\n- Maven default 생명주기: validate → compile → test → package → verify → install → deploy. mvn package는 앞 단계를 모두 실행하고 각 단계에 바인딩된 골(compiler:compile, surefire:test, jar:jar)을 돌립니다.\n## 2. 의존성 범위와 BOM\n- compile(전이) / provided(서블릿 API, 패키지 제외) / runtime(JDBC 드라이버) / test(JUnit) / import(BOM 전용).\n~~~xml\n<dependencyManagement><dependencies>\n  <dependency><groupId>com.example</groupId><artifactId>platform-bom</artifactId>\n    <version>3.1.0</version><type>pom</type><scope>import</scope></dependency>\n</dependencies></dependencyManagement>\n<!-- 사용처는 version 생략: BOM이 전이 의존성까지 고정 -->\n~~~\n## 3. 충돌 해결 — nearest wins vs 최고 버전\n~~~text\napp ─┬─ lib-a:1.0 ── commons:1.2          (깊이 2) ← Maven 선택\n     └─ lib-b:1.0 ── util:1.0 ── commons:2.0  (깊이 3) ← Gradle 선택\n~~~\n\n~~~java\nimport java.lang.module.ModuleDescriptor.Version;\nimport java.util.*;\n\npublic class Main {\n    record Dep(String ga, String ver) {}\n    static final Map<String, List<Dep>> POM = Map.of(          // 가상의 의존성 그래프\n        \"app:1\",     List.of(new Dep(\"lib-a\", \"1.0\"), new Dep(\"lib-b\", \"1.0\")),\n        \"lib-a:1.0\", List.of(new Dep(\"commons\", \"1.2\")),\n        \"lib-b:1.0\", List.of(new Dep(\"util\", \"1.0\")),\n        \"util:1.0\",  List.of(new Dep(\"commons\", \"2.0\")));\n    // Maven: BFS — 얕은 깊이 우선, 같은 깊이면 먼저 선언, 관리 버전(BOM) 최우선\n    // Gradle(maven=false): 그래프 전체에서 요청된 최고 버전\n    static Map<String, String> resolve(boolean maven, Map<String, String> managed) {\n        Map<String, String> got = new TreeMap<>();\n        Deque<String> q = new ArrayDeque<>(List.of(\"app:1\"));\n        while (!q.isEmpty())\n            for (Dep d : POM.getOrDefault(q.poll(), List.of())) {\n                String v = managed.getOrDefault(d.ga(), d.ver());\n                if (maven && got.containsKey(d.ga())) continue;\n                got.merge(d.ga(), v, (x, y) -> Version.parse(x).compareTo(Version.parse(y)) >= 0 ? x : y);\n                q.add(d.ga() + \":\" + v);\n            }\n        return got;\n    }\n    public static void main(String[] args) {\n        System.out.println(resolve(true, Map.of()));   // → {commons=1.2, lib-a=1.0, lib-b=1.0, util=1.0}\n        System.out.println(resolve(false, Map.of()));  // → {commons=2.0, lib-a=1.0, lib-b=1.0, util=1.0}\n        System.out.println(resolve(true, Map.of(\"commons\", \"2.0\")).get(\"commons\")); // → 2.0 (BOM 고정)\n        System.out.println(\"1.10\".compareTo(\"1.9\") < 0);                             // → true (문자열 비교는 틀림)\n        System.out.println(Version.parse(\"1.10\").compareTo(Version.parse(\"1.9\")) > 0); // → true\n    }\n}\n~~~\n- util 1.0은 commons 2.x API를 부르는데 Maven은 1.2를 골라 실행 중 NoSuchMethodError(컴파일은 통과). maven-enforcer-plugin의 dependencyConvergence 규칙으로 빌드에서 막습니다.\n## 4. 재현 가능 빌드 — 같은 입력이면 같은 해시\n\n~~~java\nimport java.io.*;\nimport java.security.MessageDigest;\nimport java.util.*;\nimport java.util.zip.*;\n\npublic class Main {\n    static byte[] jar(List<String> names, long time, boolean sort) throws IOException {\n        var bos = new ByteArrayOutputStream();\n        try (var zos = new ZipOutputStream(bos)) {\n            for (String n : sort ? names.stream().sorted().toList() : names) {  // 엔트리 순서\n                ZipEntry e = new ZipEntry(n);\n                e.setTime(time);                                                  // 타임스탬프\n                zos.putNextEntry(e);\n                zos.write(n.getBytes());\n            }\n        }\n        return bos.toByteArray();\n    }\n    static boolean same(byte[] a, byte[] b) throws Exception {\n        var md = MessageDigest.getInstance(\"SHA-256\");\n        return Arrays.equals(md.digest(a), md.digest(b));\n    }\n    public static void main(String[] args) throws Exception {\n        var ab = List.of(\"A.class\", \"B.class\"); var ba = List.of(\"B.class\", \"A.class\");\n        long t0 = 946_684_800_000L, t1 = t0 + 86_400_000L;\n        System.out.println(same(jar(ab, t0, false), jar(ab, t0, false)));  // → true\n        System.out.println(same(jar(ab, t0, false), jar(ab, t1, false)));  // → false (빌드 시각이 박힘)\n        System.out.println(same(jar(ab, t0, false), jar(ba, t0, false)));  // → false (파일 순회 순서)\n        System.out.println(same(jar(ab, t0, true),  jar(ba, t0, true)));   // → true (정렬 + 고정 시각)\n    }\n}\n~~~\n- Maven은 project.build.outputTimestamp 속성, Gradle 9은 Jar·Zip 아카이브를 기본으로 재현 가능하게 만듭니다.\n## 5. 분석·검증 도구와 공급망\n- **jdeps**: 클래스·모듈 의존성 분석, --jdk-internals로 내부 API(sun.misc 등) 사용 탐지 → 업그레이드 사전 점검. **jdeprscan**: deprecated API 사용 탐지.\n- **SBOM**: CycloneDX 1.6은 2024년 6월 ECMA-424로 표준화. 빌드 때 생성해 산출물과 함께 보관하고 의존성 취약점 스캔(OWASP Dependency-Check·OSV 등)과 연결. 서명은 Maven Central의 PGP 서명, Sigstore 등(공급망 보안 일반은 정보보안 노트).\n- **테스트 구조**: JUnit 5는 Platform(실행 엔진 API)·Jupiter(새 프로그래밍 모델)·Vintage(JUnit 4 호환)로 구성. JUnit 6.0.0(2025-09-30)은 Java 17 기준선과 세 모듈 버전 통일을 도입했습니다. Surefire(단위)·Failsafe(통합, verify 단계) 분리.\n## 6. 실무 연결\n- CI에서 --release로 대상 JDK를 맞추고, 의존성 잠금·사내 프록시 저장소·SBOM 산출을 파이프라인 표준(골든 패스)으로 둡니다. Log4Shell 같은 사고 때 SBOM이 있으면 영향받는 서비스를 바로 찾습니다(Java 보안 주제).\n> 기술사 포인트: 충돌 해결은 \"Maven nearest wins vs Gradle 최고 버전\"을 트리 그림으로, 대책은 BOM·enforcer·잠금 파일로 쓰고, 공급망은 SBOM + 재현 가능 빌드 + 서명의 3요소로 정리하면 됩니다.",
 "sum": "Maven은 고정 생명주기와 nearest wins 충돌 해결을, Gradle은 작업 그래프와 최고 버전 선택을 기본으로 하며, 어느 쪽이든 BOM·제약·잠금 파일로 전이 의존성 버전을 명시 고정해야 NoSuchMethodError 같은 런타임 장애를 막습니다. 공급망 측면에서는 CycloneDX SBOM, 타임스탬프·순서를 고정한 재현 가능 빌드, 서명을 함께 적용해 구성 요소와 산출물의 무결성을 검증합니다.",
 "essay": {
  "q": "Java 빌드·의존성 관리에 대하여 가. Maven 생명주기와 의존성 범위 나. 전이 의존성 충돌의 발생 원인과 Maven·Gradle의 해결 방식 비교 다. SBOM·재현 가능 빌드를 활용한 공급망 보안 강화 방안",
  "intro": "현대 Java 애플리케이션은 코드의 대부분이 전이 의존성으로 구성되므로 빌드 도구의 해석 규칙과 공급망 관리가 안정성·보안을 좌우한다.",
  "body": [
   "Maven default 생명주기(validate~deploy)와 플러그인 골 바인딩, 범위(compile·provided·runtime·test·import) 비교표",
   "충돌 원인: 다이아몬드 의존성, Maven nearest wins·선언 순서 vs Gradle 최고 버전, NoSuchMethodError 사례와 dependency:tree 분석",
   "해결: BOM·dependencyManagement, Gradle platform·strictly·잠금 파일, enforcer dependencyConvergence, 시맨틱 버저닝과 한계",
   "공급망: CycloneDX SBOM(ECMA-424) 생성·취약점 스캔 연계, 재현 가능 빌드(outputTimestamp·정렬), 서명·출처 검증, jdeps·jdeprscan"
  ],
  "concl": "빌드는 단순 자동화가 아니라 공급망 통제점이므로, 플랫폼 팀이 BOM·잠금·SBOM·재현 가능 빌드를 표준 파이프라인으로 제공해 개별 팀의 편차를 없애야 한다.",
  "kw": [
   "생명주기",
   "의존성 범위",
   "nearest wins",
   "BOM",
   "전이 의존성",
   "시맨틱 버저닝",
   "SBOM",
   "CycloneDX",
   "재현 가능 빌드"
  ]
 },
 "rel": [
  "md-security",
  "md-modules",
  "md-cloud-native"
 ]
},
{
 "id": "md-performance",
 "s": "md",
 "area": "생태계·성능·보안",
 "title": "Java 성능 측정과 튜닝",
 "kw": [
  "처리량·지연·백분위",
  "꼬리 지연(tail latency)",
  "JMH",
  "데드 코드 제거·상수 접기",
  "워밍업",
  "박싱·할당 비용",
  "초기 용량",
  "캐시 친화"
 ],
 "cues": [
  [
   "성능 지표에서 평균 대신 백분위(p99 등)를 봐야 하는 이유와 팬아웃의 영향은?",
   "평균은 소수의 매우 느린 요청(GC 정지·재시도·락 경합)을 희석해 사용자 체감을 가립니다. p50·p99·p99.9 같은 백분위로 꼬리 지연을 봐야 SLO를 정의할 수 있습니다. 팬아웃에서 하위 호출 N개를 모두 기다리면 하나라도 느릴 확률이 1 − 0.99^N이라, N=100이면 약 63%의 요청이 p99 지연을 겪습니다. 처리량은 리틀의 법칙 L = λ × W로 동시성과 연결됩니다."
  ],
  [
   "System.nanoTime으로 감싼 단순 루프 측정이 틀리는 이유 4가지는?",
   "① 워밍업: 처음엔 인터프리터로 돌다가 C1→C2 JIT 컴파일되어 속도가 바뀜(OSR 포함) ② 데드 코드 제거: 결과를 쓰지 않으면 JIT가 계산 자체를 없앰 ③ 상수 접기: 입력이 상수면 컴파일 시 결과를 미리 계산 ④ GC·CPU 주파수·다른 프로세스 영향과 한 번 측정의 분산. 그래서 JMH로 포크(별도 JVM)·워밍업·반복·Blackhole 소비를 적용합니다."
  ],
  [
   "JMH의 주요 구성요소와 각 역할은?",
   "JMH(Java Microbenchmark Harness, OpenJDK 프로젝트)는 @Benchmark 메서드를 생성 코드로 감싸 측정합니다. @State(Scope)로 입력 상태를 두어 상수 접기를 막고, Blackhole.consume 또는 반환값으로 결과를 소비해 데드 코드 제거를 막습니다. @Warmup·@Measurement로 반복 횟수, @Fork로 별도 JVM 실행, @BenchmarkMode로 처리량·평균 시간·샘플 시간을 고릅니다. -prof gc 같은 프로파일러로 할당률도 같이 봅니다."
  ],
  [
   "박싱이 성능에 주는 비용과 줄이는 방법은?",
   "Integer 같은 래퍼는 객체 헤더를 가진 힙 객체라 int 4바이트 대비 수배의 메모리와 참조 간접 접근, GC 부담이 생깁니다. Integer.valueOf는 −128~127만 캐시합니다. 대책: 기본형 배열·IntStream·특화 컬렉션 사용, 루프 내 오토박싱 제거, 기본형 특화 함수형 인터페이스(IntFunction 등) 사용. 장기적으로 Valhalla 프로젝트의 값 클래스(JEP 401)가 이 비용을 줄이는 방향입니다(정식 도입 시점 확인 필요)."
  ],
  [
   "ArrayList·HashMap의 초기 용량을 지정해야 하는 이유는?",
   "ArrayList는 용량이 차면 약 1.5배로 새 배열을 만들고 전체를 복사하며, HashMap은 크기가 용량×0.75(부하율)를 넘으면 테이블을 2배로 늘리고 재해시합니다. 원소 수를 알면 new ArrayList<>(n), HashMap.newHashMap(n)(JDK 19+, 부하율 감안)으로 재할당·복사를 없앨 수 있습니다. new HashMap<>(n)은 용량을 n 이상의 2의 거듭제곱으로만 잡고 부하율을 감안하지 않아, n개를 넣으면 한 번 늘어날 수 있다는 점이 함정입니다(n=1000 → 용량 1024, 임계값 768)."
  ],
  [
   "성능 개선의 올바른 순서(우선순위)는?",
   "① 목표·지표 정의(SLO, p99, 처리량) ② 측정·프로파일링으로 병목 확인(JFR·async-profiler, 추측 금지) ③ 알고리즘·자료구조·I/O 패턴(N+1 쿼리, 동기 호출 직렬화) 개선 ④ 할당·박싱·잠금 경합 감소 ⑤ JVM·GC 옵션 튜닝 ⑥ 하드웨어·스케일 아웃. 큰 효과는 대부분 위쪽 단계에서 나오며, 각 변경 후 같은 조건으로 재측정합니다."
  ]
 ],
 "notes": "## 1. 성능 지표\n- **처리량**(초당 요청), **지연**(응답 시간), **자원 사용률**(CPU·힙·할당률). 지연은 평균 대신 **백분위**(p50·p99·p99.9)와 최대값으로.\n- 리틀의 법칙 L = λ × W, 암달의 법칙으로 동시성·풀 크기와 연결(Executor 주제).\n- **coordinated omission**: 부하 생성기가 응답을 기다리며 요청을 덜 보내 꼬리 지연을 과소 측정(고정 속도 부하·HdrHistogram).\n\n~~~python\nimport math, random, statistics\nrandom.seed(42)\n# 가상의 지연(ms): 99%는 평균 10, 1%는 GC·재시도로 평균 200\nlat = sorted(random.gauss(10, 2) if random.random() < 0.99 else random.gauss(200, 20)\n             for _ in range(100_000))\ndef pct(p):                                   # nearest-rank 백분위\n    return lat[math.ceil(p / 100 * len(lat)) - 1]\nprint(f\"mean={statistics.fmean(lat):.1f} p50={pct(50):.1f} p99={pct(99):.1f} p99.9={pct(99.9):.1f}\")\n# → mean=11.9 p50=10.0 p99=152.2 p99.9=224.8\n# 팬아웃 N=1·10·100: 하나라도 p99를 넘을 확률\nprint(\"P(slow):\", [round(1 - 0.99 ** n, 3) for n in (1, 10, 100)])   # → P(slow): [0.01, 0.096, 0.634]\nprint(\"in-flight =\", 800 * 0.05)              # 리틀의 법칙: 800 rps × 0.05 s → 40.0\n~~~\n## 2. 마이크로벤치마크 함정과 JMH\n| 함정 | 현상 | JMH 대응 |\n|---|---|---|\n| 워밍업 | 인터프리터 → C1 → C2로 속도 변화, OSR | @Warmup 반복 후 측정 |\n| 데드 코드 제거 | 안 쓰는 결과의 계산을 JIT가 삭제 | 반환값 또는 Blackhole.consume |\n| 상수 접기 | 상수 입력을 컴파일 시 미리 계산 | @State 필드로 입력 |\n| 프로파일 오염 | 앞 벤치마크의 타입 프로파일이 남음 | @Fork 별도 JVM |\n| 분산 | GC·OS·CPU 클럭 변동 | 반복·포크, 오차 범위 보고 |\n- JDK 소스에도 JMH 벤치마크 모음이 있습니다(JEP 230, JDK 12). JMH는 외부 라이브러리라 실행하지 않습니다.\n~~~java-norun\n@State(Scope.Thread) @Fork(2) @Warmup(iterations = 5) @Measurement(iterations = 5)\npublic class SumBench {\n    int[] data = new java.util.Random(42).ints(1_000).toArray();   // 상태 → 상수 접기 방지\n    @Benchmark public long sum() { long s = 0; for (int x : data) s += x; return s; } // 반환 → DCE 방지\n}\n~~~\n## 3. 할당 비용 — 박싱 vs 기본형(시간 대신 바이트)\n\n~~~java\n// Java 25 -XX:+UseSerialGC\nimport java.lang.management.ManagementFactory;\nimport java.util.*;\n\npublic class Main {\n    static final com.sun.management.ThreadMXBean TMX =\n        (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();\n    static long sink;\n    static long allocated(Runnable r) {               // 현재 스레드가 할당한 바이트\n        long id = Thread.currentThread().threadId(), before = TMX.getThreadAllocatedBytes(id);\n        r.run();\n        return TMX.getThreadAllocatedBytes(id) - before;\n    }\n    public static void main(String[] args) {\n        final int n = 1_000_000;\n        allocated(() -> {});                            // 측정 경로 워밍업\n        long boxed = allocated(() -> {\n            List<Integer> list = new ArrayList<>();     // 초기 용량 미지정 + 박싱\n            for (int i = 0; i < n; i++) list.add(i);    // valueOf: −128~127만 캐시\n            long s = 0; for (Integer x : list) s += x;\n            sink = s;\n        });\n        long prim = allocated(() -> {\n            int[] a = new int[n];\n            for (int i = 0; i < n; i++) a[i] = i;\n            long s = 0; for (int x : a) s += x;\n            sink += s;\n        });\n        System.out.println(sink);                                      // → 999999000000\n        System.out.println(\"int[] bytes/elem = \" + prim / n);          // → int[] bytes/elem = 4\n        System.out.println(\"boxed >= 4x prim: \" + (boxed >= 4 * prim)); // → boxed >= 4x prim: true\n    }\n}\n~~~\n- 이 환경에서 박싱 쪽은 약 7배 할당(Integer 16바이트 + 참조 배열 + 확장 복사). 할당률↑ → Young GC 빈도↑ → 꼬리 지연.\n## 4. 초기 용량 — 재할당·복사 횟수 관찰\n\n~~~java\n// Java 25 --add-opens=java.base/java.util=ALL-UNNAMED\nimport java.lang.reflect.*;\nimport java.util.*;\n\npublic class Main {\n    static int len(Object o, Class<?> c, String field) throws Exception {\n        Field f = c.getDeclaredField(field); f.setAccessible(true);\n        Object arr = f.get(o);\n        return arr == null ? 0 : Array.getLength(arr);\n    }\n    @SuppressWarnings(\"unchecked\")\n    static String grow(Object coll, Class<?> c, String field, int n) throws Exception {\n        int cap = len(coll, c, field), resizes = 0; long copied = 0;\n        for (int i = 0; i < n; i++) {\n            if (coll instanceof ArrayList<?>) ((ArrayList<Integer>) coll).add(i); else ((HashMap<Integer, Integer>) coll).put(i, i);\n            int now = len(coll, c, field);\n            if (now != cap) { if (cap > 0) { resizes++; copied += i; } cap = now; }  // 첫 할당은 제외\n        }\n        return \"resizes=\" + resizes + \" copied=\" + copied + \" cap=\" + cap;\n    }\n    public static void main(String[] args) throws Exception {\n        int n = 1_000;\n        System.out.println(grow(new ArrayList<Integer>(), ArrayList.class, \"elementData\", n));  // → resizes=12 copied=2456 cap=1234\n        System.out.println(grow(new ArrayList<Integer>(n), ArrayList.class, \"elementData\", n)); // → resizes=0 copied=0 cap=1000\n        System.out.println(grow(new HashMap<Integer, Integer>(n), HashMap.class, \"table\", n));  // → resizes=1 copied=768 cap=2048\n        System.out.println(grow(HashMap.<Integer, Integer>newHashMap(n), HashMap.class, \"table\", n)); // → resizes=0 copied=0 cap=2048\n    }\n}\n~~~\n- new HashMap<>(1000)은 용량 1024·임계값 768이라 한 번 재해시됩니다. StringBuilder 용량 지정도 같은 원리.\n## 5. 캐시 친화와 개선 우선순위\n- 배열(연속 메모리)은 캐시 라인·프리페치 이점이 크고 LinkedList 같은 포인터 추적 구조는 캐시 미스가 잦습니다(컴퓨터구조 노트). 객체 헤더 축소(JEP 519 → JDK 27 기본값, JEP 534)도 밀도를 높입니다.\n| 순위 | 대상 | 예 |\n|---|---|---|\n| 1 | 설계·I/O | N+1 쿼리, 직렬 원격 호출 → 배치·병렬 |\n| 2 | 알고리즘·자료구조 | O(n²) 제거, 적절한 컬렉션·초기 용량 |\n| 3 | 할당·경합 | 박싱·임시 객체·락 범위 축소 |\n| 4 | JVM·GC | 힙 크기, GC 선택, 컨테이너 메모리 비율 |\n## 6. 실무 연결\n- 운영 병목은 JFR(상시 저오버헤드 기록)과 async-profiler(CPU·할당 플레임 그래프)로 찾고, 쿠버네티스에서는 CPU limit 스로틀링이 p99 악화의 흔한 원인(JVM 관측 주제).\n> 기술사 포인트: \"측정 → 병목 → 개선 → 재측정\" 순환과 지표(p99·처리량·할당률)를 먼저 제시하고 JMH 함정 표·개선 우선순위 표를 쓰면 튜닝 팁 나열과 구별됩니다.",
 "sum": "Java 성능은 평균이 아니라 백분위·꼬리 지연·할당률로 측정해야 하며, 마이크로벤치마크는 워밍업·데드 코드 제거·상수 접기 함정 때문에 JMH(포크·워밍업·Blackhole)로 수행합니다. 개선은 프로파일링으로 병목을 확인한 뒤 설계·I/O, 알고리즘·자료구조(초기 용량 포함), 박싱·할당·경합, JVM·GC 튜닝 순으로 진행합니다.",
 "essay": {
  "q": "Java 애플리케이션 성능 관리에 대하여 가. 성능 지표와 꼬리 지연의 의미 나. 마이크로벤치마크의 함정과 JMH를 이용한 대응 다. 코드 수준 성능 개선 기법과 개선 우선순위",
  "intro": "JIT·GC를 가진 JVM은 실행 중 성능 특성이 변하므로 올바른 측정 방법론 없이 튜닝하면 잘못된 결론에 이르기 쉽다.",
  "body": [
   "지표: 처리량·지연·자원 사용률, 백분위(p50·p99·p99.9), 팬아웃 시 꼬리 지연 확률 1−0.99^N, 리틀의 법칙, coordinated omission",
   "함정: 워밍업(JIT 단계)·데드 코드 제거·상수 접기·프로파일 오염·분산, JMH의 @State·Blackhole·@Fork·@Warmup 대응표",
   "코드 개선: 박싱·할당 감소(할당률 측정), 컬렉션 초기 용량(ArrayList 1.5배·HashMap 부하율 0.75), 캐시 친화 배열 구조, 락 경합 축소",
   "우선순위와 절차: SLO 정의 → JFR·async-profiler 프로파일링 → 설계·I/O → 알고리즘 → 할당 → JVM·GC 튜닝 → 재측정"
  ],
  "concl": "성능 개선은 추측이 아닌 측정 기반의 반복 과정이며, 코드 최적화보다 설계·I/O 병목 제거와 SLO 중심 관측 체계 구축이 먼저라는 것이 견해이다.",
  "kw": [
   "처리량",
   "백분위",
   "꼬리 지연",
   "JMH",
   "워밍업",
   "데드 코드 제거",
   "박싱",
   "초기 용량",
   "프로파일링"
  ]
 },
 "rel": [
  "jv-jit",
  "jv-gc-tuning",
  "jv-monitoring"
 ]
}
);
