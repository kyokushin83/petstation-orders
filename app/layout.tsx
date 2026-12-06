import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'펫스테이션 | 자동발주 시스템',description:'빌롱 상품 발주 검토, 매장 승인, 출고처 확정과 엑셀 다운로드'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ko"><body>{children}</body></html>}
