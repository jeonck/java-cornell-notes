/* Java 코넬 노트 데이터 (md1) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "md-java-evolution",
 "s": "md",
 "area": "모던 언어 기능",
 "title": "Java 8→27 진화와 LTS 전략",
 "kw": [
  "6개월 릴리스(JEP 322)",
  "LTS 8·11·17·21·25",
  "프리뷰(JEP 12)",
  "인큐베이터(JEP 11)",
  "강한 캡슐화(JEP 403)",
  "Security Manager 비활성(JEP 486)",
  "jdeps·jdeprscan",
  "다음 LTS Java 29(계획)"
 ],
 "cues": [
  [
   "Java의 릴리스 모델(6개월 주기·LTS)은 언제 어떻게 바뀌었고, 왜 바꿨나?",
   "JDK 10(2018.3)부터 3월·9월 6개월마다 기능 릴리스를 내고(JEP 322 시간 기반 버전 번호), LTS는 8·11·17·21·25이며 17 이후 2년 주기입니다. 이유: ① 몇 년에 한 번 거대 릴리스를 내던 방식은 큰 기능 하나가 늦으면 전체가 밀렸고 ② \"기차 모델\"로 준비된 기능만 태워 보내면 위험이 작게 나뉘며 ③ 프리뷰로 실사용 피드백을 받은 뒤 확정할 수 있습니다."
  ],
  [
   "프리뷰·인큐베이터·실험(experimental) 기능은 각각 무엇이고 어떻게 켜나?",
   "① 프리뷰(JEP 12): 설계가 끝났지만 확정 전인 언어·VM 기능, javac/java에 --enable-preview(소스 실행 시 --source N)를 줘야 하며 그 버전 JVM에서만 실행됩니다. ② 인큐베이터(JEP 11): jdk.incubator.* 모듈의 실험적 API, --add-modules로 추가(예: Vector API). ③ 실험 기능: HotSpot 구현 기능을 -XX:+UnlockExperimentalVMOptions로 켬. 셋 다 운영 기본값으로 쓰지 않는 것이 원칙입니다."
  ],
  [
   "LTS 버전별 대표 기능을 8·11·17·21·25로 하나씩 이상 말하면?",
   "8: 람다·스트림·java.time. 11: HTTP Client(JEP 321), 단일 파일 소스 실행(330), Java EE·CORBA 제거(320). 17: sealed(409), 레코드(16에서 정식), 강한 캡슐화(403). 21: 가상 스레드(444), 레코드 패턴(440)·switch 패턴(441), Sequenced Collections(431). 25: Scoped Values(506), 모듈 import(511), 간결한 소스 파일(512), Compact Object Headers(519)."
  ],
  [
   "JDK 26(2026.3)과 JDK 27(2026.9)의 주요 JEP와 운영 영향은?",
   "JDK 26: 500 final 필드 리플렉션 변경 경고 준비, 504 Applet API 제거, 516 모든 GC에서 AOT 객체 캐싱, 517 HTTP Client HTTP/3, 522 G1 동기화 감소로 처리량 향상. JDK 27: 523 모든 환경에서 G1 기본 GC, 534 Compact Object Headers 기본값, 527 TLS 1.3 하이브리드 PQC 키 교환, 536 JFR 프로세스 내 데이터 비식별화. 작은 컨테이너에서 기본 GC와 객체 헤더 크기가 바뀌므로 메모리 산정·튜닝 플래그를 재점검해야 합니다."
  ],
  [
   "JDK 8/11에서 21/25로 올릴 때 깨지는 대표 지점과 점검 도구는?",
   "① 제거된 API: Java EE·CORBA(JDK 11), Nashorn(15), Applet(26) → 외부 의존성으로 대체 ② 강한 캡슐화(JEP 396·403): JDK 내부 private 접근이 InaccessibleObjectException → --add-opens 임시 처방 후 라이브러리 업그레이드 ③ Security Manager(JEP 486, JDK 24): 켤 수 없음 ④ sun.misc.Unsafe 메모리 메서드 경고(JEP 498). 도구: jdeps --jdk-internals, jdeprscan, javac --release, 단계적 CI 매트릭스."
  ],
  [
   "운영 조직의 Java 버전 선택 기준과 다음 LTS 전망은?",
   "기준: ① 운영은 LTS(현재 25, 보수적이면 21) ② 프레임워크·에이전트(APM)·빌드 도구의 지원 버전 ③ 배포판 지원 기간·라이선스(Oracle 로드맵상 25 Premier는 2030.9까지) ④ 컨테이너·GC 기능 필요성. Oracle 로드맵은 LTS를 2년마다 낼 계획이며 다음 LTS를 Java 29(2027.9)로 적되 \"변경될 수 있다\"고 명시합니다. 비LTS는 다음 릴리스가 나오면 업데이트가 끝나므로 빠른 추종 역량이 있을 때만 씁니다."
  ]
 ],
 "notes": "## 1. 개념: 기차 모델과 LTS\n- **6개월 릴리스**: JDK 10(2018.3)부터 매년 3월·9월 기능 릴리스. 버전 번호는 JEP 322로 시간 기반(FEATURE.INTERIM.UPDATE.PATCH)이 됐습니다. 준비된 JEP만 다음 열차에 태우므로 기능 하나가 늦어도 릴리스가 밀리지 않습니다.\n- **LTS(Long-Term Support)**: 8·11·17·21·25. 17부터 2년 주기. LTS는 \"특별한 빌드\"가 아니라 벤더가 오래 패치해 주기로 한 릴리스라는 뜻이며, 지원 기간은 배포판(Oracle·Temurin·Corretto 등)마다 다릅니다(상세는 Java 플랫폼 노트).\n## 2. 기능 성숙 단계\n| 단계 | 근거 | 켜는 방법 | 성격 |\n|---|---|---|---|\n| 프리뷰 | JEP 12 | --enable-preview (+ 소스 실행 시 --source N) | 언어·VM 기능, 확정 전, 같은 버전 JVM만 |\n| 인큐베이터 | JEP 11 | --add-modules jdk.incubator.xxx | 실험 API(예: Vector API 12차, JDK 27) |\n| 실험(experimental) | HotSpot | -XX:+UnlockExperimentalVMOptions | 구현 기능(예: JFR CPU-time 프로파일링, JDK 25) |\n| 폐기 예고 | @Deprecated(forRemoval=true) | 컴파일 경고 | 다음 릴리스들에서 제거 가능 |\n- 프리뷰는 보통 1~2회 후 확정되지만 구조적 동시성(JDK 27에서 7차)처럼 오래 걸리기도 합니다.\n## 3. LTS별 핵심 기능\n| LTS | 언어 | 플랫폼·런타임 |\n|---|---|---|\n| 8 (2014) | 람다·스트림·default 메서드·Optional | java.time, Metaspace |\n| 11 (2018) | 람다 매개변수 var(323) | HTTP Client(321), 소스 실행(330), JFR 공개(328), Java EE·CORBA 제거(320) |\n| 17 (2021) | sealed(409), 레코드·instanceof 패턴(16 정식), 텍스트 블록, switch 식 | 강한 캡슐화(403), Security Manager 폐기 예고(411) |\n| 21 (2023) | 레코드 패턴(440), switch 패턴(441) | 가상 스레드(444), Sequenced Collections(431), 세대별 ZGC(439) |\n| 25 (2025) | 모듈 import(511), 간결한 소스 파일(512), 유연한 생성자 본문(513) | Scoped Values(506), Compact Object Headers(519), AOT(514·515), 세대별 Shenandoah(521), KDF API(510) |\n- JDK 22~24 사이: FFM API(454), 이름 없는 변수(456), Stream Gatherers(485), Class-File API(484), 가상 스레드 synchronized 고정 해소(491), Security Manager 영구 비활성(486).\n## 4. 최근 비LTS: JDK 26·27\n- **JDK 26 (2026-03-17)**: 500 final을 진짜 final로(리플렉션 변경 경고), 504 Applet API 제거, 516 모든 GC에서 AOT 객체 캐싱, 517 HTTP Client HTTP/3, 522 G1 처리량 개선, 524 PEM(2차 프리뷰), 525 구조적 동시성(6차), 526 Lazy Constants(2차), 529 Vector API(11차 인큐베이터), 530 기본형 패턴(4차).\n- **JDK 27 (2026-09-15)**: 523 모든 환경에서 G1 기본, 527 TLS 1.3 하이브리드 PQC 키 교환, 531 Lazy Constants(3차), 532 기본형 패턴(5차), 533 구조적 동시성(7차), 534 Compact Object Headers 기본값, 536 JFR 데이터 비식별화, 537 Vector API(12차), 538 PEM(3차).\n- **다음 LTS**: Oracle 지원 로드맵은 \"2년마다 LTS\"를 계획하고 다음 LTS를 Java 29(2027.9)로 적되 지정·일정이 바뀔 수 있다고 명시합니다.\n\n~~~java\nimport java.util.*;\n\npublic class Main {\n    static final Set<Integer> LTS = Set.of(8, 11, 17, 21, 25);\n\n    public static void main(String[] args) {\n        Runtime.Version cur = Runtime.version();  // JEP 223·322 버전 API\n        System.out.println(\"feature=\" + cur.feature() + \" LTS=\" + LTS.contains(cur.feature())); // → feature=25 LTS=true\n        System.out.println(\"java.class.version=\" + System.getProperty(\"java.class.version\"));  // → java.class.version=69.0\n        List<Runtime.Version> vs = new ArrayList<>();\n        for (String s : new String[]{\"21.0.13+11\", \"17.0.9\", \"25.0.1+8\", \"11\", \"25\"}) vs.add(Runtime.Version.parse(s));\n        Collections.sort(vs);  // 숫자 단위 비교(문자열 비교 아님)\n        System.out.println(vs);  // → [11, 17.0.9, 21.0.13+11, 25, 25.0.1+8]\n        StringBuilder sb = new StringBuilder();\n        for (int f : new int[]{8, 11, 17, 21, 25, 27}) sb.append(f).append(\"→\").append(f + 44).append(' ');\n        System.out.println(sb.toString().strip());  // → 8→52 11→55 17→61 21→65 25→69 27→71\n        int next = 25;\n        while (next <= cur.feature()) next += 4;  // 2년 = 릴리스 4번\n        System.out.println(\"다음 LTS(계획)=\" + next);  // → 다음 LTS(계획)=29\n    }\n}\n~~~\n- 클래스 파일 major = 기능 버전 + 44. 빌드 JDK가 런타임보다 높으면 UnsupportedClassVersionError → javac --release로 대상 버전을 고정합니다.\n## 5. 마이그레이션 고려사항\n\n~~~java\nimport java.lang.reflect.*;\n\npublic class Main {\n    @SuppressWarnings(\"removal\")\n    public static void main(String[] args) throws Exception {\n        System.out.println(\"SM=\" + System.getSecurityManager());  // → SM=null\n        try {\n            System.setSecurityManager(new SecurityManager());  // JEP 486(JDK 24): 영구 비활성\n        } catch (UnsupportedOperationException e) {\n            System.out.println(\"setSecurityManager → UOE\");  // → setSecurityManager → UOE\n        }\n        Field f = String.class.getDeclaredField(\"value\");\n        try {\n            f.setAccessible(true);  // JEP 403(JDK 17): 내부 캡슐화\n        } catch (InaccessibleObjectException e) {\n            System.out.println(\"setAccessible → 차단\");  // → setAccessible → 차단\n        }\n        try {\n            Class.forName(\"javax.xml.bind.JAXBContext\");  // JEP 320(JDK 11): Java EE 제거\n        } catch (ClassNotFoundException e) {\n            System.out.println(\"JAXB 없음 → 외부 의존성 필요\");  // → JAXB 없음 → 외부 의존성 필요\n        }\n        System.out.println(ModuleLayer.boot().findModule(\"jdk.unsupported\").isPresent()); // → true (sun.misc.Unsafe 위치)\n    }\n}\n~~~\n- JDK 21에서도 setSecurityManager는 기본값(JDK 18부터 disallow)에서 같은 예외지만, 21은 -Djava.security.manager=allow로 되살릴 수 있고 24부터는 그 길도 없습니다.\n- 점검 순서: ① jdeps --jdk-internals로 내부 API 사용 탐지 ② jdeprscan으로 제거 예정 API ③ --add-opens는 임시 처방으로만 ④ 라이브러리(바이트코드 조작·Mock·직렬화) 최신화 ⑤ CI에서 현재·목표 JDK 매트릭스 빌드.\n## 6. 실무 연결·최신 동향\n- **버전 선택**: 운영은 LTS, 프레임워크·APM 에이전트 지원표가 실제 상한입니다. 비LTS는 6개월 내 다음 버전으로 옮길 자동화가 있을 때만.\n- **컨테이너**: JDK 27(JEP 523)부터 CPU·메모리가 작은 환경에서도 G1이 기본이고(이전엔 Serial 선택), JEP 534로 객체 헤더가 작아집니다. 사이드카·배치 Pod의 힙 산정과 GC 로그 기준선을 업그레이드 때 다시 잡으세요.\n- 업그레이드는 \"한 번에 크게\"보다 LTS→LTS를 정례 작업으로 만드는 것이 장애 위험이 작습니다.\n\n> 기술사 포인트: \"6개월 기차 모델 + 2년 LTS + 프리뷰 성숙 단계\"를 구조로 제시하고, LTS 표 → 최신 JEP → 마이그레이션 위험(캡슐화·SM·제거 API)과 점검 도구 → 조직 버전 정책(견해) 순으로 쓰면 논리가 섭니다.",
 "sum": "Java는 JDK 10부터 6개월 기차 모델과 2년 주기 LTS(8·11·17·21·25)로 진화하며, 프리뷰·인큐베이터·실험 단계로 기능을 검증한 뒤 확정합니다. 업그레이드의 핵심 위험은 제거 API, 강한 캡슐화, Security Manager 비활성 같은 호환성 단절이며 jdeps·jdeprscan·--release와 CI 매트릭스로 관리합니다. 다음 LTS는 Oracle 로드맵상 Java 29(2027.9, 변경 가능)입니다.",
 "essay": {
  "q": "Java의 릴리스 정책과 버전 전략에 대하여 가. 6개월 릴리스와 LTS 제도 및 기능 성숙 단계(프리뷰·인큐베이터) 나. LTS별(11·17·21·25) 핵심 변화 다. 구 버전(8/11)에서 최신 LTS로의 마이그레이션 고려사항과 조직의 버전 선택 전략",
  "intro": "JDK 10부터 도입된 시간 기반 6개월 릴리스와 2년 주기 LTS는 혁신 속도와 운영 안정성을 분리하는 장치이다.",
  "body": [
   "6개월 기차 모델(JEP 322), LTS 지정과 벤더별 지원 기간, 프리뷰(JEP 12)·인큐베이터(JEP 11)·실험 기능의 켜는 방법과 목적",
   "LTS 비교표: 11(HTTP Client·Java EE 제거), 17(sealed·레코드·강한 캡슐화), 21(가상 스레드·패턴 매칭), 25(Scoped Values·간결한 소스·Compact Object Headers), 최근 26·27 JEP",
   "마이그레이션 위험: 제거 API(320·Applet 504), 강한 캡슐화(403), Security Manager 비활성(486), Unsafe 경고(498), 기본 GC 변화(523)와 점검 도구 jdeps·jdeprscan·--release",
   "버전 선택 기준: LTS 우선, 프레임워크·APM 지원표, 배포판 지원·라이선스, 컨테이너 기능, CI 매트릭스와 정례 업그레이드"
  ],
  "concl": "LTS→LTS 정례 업그레이드를 플랫폼 팀의 표준 작업으로 만들고, 다음 LTS(Java 29 계획)에 대비해 비LTS로 미리 호환성을 검증하는 이중 트랙이 바람직하다.",
  "kw": [
   "6개월",
   "LTS",
   "JEP 322",
   "프리뷰",
   "인큐베이터",
   "강한 캡슐화",
   "Security Manager",
   "jdeps",
   "--release"
  ]
 },
 "rel": [
  "lc-platform",
  "md-modules",
  "md-small-features"
 ]
},
{
 "id": "md-records",
 "s": "md",
 "area": "모던 언어 기능",
 "title": "레코드(record)와 데이터 지향 프로그래밍",
 "kw": [
  "record(JEP 395)",
  "정규·압축 생성자",
  "자동 생성 멤버",
  "얕은 불변성",
  "방어적 복사",
  "레코드 직렬화",
  "로컬 레코드",
  "데이터 지향 프로그래밍"
 ],
 "cues": [
  [
   "레코드(record)의 정의와 컴파일러가 자동 생성하는 멤버는?",
   "레코드는 \"데이터를 투명하게 운반하는 불변 집합체\"로, JDK 16(JEP 395)에서 정식화됐습니다. 헤더 record P(int x, int y)만 쓰면 ① private final 필드 ② 같은 이름의 접근자 x()·y() ③ 정규(canonical) 생성자 ④ 모든 컴포넌트 기반 equals·hashCode ⑤ P[x=1, y=2] 형식 toString이 생깁니다. 클래스는 암묵적으로 final이고 java.lang.Record를 상속하므로 다른 클래스를 상속할 수 없습니다(인터페이스 구현은 가능)."
  ],
  [
   "압축(compact) 생성자는 무엇이며 검증·정규화에 왜 적합한가?",
   "매개변수 목록을 생략한 정규 생성자 형태 Range { ... }로, 본문 실행 뒤 매개변수 값이 필드에 자동 대입됩니다. 그래서 ① 불변식 검증(lo > hi면 예외) ② 매개변수 재대입으로 정규화·방어적 복사(members = List.copyOf(members))만 쓰면 됩니다. 필드에 직접 대입할 수는 없습니다. 보조 생성자는 반드시 this(...)로 정규 생성자에 위임해야 하므로 모든 생성 경로가 검증을 통과합니다."
  ],
  [
   "레코드가 \"얕은(shallow) 불변\"이라는 말의 뜻과 대응 방법은?",
   "필드 참조는 final이지만 참조 대상(List, 배열, Date)이 가변이면 외부에서 내용이 바뀔 수 있습니다. 대응: ① 압축 생성자에서 List.copyOf·Map.copyOf로 불변 복사 ② 배열은 clone하고 접근자를 재정의해 복사본 반환 ③ 가능하면 컴포넌트도 레코드·불변 타입으로. 배열 컴포넌트는 equals가 참조 비교라 값이 같아도 false가 되는 함정도 있습니다."
  ],
  [
   "레코드 직렬화가 일반 Serializable 클래스보다 안전한 이유는?",
   "일반 클래스는 역직렬화 때 생성자를 건너뛰고 필드를 직접 채우므로 조작된 바이트 스트림이 불변식을 우회할 수 있습니다(readObject 방어 코드 필요). 레코드는 스트림에서 컴포넌트 값을 읽은 뒤 반드시 정규 생성자를 호출해 객체를 만들므로 검증이 다시 실행되고, writeObject·readObject 같은 커스터마이징을 무시해 공격 표면이 작습니다. 다만 신뢰할 수 없는 입력의 역직렬화 자체는 여전히 직렬화 필터로 막아야 합니다."
  ],
  [
   "레코드 vs 일반 클래스 vs Lombok @Value/@Data의 차이는?",
   "레코드는 언어 기능이라 리플렉션(isRecord·getRecordComponents)·직렬화·패턴 매칭(레코드 패턴)이 그 의미를 이해하지만, 상속 불가·필드 은닉 불가·접근자 이름 고정(getX 아님) 제약이 있습니다. 일반 클래스는 캡슐화·상속·가변 상태 모두 가능하나 보일러플레이트가 많습니다. Lombok은 애너테이션 처리로 코드를 생성해 유연(@Builder·getX 관례)하지만 컴파일러 내부 API에 의존하고 언어가 의미를 알지 못합니다. JPA 엔티티처럼 가변·프록시가 필요한 곳엔 레코드가 맞지 않습니다."
  ],
  [
   "데이터 지향 프로그래밍(DOP)의 원칙과 Java에서의 구현 수단은?",
   "원칙: ① 데이터는 불변이고 투명하게 모델링 ② 합 타입·곱 타입으로 데이터 모양을 정확히 표현 ③ 불가능한 상태를 표현할 수 없게 생성 시 검증 ④ 동작은 데이터와 분리해 패턴 매칭으로 처리. Java 수단은 record(곱 타입), sealed(합 타입), switch 패턴 매칭과 레코드 패턴(분해)이며, 객체지향(캡슐화된 행위)과 대립이 아니라 경계(DTO·메시지·이벤트)에 적용하는 보완 관계입니다."
  ]
 ],
 "notes": "## 1. 개념\n- **레코드**: JDK 14·15 프리뷰를 거쳐 JDK 16(JEP 395) 정식. \"상태 = 공개 API\"인 투명한 데이터 운반체. 목표는 보일러플레이트 제거보다 **\"이 타입은 데이터 그 자체\"라는 의미를 언어에 새기는 것**입니다.\n- 제약: 암묵적 final, java.lang.Record 상속(extends 불가), 인스턴스 필드 추가 불가.\n## 2. 구성과 원리\n- record Range(int lo, int hi)는 개념적으로 final class Range extends java.lang.Record가 되며 ① private final 필드 lo·hi ② 접근자 lo()·hi() ③ 정규 생성자 ④ equals·hashCode·toString이 생깁니다.\n- equals·hashCode·toString은 생성된 코드가 아니라 invokedynamic으로 java.lang.runtime.ObjectMethods에 연결됩니다.\n- 클래스 파일의 Record 속성(컴포넌트 이름·타입)을 리플렉션 getRecordComponents()와 직렬화가 씁니다.\n\n~~~java\nimport java.util.*;\nimport java.lang.reflect.*;\n\npublic class Main {\n    record Range(int lo, int hi) {\n        Range {  // 압축 생성자: 끝에서 필드 자동 대입\n            if (lo > hi) throw new IllegalArgumentException(\"lo > hi: \" + lo + \" > \" + hi);\n        }\n        Range(int point) { this(point, point); }  // 보조 생성자는 정규 생성자에 위임\n        int length() { return hi - lo; }\n    }\n    record Team(String name, List<String> members) {\n        Team { members = List.copyOf(members); }  // 방어적 복사 + 불변 리스트\n    }\n    record Bad(int[] data) {}  // 배열: equals가 참조 비교\n\n    public static void main(String[] args) {\n        Range r = new Range(1, 5);\n        System.out.println(r + \" len=\" + r.length());  // → Range[lo=1, hi=5] len=4\n        System.out.println(r.equals(new Range(1, 5)) + \" \" + new Range(3));  // → true Range[lo=3, hi=3]\n        assert r.hashCode() == new Range(1, 5).hashCode();\n        try { new Range(5, 1); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); } // → lo > hi: 5 > 1\n\n        List<String> src = new ArrayList<>(List.of(\"kim\", \"lee\"));\n        Team t = new Team(\"sre\", src);\n        src.add(\"park\");  // 원본을 바꿔도\n        System.out.println(t.members());  // → [kim, lee]\n        try { t.members().add(\"x\"); } catch (UnsupportedOperationException e) { System.out.println(\"members 수정 불가\"); } // → members 수정 불가\n\n        System.out.println(new Bad(new int[]{1}).equals(new Bad(new int[]{1}))); // → false\n\n        String comps = Arrays.stream(Range.class.getRecordComponents()).map(RecordComponent::getName).toList().toString();\n        System.out.println(Range.class.isRecord() + \" \" + comps);  // → true [lo, hi]\n        System.out.println(Modifier.isFinal(Range.class.getModifiers()) + \" \" + Range.class.getSuperclass().getName()); // → true java.lang.Record\n    }\n}\n~~~\n## 3. 레코드 직렬화: 정규 생성자를 반드시 통과\n- 일반 Serializable 클래스는 역직렬화 때 생성자를 건너뛰지만, 레코드는 스트림 값으로 **정규 생성자를 호출**해 검증이 다시 돕니다. 아래는 스트림의 금액 바이트를 음수로 조작한 공격 재현입니다.\n\n~~~java\nimport java.io.*;\n\npublic class Main {\n    static int recordCtor = 0, classCtor = 0;\n    record Money(long amount, String cur) implements Serializable {\n        Money { recordCtor++; if (amount < 0) throw new IllegalArgumentException(\"음수 금액\"); }\n    }\n    static final class MoneyClass implements Serializable {\n        final long amount; final String cur;\n        MoneyClass(long amount, String cur) {\n            classCtor++;\n            if (amount < 0) throw new IllegalArgumentException(\"음수 금액\");\n            this.amount = amount; this.cur = cur;\n        }\n    }\n    static byte[] ser(Object o) throws IOException {\n        ByteArrayOutputStream bos = new ByteArrayOutputStream();\n        try (ObjectOutputStream out = new ObjectOutputStream(bos)) { out.writeObject(o); }\n        return bos.toByteArray();\n    }\n    static Object de(byte[] b) throws Exception {\n        try (ObjectInputStream in = new ObjectInputStream(new ByteArrayInputStream(b))) { return in.readObject(); }\n    }\n    static byte[] tamper(byte[] b) {  // 스트림 속 long 123456789 → -123456789\n        var buf = java.nio.ByteBuffer.wrap(b.clone());\n        for (int i = 0; i + 8 <= b.length; i++)\n            if (buf.getLong(i) == 123456789L) return buf.putLong(i, -123456789L).array();\n        throw new AssertionError(\"not found\");\n    }\n    public static void main(String[] args) throws Exception {\n        byte[] rb = ser(new Money(123456789L, \"KRW\")), cb = ser(new MoneyClass(123456789L, \"KRW\"));\n        recordCtor = 0; classCtor = 0;\n        System.out.println(de(rb) + \" recordCtor=\" + recordCtor);  // → Money[amount=123456789, cur=KRW] recordCtor=1\n        System.out.println(((MoneyClass) de(cb)).amount + \" classCtor=\" + classCtor); // → 123456789 classCtor=0\n        try { de(tamper(rb)); }\n        catch (InvalidObjectException e) { System.out.println(\"레코드: 거부 (\" + e.getMessage() + \")\"); } // → 레코드: 거부 (음수 금액)\n        System.out.println(\"클래스: 우회 \" + ((MoneyClass) de(tamper(cb))).amount);  // → 클래스: 우회 -123456789\n    }\n}\n~~~\n## 4. 비교표\n| 항목 | record | 일반 클래스 | Lombok @Value |\n|---|---|---|---|\n| 정체 | 언어 기능(JLS) | 언어 기본 | 애너테이션 처리기 코드 생성 |\n| 상속 | 불가(final, Record 상속) | 자유 | final 생성 |\n| 접근자 | x() | 자유 | getX() |\n| 역직렬화 | 정규 생성자 경유 | 생성자 우회 | 일반 클래스와 같음 |\n| 패턴 매칭 분해 | 레코드 패턴 지원 | 불가 | 불가 |\n| 적합 | DTO·이벤트·값·복합 키 | 행위·가변 상태 | 레코드 이전 코드, 빌더 |\n## 5. 데이터 지향 프로그래밍(DOP)과 로컬 레코드\n- 원칙: ① 데이터는 불변·투명 ② 합(sealed)·곱(record) 타입으로 모양을 정확히 ③ 불가능한 상태는 생성 시 차단 ④ 동작은 패턴 매칭으로.\n- **로컬 레코드**(메서드 안 선언, 암묵적 static): 스트림 중간 결과에 Map.Entry·Object[] 대신 이름 있는 타입(record Line(String region, long total))을 붙여 가독성과 타입 안전성을 얻습니다.\n- 불변 갱신은 수동 \"wither\" 메서드(withQty(int q) → 새 레코드)로 합니다.\n## 6. 실무 연결·한계\n- REST DTO·Kafka 이벤트·설정 바인딩·복합 맵 키에 적합, JPA 엔티티(가변·프록시)엔 부적합.\n- 컴포넌트 추가는 생성자 시그니처를 바꿔 호환성을 깹니다.\n- with 식으로 일부만 바꾼 복사본을 만드는 파생 레코드 생성(JEP 468)은 2024년 후보 JEP로 공개됐지만 JDK 27까지 포함되지 않았습니다.\n\n> 기술사 포인트: \"보일러플레이트 축소\"에서 멈추지 말고 ① 투명성(상태=API) ② 생성자 단일 관문(압축 생성자·역직렬화) ③ 얕은 불변성 대응 ④ sealed·패턴과 결합한 데이터 지향 설계까지 연결해야 고득점입니다.",
 "sum": "레코드(JEP 395)는 상태가 곧 API인 불변 데이터 운반체로, 필드·접근자·정규 생성자·equals/hashCode/toString을 자동 생성하고 final이며 Record를 상속합니다. 압축 생성자가 모든 생성 경로(역직렬화 포함)의 단일 검증 관문이 되지만 불변성은 얕으므로 방어적 복사가 필요합니다. sealed·패턴 매칭과 결합해 데이터 지향 프로그래밍의 곱 타입 역할을 합니다.",
 "essay": {
  "q": "Java 레코드(record)에 대하여 가. 등장 배경과 자동 생성 멤버 나. 압축 생성자를 이용한 불변식 검증과 얕은 불변성 문제의 대응 다. 레코드 직렬화의 안전성과 데이터 지향 프로그래밍에서의 활용",
  "intro": "레코드는 데이터 운반 클래스의 보일러플레이트와 equals/hashCode 오류를 없애고, \"이 타입은 데이터 자체\"라는 의미를 언어 수준에서 표현하기 위해 도입되었다.",
  "body": [
   "정의와 제약(final·Record 상속·인스턴스 필드 불가), 자동 생성 멤버와 invokedynamic ObjectMethods, Record 속성과 리플렉션",
   "압축 생성자 검증·정규화, 보조 생성자의 위임 강제, 얕은 불변성(가변 컬렉션·배열)과 List.copyOf·clone 방어적 복사",
   "역직렬화가 정규 생성자를 경유해 조작된 스트림을 거부하는 원리, 일반 클래스·Lombok과 비교표",
   "데이터 지향 프로그래밍 원칙(불변·합/곱 타입·불가능 상태 차단·패턴 매칭), 로컬 레코드, DTO·이벤트 적용과 JPA 엔티티 부적합"
  ],
  "concl": "레코드는 시스템 경계의 데이터(DTO·메시지·이벤트)에 기본값으로 쓰고, 행위와 가변 상태가 핵심인 도메인 객체에는 일반 클래스를 쓰는 역할 분담이 바람직하다.",
  "kw": [
   "JEP 395",
   "정규 생성자",
   "압축 생성자",
   "얕은 불변",
   "방어적 복사",
   "직렬화",
   "java.lang.Record",
   "데이터 지향",
   "로컬 레코드"
  ]
 },
 "rel": [
  "md-sealed-pattern",
  "lc-immutability",
  "lc-object-contract"
 ]
},
{
 "id": "md-sealed-pattern",
 "s": "md",
 "area": "모던 언어 기능",
 "title": "sealed 클래스와 패턴 매칭",
 "kw": [
  "sealed·permits(JEP 409)",
  "대수적 데이터 타입",
  "instanceof 패턴(JEP 394)",
  "switch 패턴 매칭(JEP 441)",
  "완전성 검사",
  "레코드 패턴(JEP 440)",
  "가드 when",
  "이름 없는 변수 _(JEP 456)"
 ],
 "cues": [
  [
   "sealed 클래스(JEP 409)의 정의, 규칙, 도입 목적은?",
   "sealed class/interface는 permits로 직접 하위 타입을 명시해 상속을 제한합니다(JDK 17 정식). 규칙: ① 허용된 하위 타입은 final·sealed·non-sealed 중 하나를 선언 ② 같은 모듈(이름 없는 모듈이면 같은 패키지)에 있어야 함 ③ 같은 파일이면 permits 생략 가능. 목적: 접근 제어와 별개로 \"이 계층은 이것뿐\"이라는 도메인 지식을 타입에 새겨, 컴파일러가 switch의 완전성(exhaustiveness)을 검사하게 하는 것입니다."
  ],
  [
   "대수적 데이터 타입(합 타입·곱 타입)과 Java의 대응은?",
   "곱 타입(product)은 여러 값을 동시에 가진 타입(가능한 값 수 = 각 값 수의 곱)으로 record가 대응하고, 합 타입(sum)은 여러 형태 중 정확히 하나인 타입(값 수 = 합)으로 sealed 인터페이스+permits가 대응합니다. 예: sealed interface Shape permits Circle, Rect와 record Circle(double r). 이 조합으로 불가능한 상태를 표현할 수 없게 모델링하고, 패턴 매칭으로 분해합니다."
  ],
  [
   "switch 패턴 매칭(JEP 441)의 완전성 검사란 무엇이고 왜 default를 쓰지 않는 편이 좋은가?",
   "switch 식·패턴 switch는 모든 가능한 값을 다뤄야 컴파일됩니다. sealed 계층의 모든 허용 타입을 case로 다루면 default 없이도 완전합니다. default를 빼 두면 나중에 permits에 새 타입이 추가될 때 해당 switch들이 컴파일 오류로 드러나 누락을 막지만, default가 있으면 조용히 흡수됩니다. 컴파일 후 계층이 바뀐 경우를 위해 컴파일러는 MatchException을 던지는 숨은 분기를 넣습니다."
  ],
  [
   "레코드 패턴(JEP 440)과 중첩 분해, 가드(when), 이름 없는 변수 _(JEP 456)를 예와 함께?",
   "레코드 패턴 case Rect(double w, double h)는 타입 검사와 접근자 호출을 한 번에 하고, Line(Point(var x1, _), Point(var x2, _))처럼 중첩 분해가 됩니다(JDK 21 정식). when 가드는 case Rect(var w, var h) when w == h처럼 패턴 성공 뒤 추가 조건을 겁니다. _(JDK 22 정식)는 쓰지 않는 컴포넌트·변수를 이름 없이 무시해 의도를 드러냅니다. case 순서는 지배(dominance) 규칙에 따라 구체적인 것이 먼저여야 합니다."
  ],
  [
   "패턴 매칭 switch와 방문자(Visitor) 패턴을 비교하면?",
   "방문자는 이중 디스패치로 \"타입 집합 고정, 연산 추가 쉬움\"을 얻지만 accept/visit 보일러플레이트, 타입 계층 침투, 중첩 구조 매칭의 어려움이 있습니다. sealed+패턴 switch는 연산이 함수 하나이고 중첩 패턴·가드로 구조 기반 규칙을 직접 쓰며 완전성을 컴파일러가 보장합니다. 단 새 타입 추가 시 모든 switch를 고쳐야 하는 것은 같습니다(표현 문제). 계층이 열려 있거나 연산을 타입별로 캡슐화해야 하면 다형성 메서드가 여전히 낫습니다."
  ],
  [
   "기본형 패턴(Primitive Types in Patterns)의 내용과 현재 상태는?",
   "instanceof와 switch에서 int·long·double·boolean 등 기본형 타입 패턴을 허용하는 프리뷰 기능입니다. 핵심은 \"정확한(손실 없는) 변환\"만 매칭된다는 점으로, 1000 instanceof byte는 false, 16_777_217 instanceof float은 false, 1000.0f instanceof int n은 true입니다. switch 선택자로 long·float·double·boolean도 가능해집니다. JDK 25는 3차 프리뷰(JEP 507), JDK 26은 4차(JEP 530), JDK 27은 5차 프리뷰(JEP 532)로 아직 정식이 아닙니다."
  ]
 ],
 "notes": "## 1. 개념\n- **sealed(JEP 409, JDK 17)**: permits로 직접 하위 타입을 닫는 상속 제한. 하위 타입은 final·sealed·non-sealed 중 하나를 선언하고 같은 모듈(이름 없는 모듈이면 같은 패키지)에 둡니다.\n- **패턴 매칭**(검사·형 변환·분해를 한 구문으로, **완전성은 컴파일러가 검사**): instanceof 타입 패턴(JEP 394, JDK 16) → switch 패턴(JEP 441, JDK 21) + 레코드 패턴(JEP 440, JDK 21) → 이름 없는 변수·패턴 _(JEP 456, JDK 22) → 기본형 패턴(프리뷰: JDK 25 JEP 507, 26 JEP 530, 27 JEP 532).\n## 2. 대수적 데이터 타입(ADT)\n| 구분 | 의미 | 값의 수 | Java 대응 |\n|---|---|---|---|\n| 곱 타입 | A이고 B (동시에 보유) | A × B | record Rect(double w, double h) |\n| 합 타입 | A 또는 B (정확히 하나) | A + B | sealed interface Shape permits Circle, Rect |\n\n~~~java\nimport java.util.*;\n\npublic class Main {\n    sealed interface Shape permits Circle, Rect {}\n    record Circle(double r) implements Shape {}\n    record Rect(double w, double h) implements Shape {}\n\n    static double area(Shape s) {\n        return switch (s) {  // default 없음 → 완전성 검사\n            case Circle c -> Math.PI * c.r() * c.r();  // 타입 패턴\n            case Rect(double w, double h) when w <= 0 -> 0;  // 레코드 패턴 + 가드\n            case Rect(double w, double h) -> w * h;  // 레코드 패턴(분해)\n        };\n    }\n    static String describe(Object o) {\n        return switch (o) {\n            case null -> \"null\";  // null도 case로\n            case Integer i when i > 100 -> \"큰 정수\";  // 구체적인 case가 먼저(지배 규칙)\n            case Integer i -> \"정수 \" + i;\n            default -> \"기타\";\n        };\n    }\n    public static void main(String[] args) {\n        System.out.printf(\"%.2f %.2f %.2f%n\", area(new Circle(1)), area(new Rect(2, 3)), area(new Rect(-1, 4))); // → 3.14 6.00 0.00\n        System.out.println(describe(null) + \", \" + describe(500) + \", \" + describe(7) + \", \" + describe(\"x\")); // → null, 큰 정수, 정수 7, 기타\n        System.out.println(Shape.class.isSealed() + \" \" +\n            Arrays.stream(Shape.class.getPermittedSubclasses()).map(Class::getSimpleName).toList()); // → true [Circle, Rect]\n    }\n}\n~~~\n## 3. 동작 원리와 규칙\n- **완전성**: 모든 허용 타입을 다루면 default 불필요. 별도 컴파일로 계층이 바뀔 때를 대비해 MatchException 분기가 숨어 있습니다.\n- **지배(dominance)**: 앞 case가 뒤 case를 포함하면 컴파일 오류(Integer i 뒤의 Integer i when ...).\n- **null**: case null이 없으면 NPE. 구현은 invokedynamic SwitchBootstraps.typeSwitch.\n## 4. 방문자 패턴과 비교\n\n~~~java\npublic class Main {\n    sealed interface Expr permits Num, Add, Neg { <R> R accept(Visitor<R> v); }\n    record Num(int v) implements Expr { public <R> R accept(Visitor<R> v) { return v.num(this); } }\n    record Add(Expr l, Expr r) implements Expr { public <R> R accept(Visitor<R> v) { return v.add(this); } }\n    record Neg(Expr e) implements Expr { public <R> R accept(Visitor<R> v) { return v.neg(this); } }\n\n    interface Visitor<R> { R num(Num n); R add(Add a); R neg(Neg n); }\n    static final class Eval implements Visitor<Integer> {  // 방문자: 연산 = 클래스 하나\n        public Integer num(Num n) { return n.v(); }\n        public Integer add(Add a) { return a.l().accept(this) + a.r().accept(this); }\n        public Integer neg(Neg n) { return -n.e().accept(this); }\n    }\n    static int eval(Expr e) {  // 패턴 매칭: 연산 = 함수 하나\n        return switch (e) {\n            case Num n -> n.v();\n            case Add(var l, var r) -> eval(l) + eval(r);\n            case Neg(var x) -> -eval(x);\n        };\n    }\n    static Expr simplify(Expr e) {  // 중첩 패턴 + _ = 재작성 규칙\n        return switch (e) {\n            case Neg(Neg(var x)) -> simplify(x);\n            case Add(Num(int a), Num(int b)) -> new Num(a + b);\n            case Add(var l, var r) -> new Add(simplify(l), simplify(r));\n            case Neg(var x) -> new Neg(simplify(x));\n            case Num _ -> e;\n        };\n    }\n    public static void main(String[] args) {\n        Expr e = new Add(new Neg(new Neg(new Num(7))), new Add(new Num(2), new Num(3)));\n        System.out.println(eval(e) + \" \" + e.accept(new Eval()));  // → 12 12\n        Expr s = simplify(e);\n        System.out.println(s);  // → Add[l=Num[v=7], r=Num[v=5]]\n        assert eval(s) == eval(e);  // 재작성은 의미 보존\n    }\n}\n~~~\n| 관점 | 방문자 패턴 | sealed + 패턴 switch | 다형성 메서드 |\n|---|---|---|---|\n| 연산 추가 | 쉬움(방문자 클래스 1개) | 쉬움(함수 1개) | 어려움(모든 타입 수정) |\n| 타입 추가 | 모든 방문자 수정 | 모든 switch 수정(컴파일러가 알려 줌) | 쉬움 |\n| 중첩 구조 매칭 | 어려움 | 중첩 패턴·가드로 직접 | 어려움 |\n| 보일러플레이트 | accept/visit 많음 | 적음 | 적음 |\n## 5. 기본형 패턴(프리뷰)\n- 기본형 패턴은 **손실 없는 변환일 때만** 매칭합니다. JDK 25(3차, JEP 507)로 실행하며 JDK 27도 5차 프리뷰(JEP 532)라 운영 코드엔 쓰지 않습니다.\n\n~~~java\n// Java 25 --enable-preview\npublic class Main {\n    static String fit(int i) {\n        return switch (i) {\n            case byte b -> \"byte \" + b;  // byte로 정확히 변환될 때만\n            case short s -> \"short \" + s;\n            case int x -> \"int \" + x;  // 무조건 패턴 → default 불필요\n        };\n    }\n    public static void main(String[] args) {\n        System.out.println(fit(100) + \", \" + fit(1000) + \", \" + fit(100_000)); // → byte 100, short 1000, int 100000\n        int big = 16_777_217;  // 2^24+1: float로 표현 불가\n        System.out.println((big instanceof float) + \" \" + (big instanceof double)); // → false true\n        float f = 1000.0f;\n        if (f instanceof int n) System.out.println(\"정확 변환 \" + n);  // → 정확 변환 1000\n        boolean on = true;\n        System.out.println(switch (on) { case true -> \"ON\"; case false -> \"OFF\"; }); // → ON (default 없이 완전)\n    }\n}\n~~~\n## 6. 실무 연결·한계\n- 주문 상태, 결제 결과(Success·Declined·Error), AST를 sealed로 두면 새 상태의 처리 누락이 컴파일 오류로 드러납니다.\n- 공개 API를 sealed로 하면 하위 타입 추가가 사용자 switch를 깨는 소스 비호환이 됩니다. 확장점은 non-sealed로.\n\n> 기술사 포인트: \"sealed(합 타입) + record(곱 타입) + 패턴 switch(분해·완전성)\"의 삼각 구조를 그리고, 방문자 패턴과 표로 비교한 뒤 표현 문제(타입 추가 vs 연산 추가) 관점의 선택 기준을 견해로 제시하세요.",
 "sum": "sealed(JEP 409)는 permits로 하위 타입을 닫아 합 타입을, record는 곱 타입을 표현하며, switch 패턴 매칭(JEP 441)과 레코드 패턴(JEP 440)이 이를 분해하고 컴파일러가 완전성을 검사합니다. 가드 when, 이름 없는 변수 _(JEP 456), 지배 규칙이 패턴을 정교하게 만들고, 기본형 패턴은 JDK 27에서 5차 프리뷰(JEP 532)입니다. 방문자 패턴의 보일러플레이트를 줄이지만 타입 추가 시 수정 범위라는 표현 문제는 남습니다.",
 "essay": {
  "q": "sealed 클래스와 패턴 매칭에 대하여 가. sealed 클래스의 개념·규칙과 대수적 데이터 타입 나. switch 패턴 매칭·레코드 패턴·가드의 동작과 완전성 검사 다. 방문자 패턴과의 비교 및 적용 시 고려사항",
  "intro": "Java는 sealed·record·패턴 매칭을 단계적으로 도입해 대수적 데이터 타입과 구조 분해를 언어 차원에서 지원하게 되었다.",
  "body": [
   "sealed·permits와 final/sealed/non-sealed 규칙, 같은 모듈·패키지 제약, 합 타입(sealed)·곱 타입(record) 모델링",
   "instanceof 패턴(394)→switch 패턴(441)·레코드 패턴(440)→_(456) 계보, 중첩 분해, when 가드, 지배 규칙, case null, MatchException과 완전성 검사",
   "방문자 패턴(이중 디스패치·accept/visit) vs 패턴 switch vs 다형성 메서드 비교표, 표현 문제 관점의 선택 기준",
   "적용: 상태 머신·결제 결과·AST·이벤트, 공개 API sealed화의 호환성 위험, 기본형 패턴(JEP 507·530·532) 프리뷰 상태"
  ],
  "concl": "닫힌 도메인(상태·결과·메시지)은 sealed+패턴으로 컴파일 타임 안전성을 얻고, 확장이 열린 계층은 다형성을 유지하는 선택적 적용이 바람직하다.",
  "kw": [
   "sealed",
   "permits",
   "합 타입",
   "곱 타입",
   "완전성",
   "레코드 패턴",
   "when",
   "방문자 패턴",
   "JEP 441"
  ]
 },
 "rel": [
  "md-records",
  "md-behavioral",
  "md-small-features"
 ]
}
);
