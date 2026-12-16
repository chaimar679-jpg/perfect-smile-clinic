export type Localized = { ar: string; fr: string; en: string };

export type Service = {
  id: string;
  icon: "sparkles" | "brush" | "implant" | "align" | "shield" | "baby";
  name: Localized;
  desc: Localized;
};

export const clinic = {
  name: "Perfect Smile",
  nameAr: "بيرفكت سمايل",
  specialty: { ar: "عيادة طب الأسنان", fr: "Clinique dentaire", en: "Dental clinic" },
  tagline: {
    ar: "ابتسامتك هي سر جمالك",
    fr: "Votre sourire est votre plus belle parure",
    en: "Your smile is your best accessory",
  },
  phoneDisplay: "+213 550 25 23 26",
  phoneLocal: "0550 25 23 26",
  phoneRaw: "+213550252326",
  whatsapp: "213550252326",
  address: {
    ar: "PR6V+W9V، مركز الشارع، ميلادي موسى وسط، زرالدة، الجزائر",
    fr: "PR6V+W9V, centre commercial, Miladi Moussa, Zéralda, Alger",
    en: "PR6V+W9V, Miladi Moussa centre, Zéralda, Algiers",
  },
  hours: {
    ar: "مفتوحة كل أيام الأسبوع · 09:00 — 22:00",
    fr: "Ouvert tous les jours · 09:00 — 22:00",
    en: "Open every day · 09:00 — 22:00",
  },
  rating: "4.7",
  reviews: 58,
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Perfect+Smile+dental+clinic+Zeralda",
  social: {
    facebook: "https://www.facebook.com/perfectosmile.dentalclinic.2025",
    instagram: "https://www.instagram.com/perfecotsmileclinic16",
    tiktok: "https://www.tiktok.com/@perfectosmiledenta1",
  },
  videos: [
    {
      id: "7716276432258829607",
      likes: "3K",
      image: "/images/clinic-avatar.jpg",
      title: { ar: "ابتسامات صنعت في عيادتنا", fr: "Des sourires faits chez nous", en: "Smiles made in our clinic" },
    },
    {
      id: "7718077260242111783",
      likes: "377",
      image: "/images/clinic-cover.jpg",
      title: { ar: "من يوميات العيادة", fr: "Au quotidien à la clinique", en: "Inside the clinic" },
    },
    {
      id: "7715145601544965409",
      likes: "468",
      image: "/images/clinic-avatar.jpg",
      title: { ar: "تقويم الأسنان ✨", fr: "Orthodontie ✨", en: "Braces ✨" },
    },
  ],
  about: {
    ar: [
      "في «بيرفكت سمايل» بزرالدة، نؤمن أن ابتسامة واحدة قادرة على تغيير كل شيء. فريقنا متخصص في توفير رعاية أسنان دقيقة، مريحة، وشفافة — من أول استشارة وحتى ابتسامتك النهائية.",
      "نجمع بين الخبرة الطبية والتقنيات الحديثة والتعامل الإنساني الذي يضعك في المقام الأول. استشارة هادئة، تشخيص واضح، خطة علاج مفهومة، ومتابعة حقيقية حتى تصل إلى النتيجة التي تحلم بها.",
    ],
    fr: [
      "À « Perfect Smile » à Zéralda, nous croyons qu'un seul sourire peut tout changer. Notre équipe propose des soins dentaires précis, confortables et transparents — de la première consultation à votre sourire final.",
      "Nous allions expertise médicale, technologies modernes et accompagnement humain. Une consultation sereine, un diagnostic clair, un plan de traitement compréhensible et un suivi réel jusqu'au résultat souhaité.",
    ],
    en: [
      "At Perfect Smile in Zéralda, we believe one smile can change everything. Our team delivers precise, comfortable and transparent dental care — from your first consultation to your final smile.",
      "We combine medical expertise, modern technology and genuinely human care: a calm consultation, a clear diagnosis, an easy-to-understand treatment plan and real follow-up until you reach the result you want.",
    ],
  },
  services: [
    {
      id: "consult",
      icon: "sparkles",
      name: { ar: "استشارة وفحص شامل", fr: "Consultation & bilan", en: "Consultation & check-up" },
      desc: {
        ar: "تشخيص دقيق بالصور، خطة علاج واضحة، وإجابة على كل أسئلتك دون استعجال.",
        fr: "Diagnostic précis par imagerie, plan de traitement clair et réponses à toutes vos questions.",
        en: "Accurate imaging diagnosis, a clear treatment plan and answers to all your questions.",
      },
    },
    {
      id: "clean",
      icon: "brush",
      name: { ar: "تنظيف وتبييض", fr: "Détartrage & blanchiment", en: "Cleaning & whitening" },
      desc: {
        ar: "إزالة الجير والبقع واستعادة بياض ابتسامتك بطرق آمنة ونتائج طبيعية.",
        fr: "Élimination du tartre et des taches, avec des méthodes sûres et un résultat naturel.",
        en: "Remove tartar and stains and restore a brighter smile safely and naturally.",
      },
    },
    {
      id: "roots",
      icon: "shield",
      name: { ar: "حشو وعلاج الجذور", fr: "Obturation & traitement radiculaire", en: "Fillings & root canal" },
      desc: {
        ar: "علاج الألم والتسوس بحرص، مع الحفاظ على السن قدر الإمكان.",
        fr: "Traitement de la douleur et des caries avec soin, en préservant la dent.",
        en: "Careful treatment of pain and decay while preserving your natural tooth.",
      },
    },
    {
      id: "align",
      icon: "align",
      name: { ar: "تقويم الأسنان", fr: "Orthodontie", en: "Braces & alignment" },
      desc: {
        ar: "تقويم ثابت أو شفاف لابتسامة متناسقة وراحة تدوم.",
        fr: "Appareils fixes ou transparents pour un sourire harmonieux et durable.",
        en: "Fixed or clear aligners for a harmonious, lasting smile.",
      },
    },
    {
      id: "implant",
      icon: "implant",
      name: { ar: "زراعة الأسنان", fr: "Implants dentaires", en: "Dental implants" },
      desc: {
        ar: "تعويض الأسنان المفقودة بحلول ثابتة، متينة، وشبيهة بالأسنان الطبيعية.",
        fr: "Remplacement des dents manquantes par des solutions stables et durables.",
        en: "Replace missing teeth with stable, durable, natural-looking solutions.",
      },
    },
    {
      id: "kids",
      icon: "baby",
      name: { ar: "طب الأسنان للأطفال", fr: "Soins pédodontiques", en: "Kids dentistry" },
      desc: {
        ar: "جو هادئ ولطيف يجعل أول زيارة لطفلك تجربة إيجابية.",
        fr: "Un environnement calme et doux pour que la première visite soit positive.",
        en: "A calm, gentle environment that makes your child's first visit a positive one.",
      },
    },
  ] as Service[],
};

export const schedule = {
  // 0 = Sunday ... 6 = Saturday
  openDays: [0, 1, 2, 3, 4, 5, 6],
  startHour: 9,
  endHour: 21,
  stepMinutes: 30,
  capacityPerSlot: 2,
};

export function allSlots(): string[] {
  const out: string[] = [];
  for (let h = schedule.startHour; h < schedule.endHour; h++) {
    for (let m = 0; m < 60; m += schedule.stepMinutes) {
      out.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    }
  }
  return out;
}
