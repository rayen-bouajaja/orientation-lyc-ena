// Academic structure data from Guide 2025

export const yearOptions = [
  { year: '1', label: 'الأولى ثانوي', icon: '1️⃣', desc: 'جذع مشترك' },
  { year: '2', label: 'الثانية ثانوي', icon: '2️⃣', desc: '5 شعب' },
  { year: '3', label: 'الثالثة ثانوي', icon: '3️⃣', desc: 'البكالوريا' }
];

export const secondYearSections = [
  { id: 'sciences', label: 'علوم', icon: '🔬' },
  { id: 'informatique', label: 'علوم الإعلامية', icon: '💻' },
  { id: 'economie', label: 'اقتصاد وخدمات', icon: '💼' },
  { id: 'lettres', label: 'آداب', icon: '📚' },
  { id: 'sports', label: 'رياضة', icon: '⚽' }
];

export const bacSections = [
  { id: 'sc_exp', label: 'علوم تجريبية', icon: '🔬', color: 'from-green-400 to-emerald-600' },
  { id: 'math', label: 'رياضيات', icon: '📐', color: 'from-blue-400 to-indigo-600' },
  { id: 'sc_tech', label: 'علوم تقنية', icon: '⚙️', color: 'from-orange-400 to-red-500' },
  { id: 'informatique', label: 'علوم إعلامية', icon: '💻', color: 'from-purple-400 to-violet-600' },
  { id: 'economie', label: 'اقتصاد وتصرف', icon: '💼', color: 'from-yellow-400 to-amber-600' },
  { id: 'lettres', label: 'آداب', icon: '📚', color: 'from-pink-400 to-rose-600' },
  { id: 'sports', label: 'رياضة', icon: '⚽', color: 'from-cyan-400 to-teal-600' }
];

export const universityPaths = {
  sc_exp: {
    name: 'علوم تجريبية',
    paths: [
      {
        category: 'كليات الطب والصيدلة',
        institutions: [
          { name: 'كلية الطب', locations: ['تونس', 'صفاقس', 'سوسة', 'المنستير'], degree: 'دكتوراه في الطب (7 سنوات)', admission: 'حسب الصيغة الإجمالية - تنافسي جداً' },
          { name: 'كلية طب الأسنان', locations: ['تونس', 'المنستير'], degree: 'دكتوراه في طب الأسنان (6 سنوات)', admission: 'حسب الصيغة الإجمالية' },
          { name: 'كلية الصيدلة', locations: ['تونس', 'المنستير'], degree: 'دكتوراه في الصيدلة (6 سنوات)', admission: 'حسب الصيغة الإجمالية' }
        ]
      },
      {
        category: 'كليات العلوم',
        institutions: [
          { name: 'كلية العلوم', locations: ['تونس', 'صفاقس', 'بنزرت', 'قابس', 'قفصة'], degree: 'إجازة (3 سنوات) + ماجستير', admission: 'توجيه مباشر', specializations: ['الرياضيات', 'الفيزياء', 'الكيمياء', 'البيولوجيا', 'الجيولوجيا', 'علوم الحاسوب'] }
        ]
      },
      {
        category: 'المعاهد التحضيرية',
        institutions: [
          { name: 'المعاهد التحضيرية للدراسات الهندسية', locations: ['تونس', 'صفاقس', 'سوسة', 'نابل', 'قابس'], degree: 'سنتان تحضيريتان + مناظرة', admission: 'حسب الصيغة الإجمالية', note: 'للوصول للمدارس الوطنية للمهندسين' }
        ]
      },
      {
        category: 'المعاهد العليا للتكنولوجيا',
        institutions: [
          { name: 'المعهد العالي للتكنولوجيا', locations: ['عدة ولايات'], degree: 'إجازة تطبيقية (3 سنوات)', admission: 'حسب الصيغة الإجمالية' }
        ]
      }
    ]
  },
  math: {
    name: 'رياضيات',
    paths: [
      {
        category: 'المعاهد التحضيرية',
        institutions: [
          { name: 'المعاهد التحضيرية للدراسات الهندسية', locations: ['تونس', 'صفاقس', 'سوسة'], degree: 'سنتان + مناظرة وطنية', admission: 'الأولوية لشعبة الرياضيات', note: 'أفضل فرص للمدارس الوطنية للمهندسين' }
        ]
      },
      {
        category: 'كليات العلوم',
        institutions: [
          { name: 'كلية العلوم - قسم الرياضيات', locations: ['تونس', 'صفاقس', 'بنزرت'], degree: 'إجازة + ماجستير + دكتوراه', admission: 'توجيه مباشر', specializations: ['الرياضيات البحتة', 'الرياضيات التطبيقية', 'الإحصاء'] }
        ]
      },
      {
        category: 'كليات الطب',
        institutions: [
          { name: 'كلية الطب', locations: ['تونس', 'صفاقس', 'سوسة'], degree: 'دكتوراه في الطب', admission: 'مقبول من شعبة الرياضيات' }
        ]
      }
    ]
  },
  informatique: {
    name: 'علوم إعلامية',
    paths: [
      {
        category: 'المعاهد العليا للإعلامية',
        institutions: [
          { name: 'المعهد العالي للإعلامية', locations: ['تونس', 'صفاقس', 'المهدية', 'قابس'], degree: 'إجازة في علوم الحاسوب', admission: 'حسب الصيغة الإجمالية', specializations: ['هندسة البرمجيات', 'الشبكات', 'قواعد البيانات', 'الذكاء الاصطناعي'] }
        ]
      },
      {
        category: 'كليات العلوم',
        institutions: [
          { name: 'كلية العلوم - قسم الإعلامية', locations: ['تونس', 'صفاقس'], degree: 'إجازة + ماجستير', admission: 'توجيه مباشر' }
        ]
      },
      {
        category: 'المعاهد التحضيرية',
        institutions: [
          { name: 'المعاهد التحضيرية للدراسات الهندسية', locations: ['تونس', 'صفاقس'], degree: 'سنتان + مناظرة', admission: 'حسب الصيغة الإجمالية' }
        ]
      }
    ]
  },
  economie: {
    name: 'اقتصاد وتصرف',
    paths: [
      {
        category: 'كليات العلوم الاقتصادية والتصرف',
        institutions: [
          { name: 'كلية العلوم الاقتصادية والتصرف', locations: ['تونس', 'صفاقس', 'سوسة', 'المهدية'], degree: 'إجازة (3 سنوات)', admission: 'توجيه مباشر', specializations: ['الاقتصاد', 'التصرف', 'المالية', 'المحاسبة', 'التسويق'] }
        ]
      },
      {
        category: 'المعاهد العليا للتصرف',
        institutions: [
          { name: 'المعهد العالي للتصرف', locations: ['تونس', 'صفاقس', 'سوسة', 'قابس'], degree: 'إجازة تطبيقية', admission: 'حسب الصيغة الإجمالية' }
        ]
      },
      {
        category: 'كليات الحقوق',
        institutions: [
          { name: 'كلية الحقوق والعلوم السياسية', locations: ['تونس', 'صفاقس', 'سوسة'], degree: 'إجازة في القانون', admission: 'توجيه مباشر' }
        ]
      }
    ]
  },
  lettres: {
    name: 'آداب',
    paths: [
      {
        category: 'كليات الآداب والعلوم الإنسانية',
        institutions: [
          { name: 'كلية الآداب والعلوم الإنسانية', locations: ['تونس', 'سوسة', 'صفاقس', 'منوبة', 'القيروان'], degree: 'إجازة (3 سنوات) + ماجستير', admission: 'توجيه مباشر حسب الصيغة الإجمالية', specializations: ['اللغة والآداب العربية', 'اللغة والحضارة الفرنسية', 'اللغة والآداب الإنجليزية', 'التاريخ', 'الجغرافيا', 'الفلسفة', 'علم الاجتماع', 'علم النفس'] }
        ]
      },
      {
        category: 'معاهد الصحافة والإعلام',
        institutions: [
          { name: 'معهد الصحافة وعلوم الإخبار', locations: ['تونس'], degree: 'إجازة في علوم الإعلام والاتصال', admission: 'حسب الصيغة الإجمالية' }
        ]
      },
      {
        category: 'كليات الحقوق',
        institutions: [
          { name: 'كلية الحقوق والعلوم السياسية', locations: ['تونس', 'صفاقس', 'سوسة'], degree: 'إجازة في القانون', admission: 'توجيه مباشر' }
        ]
      }
    ]
  },
  sc_tech: {
    name: 'علوم تقنية',
    paths: [
      {
        category: 'المعاهد التحضيرية',
        institutions: [
          { name: 'المعاهد التحضيرية التقنية', locations: ['تونس', 'صفاقس'], degree: 'سنتان + مناظرة', admission: 'حسب الصيغة الإجمالية' }
        ]
      },
      {
        category: 'المعاهد العليا للدراسات التكنولوجية',
        institutions: [
          { name: 'المعهد العالي للدراسات التكنولوجية', locations: ['عدة ولايات'], degree: 'إجازة تطبيقية', admission: 'حسب الصيغة الإجمالية', specializations: ['الهندسة الميكانيكية', 'الهندسة الكهربائية', 'الهندسة المدنية'] }
        ]
      }
    ]
  },
  sports: {
    name: 'رياضة',
    paths: [
      {
        category: 'المعاهد العليا للرياضة والتربية البدنية',
        institutions: [
          { name: 'المعهد العالي للرياضة والتربية البدنية', locations: ['تونس', 'صفاقس', 'قصر سعيد'], degree: 'إجازة في التربية البدنية والرياضية', admission: 'حسب الصيغة الإجمالية + اختبار بدني', specializations: ['التربية البدنية', 'التدريب الرياضي', 'الإدارة الرياضية'] }
        ]
      }
    ]
  }
};

// Holland RIASEC test questions
export const riasecQuestions = [
  // Realistic (R) - العملي
  { id: 1, text: 'أحب العمل بيدي وإصلاح الأشياء', type: 'R' },
  { id: 2, text: 'أستمتع بالعمل في الهواء الطلق', type: 'R' },
  { id: 3, text: 'أفضل الأنشطة البدنية والرياضية', type: 'R' },
  { id: 4, text: 'أحب استخدام الأدوات والآلات', type: 'R' },

  // Investigative (I) - البحثي
  { id: 5, text: 'أحب حل المسائل الرياضية والمنطقية', type: 'I' },
  { id: 6, text: 'أستمتع بالبحث العلمي والتجارب', type: 'I' },
  { id: 7, text: 'أحب تحليل المعلومات واستخلاص النتائج', type: 'I' },
  { id: 8, text: 'أفضل فهم كيف تعمل الأشياء', type: 'I' },

  // Artistic (A) - الفني
  { id: 9, text: 'أحب الرسم والتصميم والفنون', type: 'A' },
  { id: 10, text: 'أستمتع بالكتابة الإبداعية والشعر', type: 'A' },
  { id: 11, text: 'أحب الموسيقى والغناء أو العزف', type: 'A' },
  { id: 12, text: 'أفضل التعبير عن نفسي بطرق إبداعية', type: 'A' },

  // Social (S) - الاجتماعي
  { id: 13, text: 'أحب مساعدة الآخرين وتقديم النصائح', type: 'S' },
  { id: 14, text: 'أستمتع بالعمل ضمن فريق', type: 'S' },
  { id: 15, text: 'أحب تعليم الآخرين وشرح الأفكار', type: 'S' },
  { id: 16, text: 'أهتم بمشاكل المجتمع وأريد حلها', type: 'S' },

  // Enterprising (E) - المبادر
  { id: 17, text: 'أحب قيادة المجموعات واتخاذ القرارات', type: 'E' },
  { id: 18, text: 'أستمتع بالإقناع والتفاوض', type: 'E' },
  { id: 19, text: 'أحب بدء مشاريع جديدة', type: 'E' },
  { id: 20, text: 'أطمح للنجاح المالي والمهني', type: 'E' },

  // Conventional (C) - التنظيمي
  { id: 21, text: 'أحب العمل المنظم والمرتب', type: 'C' },
  { id: 22, text: 'أستمتع بالتعامل مع الأرقام والبيانات', type: 'C' },
  { id: 23, text: 'أفضل اتباع التعليمات والإجراءات', type: 'C' },
  { id: 24, text: 'أحب التخطيط والجدولة', type: 'C' }
];

export const riasecTypes = {
  R: { name: 'العملي', nameEn: 'Realistic', icon: '🔧', color: 'bg-orange-500', description: 'تفضل العمل العملي والبدني' },
  I: { name: 'البحثي', nameEn: 'Investigative', icon: '🔬', color: 'bg-blue-500', description: 'تحب التحليل والبحث العلمي' },
  A: { name: 'الفني', nameEn: 'Artistic', icon: '🎨', color: 'bg-purple-500', description: 'تميل للإبداع والتعبير الفني' },
  S: { name: 'الاجتماعي', nameEn: 'Social', icon: '🤝', color: 'bg-green-500', description: 'تحب مساعدة الآخرين والعمل معهم' },
  E: { name: 'المبادر', nameEn: 'Enterprising', icon: '💼', color: 'bg-yellow-500', description: 'تحب القيادة وبدء المشاريع' },
  C: { name: 'التنظيمي', nameEn: 'Conventional', icon: '📊', color: 'bg-gray-500', description: 'تفضل النظام والعمل المنظم' }
};

// Section recommendations based on RIASEC
export const sectionRecommendations = {
  RI: ['sc_exp', 'math', 'sc_tech'],
  IR: ['math', 'sc_exp', 'informatique'],
  IA: ['informatique', 'lettres'],
  AI: ['lettres', 'informatique'],
  AS: ['lettres', 'sports'],
  SA: ['lettres', 'sports'],
  SE: ['economie', 'lettres'],
  ES: ['economie'],
  EC: ['economie'],
  CE: ['economie', 'informatique'],
  RC: ['sc_tech', 'informatique'],
  CR: ['informatique', 'sc_tech'],
  IS: ['sc_exp', 'sports'],
  SI: ['sports', 'sc_exp'],
  RE: ['sc_tech', 'economie'],
  ER: ['economie', 'sc_tech'],
  // Default combinations
  R: ['sc_tech', 'sc_exp'],
  I: ['math', 'sc_exp', 'informatique'],
  A: ['lettres'],
  S: ['lettres', 'sports'],
  E: ['economie'],
  C: ['economie', 'informatique']
};
