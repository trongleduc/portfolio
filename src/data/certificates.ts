import { Certificate } from "@/types/portfolio";

/** Certificates from the CV. Files are uploaded from admin mode (PDF or image). */
export const certificatesData: Certificate[] = [
  {
    id: "4c6a8e02-3d5f-4179-c1e3-5f7b9d1a2c34",
    title: "IBSTPI Standards certificate",
    title_vi: "Chứng chỉ chuẩn IBSTPI",
    issuer: "FPT University",
    issuer_vi: "Đại học FPT",
    issue_date: "",
    credential_id: "",
    credential_url: "",
    file_url: "",
    description: "Certificate on the IBSTPI standards (International Board of Standards for Training, Performance and Instruction), issued through FPT University.",
    description_vi: "Chứng chỉ về bộ chuẩn IBSTPI (International Board of Standards for Training, Performance and Instruction), cấp qua Đại học FPT.",
    is_hidden: false,
  },
  {
    id: "5d7b9f13-4e60-428a-d2f4-6a8c0e2b3d45",
    title: "Academic Preparatory English (TRS601 – English 6)",
    title_vi: "Tiếng Anh dự bị học thuật (TRS601 – English 6)",
    issuer: "FPT University",
    issuer_vi: "Đại học FPT",
    issue_date: "",
    credential_id: "TRS601",
    credential_url: "",
    file_url: "",
    description: "Completed the top level of FPT University's preparatory English programme, equivalent to IELTS 6.0.",
    description_vi: "Hoàn thành cấp độ cao nhất của chương trình tiếng Anh dự bị Đại học FPT, tương đương IELTS 6.0.",
    is_hidden: false,
  },
];
