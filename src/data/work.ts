import { WorkExperience } from "@/types/portfolio";

export const workHistoryData: WorkExperience[] = [
  {
    id: "ebd9ff79-08ac-4bc8-a93b-571269ab6091",
    company: "Ximitech",
    company_vi: "XimiTech",
    role: "Full Stack Developer",
    role_vi: "Lập trình viên Full Stack",
    work_type: "Web agency",
    work_type_vi: "Công ty thiết kế web",
    location: "Vietnam",
    location_vi: "Việt Nam",
    logo_url: "/portfolio-images/logos/ximitech.png",
    start_date: "2026-04-01",
    end_date: "2026-10-31",
    description: "<ul><li><p>Delivered <strong>10 client websites</strong> across 6 domains: e-commerce, fintech reviews, automotive retail, B2B telecom, beauty and local services. In total: <strong>145+ pages, 90+ API routes, ~170K lines of TypeScript</strong>.</p></li><li><p>Owned each project from the client's scope document to deployment: data model, admin CMS, SEO (JSON-LD, sitemaps, Core Web Vitals budgets: LCP &lt; 2.5 s, CLS &lt; 0.1) and hand-off docs.</p></li><li><p><strong>Dixon Jewelers</strong> (US e-commerce): 42 pages, 53 API routes, a 64-product catalog, Stripe + PayPal checkout with server-side pricing &amp; tax, refunds, TOTP 2FA, Google OAuth, a Gemini AI stylist, an audit log, 29 unit tests + CI.</p></li><li><p><strong>FX Prop Signal</strong> (fintech reviews), <strong>VinFast</strong> e-scooter dealer (WordPress → Next.js, 3D model, 301/410 redirect map), <strong>Realtek Telecom</strong> (Payload CMS 3, vi / en / zh), plus Doux Nails, Farmstay, MIEA, ximitech.vn, Nam Key and Taxi Bon Mua.</p></li></ul>",
    description_vi: "<ul><li><p>Bàn giao <strong>10 website cho khách hàng</strong> thuộc 6 lĩnh vực: thương mại điện tử, đánh giá tài chính, bán lẻ xe, viễn thông B2B, làm đẹp và dịch vụ địa phương. Tổng cộng: <strong>145+ trang, 90+ API route, ~170K dòng TypeScript</strong>.</p></li><li><p>Phụ trách từng dự án từ tài liệu phạm vi của khách đến lúc triển khai: mô hình dữ liệu, CMS quản trị, SEO (JSON-LD, sitemap, ngân sách Core Web Vitals: LCP &lt; 2.5 s, CLS &lt; 0.1) và tài liệu bàn giao.</p></li><li><p><strong>Dixon Jewelers</strong> (thương mại điện tử Mỹ): 42 trang, 53 API route, 64 sản phẩm, thanh toán Stripe + PayPal với giá và thuế tính trên server, hoàn tiền, xác thực 2 bước TOTP, Google OAuth, trợ lý AI Gemini, nhật ký kiểm toán, 29 unit test + CI.</p></li><li><p><strong>FX Prop Signal</strong> (đánh giá tài chính), đại lý xe máy điện <strong>VinFast</strong> (chuyển WordPress sang Next.js, mô hình 3D, bảng chuyển hướng 301/410), <strong>Realtek Telecom</strong> (Payload CMS 3, vi / en / zh), cùng Doux Nails, Farmstay, MIEA, ximitech.vn, Nam Key và Taxi Bốn Mùa.</p></li></ul>",
    tech_stack: [
      "Next.js",
      "React",
      "TypeScript",
      "MongoDB",
      "Cloudflare R2",
      "Payload CMS",
      "Stripe",
      "PayPal",
      "Gemini",
      "Vitest",
      "Docker"
    ],
    is_hidden: false
  },
  {
    id: "28e78aeb-3312-402a-9e1e-21ef6cc79499",
    company: "FPT University HCMC",
    company_vi: "Đại học FPT TP.HCM",
    role: "Freelance Full Stack Developer",
    role_vi: "Lập trình viên Full Stack (Freelance)",
    work_type: "Service Contract",
    work_type_vi: "Hợp đồng dịch vụ",
    location: "Ho Chi Minh City",
    location_vi: "Thành phố Hồ Chí Minh",
    logo_url: "/portfolio-images/logos/0.0375247727454705.png",
    start_date: "2025-12-01",
    end_date: "2026-02-28",
    description: "<ul><li><p>Built and shipped the <strong>TikTok Statistics Tracker</strong> alone; it is in production at creative.fptsx.space for the university's content-creation team.</p></li><li><p>Syncs videos and performance data of <strong>30+ TikTok channels</strong> through TikTok OAuth 2.0 + Display API (tokens auto-refreshed 5 min before expiry, hashtag filters, one-click sync), used by 30+ concurrent members.</p></li><li><p>Designed role-based access (admin / manager / member) across <strong>9 modules</strong> (teams, channels, editors, scripts &amp; feedback, statistics, custom reports) with 40+ server actions, 15 pages, daily / monthly dashboards and per-editor performance reports.</p></li><li><p>Deployed on Firebase App Hosting (Cloud Run) with autoscaling from 0 to 10 instances, 80 concurrent requests per instance and secrets kept in Secret Manager.</p></li></ul>",
    description_vi: "<ul><li><p>Một mình xây dựng và đưa vào vận hành <strong>TikTok Statistics Tracker</strong>, hiện chạy tại creative.fptsx.space cho đội sáng tạo nội dung của trường.</p></li><li><p>Đồng bộ video và số liệu hiệu suất của <strong>30+ kênh TikTok</strong> qua TikTok OAuth 2.0 + Display API (token tự làm mới 5 phút trước khi hết hạn, lọc theo hashtag, đồng bộ một chạm), phục vụ 30+ thành viên dùng đồng thời.</p></li><li><p>Thiết kế phân quyền theo vai trò (admin / manager / member) trên <strong>9 module</strong> (nhóm, kênh, editor, kịch bản &amp; phản hồi, thống kê, báo cáo tùy chỉnh) với 40+ server action, 15 trang, dashboard theo ngày / tháng và báo cáo hiệu suất từng editor.</p></li><li><p>Triển khai trên Firebase App Hosting (Cloud Run), tự co giãn từ 0 đến 10 instance, 80 request đồng thời mỗi instance, secret lưu trong Secret Manager.</p></li></ul>",
    tech_stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Firebase",
      "Firestore",
      "TikTok API",
      "Recharts",
      "Tiptap"
    ],
    is_hidden: false
  },
  {
    id: "73e4a887-8287-4c2c-826c-83f9c10d25ad",
    company: "FPT Software",
    company_vi: "FPT Software",
    role: "Software Developer Intern (C# / .NET, Automation)",
    role_vi: "Thực tập sinh lập trình (C# / .NET, Tự động hóa)",
    work_type: "Internship",
    work_type_vi: "Thực tập",
    location: "Ho Chi Minh City",
    location_vi: "Thành phố Hồ Chí Minh",
    logo_url: "/portfolio-images/logos/0.7147347145511291.png",
    start_date: "2025-05-01",
    end_date: "2025-11-30",
    description: "<ul><li><p>Took part in designing and implementing <strong>16 optimised internal workflows</strong>, applying technology to automate day-to-day operations across the company.</p></li><li><p>Built <strong>2 end-to-end document-processing flows</strong> in Microsoft Power Automate, each chaining 15 text-processing steps, with C# / .NET code calling extraction APIs to parse and normalise the results.</p></li><li><p>Applied <strong>OCR</strong> to read scanned documents, emails and report tables, extracting and validating key fields for downstream workflows.</p></li><li><p>Maintained and built features for internal business apps; optimised responsive UIs for desktop, tablet and mobile.</p></li><li><p>Worked in an Agile team with code reviews, production troubleshooting and technical documentation.</p></li></ul>",
    description_vi: "<ul><li><p>Tham gia thiết kế và triển khai <strong>16 quy trình nội bộ được tối ưu</strong>, ứng dụng công nghệ để tự động hóa công việc hằng ngày trong công ty.</p></li><li><p>Xây dựng <strong>2 luồng xử lý tài liệu end-to-end</strong> bằng Microsoft Power Automate, mỗi luồng gồm 15 bước xử lý văn bản, kết hợp code C# / .NET gọi API trích xuất để phân tích và chuẩn hóa kết quả.</p></li><li><p>Ứng dụng <strong>OCR</strong> để đọc tài liệu scan, email và bảng báo cáo, trích xuất và kiểm tra các trường quan trọng cho các quy trình phía sau.</p></li><li><p>Bảo trì và phát triển tính năng cho các ứng dụng nghiệp vụ nội bộ; tối ưu giao diện responsive cho máy tính, máy tính bảng và điện thoại.</p></li><li><p>Làm việc trong nhóm Agile với code review, xử lý sự cố production và viết tài liệu kỹ thuật.</p></li></ul>",
    tech_stack: [
      "C#",
      ".NET",
      "Microsoft Power Automate",
      "OCR",
      "Agile"
    ],
    is_hidden: false
  }
];
