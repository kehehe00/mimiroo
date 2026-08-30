-- 최강수학미래수 ERP MVP
-- 아래 학생/보호자 정보는 모두 시연용 가상 데이터입니다.

create table if not exists public.students (
  id text primary key,
  name text not null,
  school text not null,
  grade text not null,
  phone text not null,
  guardian text not null,
  teacher text not null,
  class_name text not null,
  class_time text not null,
  attendance text not null default '미입력',
  attendance_rate integer not null default 100,
  homework text not null default '확인필요',
  payment text not null default '완납',
  overdue_amount integer not null default 0,
  report text not null default '초안',
  last_record text not null default '방금 등록',
  note text not null default '신규 등록 학생입니다.',
  created_at timestamptz not null default now()
);

alter table public.students enable row level security;

drop policy if exists "demo students read" on public.students;
drop policy if exists "demo students insert" on public.students;
drop policy if exists "demo students update" on public.students;

create policy "demo students read"
on public.students for select
to anon
using (true);

create policy "demo students insert"
on public.students for insert
to anon
with check (true);

create policy "demo students update"
on public.students for update
to anon
using (true)
with check (true);

grant select, insert, update on public.students to anon;

insert into public.students
  (id, name, school, grade, phone, guardian, teacher, class_name, class_time, attendance, attendance_rate, homework, payment, overdue_amount, report, last_record, note)
values
  ('S001','김도윤','미래중학교','중1','010-0000-1001','김가온(모)','김현우 강사','중1 개념반','월·수 16:00','출석',96,'완료','완납',0,'작성완료','오늘 14:38','방정식 활용 이해도가 안정적이며 풀이 과정을 잘 설명함.'),
  ('S002','이서연','가온중학교','중1','010-0000-1002','이한결(부)','김현우 강사','중1 개념반','월·수 16:00','지각',91,'확인필요','완납',0,'검토필요','오늘 13:52','계산 실수는 줄었으나 지각 후 집중 회복에 시간이 필요함.'),
  ('S003','박민준','한빛초등학교','초6','010-0000-1003','박다온(모)','이수진 강사','초6 심화반','화·목 15:00','출석',98,'완료','미납',320000,'초안','어제 18:20','비와 비율 심화문제 풀이 속도가 향상됨.'),
  ('S004','최지우','새봄초등학교','초6','010-0000-1004','최윤슬(부)','이수진 강사','초6 심화반','화·목 15:00','출석',94,'미제출','완납',0,'검토필요','어제 17:45','분수 나눗셈 복습 과제가 미제출 상태임.'),
  ('S005','정예준','푸른중학교','중2','010-0000-1005','정하람(모)','김현우 강사','중2 내신반','월·수·금 18:30','출석',97,'완료','완납',0,'작성완료','어제 16:10','연립방정식 단원평가 92점, 이전 대비 8점 상승.'),
  ('S006','한서아','솔빛중학교','중2','010-0000-1006','한보민(부)','김현우 강사','중2 내신반','월·수·금 18:30','결석',88,'확인필요','일부납',120000,'초안','오늘 12:30','감기 결석. 다음 수업 전 보강자료 전달 예정.'),
  ('S007','윤하준','미래중학교','중3','010-0000-1007','윤로운(모)','이수진 강사','중3 실전반','화·목 19:00','미입력',93,'완료','완납',0,'검토필요','8월 29일','이차함수 그래프 해석은 양호하며 서술형 보완 필요.'),
  ('S008','서유나','가온중학교','중3','010-0000-1008','서이든(부)','이수진 강사','중3 실전반','화·목 19:00','미입력',95,'미제출','완납',0,'초안','8월 29일','기출 3회차 오답노트 제출 확인 필요.'),
  ('S009','강민서','한빛초등학교','초5','010-0000-1009','강지안(모)','김현우 강사','초5 기본반','월·수 14:30','출석',99,'완료','완납',0,'작성완료','8월 28일','약수와 배수 개념을 정확히 구분함.'),
  ('S010','임도현','새봄초등학교','초5','010-0000-1010','임시온(부)','김현우 강사','초5 기본반','월·수 14:30','지각',90,'확인필요','미납',280000,'검토필요','8월 28일','도형 단원에서 문제 조건을 끝까지 읽는 습관 지도 중.'),
  ('S011','조하은','푸른중학교','중1','010-0000-1011','조채원(모)','이수진 강사','중1 심화반','화·목 17:00','출석',96,'완료','완납',0,'작성완료','8월 28일','정수와 유리수 심화 유형 정답률 90%.'),
  ('S012','신우진','솔빛중학교','중1','010-0000-1012','신도담(부)','이수진 강사','중1 심화반','화·목 17:00','출석',92,'완료','완납',0,'초안','8월 27일','문자와 식 단원에서 풀이식 정리가 좋아짐.'),
  ('S013','오지민','미래중학교','중2','010-0000-1013','오은재(모)','김현우 강사','중2 내신반','월·수·금 18:30','출석',97,'완료','완납',0,'작성완료','8월 27일','일차함수 활용 문제를 스스로 검산하는 습관이 좋음.'),
  ('S014','장서준','가온중학교','중2','010-0000-1014','장유건(부)','김현우 강사','중2 내신반','월·수·금 18:30','결석',86,'미제출','미납',300000,'검토필요','8월 27일','무단 결석 1회. 보호자 상담 일정 조율 중.'),
  ('S015','백수아','한빛초등학교','초6','010-0000-1015','백소담(모)','이수진 강사','초6 심화반','화·목 15:00','출석',98,'완료','완납',0,'작성완료','8월 26일','원기둥의 부피 응용문제를 정확히 해결함.'),
  ('S016','남시우','새봄초등학교','초6','010-0000-1016','남재이(부)','이수진 강사','초6 심화반','화·목 15:00','출석',93,'확인필요','완납',0,'초안','8월 26일','비례식 계산은 좋으나 단위 표기를 자주 누락함.'),
  ('S017','문예린','푸른중학교','중3','010-0000-1017','문다인(모)','이수진 강사','중3 실전반','화·목 19:00','미입력',95,'완료','완납',0,'검토필요','8월 25일','모의고사 88점. 고난도 함수 문항 보완 중.'),
  ('S018','송재윤','솔빛중학교','중3','010-0000-1018','송이안(부)','이수진 강사','중3 실전반','화·목 19:00','미입력',89,'미제출','완납',0,'초안','8월 25일','시험 시간 배분 연습과 오답 정리 필요.'),
  ('S019','권나연','미래중학교','중1','010-0000-1019','권해온(모)','김현우 강사','중1 개념반','월·수 16:00','출석',97,'완료','완납',0,'작성완료','8월 24일','기본 개념 복습이 꾸준하며 질문이 구체적임.'),
  ('S020','홍준서','가온중학교','중1','010-0000-1020','홍태오(부)','김현우 강사','중1 개념반','월·수 16:00','출석',94,'확인필요','완납',0,'검토필요','8월 24일','괄호가 있는 식의 계산에서 부호 실수 점검 필요.')
on conflict (id) do update set
  name = excluded.name,
  school = excluded.school,
  grade = excluded.grade,
  phone = excluded.phone,
  guardian = excluded.guardian,
  teacher = excluded.teacher,
  class_name = excluded.class_name,
  class_time = excluded.class_time,
  attendance = excluded.attendance,
  attendance_rate = excluded.attendance_rate,
  homework = excluded.homework,
  payment = excluded.payment,
  overdue_amount = excluded.overdue_amount,
  report = excluded.report,
  last_record = excluded.last_record,
  note = excluded.note;
