'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BookOpenCheck,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  ClipboardCheck,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Plus,
  Search,
  Sigma,
  UserRound,
  Users,
  WalletCards,
  X,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

type Section = 'dashboard' | 'students' | 'attendance' | 'learning' | 'payments' | 'reports';
type AttendanceStatus = '출석' | '지각' | '결석' | '미입력';
type PaymentStatus = '완납' | '미납' | '일부납';
type HomeworkStatus = '완료' | '미제출' | '확인필요';
type ReportStatus = '작성완료' | '검토필요' | '초안';

type Student = {
  id: string;
  name: string;
  school: string;
  grade: string;
  phone: string;
  guardian: string;
  teacher: '김현우 강사' | '이수진 강사';
  className: string;
  classTime: string;
  attendance: AttendanceStatus;
  attendanceRate: number;
  homework: HomeworkStatus;
  payment: PaymentStatus;
  overdueAmount: number;
  report: ReportStatus;
  lastRecord: string;
  note: string;
};

type StudentRow = {
  id: string;
  name: string;
  school: string;
  grade: string;
  phone: string;
  guardian: string;
  teacher: Student['teacher'];
  class_name: string;
  class_time: string;
  attendance: AttendanceStatus;
  attendance_rate: number;
  homework: HomeworkStatus;
  payment: PaymentStatus;
  overdue_amount: number;
  report: ReportStatus;
  last_record: string;
  note: string;
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const hasCloudDatabase = Boolean(supabaseUrl && supabaseKey);

function fromRow(row: StudentRow): Student {
  return {
    id: row.id,
    name: row.name,
    school: row.school,
    grade: row.grade,
    phone: row.phone,
    guardian: row.guardian,
    teacher: row.teacher,
    className: row.class_name,
    classTime: row.class_time,
    attendance: row.attendance,
    attendanceRate: row.attendance_rate,
    homework: row.homework,
    payment: row.payment,
    overdueAmount: row.overdue_amount,
    report: row.report,
    lastRecord: row.last_record,
    note: row.note,
  };
}

function toRow(student: Student): StudentRow {
  return {
    id: student.id,
    name: student.name,
    school: student.school,
    grade: student.grade,
    phone: student.phone,
    guardian: student.guardian,
    teacher: student.teacher,
    class_name: student.className,
    class_time: student.classTime,
    attendance: student.attendance,
    attendance_rate: student.attendanceRate,
    homework: student.homework,
    payment: student.payment,
    overdue_amount: student.overdueAmount,
    report: student.report,
    last_record: student.lastRecord,
    note: student.note,
  };
}

async function supabaseRequest(path: string, init?: RequestInit) {
  if (!supabaseUrl || !supabaseKey) throw new Error('Supabase is not configured.');
  const response = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
      ...init?.headers,
    },
  });
  if (!response.ok) throw new Error(`Supabase request failed: ${response.status}`);
  return response;
}

const seedStudents: Student[] = [
  { id: 'S001', name: '김도윤', school: '미래중학교', grade: '중1', phone: '010-0000-1001', guardian: '김가온(모)', teacher: '김현우 강사', className: '중1 개념반', classTime: '월·수 16:00', attendance: '출석', attendanceRate: 96, homework: '완료', payment: '완납', overdueAmount: 0, report: '작성완료', lastRecord: '오늘 14:38', note: '방정식 활용 이해도가 안정적이며 풀이 과정을 잘 설명함.' },
  { id: 'S002', name: '이서연', school: '가온중학교', grade: '중1', phone: '010-0000-1002', guardian: '이한결(부)', teacher: '김현우 강사', className: '중1 개념반', classTime: '월·수 16:00', attendance: '지각', attendanceRate: 91, homework: '확인필요', payment: '완납', overdueAmount: 0, report: '검토필요', lastRecord: '오늘 13:52', note: '계산 실수는 줄었으나 지각 후 집중 회복에 시간이 필요함.' },
  { id: 'S003', name: '박민준', school: '한빛초등학교', grade: '초6', phone: '010-0000-1003', guardian: '박다온(모)', teacher: '이수진 강사', className: '초6 심화반', classTime: '화·목 15:00', attendance: '출석', attendanceRate: 98, homework: '완료', payment: '미납', overdueAmount: 320000, report: '초안', lastRecord: '어제 18:20', note: '비와 비율 심화문제 풀이 속도가 향상됨.' },
  { id: 'S004', name: '최지우', school: '새봄초등학교', grade: '초6', phone: '010-0000-1004', guardian: '최윤슬(부)', teacher: '이수진 강사', className: '초6 심화반', classTime: '화·목 15:00', attendance: '출석', attendanceRate: 94, homework: '미제출', payment: '완납', overdueAmount: 0, report: '검토필요', lastRecord: '어제 17:45', note: '분수 나눗셈 복습 과제가 미제출 상태임.' },
  { id: 'S005', name: '정예준', school: '푸른중학교', grade: '중2', phone: '010-0000-1005', guardian: '정하람(모)', teacher: '김현우 강사', className: '중2 내신반', classTime: '월·수·금 18:30', attendance: '출석', attendanceRate: 97, homework: '완료', payment: '완납', overdueAmount: 0, report: '작성완료', lastRecord: '어제 16:10', note: '연립방정식 단원평가 92점, 이전 대비 8점 상승.' },
  { id: 'S006', name: '한서아', school: '솔빛중학교', grade: '중2', phone: '010-0000-1006', guardian: '한보민(부)', teacher: '김현우 강사', className: '중2 내신반', classTime: '월·수·금 18:30', attendance: '결석', attendanceRate: 88, homework: '확인필요', payment: '일부납', overdueAmount: 120000, report: '초안', lastRecord: '오늘 12:30', note: '감기 결석. 다음 수업 전 보강자료 전달 예정.' },
  { id: 'S007', name: '윤하준', school: '미래중학교', grade: '중3', phone: '010-0000-1007', guardian: '윤로운(모)', teacher: '이수진 강사', className: '중3 실전반', classTime: '화·목 19:00', attendance: '미입력', attendanceRate: 93, homework: '완료', payment: '완납', overdueAmount: 0, report: '검토필요', lastRecord: '8월 29일', note: '이차함수 그래프 해석은 양호하며 서술형 보완 필요.' },
  { id: 'S008', name: '서유나', school: '가온중학교', grade: '중3', phone: '010-0000-1008', guardian: '서이든(부)', teacher: '이수진 강사', className: '중3 실전반', classTime: '화·목 19:00', attendance: '미입력', attendanceRate: 95, homework: '미제출', payment: '완납', overdueAmount: 0, report: '초안', lastRecord: '8월 29일', note: '기출 3회차 오답노트 제출 확인 필요.' },
  { id: 'S009', name: '강민서', school: '한빛초등학교', grade: '초5', phone: '010-0000-1009', guardian: '강지안(모)', teacher: '김현우 강사', className: '초5 기본반', classTime: '월·수 14:30', attendance: '출석', attendanceRate: 99, homework: '완료', payment: '완납', overdueAmount: 0, report: '작성완료', lastRecord: '8월 28일', note: '약수와 배수 개념을 정확히 구분함.' },
  { id: 'S010', name: '임도현', school: '새봄초등학교', grade: '초5', phone: '010-0000-1010', guardian: '임시온(부)', teacher: '김현우 강사', className: '초5 기본반', classTime: '월·수 14:30', attendance: '지각', attendanceRate: 90, homework: '확인필요', payment: '미납', overdueAmount: 280000, report: '검토필요', lastRecord: '8월 28일', note: '도형 단원에서 문제 조건을 끝까지 읽는 습관 지도 중.' },
  { id: 'S011', name: '조하은', school: '푸른중학교', grade: '중1', phone: '010-0000-1011', guardian: '조채원(모)', teacher: '이수진 강사', className: '중1 심화반', classTime: '화·목 17:00', attendance: '출석', attendanceRate: 96, homework: '완료', payment: '완납', overdueAmount: 0, report: '작성완료', lastRecord: '8월 28일', note: '정수와 유리수 심화 유형 정답률 90%.' },
  { id: 'S012', name: '신우진', school: '솔빛중학교', grade: '중1', phone: '010-0000-1012', guardian: '신도담(부)', teacher: '이수진 강사', className: '중1 심화반', classTime: '화·목 17:00', attendance: '출석', attendanceRate: 92, homework: '완료', payment: '완납', overdueAmount: 0, report: '초안', lastRecord: '8월 27일', note: '문자와 식 단원에서 풀이식 정리가 좋아짐.' },
  { id: 'S013', name: '오지민', school: '미래중학교', grade: '중2', phone: '010-0000-1013', guardian: '오은재(모)', teacher: '김현우 강사', className: '중2 내신반', classTime: '월·수·금 18:30', attendance: '출석', attendanceRate: 97, homework: '완료', payment: '완납', overdueAmount: 0, report: '작성완료', lastRecord: '8월 27일', note: '일차함수 활용 문제를 스스로 검산하는 습관이 좋음.' },
  { id: 'S014', name: '장서준', school: '가온중학교', grade: '중2', phone: '010-0000-1014', guardian: '장유건(부)', teacher: '김현우 강사', className: '중2 내신반', classTime: '월·수·금 18:30', attendance: '결석', attendanceRate: 86, homework: '미제출', payment: '미납', overdueAmount: 300000, report: '검토필요', lastRecord: '8월 27일', note: '무단 결석 1회. 보호자 상담 일정 조율 중.' },
  { id: 'S015', name: '백수아', school: '한빛초등학교', grade: '초6', phone: '010-0000-1015', guardian: '백소담(모)', teacher: '이수진 강사', className: '초6 심화반', classTime: '화·목 15:00', attendance: '출석', attendanceRate: 98, homework: '완료', payment: '완납', overdueAmount: 0, report: '작성완료', lastRecord: '8월 26일', note: '원기둥의 부피 응용문제를 정확히 해결함.' },
  { id: 'S016', name: '남시우', school: '새봄초등학교', grade: '초6', phone: '010-0000-1016', guardian: '남재이(부)', teacher: '이수진 강사', className: '초6 심화반', classTime: '화·목 15:00', attendance: '출석', attendanceRate: 93, homework: '확인필요', payment: '완납', overdueAmount: 0, report: '초안', lastRecord: '8월 26일', note: '비례식 계산은 좋으나 단위 표기를 자주 누락함.' },
  { id: 'S017', name: '문예린', school: '푸른중학교', grade: '중3', phone: '010-0000-1017', guardian: '문다인(모)', teacher: '이수진 강사', className: '중3 실전반', classTime: '화·목 19:00', attendance: '미입력', attendanceRate: 95, homework: '완료', payment: '완납', overdueAmount: 0, report: '검토필요', lastRecord: '8월 25일', note: '모의고사 88점. 고난도 함수 문항 보완 중.' },
  { id: 'S018', name: '송재윤', school: '솔빛중학교', grade: '중3', phone: '010-0000-1018', guardian: '송이안(부)', teacher: '이수진 강사', className: '중3 실전반', classTime: '화·목 19:00', attendance: '미입력', attendanceRate: 89, homework: '미제출', payment: '완납', overdueAmount: 0, report: '초안', lastRecord: '8월 25일', note: '시험 시간 배분 연습과 오답 정리 필요.' },
  { id: 'S019', name: '권나연', school: '미래중학교', grade: '중1', phone: '010-0000-1019', guardian: '권해온(모)', teacher: '김현우 강사', className: '중1 개념반', classTime: '월·수 16:00', attendance: '출석', attendanceRate: 97, homework: '완료', payment: '완납', overdueAmount: 0, report: '작성완료', lastRecord: '8월 24일', note: '기본 개념 복습이 꾸준하며 질문이 구체적임.' },
  { id: 'S020', name: '홍준서', school: '가온중학교', grade: '중1', phone: '010-0000-1020', guardian: '홍태오(부)', teacher: '김현우 강사', className: '중1 개념반', classTime: '월·수 16:00', attendance: '출석', attendanceRate: 94, homework: '확인필요', payment: '완납', overdueAmount: 0, report: '검토필요', lastRecord: '8월 24일', note: '괄호가 있는 식의 계산에서 부호 실수 점검 필요.' },
];

const navItems = [
  { id: 'dashboard' as const, label: '대시보드', icon: LayoutDashboard },
  { id: 'students' as const, label: '학생 명단', icon: Users },
  { id: 'attendance' as const, label: '출결 관리', icon: ClipboardCheck },
  { id: 'learning' as const, label: '학습 기록', icon: BookOpenCheck },
  { id: 'payments' as const, label: '수납·미납', icon: WalletCards },
  { id: 'reports' as const, label: '월간보고서', icon: FileText },
];

const gradeOptions = ['전체 학년', '초5', '초6', '중1', '중2', '중3'];

function formatCurrency(value: number) {
  return new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW', maximumFractionDigits: 0 }).format(value);
}

function attendanceBadge(status: AttendanceStatus) {
  if (status === '출석') return <Badge className="bg-emerald-50 text-emerald-700">출석</Badge>;
  if (status === '지각') return <Badge className="bg-amber-50 text-amber-700">지각</Badge>;
  if (status === '결석') return <Badge variant="destructive">결석</Badge>;
  return <Badge variant="outline">미입력</Badge>;
}

function paymentBadge(status: PaymentStatus) {
  if (status === '완납') return <Badge className="bg-emerald-50 text-emerald-700">완납</Badge>;
  if (status === '일부납') return <Badge className="bg-amber-50 text-amber-700">일부납</Badge>;
  return <Badge variant="destructive">미납</Badge>;
}

function reportBadge(status: ReportStatus) {
  if (status === '작성완료') return <Badge className="bg-emerald-50 text-emerald-700">작성완료</Badge>;
  if (status === '검토필요') return <Badge className="bg-amber-50 text-amber-700">검토필요</Badge>;
  return <Badge variant="outline">초안</Badge>;
}

export default function Home() {
  const [section, setSection] = useState<Section>('students');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [students, setStudents] = useState<Student[]>(seedStudents);
  const [storageReady, setStorageReady] = useState(false);
  const [cloudStatus, setCloudStatus] = useState<'connecting' | 'connected' | 'local'>('connecting');
  const [search, setSearch] = useState('');
  const [grade, setGrade] = useState('전체 학년');
  const [teacher, setTeacher] = useState('전체 강사');
  const [selected, setSelected] = useState<Student | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadStudents() {
      if (hasCloudDatabase) {
        try {
          const response = await supabaseRequest('students?select=*&order=id.asc', {
            headers: { Prefer: 'return=representation' },
          });
          const rows = await response.json() as StudentRow[];
          if (active && rows.length > 0) {
            setStudents(rows.map(fromRow));
            setCloudStatus('connected');
            setStorageReady(true);
            return;
          }
        } catch {
          if (active) setCloudStatus('local');
        }
      } else if (active) {
        setCloudStatus('local');
      }

      const saved = window.localStorage.getItem('academy-erp-students');
      if (saved && active) {
        try { setStudents(JSON.parse(saved) as Student[]); }
        catch { window.localStorage.removeItem('academy-erp-students'); }
      }
      if (active) setStorageReady(true);
    }
    void loadStudents();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (storageReady) window.localStorage.setItem('academy-erp-students', JSON.stringify(students));
  }, [students, storageReady]);

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return students.filter((student) => {
      const matchesSearch = !query || student.name.toLowerCase().includes(query) || student.school.toLowerCase().includes(query) || student.phone.includes(query);
      const matchesGrade = grade === '전체 학년' || student.grade === grade;
      const matchesTeacher = teacher === '전체 강사' || student.teacher === teacher;
      return matchesSearch && matchesGrade && matchesTeacher;
    });
  }, [students, search, grade, teacher]);

  const overdueStudents = students.filter((student) => student.overdueAmount > 0);
  const attendancePending = students.filter((student) => student.attendance === '미입력');
  const reportPending = students.filter((student) => student.report !== '작성완료');

  function changeSection(nextSection: Section) { setSection(nextSection); setMobileMenu(false); }

  function updateAttendance(studentId: string, status: AttendanceStatus) {
    setStudents((current) => current.map((student) => student.id === studentId ? { ...student, attendance: status } : student));
    setSelected((current) => current?.id === studentId ? { ...current, attendance: status } : current);
    if (hasCloudDatabase) {
      void supabaseRequest(`students?id=eq.${encodeURIComponent(studentId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ attendance: status, last_record: '방금 수정' }),
      }).then(() => setCloudStatus('connected')).catch(() => setCloudStatus('local'));
    }
  }

  function addStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const newStudent: Student = {
      id: `S${Date.now().toString().slice(-8)}`,
      name: String(form.get('name') || '새 학생'),
      school: String(form.get('school') || '미입력'),
      grade: String(form.get('grade') || '중1'),
      phone: String(form.get('phone') || '010-0000-0000'),
      guardian: String(form.get('guardian') || '보호자'),
      teacher: String(form.get('teacher') || '김현우 강사') as Student['teacher'],
      className: String(form.get('className') || '반 미배정'),
      classTime: '시간표 미배정', attendance: '미입력', attendanceRate: 100,
      homework: '확인필요', payment: '완납', overdueAmount: 0, report: '초안', lastRecord: '방금 등록', note: '신규 등록 학생입니다.',
    };
    setStudents((current) => [...current, newStudent]);
    if (hasCloudDatabase) {
      void supabaseRequest('students', {
        method: 'POST',
        body: JSON.stringify(toRow(newStudent)),
      }).then(() => setCloudStatus('connected')).catch(() => setCloudStatus('local'));
    }
    setAddOpen(false);
    event.currentTarget.reset();
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex min-h-screen">
        <aside className={`${mobileMenu ? 'flex' : 'hidden'} fixed inset-y-0 left-0 z-40 w-64 flex-col bg-sidebar p-4 text-sidebar-foreground shadow-2xl lg:static lg:flex lg:w-60 lg:shadow-none`}>
          <div className="flex items-center justify-between px-2 py-3">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-[var(--academy-yellow)] text-[var(--academy-navy)]"><Sigma className="size-5" aria-hidden="true" /></span>
              <div><div className="font-semibold tracking-tight">최강수학미래수</div><div className="text-xs text-sidebar-foreground/60">학원 관리 ERP</div></div>
            </div>
            <Button variant="ghost" size="icon" className="text-sidebar-foreground lg:hidden" onClick={() => setMobileMenu(false)} aria-label="메뉴 닫기"><X /></Button>
          </div>
          <nav className="mt-6 space-y-1" aria-label="주요 메뉴">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return <button key={item.id} type="button" onClick={() => changeSection(item.id)} className={`flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm transition ${active ? 'bg-sidebar-primary text-sidebar-primary-foreground' : 'text-sidebar-foreground/72 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'}`}><Icon className="size-4" aria-hidden="true" /><span>{item.label}</span></button>;
            })}
          </nav>
          <div className="mt-auto rounded-2xl bg-sidebar-accent p-4 text-sm text-sidebar-accent-foreground"><div className="mb-1 flex items-center gap-2 font-medium"><CircleAlert className="size-4" aria-hidden="true" />데모 데이터</div><p className="text-xs leading-5 opacity-70">화면의 학생, 학교, 연락처는 모두 가상 정보입니다.</p><div className="mt-3 flex items-center gap-2 border-t border-sidebar-border pt-3 text-xs"><span className={`size-2 rounded-full ${cloudStatus === 'connected' ? 'bg-emerald-400' : cloudStatus === 'connecting' ? 'bg-amber-300' : 'bg-slate-400'}`} /><span>{cloudStatus === 'connected' ? 'Supabase 저장 연결됨' : cloudStatus === 'connecting' ? '데이터 연결 중' : '기기 내 저장 모드'}</span></div></div>
        </aside>
        {mobileMenu && <button type="button" aria-label="메뉴 닫기" className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setMobileMenu(false)} />}

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-background/95 px-4 backdrop-blur sm:px-6 lg:px-8">
            <div className="flex items-center gap-3"><Button variant="outline" size="icon" className="lg:hidden" onClick={() => setMobileMenu(true)} aria-label="메뉴 열기"><Menu /></Button><div><div className="text-sm font-medium">2026년 8월 30일 일요일</div><div className="hidden text-xs text-muted-foreground sm:block">새 학기 준비 현황을 확인하세요.</div></div></div>
            <div className="flex items-center gap-2"><Button variant="ghost" size="icon" aria-label="알림 7건"><Bell /></Button><div className="flex items-center gap-2 rounded-xl border px-2 py-1.5"><span className="grid size-7 place-items-center rounded-full bg-secondary text-primary"><UserRound className="size-4" aria-hidden="true" /></span><div className="hidden text-left sm:block"><div className="text-xs font-medium">원장님</div><div className="text-[11px] text-muted-foreground">관리자</div></div></div></div>
          </header>

          <div className="mx-auto max-w-[1480px] p-4 sm:p-6 lg:p-8">
            {section === 'dashboard' && <Dashboard students={students} overdueStudents={overdueStudents} attendancePending={attendancePending} reportPending={reportPending} onNavigate={changeSection} />}
            {section === 'students' && <StudentsSection students={filteredStudents} total={students.length} search={search} grade={grade} teacher={teacher} onSearch={setSearch} onGrade={setGrade} onTeacher={setTeacher} onSelect={setSelected} onAdd={() => setAddOpen(true)} />}
            {section === 'attendance' && <AttendanceSection students={students} onUpdate={updateAttendance} />}
            {section === 'learning' && <LearningSection students={students} />}
            {section === 'payments' && <PaymentsSection students={students} />}
            {section === 'reports' && <ReportsSection students={students} />}
          </div>
        </main>
      </div>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}><StudentDialog student={selected} onUpdateAttendance={updateAttendance} /></Dialog>
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-xl">
          <form onSubmit={addStudent}>
            <DialogHeader><DialogTitle>학생 등록</DialogTitle><DialogDescription>기본정보를 입력하면 학생 명단에 바로 추가됩니다.</DialogDescription></DialogHeader>
            <div className="grid gap-4 py-5 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm"><span>학생 이름</span><Input name="name" required placeholder="예: 김가람" /></label>
              <label className="space-y-1.5 text-sm"><span>학교</span><Input name="school" required placeholder="예: 미래중학교" /></label>
              <label className="space-y-1.5 text-sm"><span>학년</span><NativeSelect name="grade" className="w-full"><NativeSelectOption>초5</NativeSelectOption><NativeSelectOption>초6</NativeSelectOption><NativeSelectOption>중1</NativeSelectOption><NativeSelectOption>중2</NativeSelectOption><NativeSelectOption>중3</NativeSelectOption></NativeSelect></label>
              <label className="space-y-1.5 text-sm"><span>보호자 연락처</span><Input name="phone" required placeholder="010-0000-0000" /></label>
              <label className="space-y-1.5 text-sm"><span>보호자</span><Input name="guardian" required placeholder="예: 김가온(모)" /></label>
              <label className="space-y-1.5 text-sm"><span>담당 강사</span><NativeSelect name="teacher" className="w-full"><NativeSelectOption>김현우 강사</NativeSelectOption><NativeSelectOption>이수진 강사</NativeSelectOption></NativeSelect></label>
              <label className="space-y-1.5 text-sm sm:col-span-2"><span>반</span><Input name="className" required placeholder="예: 중1 개념반" /></label>
            </div>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setAddOpen(false)}>취소</Button><Button type="submit"><Plus data-icon="inline-start" />학생 추가</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--academy-gold)]">{eyebrow}</div><h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1><p className="mt-2 text-sm text-muted-foreground">{description}</p></div>{action}</div>;
}

function StatCard({ label, value, description, icon: Icon, accent = false }: { label: string; value: string | number; description: string; icon: React.ElementType; accent?: boolean }) {
  return <div className={`rounded-2xl border p-5 ${accent ? 'border-[var(--academy-gold)]/25 bg-[var(--academy-yellow-soft)]' : 'bg-card'}`}><div className="flex items-start justify-between gap-4"><div><div className="text-sm text-muted-foreground">{label}</div><div className="mt-2 text-3xl font-semibold tabular-nums">{value}</div></div><span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary"><Icon className="size-5" aria-hidden="true" /></span></div><div className="mt-3 text-xs text-muted-foreground">{description}</div></div>;
}

function Dashboard({ students, overdueStudents, attendancePending, reportPending, onNavigate }: { students: Student[]; overdueStudents: Student[]; attendancePending: Student[]; reportPending: Student[]; onNavigate: (section: Section) => void }) {
  const tasks = [
    { label: '출결 미입력', count: attendancePending.length, section: 'attendance' as const, icon: ClipboardCheck },
    { label: '미납 학생 확인', count: overdueStudents.length, section: 'payments' as const, icon: WalletCards },
    { label: '보고서 작성·검토', count: reportPending.length, section: 'reports' as const, icon: FileText },
  ];
  return <><PageHeading eyebrow="Today" title="오늘의 학원 운영" description="놓치기 쉬운 기록과 연락 업무를 한곳에서 확인합니다." action={<Button onClick={() => onNavigate('students')}><Users data-icon="inline-start" />학생 명단 보기</Button>} />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="재원 학생" value={`${students.length}명`} description="강사 2명 담당" icon={Users} /><StatCard label="출결 미입력" value={`${attendancePending.length}명`} description="오늘 수업 전 확인" icon={ClipboardCheck} accent /><StatCard label="미납 확인" value={`${overdueStudents.length}명`} description={`총 ${formatCurrency(overdueStudents.reduce((sum, item) => sum + item.overdueAmount, 0))}`} icon={WalletCards} /><StatCard label="보고서 작업" value={`${reportPending.length}명`} description="초안 또는 검토 필요" icon={FileText} /></div>
    <div className="mt-6 grid gap-6 xl:grid-cols-[1.25fr_.75fr]"><section className="rounded-2xl border bg-card p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">오늘 수업</h2><Button variant="ghost" size="sm" onClick={() => onNavigate('attendance')}>출결 관리 <ChevronRight data-icon="inline-end" /></Button></div><div className="divide-y">{[['14:30', '초5 기본반', '김현우 강사', '2명'], ['16:00', '중1 개념반', '김현우 강사', '4명'], ['17:00', '중1 심화반', '이수진 강사', '2명'], ['19:00', '중3 실전반', '이수진 강사', '4명']].map((item) => <div key={item[0]} className="grid grid-cols-[58px_1fr_auto] items-center gap-3 py-4"><div className="font-medium tabular-nums text-primary">{item[0]}</div><div><div className="text-sm font-medium">{item[1]}</div><div className="text-xs text-muted-foreground">{item[2]}</div></div><Badge variant="outline">{item[3]}</Badge></div>)}</div></section>
      <section className="rounded-2xl border bg-card p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">오늘 할 일</h2><Badge variant="secondary">{attendancePending.length + overdueStudents.length + reportPending.length}건</Badge></div><div className="space-y-3">{tasks.map((task) => <button key={task.label} type="button" onClick={() => onNavigate(task.section)} className="flex w-full items-center gap-3 rounded-xl border p-3 text-left transition hover:bg-muted/50"><span className="grid size-9 place-items-center rounded-lg bg-secondary text-primary"><task.icon className="size-4" /></span><span className="flex-1 text-sm font-medium">{task.label}</span><span className="text-sm font-semibold tabular-nums text-destructive">{task.count}</span><ChevronRight className="size-4 text-muted-foreground" /></button>)}</div></section></div>
  </>;
}

function StudentsSection({ students, total, search, grade, teacher, onSearch, onGrade, onTeacher, onSelect, onAdd }: { students: Student[]; total: number; search: string; grade: string; teacher: string; onSearch: (value: string) => void; onGrade: (value: string) => void; onTeacher: (value: string) => void; onSelect: (student: Student) => void; onAdd: () => void }) {
  return <><PageHeading eyebrow="Students" title="학생 명단" description={`가명으로 구성된 데모 학생 ${total}명의 기본정보와 학습 상태입니다.`} action={<Button onClick={onAdd}><Plus data-icon="inline-start" />학생 등록</Button>} />
    <div className="rounded-2xl border bg-card"><div className="flex flex-col gap-3 border-b p-4 md:flex-row md:items-center"><label className="relative flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><span className="sr-only">학생 검색</span><Input value={search} onChange={(event) => onSearch(event.target.value)} className="h-10 pl-9" placeholder="학생명, 학교, 전화번호 검색" /></label><div className="flex flex-col gap-3 sm:flex-row"><NativeSelect value={grade} onChange={(event) => onGrade(event.target.value)} className="w-full sm:w-32"><NativeSelectOption>전체 학년</NativeSelectOption>{gradeOptions.slice(1).map((item) => <NativeSelectOption key={item}>{item}</NativeSelectOption>)}</NativeSelect><NativeSelect value={teacher} onChange={(event) => onTeacher(event.target.value)} className="w-full sm:w-40"><NativeSelectOption>전체 강사</NativeSelectOption><NativeSelectOption>김현우 강사</NativeSelectOption><NativeSelectOption>이수진 강사</NativeSelectOption></NativeSelect></div></div>
      <Table><TableHeader><TableRow><TableHead>학생</TableHead><TableHead>학교·학년</TableHead><TableHead>보호자 연락처</TableHead><TableHead>담당</TableHead><TableHead>출결</TableHead><TableHead>수납</TableHead><TableHead className="text-right">상세</TableHead></TableRow></TableHeader><TableBody>{students.map((student) => <TableRow key={student.id} className="cursor-pointer" onClick={() => onSelect(student)}><TableCell><div className="font-medium">{student.name}</div><div className="text-xs text-muted-foreground">{student.id} · {student.className}</div></TableCell><TableCell><div>{student.school}</div><div className="text-xs text-muted-foreground">{student.grade}</div></TableCell><TableCell><div>{student.phone}</div><div className="text-xs text-muted-foreground">{student.guardian}</div></TableCell><TableCell>{student.teacher.replace(' 강사', '')}</TableCell><TableCell>{attendanceBadge(student.attendance)}</TableCell><TableCell>{paymentBadge(student.payment)}</TableCell><TableCell className="text-right"><Button type="button" variant="ghost" size="sm" onClick={(event) => { event.stopPropagation(); onSelect(student); }}>보기 <ChevronRight data-icon="inline-end" /></Button></TableCell></TableRow>)}</TableBody></Table>
      {students.length === 0 && <div className="grid place-items-center px-6 py-16 text-center"><Search className="mb-3 size-8 text-muted-foreground" /><div className="font-medium">검색 결과가 없습니다</div><p className="mt-1 text-sm text-muted-foreground">검색어나 필터를 바꿔보세요.</p></div>}<div className="border-t px-4 py-3 text-xs text-muted-foreground">검색 결과 {students.length}명 · 데모 정보는 브라우저에만 저장됩니다.</div></div>
  </>;
}

function AttendanceSection({ students, onUpdate }: { students: Student[]; onUpdate: (id: string, status: AttendanceStatus) => void }) {
  return <><PageHeading eyebrow="Attendance" title="오늘 출결" description="학생별 상태를 빠르게 입력하고 결석·지각 학생을 확인합니다." /><div className="rounded-2xl border bg-card"><Table><TableHeader><TableRow><TableHead>학생</TableHead><TableHead>수업</TableHead><TableHead>최근 출석률</TableHead><TableHead>오늘 상태</TableHead></TableRow></TableHeader><TableBody>{students.map((student) => <TableRow key={student.id}><TableCell><div className="font-medium">{student.name}</div><div className="text-xs text-muted-foreground">{student.school} {student.grade}</div></TableCell><TableCell><div>{student.className}</div><div className="text-xs text-muted-foreground">{student.classTime}</div></TableCell><TableCell>{student.attendanceRate}%</TableCell><TableCell><div className="flex flex-wrap gap-1">{(['출석', '지각', '결석'] as AttendanceStatus[]).map((status) => <Button key={status} size="sm" variant={student.attendance === status ? (status === '결석' ? 'destructive' : 'default') : 'outline'} onClick={() => onUpdate(student.id, status)}>{status}</Button>)}</div></TableCell></TableRow>)}</TableBody></Table></div></>;
}

function LearningSection({ students }: { students: Student[] }) {
  return <><PageHeading eyebrow="Learning" title="학습·과제 기록" description="최근 학생별 학습 메모와 과제 상태를 모아봅니다." /><div className="grid gap-4 lg:grid-cols-2">{students.map((student) => <article key={student.id} className="rounded-2xl border bg-card p-5"><div className="flex items-start justify-between gap-3"><div><div className="font-semibold">{student.name} <span className="font-normal text-muted-foreground">· {student.grade}</span></div><div className="mt-1 text-xs text-muted-foreground">{student.className} · {student.teacher}</div></div><Badge variant={student.homework === '미제출' ? 'destructive' : student.homework === '확인필요' ? 'secondary' : 'outline'}>과제 {student.homework}</Badge></div><p className="mt-4 text-sm leading-6">{student.note}</p><div className="mt-4 flex items-center justify-between border-t pt-3 text-xs text-muted-foreground"><span>최근 기록 {student.lastRecord}</span><Button variant="ghost" size="xs">기록 추가</Button></div></article>)}</div></>;
}

function PaymentsSection({ students }: { students: Student[] }) {
  const overdue = students.filter((student) => student.overdueAmount > 0);
  return <><PageHeading eyebrow="Payments" title="수납·미납 관리" description="원장만 확인하는 월별 수납 상태입니다." /><div className="mb-6 grid gap-4 sm:grid-cols-3"><StatCard label="이번 달 청구" value={formatCurrency(students.length * 300000)} description={`${students.length}명 기준 데모`} icon={WalletCards} /><StatCard label="미납 금액" value={formatCurrency(overdue.reduce((sum, item) => sum + item.overdueAmount, 0))} description={`${overdue.length}명 확인 필요`} icon={CircleAlert} accent /><StatCard label="완납 학생" value={`${students.filter((item) => item.payment === '완납').length}명`} description="일부납 제외" icon={CheckCircle2} /></div><div className="rounded-2xl border bg-card"><Table><TableHeader><TableRow><TableHead>학생</TableHead><TableHead>보호자</TableHead><TableHead>상태</TableHead><TableHead>미납액</TableHead><TableHead>조치</TableHead></TableRow></TableHeader><TableBody>{students.map((student) => <TableRow key={student.id}><TableCell><div className="font-medium">{student.name}</div><div className="text-xs text-muted-foreground">{student.className}</div></TableCell><TableCell><div>{student.guardian}</div><div className="text-xs text-muted-foreground">{student.phone}</div></TableCell><TableCell>{paymentBadge(student.payment)}</TableCell><TableCell className={student.overdueAmount ? 'font-medium text-destructive' : 'text-muted-foreground'}>{student.overdueAmount ? formatCurrency(student.overdueAmount) : '—'}</TableCell><TableCell><Button variant="outline" size="sm" disabled={!student.overdueAmount}><MessageSquareText data-icon="inline-start" />안내 준비</Button></TableCell></TableRow>)}</TableBody></Table></div></>;
}

function ReportsSection({ students }: { students: Student[] }) {
  return <><PageHeading eyebrow="Reports" title="8월 월간보고서" description="실제 발송 전 강사 검토와 원장 승인이 필요한 초안 목록입니다." /><div className="rounded-2xl border bg-card"><Table><TableHeader><TableRow><TableHead>학생</TableHead><TableHead>출석률</TableHead><TableHead>과제</TableHead><TableHead>담당 강사</TableHead><TableHead>상태</TableHead><TableHead className="text-right">보고서</TableHead></TableRow></TableHeader><TableBody>{students.map((student) => <TableRow key={student.id}><TableCell><div className="font-medium">{student.name}</div><div className="text-xs text-muted-foreground">{student.school} {student.grade}</div></TableCell><TableCell>{student.attendanceRate}%</TableCell><TableCell>{student.homework}</TableCell><TableCell>{student.teacher}</TableCell><TableCell>{reportBadge(student.report)}</TableCell><TableCell className="text-right"><Button variant={student.report === '작성완료' ? 'outline' : 'default'} size="sm">{student.report === '작성완료' ? '보기' : '초안 열기'}</Button></TableCell></TableRow>)}</TableBody></Table></div></>;
}

function StudentDialog({ student, onUpdateAttendance }: { student: Student | null; onUpdateAttendance: (id: string, status: AttendanceStatus) => void }) {
  if (!student) return null;
  return <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"><DialogHeader><DialogTitle className="flex items-center gap-2 text-xl"><span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary"><GraduationCap className="size-5" /></span>{student.name} <span className="text-sm font-normal text-muted-foreground">{student.id}</span></DialogTitle><DialogDescription>{student.school} {student.grade} · {student.className}</DialogDescription></DialogHeader><div className="grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-muted p-3"><div className="text-xs text-muted-foreground">보호자 연락처</div><div className="mt-1 text-sm font-medium">{student.phone}</div><div className="text-xs text-muted-foreground">{student.guardian}</div></div><div className="rounded-xl bg-muted p-3"><div className="text-xs text-muted-foreground">담당 강사</div><div className="mt-1 text-sm font-medium">{student.teacher}</div><div className="text-xs text-muted-foreground">{student.classTime}</div></div><div className="rounded-xl bg-muted p-3"><div className="text-xs text-muted-foreground">수납 상태</div><div className="mt-1">{paymentBadge(student.payment)}</div>{student.overdueAmount > 0 && <div className="mt-1 text-xs text-destructive">{formatCurrency(student.overdueAmount)}</div>}</div></div><section className="rounded-xl border p-4"><div className="mb-3 flex items-center justify-between"><h3 className="font-medium">오늘 출결</h3>{attendanceBadge(student.attendance)}</div><div className="flex flex-wrap gap-2">{(['출석', '지각', '결석'] as AttendanceStatus[]).map((status) => <Button key={status} size="sm" variant={student.attendance === status ? (status === '결석' ? 'destructive' : 'default') : 'outline'} onClick={() => onUpdateAttendance(student.id, status)}>{status}</Button>)}</div></section><section className="rounded-xl border p-4"><div className="mb-2 flex items-center justify-between"><h3 className="font-medium">최근 학습기록</h3><span className="text-xs text-muted-foreground">{student.lastRecord}</span></div><p className="text-sm leading-6">{student.note}</p><div className="mt-3 flex gap-2"><Badge variant="outline">출석률 {student.attendanceRate}%</Badge><Badge variant={student.homework === '미제출' ? 'destructive' : 'secondary'}>과제 {student.homework}</Badge>{reportBadge(student.report)}</div></section><DialogFooter><Button variant="outline"><CalendarDays data-icon="inline-start" />상담 기록</Button><Button><BookOpenCheck data-icon="inline-start" />학습기록 추가</Button></DialogFooter></DialogContent>;
}
