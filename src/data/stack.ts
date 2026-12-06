import { ArchitectureItem, TechStackData } from "@/types/portfolio";

/** The five desk categories; the architecture book lives in `architectureData`. */
export const techStackData: Omit<TechStackData, "architecture"> = {
  languages: [
    {
      id: "2e1723fc-be06-429e-b333-77bb58cca463",
      name: "C#",
      logo_url: "/portfolio-images/skills/logo_9ggw7pu_1786122614594.png"
    },
    {
      id: "7bcbc912-fce0-4084-a7e7-f942cff3690f",
      name: "TypeScript",
      logo_url: "/portfolio-images/skills/logo_dv9u7kb_1786125033659.svg"
    },
    {
      id: "80ad0395-4101-4350-b117-67513068fffc",
      name: "JavaScript",
      logo_url: "/portfolio-images/skills/logo_jqlfc55_1786125178125.png"
    },
    {
      id: "1cb8595c-dad4-4be6-96fc-df59b6ec6bb1",
      name: "SQL",
      logo_url: "/portfolio-images/skills/sql.svg"
    }
  ],
  frontend: [
    {
      id: "b65e003a-4b01-446c-b7e6-c703fada1741",
      name: "Next.js",
      logo_url: "/portfolio-images/skills/logo_q60jdwz_1786125819029.png"
    },
    {
      id: "fa3b21b5-fd98-4ad2-a822-2f70572cfbf5",
      name: "React",
      logo_url: "/portfolio-images/skills/logo_1gugb97_1786125917022.png"
    },
    {
      id: "987a7b65-8294-4e83-a050-98fc21a957c3",
      name: "Tailwind CSS",
      logo_url: "/portfolio-images/skills/logo_xy4hqd1_1786126082781.png"
    },
    {
      id: "e2cf1f23-f1a1-4274-9075-5c849aa7b1d9",
      name: "Expo",
      logo_url: "/portfolio-images/skills/logo_jooz1f9_1786126279715.png"
    },
    {
      id: "b20f35d5-1ddf-467d-8223-640ae8671ddf",
      name: "React Native",
      logo_url: "/portfolio-images/skills/react-native.svg"
    }
  ],
  backend: [
    {
      id: "5bef7acb-d635-4aeb-acaf-646537335d36",
      name: "MongoDB",
      logo_url: "/portfolio-images/skills/logo_7j9pejb_1786164314519.png"
    },
    {
      id: "13412416-41b1-4cf3-b972-fd2dd147a053",
      name: "Firebase Firestore",
      logo_url: "/portfolio-images/skills/logo_meklw2m_1786164764108.png"
    },
    {
      id: "db817f32-a7b9-421e-abee-4b09ffb06c9b",
      name: "Supabase",
      logo_url: "/portfolio-images/skills/logo_tyhrmzr_1786164871626.png"
    },
    {
      id: "a7788e25-540d-43df-8a39-8831380874b8",
      name: "Node.js",
      logo_url: "/portfolio-images/skills/logo_ggf66df_1786164978536.png"
    },
    {
      id: "19d4ad76-56bf-46ce-b901-00a397b5c401",
      name: "PostgreSQL",
      logo_url: "/portfolio-images/skills/logo_nvnoh2a_1786165307778.png"
    },
    {
      id: "08d619fb-443e-4a44-b655-06d1e27995fb",
      name: "ASP.NET",
      logo_url: "/portfolio-images/skills/logo_k0h8xqh_1786165373010.png"
    },
    {
      id: "a9bbaefb-959e-4f3a-97d4-8d7b20a4c63d",
      name: "Microsoft SQL Server",
      logo_url: "/portfolio-images/skills/logo_epbu6ax_1786165545005.png"
    },
    {
      id: "56c01f79-125e-4fbb-b102-4a4977956f81",
      name: "Microsoft Azure",
      logo_url: "/portfolio-images/skills/logo_jv8lldi_1786167398379.png"
    },
    {
      id: "2ff78009-ce8d-430e-8900-741c16b223f4",
      name: "Entity Framework Core",
      logo_url: "/portfolio-images/skills/ef-core.svg"
    },
    {
      id: "97866feb-5fd5-4a42-9a9f-e6cb1d2ebb5b",
      name: "Drizzle ORM",
      logo_url: "/portfolio-images/skills/drizzle.svg"
    }
  ],
  workflowAi: [
    {
      id: "1cf10ab0-acfe-4f78-b236-e2b643c975de",
      name: "Git",
      logo_url: "/portfolio-images/skills/logo_k7kb9di_1786165762998.png"
    },
    {
      id: "36723dff-999a-4516-909d-8f2b6766cd8c",
      name: "GitHub",
      logo_url: "/portfolio-images/skills/logo_rlhrt92_1786165824551.png"
    },
    {
      id: "2212d856-1b27-4701-aeab-314a37f20e15",
      name: "Gemini",
      logo_url: "/portfolio-images/skills/logo_sq5tl68_1786166034188.png"
    },
    {
      id: "1caa8c79-8127-425d-859e-dbf9e8b2439d",
      name: "Docker",
      logo_url: "/portfolio-images/skills/logo_pe1vrhv_1786166370042.png"
    },
    {
      id: "c23731ed-94c5-4082-baef-d5ef952dd7a1",
      name: "Vercel",
      logo_url: "/portfolio-images/skills/logo_eoaokb5_1786166423489.svg"
    },
    {
      id: "d2f7d1ec-bce9-463b-a830-16d36a7e0b8d",
      name: "Firebase",
      logo_url: "/portfolio-images/skills/logo_5vjfxmu_1786350579811.svg"
    },
    {
      id: "270c7a1d-b321-497b-847a-839e4c51492b",
      name: "GitHub Actions",
      logo_url: "/portfolio-images/skills/github-actions.svg"
    },
    {
      id: "2a27149d-0181-4642-aa59-b63600362fc8",
      name: "Power Automate",
      logo_url: "/portfolio-images/skills/power-automate.svg"
    },
    {
      id: "f59c300b-543e-465e-a2ce-e51dda766f22",
      name: "OCR",
      logo_url: "/portfolio-images/skills/ocr.svg"
    }
  ],
  codingTools: [
    {
      id: "9c186698-2734-4445-a697-7c880984dcdb",
      name: "Antigravity",
      logo_url: "/portfolio-images/skills/logo_o3mi829_1786166464109.png"
    },
    {
      id: "89758b8e-f8ba-46ac-a60f-a43c4405e4aa",
      name: "Visual Studio",
      logo_url: "/portfolio-images/skills/logo_rivmkvs_1786166581823.png"
    },
    {
      id: "0126a2d5-cc4f-4abb-9a1f-ef8deebbe551",
      name: "Visual Studio Code",
      logo_url: "/portfolio-images/skills/logo_niz61b4_1786166561233.svg"
    },
    {
      id: "80d91557-22e2-4a44-8b8b-73cea58a55ca",
      name: "Claude Code",
      logo_url: "/portfolio-images/skills/claude-code.svg"
    }
  ]
};

/** Architecture patterns, one spread each in the book on the desk. */
export const architectureData: ArchitectureItem[] = [
  {
    id: "ead3fea9-523e-4d69-9679-bd435bb54aca",
    name: "Clean Architecture",
    name_vi: "Clean Architecture",
    logo_url: "/portfolio-images/architecture/clean-architecture.svg",
    description: "Business rules sit in the centre and depend on nothing; frameworks, databases and the web are details plugged in from the outside. Dependencies only ever point inwards.",
    description_vi: "Quy tắc nghiệp vụ nằm ở trung tâm và không phụ thuộc vào thứ gì; framework, database và web chỉ là chi tiết được gắn từ bên ngoài. Phụ thuộc luôn hướng vào trong.",
    points: [
      "Four projects: Domain, Application, Infrastructure and API",
      "Domain entities and repository interfaces with no framework references",
      "Infrastructure implements the interfaces (EF Core, MongoDB, external APIs)",
      "Dependency injection wires everything together at the API boundary",
    ],
    points_vi: [
      "Bốn project: Domain, Application, Infrastructure và API",
      "Entity và interface repository trong Domain không tham chiếu framework",
      "Infrastructure hiện thực các interface (EF Core, MongoDB, API bên ngoài)",
      "Dependency injection kết nối mọi thứ ở tầng API",
    ],
    used_in: ["PerHue API (Capstone)", "MentorLink", "UserManager API"],
  },
  {
    id: "0be24161-a0c9-4314-8aff-f9d6fd842987",
    name: "CQRS",
    name_vi: "CQRS",
    logo_url: "/portfolio-images/architecture/cqrs.svg",
    description: "Command Query Responsibility Segregation: writes (commands) and reads (queries) go through separate models and handlers, so each side stays small and can be tuned on its own.",
    description_vi: "Command Query Responsibility Segregation: thao tác ghi (command) và đọc (query) đi qua model và handler riêng, mỗi phía gọn nhẹ và có thể tối ưu độc lập.",
    points: [
      "One handler per use case, dispatched through MediatR",
      "Pipeline behaviors for validation (FluentValidation) and logging",
      "Queries return DTOs shaped for the screen, never entities",
      "Commands own the transaction and the business checks",
    ],
    points_vi: [
      "Mỗi nghiệp vụ một handler, điều phối qua MediatR",
      "Pipeline behavior cho validation (FluentValidation) và logging",
      "Query trả về DTO theo màn hình, không trả entity",
      "Command chịu trách nhiệm transaction và kiểm tra nghiệp vụ",
    ],
    used_in: ["PerHue API (Capstone)", "UserManager API"],
  },
  {
    id: "4e161eb6-95a5-468f-bdc2-15b2bebd0dbe",
    name: "Repository Pattern",
    name_vi: "Repository Pattern",
    logo_url: "/portfolio-images/architecture/repository.svg",
    description: "Data access hides behind collection-like interfaces, so business code asks for aggregates without knowing whether they come from SQL Server, PostgreSQL or MongoDB.",
    description_vi: "Truy cập dữ liệu nằm sau các interface giống như một tập hợp, code nghiệp vụ lấy dữ liệu mà không cần biết nó đến từ SQL Server, PostgreSQL hay MongoDB.",
    points: [
      "Generic repository plus specific repositories per aggregate",
      "Unit of Work to commit several repositories in one transaction",
      "Easy to mock in unit tests (xUnit)",
      "14 repositories in MentorLink alone",
    ],
    points_vi: [
      "Repository dùng chung cùng repository riêng cho từng aggregate",
      "Unit of Work để commit nhiều repository trong một transaction",
      "Dễ mock khi viết unit test (xUnit)",
      "Riêng MentorLink có 14 repository",
    ],
    used_in: ["MentorLink", "PerHue API (Capstone)", "UserManager API"],
  },
  {
    id: "51fd7dd7-d286-4adf-815a-c6429bdd1e17",
    name: "OOP / SOLID",
    name_vi: "OOP / SOLID",
    logo_url: "/portfolio-images/architecture/oop-solid.svg",
    description: "Object-oriented design guided by the SOLID principles: small classes with one reason to change, behaviour extended through abstractions, and code that depends on interfaces rather than concrete types.",
    description_vi: "Thiết kế hướng đối tượng theo nguyên tắc SOLID: lớp nhỏ chỉ có một lý do để thay đổi, mở rộng hành vi qua abstraction và phụ thuộc vào interface thay vì lớp cụ thể.",
    points: [
      "Single responsibility: services, validators and mappers kept apart",
      "Open / closed: new behaviour added through new implementations",
      "Interface segregation and dependency inversion via DI containers",
      "Applied in C# backends and typed TypeScript modules alike",
    ],
    points_vi: [
      "Đơn nhiệm: tách riêng service, validator và mapper",
      "Đóng / mở: thêm hành vi bằng cách viết hiện thực mới",
      "Tách interface và đảo ngược phụ thuộc qua DI container",
      "Áp dụng cả ở backend C# lẫn module TypeScript",
    ],
    used_in: ["F-Step", "MentorLink", "PerHue API (Capstone)", "Dixon Jewelers"],
  },
  {
    id: "4e8a62a4-f52a-40c3-a067-3a51ae5c89a5",
    name: "UML / ERD diagrams",
    name_vi: "Sơ đồ UML / ERD",
    logo_url: "/portfolio-images/architecture/uml-erd.svg",
    description: "Designing on paper before code: entity-relationship diagrams for the database, plus use-case, sequence and flow diagrams that the whole team can review.",
    description_vi: "Thiết kế trên giấy trước khi code: sơ đồ quan hệ thực thể cho database, cùng sơ đồ use case, tuần tự và luồng để cả nhóm cùng xem xét.",
    points: [
      "ERD first: tables, keys and relations agreed before migrations",
      "Sequence diagrams for login, payment and AI analysis flows",
      "Requirement documents and flow diagrams for the PerHue capstone",
      "Kept in the repository next to the code they describe",
    ],
    points_vi: [
      "ERD trước: thống nhất bảng, khóa và quan hệ trước khi viết migration",
      "Sơ đồ tuần tự cho luồng đăng nhập, thanh toán và phân tích AI",
      "Tài liệu yêu cầu và sơ đồ luồng cho đồ án PerHue",
      "Lưu trong repository cạnh phần code mà nó mô tả",
    ],
    used_in: ["PerHue API (Capstone)", "F-Step", "MentorLink"],
  },
];
