import type { Metadata } from 'next';
import './globals.css';

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(productionHost ? `https://${productionHost}` : 'http://localhost:3000'),
  title: '최강수학미래수 | 학원 관리 ERP',
  description: '학생, 출결, 학습기록, 수납, 월간보고서를 한곳에서 관리하는 최강수학미래수 ERP MVP',
  openGraph: {
    title: '최강수학미래수 학원 관리 ERP',
    description: '20명의 가상 학생 데이터로 체험하는 학원 운영 관리 MVP',
    type: 'website',
    images: ['/og.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: '최강수학미래수 학원 관리 ERP',
    description: '학생·출결·학습·수납·보고서를 한곳에서 관리하세요.',
    images: ['/og.png'],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
