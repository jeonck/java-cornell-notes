/* Java 코넬 노트 데이터 (lc1) — 생성 파일 */
window.TOPICS = window.TOPICS || [];
window.TOPICS.push(
{
 "id": "lc-platform",
 "s": "lc",
 "area": "언어 기초·타입",
 "title": "Java 플랫폼과 언어 특성",
 "kw": [
  "JDK·JRE·JVM",
  "WORA",
  "바이트코드",
  "JCP·JSR·TCK",
  "OpenJDK 배포판",
  "6개월 릴리스·LTS",
  "소스 파일 실행(JEP 330·458)",
  "Java vs C++"
 ],
 "cues": [
  [
   "JDK, JRE, JVM의 관계를 포함관계로 설명하면?",
   "JVM은 바이트코드를 실행하는 가상 머신(클래스 로더·실행 엔진·런타임 데이터 영역·GC), JRE는 JVM + 표준 클래스 라이브러리(실행 환경), JDK는 JRE + 개발 도구(javac·jar·jlink·jcmd·jfr 등)입니다. 즉 JDK ⊃ JRE ⊃ JVM. Oracle은 JDK 11부터 별도 JRE를 배포하지 않고 jlink로 앱 전용 런타임을 만드는 방식을 권장합니다."
  ],
  [
   "WORA(Write Once, Run Anywhere)를 가능하게 하는 구조와 그 한계는?",
   "① javac가 플랫폼 독립적인 바이트코드(.class)를 만들고 ② OS·CPU별 JVM이 이를 인터프리트·JIT 컴파일해 실행하며 ③ 표준 라이브러리가 OS 차이를 추상화합니다. 한계: 네이티브 코드(JNI/FFM), 파일 경로·인코딩·줄바꿈, 시간대, 컨테이너 자원 인식 같은 환경 의존은 여전히 남고, JVM 자체가 대상 플랫폼마다 필요합니다."
  ],
  [
   "Java SE 명세, JCP·JSR, OpenJDK, 배포판은 각각 무엇이며 어떤 관계인가?",
   "Java SE는 언어(JLS)·JVM(JVMS)·API 명세이고, JCP(Java Community Process)가 플랫폼 JSR로 릴리스마다 명세를 확정합니다. OpenJDK는 그 참조 구현을 만드는 오픈소스 프로젝트(개선 제안은 JEP로 관리)이며, Oracle JDK·Eclipse Temurin·Amazon Corretto·Azul Zulu·Microsoft Build of OpenJDK 등은 OpenJDK 소스로 빌드해 TCK 호환성 시험을 거친 배포판입니다. 차이는 주로 라이선스·지원 기간·패치 정책입니다."
  ],
  [
   "Java의 릴리스 주기와 LTS 정책은? (버전·주기 포함)",
   "JDK 10(2018.3)부터 6개월마다 기능 릴리스(3월·9월), JEP 322로 버전 번호를 시간 기반으로 바꿨습니다. LTS는 8·11·17·21·25이고, 17 이후 2년 주기입니다. Oracle 로드맵은 다음 LTS를 Java 29(2027년 9월 목표)로 적고 있으나 변경될 수 있다고 명시합니다. 비LTS는 다음 릴리스가 나오면 업데이트가 끝납니다."
  ],
  [
   "단일 파일 소스 실행(JEP 330)과 다중 파일 소스 실행(JEP 458)은 무엇이고 언제 쓰나?",
   "JEP 330(JDK 11)은 java Hello.java처럼 javac 없이 소스 파일 하나를 메모리에서 컴파일해 바로 실행합니다. JEP 458(JDK 22)은 같은 디렉터리의 다른 .java 파일을 필요할 때 찾아 컴파일해 여러 파일 프로그램도 빌드 도구 없이 실행합니다. 스크립트성 운영 도구, 학습, 재현 코드에 적합하고, 의존성 관리·패키징이 필요한 서비스는 Maven/Gradle을 씁니다."
  ],
  [
   "Java와 C++의 핵심 차이를 메모리·안전성·실행 모델 관점에서 3가지 이상?",
   "① 메모리: Java는 GC가 회수, C++는 RAII·스마트 포인터로 개발자가 관리 ② 안전성: Java는 배열 경계·null·형 변환을 런타임에 검사해 예외로 바꾸고 포인터 연산이 없음, C++는 정의되지 않은 동작(UB) 가능 ③ 실행: Java는 바이트코드+JIT(프로파일 기반 최적화, 워밍업 필요), C++는 AOT 네이티브 ④ 다중 상속: Java는 클래스 단일 상속+인터페이스 다중 구현."
  ]
 ],
 "notes": "## 1. 개념\n- **Java 플랫폼**: 언어(JLS) + 가상 머신(JVMS) + 표준 API를 묶은 명세와 그 구현. \"언어\"와 \"플랫폼\"을 구분해야 Kotlin·Scala가 JVM 위에서 도는 이유를 설명할 수 있습니다.\n- 설계 목표: 단순·객체지향·견고·안전·이식성(WORA)·고성능(JIT)·멀티스레드.\n## 2. 구성: JDK ⊃ JRE ⊃ JVM\n| 구분 | 구성 | 용도 |\n|---|---|---|\n| JVM | 클래스 로더, 실행 엔진(인터프리터·JIT), 런타임 데이터 영역, GC | 바이트코드 실행 |\n| JRE | JVM + 표준 클래스 라이브러리(java.base 등 모듈) | 실행 환경 |\n| JDK | JRE + javac·jar·javap·jlink·jcmd·jfr·jshell | 개발·진단 |\n- JDK 9 이후 JRE는 jlink로 필요한 모듈만 고른 런타임 이미지가 됐습니다(컨테이너 이미지 축소).\n## 3. 컴파일·실행 흐름\n~~~text\nHello.java --javac--> Hello.class (바이트코드, magic 0xCAFEBABE, major 버전)\n                          |\n          JVM: 로딩 -> 링킹(검증·준비·해석) -> 초기화\n                          |\n          실행 엔진: 인터프리터 --(핫 메서드)--> C1/C2 JIT -> 기계어\n~~~\n- major 버전은 릴리스마다 1씩 증가(8=52, 21=65, 25=69). 낮은 JVM이 높은 버전 클래스를 만나면 UnsupportedClassVersionError — 빌드·런타임 JDK가 다른 CI/CD의 흔한 장애. javac --release N은 대상 버전 API까지 맞춥니다.\n\n~~~java\nimport javax.tools.*;\nimport java.net.*;\nimport java.nio.file.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Path dir = Files.createTempDirectory(\"wora\");\n        Path src = dir.resolve(\"Hello.java\");\n        Files.writeString(src, \"public class Hello { public static void main(String[] a) { System.out.println(\\\"Hello from bytecode\\\"); } }\");\n        JavaCompiler javac = ToolProvider.getSystemJavaCompiler();   // JDK에만 있음\n        for (String rel : new String[]{\"8\", \"21\", \"25\"}) {\n            int rc = javac.run(null, null, null, \"-Xlint:-options\", \"--release\", rel, \"-d\", dir.toString(), src.toString());\n            byte[] b = Files.readAllBytes(dir.resolve(\"Hello.class\"));\n            int magic = ((b[0] & 0xff) << 24) | ((b[1] & 0xff) << 16) | ((b[2] & 0xff) << 8) | (b[3] & 0xff);\n            int major = ((b[6] & 0xff) << 8) | (b[7] & 0xff);\n            System.out.printf(\"release %s -> rc=%d magic=%X major=%d%n\", rel, rc, magic, major);\n        }\n        // release 8 -> rc=0 magic=CAFEBABE major=52\n        // release 21 -> rc=0 magic=CAFEBABE major=65\n        // release 25 -> rc=0 magic=CAFEBABE major=69\n        try (var loader = new URLClassLoader(new URL[]{dir.toUri().toURL()})) {\n            loader.loadClass(\"Hello\").getMethod(\"main\", String[].class).invoke(null, (Object) new String[0]);\n        }   // → Hello from bytecode\n    }\n}\n~~~\n## 4. 표준화 체계와 배포판\n- **JCP·JSR**: Java SE 명세는 JCP가 플랫폼 JSR로 확정, **TCK**(호환성 시험)를 통과해야 \"Java SE 호환\" 구현이라 부를 수 있습니다.\n- **OpenJDK**: 참조 구현 오픈소스 프로젝트(라이선스 GPLv2 + Classpath Exception). 기능 제안은 JEP(JDK Enhancement Proposal)로 관리.\n| 배포판 | 제공 | 라이선스·비고 |\n|---|---|---|\n| Oracle OpenJDK 빌드 | Oracle | GPLv2+CE, 해당 릴리스 6개월만 업데이트 |\n| Oracle JDK | Oracle | JDK 25는 NFTC(무료 사용 조건), 2028년 9월 이후 업데이트는 OTN 라이선스로 전환 예정. JDK 21은 2026년 10월 이후 업데이트부터 OTN |\n| Eclipse Temurin | Eclipse Adoptium | GPLv2+CE, TCK 통과 빌드 |\n| Amazon Corretto | AWS | 무료, AWS 장기 패치 |\n| Azul Zulu, MS Build of OpenJDK, Red Hat | 각 벤더 | 무료 빌드 + 상용 지원 선택 |\n- 선택 기준: 라이선스, LTS 패치 기간, 컨테이너 이미지, 분기별 보안 패치(CPU: 1·4·7·10월) 속도.\n## 5. 릴리스 주기와 LTS\n- JDK 10부터 6개월 주기(3월·9월), JEP 322 시간 기반 버전(FEATURE.INTERIM.UPDATE.PATCH).\n- LTS: 8, 11, 17, 21, 25(2025-09-16). 이후 26(2026-03-17), 27(2026-09-15)은 비LTS. Oracle 로드맵상 다음 LTS는 29(2027년 9월 목표, 변경 가능).\n- 프리뷰(preview)·인큐베이터(incubator) 기능은 --enable-preview로만 켜지고 다음 릴리스에서 바뀔 수 있어 운영 코드에 쓰지 않는 것이 원칙.\n## 6. 소스 파일 실행(JEP 330 → 458)\n- JEP 330(JDK 11) 단일 파일 실행 → JEP 458(JDK 22) 같은 디렉터리의 소스를 찾아 다중 파일 실행 → JEP 512(JDK 25) 간결한 소스 파일(상세는 모던 문법 주제).\n\n~~~java\nimport java.nio.file.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Path dir = Files.createTempDirectory(\"launcher\");\n        Files.writeString(dir.resolve(\"Greeter.java\"),\n            \"public class Greeter { static String hi(String n) { return \\\"hi, \\\" + n; } }\");\n        Files.writeString(dir.resolve(\"App.java\"),\n            \"public class App { public static void main(String[] a) { System.out.println(Greeter.hi(\\\"JEP 458\\\")); } }\");\n        String java = Path.of(System.getProperty(\"java.home\"), \"bin\", \"java\").toString();\n        Process p = new ProcessBuilder(java, \"App.java\").directory(dir.toFile()).start();\n        String out = new String(p.getInputStream().readAllBytes()).strip();\n        int rc = p.waitFor();\n        System.out.println(rc + \" \" + out);   // → 0 hi, JEP 458\n        assert rc == 0 && out.equals(\"hi, JEP 458\");\n    }\n}\n~~~\n## 7. 언어 특성과 Java vs C++\n| 항목 | Java | C++ |\n|---|---|---|\n| 실행 | 바이트코드 + JIT(프로파일 기반) | AOT 네이티브 |\n| 메모리 | GC 자동 회수 | RAII·스마트 포인터 수동 관리 |\n| 안전성 | 경계·null·캐스트 런타임 검사 → 예외 | UB 가능, 검사 선택적 |\n| 상속 | 클래스 단일 + 인터페이스 다중 | 다중 상속 |\n| 제네릭 | 타입 소거 | 템플릿(코드 생성) |\n| 연산자 오버로딩 | 없음 | 있음 |\n\n~~~java\npublic class Main {\n    public static void main(String[] args) {\n        int[] a = new int[3];\n        Object o = \"x\";\n        String n = null;\n        Runnable[] bad = { () -> a[3] = 1, () -> n.length(), () -> ((Integer) o).intValue() };\n        for (Runnable r : bad) {\n            try { r.run(); }\n            catch (RuntimeException e) { System.out.println(e.getClass().getSimpleName()); }\n        }\n        // ArrayIndexOutOfBoundsException\n        // NullPointerException\n        // ClassCastException\n    }\n}\n~~~\n- C++라면 UB(메모리 손상)일 코드를 Java는 예외로 바꿔 \"조용한 손상\"을 막습니다. 대가는 검사 비용(JIT의 경계 검사 제거로 상쇄)과 GC 오버헤드.\n## 8. 실무 연결·최신 동향\n- 쿠버네티스: JDK 10+ 컨테이너 인식(cgroup 한도), -XX:MaxRAMPercentage로 힙 비율 지정.\n- JDK 27에서 G1이 모든 환경의 기본 GC(JEP 523), Compact Object Headers 기본(JEP 534). 시작 시간은 AOT 캐시(JEP 514·515·516)로 개선 중(상세는 시작 시간 최적화 주제).\n- 플랫폼 팀: 표준 배포판·LTS 하나를 정하고 분기 CPU 패치를 베이스 이미지 파이프라인에 묶습니다.\n\n> 기술사 포인트: \"JDK⊃JRE⊃JVM 구조도 + javac→바이트코드→JIT 흐름도 + 명세(JCP)·구현(OpenJDK)·배포판 3계층\"을 그리고, LTS 전략과 라이선스를 도입 고려사항으로 묶으면 25점 답안 골격이 됩니다.",
 "sum": "Java는 언어·JVM·API 명세(JCP·JSR)와 그 참조 구현(OpenJDK)·배포판으로 이루어진 플랫폼이며, javac가 만든 바이트코드를 OS별 JVM이 인터프리터·JIT로 실행해 WORA를 실현합니다. 6개월 릴리스와 2년 주기 LTS(8·11·17·21·25) 위에서 배포판의 라이선스·패치 기간을 기준으로 표준을 정하는 것이 운영의 핵심입니다.",
 "essay": {
  "q": "Java 플랫폼에 대하여 가. JDK·JRE·JVM의 구성과 관계 나. 소스 코드의 컴파일·실행 과정과 WORA의 원리 및 한계 다. 릴리스·LTS 정책과 배포판 선택 시 고려사항을 설명하시오.",
  "intro": "Java는 바이트코드와 JVM이라는 중간 계층으로 이식성(WORA)과 안전성을 얻은 플랫폼이며, 명세(JCP)·구현(OpenJDK)·배포판의 3계층으로 진화한다.",
  "body": [
   "JDK⊃JRE⊃JVM 구조도와 각 구성요소(클래스 로더·실행 엔진·런타임 데이터 영역·GC, 표준 라이브러리, 개발 도구), JDK 9 이후 jlink 맞춤 런타임",
   "javac → .class(magic·major 버전) → 로딩·링킹·초기화 → 인터프리터·JIT 흐름, WORA 원리와 한계(네이티브·인코딩·버전 불일치 UnsupportedClassVersionError)",
   "6개월 릴리스·JEP 322 버전 체계, LTS 8·11·17·21·25와 2년 주기, 프리뷰·인큐베이터 기능의 운영 사용 금지 원칙",
   "배포판 비교(Oracle JDK NFTC·OTN, Temurin, Corretto 등)와 선택 기준: 라이선스, 패치 기간, 컨테이너 이미지, 분기별 CPU 대응"
  ],
  "concl": "조직은 LTS 하나와 TCK 통과 배포판을 표준으로 정하고, 분기 보안 패치를 베이스 이미지 파이프라인에 자동화해 이식성과 보안을 함께 확보해야 한다.",
  "kw": [
   "JDK",
   "JRE",
   "JVM",
   "바이트코드",
   "JIT",
   "WORA",
   "LTS",
   "OpenJDK",
   "TCK"
  ]
 },
 "rel": [
  "jv-jvm-arch",
  "md-java-evolution",
  "jv-classloading"
 ]
},
{
 "id": "lc-types",
 "s": "lc",
 "area": "언어 기초·타입",
 "title": "기본형·참조형과 값 전달",
 "kw": [
  "8개 기본형",
  "오토박싱·언박싱",
  "Integer 캐시(-128~127)",
  "값에 의한 전달",
  "정수 오버플로·Math.addExact",
  "IEEE 754·BigDecimal",
  "형 변환·승격"
 ],
 "cues": [
  [
   "Java의 8개 기본형과 크기는? 기본형과 참조형의 차이는?",
   "byte 1, short 2, int 4, long 8, float 4, double 8, char 2(UTF-16 코드 유닛, 부호 없음), boolean(크기는 JVM 구현 의존, 배열에서는 보통 1바이트)입니다. 기본형은 값 자체를 지역 변수·필드에 저장하고 null이 없으며, 참조형은 힙 객체를 가리키는 참조값을 저장하고 null이 가능하며 객체 헤더 등 메모리 오버헤드가 있습니다."
  ],
  [
   "Integer a=127, b=127 에서 a==b는 true인데 128이면 false인 이유는?",
   "오토박싱은 Integer.valueOf를 호출하고, valueOf는 -128~127 범위를 IntegerCache에 미리 만들어 같은 객체를 돌려주기 때문입니다. 128은 매번 새 객체라 ==(참조 비교)가 false입니다. 래퍼 비교는 equals 또는 언박싱 후 비교를 써야 하며, 캐시 상한은 -XX:AutoBoxCacheMax로 늘릴 수 있어 == 결과에 기대면 환경마다 달라집니다."
  ],
  [
   "Java는 \"참조에 의한 전달\"인가? 정확히 설명하면?",
   "Java는 항상 값에 의한 전달(pass by value)입니다. 참조형 인자는 \"참조값\"이 복사되므로, 메서드 안에서 객체 상태를 바꾸면 호출자에게 보이지만 매개변수에 새 객체를 대입해도 호출자의 변수는 바뀌지 않습니다. 그래서 Java로는 두 변수를 바꾸는 swap 메서드를 만들 수 없습니다."
  ],
  [
   "정수 오버플로는 어떻게 동작하고 어떻게 막나?",
   "정수 연산은 2의 보수로 조용히 순환(wrap-around)해 Integer.MAX_VALUE + 1 = Integer.MIN_VALUE가 되고 예외가 없습니다. Math.addExact·multiplyExact·toIntExact는 넘치면 ArithmeticException을 던지고, 큰 값은 long이나 BigInteger를 씁니다. 함정: 24*60*60*1000*1000처럼 int 리터럴끼리 곱한 뒤 long에 대입하면 이미 넘친 값이 들어갑니다(첫 항을 1000L로)."
  ],
  [
   "0.1+0.2 != 0.3인 이유와 금액 계산의 올바른 방법은?",
   "double은 IEEE 754 이진 부동소수점이라 0.1을 정확히 표현할 수 없어 0.30000000000000004가 됩니다. 금액은 BigDecimal을 문자열 생성자(new BigDecimal(\"0.1\")) 또는 valueOf로 만들고 RoundingMode를 명시하거나, 최소 단위 정수(원·센트 long)로 계산합니다. new BigDecimal(0.1)은 이진 오차까지 담고, equals는 스케일까지 비교하므로 값 비교는 compareTo를 씁니다."
  ],
  [
   "형 변환·승격 규칙에서 자주 나오는 함정 3가지?",
   "① 산술 승격: byte·short·char 연산 결과는 int라 byte b = b + 1은 컴파일 오류지만 b += 1은 암묵 캐스트가 들어가 통과 ② 축소 변환: (byte)200 = -56, (int)3.99 = 3(0 방향 버림), (int)NaN = 0, (int)1e20 = Integer.MAX_VALUE ③ 언박싱 NPE: Map<String,Integer>.get이 null이면 int 대입에서 NullPointerException. 그 밖에 Math.abs(Integer.MIN_VALUE)는 음수 그대로입니다."
  ]
 ],
 "notes": "## 1. 개념\n- Java 타입은 **기본형(primitive)** 8개와 **참조형(reference: 클래스·인터페이스·배열·enum·record)**으로 나뉩니다. 기본형은 성능, 참조형은 객체지향·제네릭을 위해 존재하며 둘 사이를 잇는 장치가 **래퍼 클래스와 오토박싱(JDK 5)**입니다.\n- 이 이원화가 Java 성능·버그의 큰 원천이라 Project Valhalla(값 클래스)가 장기적으로 해소하려 합니다.\n## 2. 기본형과 크기·범위\n| 타입 | 크기 | 범위·특징 | 래퍼 | 박싱 캐시 |\n|---|---|---|---|---|\n| byte | 1B | -128 ~ 127 | Byte | 전 범위 |\n| short | 2B | -32,768 ~ 32,767 | Short | -128~127 |\n| int | 4B | 약 ±21억(2³¹) | Integer | -128~127(상한 조정 가능) |\n| long | 8B | 약 ±9.2×10¹⁸ | Long | -128~127 |\n| float | 4B | IEEE 754 단정도, 유효숫자 약 7자리 | Float | 없음 |\n| double | 8B | IEEE 754 배정도, 유효숫자 약 15~16자리 | Double | 없음 |\n| char | 2B | 0 ~ 65,535(UTF-16 코드 유닛) | Character | 0~127 |\n| boolean | JVM 의존 | true/false | Boolean | TRUE/FALSE |\n- 지역 변수의 기본형은 스택 프레임(지역 변수 배열)에, 필드는 객체 안에 값으로 들어갑니다. Integer 하나는 헤더(12~16B) + 값 4B + 정렬로 보통 16B, 여기에 참조 4~8B가 더해집니다(상세는 객체 메모리 레이아웃 주제).\n## 3. 오토박싱과 Integer 캐시 함정\n- 박싱 = Integer.valueOf(int), 언박싱 = intValue(). valueOf는 -128~127을 캐시해 같은 객체를 돌려줍니다.\n\n~~~java\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Integer a = 127, b = 127, c = 128, d = 128;\n        System.out.println((a == b) + \" \" + (c == d));   // → true false\n        System.out.println(c.equals(d));                 // → true\n        Long l = 127L;\n        System.out.println(l.equals(127));               // → false (Integer와 Long은 equals false)\n        System.out.println(l == 127);                    // → true (언박싱 후 수치 비교)\n        Map<String, Integer> m = new HashMap<>();\n        try {\n            int n = m.get(\"없는 키\");                    // null 언박싱\n            System.out.println(n);\n        } catch (NullPointerException e) {\n            System.out.println(\"NPE: null 언박싱\");      // → NPE: null 언박싱\n        }\n        Integer x = 1000, y = x;\n        x++;                                             // 새 Integer 객체 생성(불변)\n        System.out.println(y + \" \" + x);                 // → 1000 1001\n    }\n}\n~~~\n- 실무 장애 패턴: ① 래퍼를 ==로 비교한 코드가 테스트(작은 값)에선 통과하고 운영(큰 ID)에서 실패 ② 루프 안 Long sum += i 박싱으로 객체 폭증·GC 압박 ③ 삼항 연산자 cond ? intVal : integerNull 에서 언박싱 NPE.\n## 4. 값에 의한 전달\n- Java는 **언제나 값 전달**. 참조형은 \"참조값\"이 복사됩니다.\n~~~text\n호출자: b ──┐\n            ├──> [Box v=1]   mutate(b): 같은 객체 수정 → 호출자에게 보임\n매개변수: p ─┘               reassign(p): p만 새 객체를 가리킴 → 호출자 b는 그대로\n~~~\n\n~~~java\npublic class Main {\n    static class Box { int v; Box(int v) { this.v = v; } public String toString() { return \"Box(\" + v + \")\"; } }\n    static void reassign(Box p) { p = new Box(99); }\n    static void mutate(Box p) { p.v = 42; }\n    static void inc(int n) { n++; }\n    static void swap(Box p, Box q) { Box t = p; p = q; q = t; }\n\n    public static void main(String[] args) {\n        Box b = new Box(1);\n        reassign(b); System.out.println(b);          // → Box(1)\n        mutate(b);   System.out.println(b);          // → Box(42)\n        int n = 5; inc(n); System.out.println(n);    // → 5\n        Box p = new Box(1), q = new Box(2);\n        swap(p, q); System.out.println(p + \" \" + q); // → Box(1) Box(2)\n    }\n}\n~~~\n## 5. 오버플로·부동소수점·형 변환\n\n~~~java\nimport java.math.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        int max = Integer.MAX_VALUE;\n        System.out.println(max + 1);                          // → -2147483648\n        try { Math.addExact(max, 1); }\n        catch (ArithmeticException e) { System.out.println(e.getMessage()); } // → integer overflow\n        long wrong = 24 * 60 * 60 * 1000 * 1000;              // int 곱셈 후 대입\n        long right = 24L * 60 * 60 * 1000 * 1000;\n        System.out.println(wrong + \" \" + right);              // → 500654080 86400000000\n        System.out.println(0.1 + 0.2);                        // → 0.30000000000000004\n        System.out.println(new BigDecimal(0.1));              // → 0.1000000000000000055511151231257827021181583404541015625\n        System.out.println(new BigDecimal(\"0.1\").add(new BigDecimal(\"0.2\"))); // → 0.3\n        BigDecimal x = new BigDecimal(\"2.0\"), y = new BigDecimal(\"2.00\");\n        System.out.println(x.equals(y) + \" \" + x.compareTo(y));   // → false 0\n        System.out.println((byte) 200 + \" \" + (int) 3.99 + \" \" + (int) -3.99); // → -56 3 -3\n        System.out.println((int) Double.NaN + \" \" + (int) 1e20);  // → 0 2147483647\n        byte bb = 10; bb += 300;                               // 복합 대입 = 암묵 (byte) 캐스트\n        System.out.println(bb);                                // → 54\n        char ch = 'A';\n        System.out.println((ch + 1) + \" \" + (char) (ch + 1));  // → 66 B\n    }\n}\n~~~\n- 승격 규칙: 이항 연산에서 한쪽이 double → double, float → float, long → long, 아니면 int. 그래서 byte끼리 더해도 int입니다.\n- BigDecimal은 불변·정확하지만 느리고 객체를 많이 만듭니다. 대량 금액 집계는 최소 단위 long + Math.addExact가 실무 절충입니다.\n## 6. 실무 연결·최신 동향\n- JSON 직렬화 시 long ID를 JavaScript Number(2⁵³ 정밀도)로 보내면 깨짐 → 문자열 직렬화.\n- 메트릭 카운터의 int 오버플로(예: 21억 요청 후 음수)로 대시보드가 깨지는 사례 → long·LongAdder.\n- Project Valhalla 값 클래스(JEP 401)는 \"정체성 없는 객체\"로 박싱 비용을 줄이려는 시도로, JDK 27까지의 릴리스 JEP 목록에는 없습니다.\n- 패턴의 기본형 타입(JDK 26 JEP 530 4차, JDK 27 JEP 532 5차 프리뷰)은 instanceof·switch에서 기본형 변환 안전성을 검사합니다.\n\n> 기술사 포인트: 표(8개 기본형) + 함정 3종(Integer 캐시 ==, null 언박싱, 오버플로) + \"Java는 항상 값 전달\" 그림을 넣고, 금액 계산은 BigDecimal(문자열 생성자·compareTo·RoundingMode) 또는 최소 단위 long으로 대응한다고 쓰면 됩니다.",
 "sum": "Java는 8개 기본형과 참조형으로 나뉘고 오토박싱이 둘을 잇지만, Integer 캐시(-128~127)로 인한 == 함정, null 언박싱 NPE, 박싱 비용이 생깁니다. 인자 전달은 항상 값(참조값 복사)이며, 정수는 조용히 오버플로하고 double은 IEEE 754 오차가 있어 Math.addExact·BigDecimal·최소 단위 long으로 대응합니다.",
 "essay": {
  "q": "Java의 자료형에 대하여 가. 기본형과 참조형의 차이 나. 오토박싱의 동작과 문제점(Integer 캐시 포함) 다. 값에 의한 전달과 수치 연산 함정(오버플로·부동소수점)의 대응 방안을 설명하시오.",
  "intro": "Java는 성능을 위한 기본형과 객체지향을 위한 참조형을 분리했고, 이를 잇는 오토박싱과 값 전달 규칙이 실무 버그의 주요 원천이 된다.",
  "body": [
   "기본형 8개 크기·범위 표, 저장 위치(스택 프레임·객체 필드)와 참조형의 헤더 오버헤드·null 가능성",
   "오토박싱 = valueOf, IntegerCache -128~127과 == 함정, null 언박싱 NPE, 루프 박싱으로 인한 GC 압박, remove(int)와 remove(Object) 혼동",
   "값에 의한 전달: 참조값 복사, 상태 변경은 보이고 재대입은 안 보임, swap 불가",
   "정수 오버플로(2의 보수 순환, Math.addExact, long 리터럴), IEEE 754 오차와 BigDecimal(문자열 생성자·compareTo·RoundingMode), 승격·축소 변환 규칙"
  ],
  "concl": "래퍼 비교는 equals, 금액은 BigDecimal 또는 최소 단위 long, 경계 연산은 *Exact로 표준화하고, 장기적으로 Valhalla 값 클래스가 기본형·참조형 간극을 줄일 것이다.",
  "kw": [
   "기본형",
   "참조형",
   "오토박싱",
   "Integer 캐시",
   "값에 의한 전달",
   "오버플로",
   "Math.addExact",
   "IEEE 754",
   "BigDecimal"
  ]
 },
 "rel": [
  "lc-object-contract",
  "jv-memory-layout",
  "lc-string"
 ]
},
{
 "id": "lc-string",
 "s": "lc",
 "area": "언어 기초·타입",
 "title": "String 불변성과 문자열 처리",
 "kw": [
  "String 불변성",
  "문자열 상수 풀·intern",
  "Compact Strings(JEP 254)",
  "invokedynamic 연결(JEP 280)",
  "StringBuilder vs StringBuffer",
  "텍스트 블록",
  "코드 포인트·UTF-16",
  "정규식 함정"
 ],
 "cues": [
  [
   "String을 불변(immutable)으로 설계한 이유 3가지 이상?",
   "① 보안: 파일 경로·URL·클래스 이름·권한 검사에 쓰인 문자열이 검사 후 바뀌는 TOCTOU 공격 방지 ② 해시 캐시: hashCode를 한 번 계산해 저장해 HashMap 키로 효율적이고 안전 ③ 상수 풀 공유: 같은 리터럴을 여러 곳이 공유해도 안전 ④ 스레드 안전: 동기화 없이 공유 가능. 대가는 수정할 때마다 새 객체가 생기는 것이라 반복 조립에는 StringBuilder를 씁니다."
  ],
  [
   "문자열 상수 풀과 intern()의 동작, 그리고 == 비교 결과가 갈리는 경우는?",
   "리터럴과 컴파일 타임 상수식(\"ja\"+\"va\", final 상수 연결)은 클래스 로딩 시 상수 풀(JDK 7부터 힙)에 하나만 등록돼 ==가 true입니다. new String(\"java\")나 실행 중 연결 결과는 별도 객체라 ==가 false이고, intern()은 풀에 같은 값이 있으면 그 참조를, 없으면 등록 후 반환합니다. 내용 비교는 항상 equals를 써야 합니다."
  ],
  [
   "Compact Strings(JEP 254)는 무엇이고 어떤 효과가 있나?",
   "JDK 9부터 String 내부를 char[](UTF-16, 문자당 2바이트)에서 byte[] + coder 필드로 바꿔, 모든 문자가 Latin-1이면 문자당 1바이트(LATIN1), 아니면 2바이트(UTF16)로 저장합니다. 영문 위주 문자열의 힙 사용량이 약 절반으로 줄고, 한글이 하나라도 섞이면 UTF16으로 저장됩니다. -XX:-CompactStrings로 끌 수 있습니다."
  ],
  [
   "JDK 9 이후 + 문자열 연결은 어떻게 컴파일되나(JEP 280)? 루프에서 StringBuilder가 여전히 필요한 이유는?",
   "javac가 StringBuilder.append 체인 대신 invokedynamic을 내보내고, 런타임에 StringConcatFactory.makeConcatWithConstants가 최적 연결 전략을 연결합니다. 재컴파일 없이 JDK가 전략을 개선할 수 있고 기본형 박싱도 피합니다. 그러나 루프 안 s += x는 반복마다 새 String을 만들어 O(n²) 복사가 되므로, 루프 조립은 StringBuilder 하나를 재사용해야 합니다."
  ],
  [
   "StringBuilder와 StringBuffer의 차이와 선택 기준은?",
   "둘 다 가변 문자열 버퍼지만 StringBuffer(JDK 1.0)는 모든 메서드가 synchronized라 스레드 안전 대신 락 비용이 있고, StringBuilder(JDK 5)는 동기화가 없어 빠릅니다. 문자열 조립은 거의 항상 한 스레드 안에서 끝나므로 StringBuilder가 기본이며, 여러 스레드가 하나의 버퍼에 쓰는 설계 자체를 피하는 것이 낫습니다."
  ],
  [
   "\"😀\".length()가 2인 이유와 문자 수를 올바르게 세는 방법은?",
   "String은 UTF-16 코드 유닛 단위로 길이를 세는데, BMP 밖 문자(이모지 등)는 서로게이트 쌍 2개 유닛으로 표현되기 때문입니다. 코드 포인트 수는 codePointCount 또는 codePoints().count()로 셉니다. 사용자가 보는 글자(자소 결합·이모지 ZWJ 시퀀스)는 BreakIterator로 세고, é처럼 합성·분해형이 다른 경우 java.text.Normalizer로 NFC 정규화 후 비교합니다."
  ]
 ],
 "notes": "## 1. 개념\n- String은 final 클래스이고 내부 배열을 바꾸는 공개 메서드가 없는 **불변 객체**입니다. toUpperCase·replace·substring 등은 모두 새 String을 반환합니다.\n- 불변 이유: ① 보안(검사 후 변경 차단) ② hashCode 캐시 ③ 상수 풀 공유 ④ 스레드 안전.\n## 2. 내부 구조 (JDK 9+)\n~~~text\nString 객체\n ├─ byte[] value   ← 실제 문자 데이터\n ├─ byte coder     ← 0 = LATIN1(1바이트/문자), 1 = UTF16(2바이트/문자)\n └─ int hash       ← hashCode 캐시 (0이면 아직 계산 안 함)\n~~~\n- **Compact Strings(JEP 254, JDK 9)**: 대부분 문자열이 Latin-1이라 char[]의 절반이 낭비된다는 관찰에서 출발. 한 글자라도 Latin-1 밖(한글 등)이면 전체가 UTF16.\n- **상수 풀(String Table)**: JDK 7부터 힙에 있어 GC 대상. G1의 -XX:+UseStringDeduplication은 같은 내용의 value 배열을 공유.\n\n~~~java\npublic class Main {\n    public static void main(String[] args) {\n        String a = \"java\", b = \"java\";\n        String c = new String(\"java\");\n        System.out.println((a == b) + \" \" + (a == c) + \" \" + a.equals(c)); // → true false true\n        System.out.println(a == c.intern());           // → true\n        String d = \"ja\" + \"va\";                        // 컴파일 타임 상수 접기\n        final String p = \"ja\";\n        String e = p + \"va\";                           // final 상수 → 역시 상수식\n        String q = \"ja\";\n        String f = q + \"va\";                           // 실행 중 연결 → 새 객체\n        System.out.println((a == d) + \" \" + (a == e) + \" \" + (a == f)); // → true true false\n        String s = \"abc\";\n        s.toUpperCase();                               // 결과를 버림 → s는 그대로\n        System.out.println(s);                         // → abc\n        System.out.println(\"java\".hashCode());         // → 3254818 (s[0]·31^(n-1) + ... + s[n-1])\n    }\n}\n~~~\n## 3. 인코딩·코드 포인트와 Compact Strings 관찰\n- char는 UTF-16 **코드 유닛**. BMP(U+0000~U+FFFF) 밖 문자는 서로게이트 쌍(2 char). length()는 코드 유닛 수입니다.\n- 아래는 --add-opens로 String 내부(value·coder)를 관찰합니다(운영 코드에서는 금지). 텍스트 블록(JDK 15 정식)도 봅니다.\n\n~~~java\n// Java 25 --add-opens=java.base/java.lang=ALL-UNNAMED\nimport java.lang.reflect.Field;\nimport java.nio.charset.StandardCharsets;\nimport java.text.Normalizer;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Field value = String.class.getDeclaredField(\"value\");\n        Field coder = String.class.getDeclaredField(\"coder\");\n        value.setAccessible(true); coder.setAccessible(true);\n        for (String s : new String[]{\"hello\", \"한글\", \"hi한\"}) {\n            byte[] v = (byte[]) value.get(s);\n            System.out.println(s + \" len=\" + s.length() + \" bytes=\" + v.length + \" coder=\" + coder.get(s));\n        }\n        // hello len=5 bytes=5 coder=0\n        // 한글 len=2 bytes=4 coder=1\n        // hi한 len=3 bytes=6 coder=1\n        String emoji = \"😀\";\n        System.out.println(emoji.length() + \" \" + emoji.codePointCount(0, emoji.length())\n            + \" \" + emoji.getBytes(StandardCharsets.UTF_8).length);   // → 2 1 4\n        String nfc = \"\\u00e9\", nfd = \"e\\u0301\";                         // é 합성형 / 분해형\n        System.out.println(nfc.equals(nfd) + \" \" + Normalizer.normalize(nfd, Normalizer.Form.NFC).equals(nfc)); // → false true\n        String json = \"\"\"\n            {\"lts\": 25}\n              end\"\"\";                                                  // 공통 들여쓰기 제거\n        System.out.println(json.replace(\"\\n\", \"/\"));                   // → {\"lts\": 25}/  end\n    }\n}\n~~~\n## 4. 연결 최적화와 가변 버퍼\n| 방식 | 도입 | 스레드 안전 | 특징·용도 |\n|---|---|---|---|\n| + 연결 (8 이하) | 1.0 | - | StringBuilder 체인으로 변환 |\n| + 연결 (9+) | JEP 280 | - | invokedynamic → StringConcatFactory |\n| StringBuilder | 5 | 아니오 | 루프 조립 기본, 초기 용량 지정 |\n| StringBuffer | 1.0 | 예(synchronized) | 레거시, 새 코드에서는 거의 불필요 |\n| String.format·formatted | 1.5·15 | - | 포맷 파싱 비용 → 핫 패스에서 피함 |\n- 같은 소스를 --release 8과 25로 컴파일해 클래스 파일을 비교하고, split·replaceAll 정규식 함정을 봅니다.\n\n~~~java\nimport javax.tools.*;\nimport java.nio.charset.StandardCharsets;\nimport java.nio.file.*;\nimport java.util.regex.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Path dir = Files.createTempDirectory(\"indy\");\n        Path src = dir.resolve(\"C.java\");\n        Files.writeString(src, \"public class C { static String f(String n, int age) { return n + \\\" is \\\" + age; } }\");\n        JavaCompiler javac = ToolProvider.getSystemJavaCompiler();\n        for (String rel : new String[]{\"8\", \"25\"}) {\n            javac.run(null, null, null, \"-Xlint:-options\", \"--release\", rel, \"-d\", dir.toString(), src.toString());\n            String cls = new String(Files.readAllBytes(dir.resolve(\"C.class\")), StandardCharsets.ISO_8859_1);\n            System.out.println(\"release \" + rel + \": indy=\" + cls.contains(\"makeConcatWithConstants\")\n                + \" StringBuilder=\" + cls.contains(\"java/lang/StringBuilder\"));\n        }\n        // release 8: indy=false StringBuilder=true\n        // release 25: indy=true StringBuilder=false\n\n        System.out.println(\"a.b.c\".split(\".\").length + \" \" + \"a.b.c\".split(\"\\\\.\").length); // → 0 3 (. = 아무 문자)\n        System.out.println(\"a,b,,\".split(\",\").length + \" \" + \"a,b,,\".split(\",\", -1).length); // → 2 4\n        try { \"p\".replaceAll(\"p\", \"$5\"); }                           // $5 = 그룹 참조\n        catch (IndexOutOfBoundsException e) { System.out.println(\"IOOBE\"); } // → IOOBE\n        System.out.println(\"p\".replace(\"p\", \"$5\") + \" \" + \"p\".replaceAll(\"p\", Matcher.quoteReplacement(\"$5\"))); // → $5 $5\n    }\n}\n~~~\n## 5. 정규식·문자열 성능 함정\n- split·replaceAll·matches는 호출마다 Pattern을 컴파일합니다(split 1글자 빠른 경로 예외) → 핫 패스는 static final Pattern 재사용.\n- **ReDoS**: (a+)+$ 같은 중첩 수량자는 지수적 역추적 → 소유 수량자(a++)·길이 제한으로 방어(상세는 정보보안 노트).\n- substring은 JDK 7u6부터 배열을 복사(옛 메모리 누수 해소, 대신 복사 비용).\n- 비밀번호는 char[]로 받아 사용 후 덮어씀(불변 String은 지울 수 없고 힙 덤프에 남음).\n## 6. 실무 연결·최신 동향\n- 힙 덤프 상위의 byte[]·String → G1 문자열 중복 제거, 파라미터화 로깅으로 조립 지연.\n- JDK 18부터 기본 문자셋 UTF-8(JEP 400) → 18+ 이전 시 file.encoding 차이 점검.\n- JDK 21의 문자열 템플릿(String Templates) 프리뷰는 JDK 23에서 제외됐고, 이후 재설계 여부는 공식 JEP 상태로 확인해야 합니다(확인 필요).\n\n> 기술사 포인트: \"불변 이유 4가지 + 내부 구조도(byte[]·coder·hash) + 상수 풀·intern의 == 결과표 + JEP 254·280 개선\"을 쓰고, 루프 조립은 StringBuilder, 정규식은 Pattern 재사용·ReDoS 방어로 대응한다고 정리합니다.",
 "sum": "String은 보안·해시 캐시·상수 풀 공유·스레드 안전을 위해 불변으로 설계됐고, JDK 9부터 byte[]+coder의 Compact Strings(JEP 254)와 invokedynamic 연결(JEP 280)로 메모리와 연결 성능이 개선됐습니다. 내용 비교는 equals, 루프 조립은 StringBuilder, 문자 수는 코드 포인트, 정규식은 Pattern 재사용으로 다룹니다.",
 "essay": {
  "q": "Java의 String에 대하여 가. 불변성의 설계 이유와 문자열 상수 풀 나. JDK 9 이후 내부 구조와 연결 방식의 개선(JEP 254, JEP 280) 다. 문자열 처리 시 성능·정확성 함정과 대응 방안을 설명하시오.",
  "intro": "String은 Java에서 가장 많이 생성되는 객체로, 불변 설계와 상수 풀이 보안·성능의 기반이며 JDK 9 이후 내부 표현과 연결 방식이 크게 바뀌었다.",
  "body": [
   "불변 이유(보안 TOCTOU 차단, hashCode 캐시, 상수 풀 공유, 스레드 안전)와 상수 풀·intern, 컴파일 타임 상수 접기에 따른 == 결과",
   "Compact Strings: char[] → byte[]+coder(LATIN1/UTF16), 힙 절감 효과와 한글 혼합 시 동작, G1 문자열 중복 제거",
   "JEP 280: StringBuilder 체인 → invokedynamic + StringConcatFactory, 재컴파일 없는 전략 개선, 루프 연결은 여전히 StringBuilder",
   "함정과 대응: UTF-16 코드 유닛 vs 코드 포인트(이모지), 정규화(NFC), split·replaceAll 정규식 의미, Pattern 재사용, ReDoS, 비밀번호 char[]"
  ],
  "concl": "문자열은 \"불변 값 객체\"로 다루되, 생성·연결·정규식 비용을 핫 패스에서 측정해 StringBuilder·Pattern 재사용·중복 제거로 관리하는 것이 실무 원칙이다.",
  "kw": [
   "불변",
   "상수 풀",
   "intern",
   "Compact Strings",
   "invokedynamic",
   "StringConcatFactory",
   "StringBuilder",
   "코드 포인트",
   "ReDoS"
  ]
 },
 "rel": [
  "lc-types",
  "lc-immutability",
  "md-small-features"
 ]
}
);
