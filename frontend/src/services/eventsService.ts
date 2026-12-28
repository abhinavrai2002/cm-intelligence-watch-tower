/**
 * Bihar Government Upcoming Events & Programs API Service
 * Communicates with FastAPI backend endpoints under /api/v1/events
 * with resilient dynamic date calculations relative to current time and
 * high-fidelity data for 16 major Bihar Government statewide programs.
 */

import { apiFetch, ApiError } from "./apiClient";
import { API_CONFIG } from "@/config/api.config";
import {
  GovtEventItem,
  GovtEventsSummary,
  GovtEventsListResponse,
} from "@/types/events";

export interface ServiceResult<T> {
  data: T | null;
  isFallback: boolean;
  error: string | null;
}

interface RawEventTemplate extends Omit<GovtEventItem, "event_date" | "days_remaining" | "countdown_label"> {
  offset_days: number;
}

export const RAW_GOVT_EVENT_TEMPLATES: RawEventTemplate[] = [
  {
    id: "EVT-BIH-01",
    offset_days: 2,
    title_hi: "बिहार राज्य मंत्रिमंडल की महत्वपूर्ण कैबिनेट बैठक",
    title_en: "High-Level Bihar State Cabinet Meeting",
    category: "CABINET",
    category_label_hi: "कैबिनेट बैठक",
    event_time: "11:30 AM IST",
    venue: "मुख्य सचिवालय, पुराना सचिवालय, पटना",
    district: "Patna",
    lead_department: "मंत्रिमंडल सचिवालय विभाग (Cabinet Secretariat)",
    lead_department_code: "CABINET",
    presided_by: "माननीय मुख्यमंत्री श्री सम्राट चौधरी",
    status: "CONFIRMED",
    status_label_hi: "पुष्टि (Confirmed)",
    agenda_points: [
      "1.25 लाख नई तृतीय श्रेणी सरकारी नियुक्तियों की प्रशासनिक स्वीकृति",
      "8 जिलों (मुजफ्फरपुर, भागलपुर, गया, पूर्णिया आदि) में नए औद्योगिक पार्कों की स्थापना",
      "हर घर गंगाजल आपूर्ति परियोजना के तृतीय चरण का वित्तीय आवंटन",
      "राज्य में आकस्मिक पाला व शीतलहर प्रबंधन राहत नियमावली 2026-27",
    ],
    expected_attendees: "समस्त कैबिनेट मंत्री, मुख्य सचिव व सभी विभागों के अपर मुख्य सचिव",
    key_initiatives: [
      "सात निश्चय पार्ट-2",
      "मिशन रोजगार",
      "गंगा जल आपूर्ति योजना",
    ],
    priority_level: "CRITICAL",
    is_cm_event: true,
    coordinating_officer: "अपर मुख्य सचिव, मंत्रिमंडल सचिवालय",
    livestream_available: true,
  },
  {
    id: "EVT-BIH-02",
    offset_days: 5,
    title_hi: "महात्मा बुद्ध अंतरराष्ट्रीय सांस्कृतिक एवं बौद्ध महोत्सव",
    title_en: "Bodh Gaya International Buddha Cultural Mahotsav",
    category: "CULTURE",
    category_label_hi: "संस्कृति व पर्यटन",
    event_time: "10:00 AM IST",
    venue: "कालचक्र मैदान, महाबोधि मंदिर परिसर, बोधगया",
    district: "Gaya",
    lead_department: "पर्यटन विभाग एवं कला, संस्कृति व युवा विभाग",
    lead_department_code: "TOURISM",
    presided_by: "माननीय मुख्यमंत्री श्री सम्राट चौधरी एवं माननीय पर्यटन मंत्री",
    status: "PREPARATIONS_UNDERWAY",
    status_label_hi: "तैयारी अंतिम चरण में",
    agenda_points: [
      "18 देशों के बौद्ध राजनयिक व भिक्षु प्रतिनिधिमंडलों का भव्य स्वागत",
      "बोधगया हेरिटेज कॉरिडोर के द्वितीय चरण का लोकार्पण",
      "अंतरराष्ट्रीय ध्यान केंद्र व पर्यटन सूचना कियोस्क नेटवर्क का उद्घाटन",
      "महाबोधि सांस्कृतिक प्रदर्शनी एवं लाइट-एंड-साउंड शो का शुभारंभ",
    ],
    expected_attendees: "25,000+ अंतरराष्ट्रीय व राष्ट्रीय तीर्थयात्री व प्रतिनिधि",
    key_initiatives: [
      "बौद्ध सर्किट विकास परियोजना",
      "हेरिटेज सिटी बोधगया मास्टर प्लान",
      "बिहार पर्यटन नीति",
    ],
    priority_level: "HIGH",
    is_cm_event: true,
    coordinating_officer: "जिला पदाधिकारी (डीएम), गया",
    livestream_available: true,
  },
  {
    id: "EVT-BIH-03",
    offset_days: 8,
    title_hi: "विश्वप्रसिद्ध हरिहर क्षेत्र सोनपुर मेला एवं सांस्कृतिक ग्राम महोत्सव",
    title_en: "World Famous Harihar Kshetra Sonepur Mela & Cultural Village Fair",
    category: "CULTURE",
    category_label_hi: "संस्कृति व पर्यटन",
    event_time: "04:30 PM IST",
    venue: "सोनपुर मेला मुख्य पंडाल एवं सांस्कृतिक मंच, सोनपुर (सारण)",
    district: "Saran",
    lead_department: "पर्यटन विभाग एवं जिला प्रशासन, सारण",
    lead_department_code: "TOURISM",
    presided_by: "माननीय मुख्यमंत्री श्री सम्राट चौधरी एवं उप मुख्यमंत्री",
    status: "CONFIRMED",
    status_label_hi: "पुष्टि (Confirmed)",
    agenda_points: [
      "एशिया के सबसे बड़े पारंपरिक मेले का औपचारिक शुभारंभ व सांस्कृतिक संध्या",
      "स्विस कॉटेज एवं एडवेंचर वाटर स्पोर्ट्स जोन का उद्घाटन",
      "बिहार राज्य हस्तशिल्प व खादी मंडप का भव्य विमोचन",
      "पारंपरिक पशु प्रदर्शनी एवं कृषक सहायता केंद्र की शुरुआत",
    ],
    expected_attendees: "1,00,000+ देश-विदेश के पर्यटक व स्थानीय नागरिक",
    key_initiatives: [
      "बिहार पर्यटन संवर्धन",
      "ग्रामीण हस्तशिल्प प्रोत्साहन",
      "हरिहर क्षेत्र विकास",
    ],
    priority_level: "HIGH",
    is_cm_event: true,
    coordinating_officer: "जिला पदाधिकारी (डीएम), सारण",
    livestream_available: true,
  },
  {
    id: "EVT-BIH-04",
    offset_days: 11,
    title_hi: "बिहार बिजनेस कनेक्ट - वैश्विक निवेशक सम्मेलन एवं उद्योग भूमि आवंटन",
    title_en: "Bihar Business Connect - Global Investors Summit & BIMCGL Land Allotment",
    category: "INVESTOR_SUMMIT",
    category_label_hi: "उद्योग एवं निवेश",
    event_time: "09:30 AM IST",
    venue: "ज्ञान भवन एवं सम्राट अशोक कन्वेंशन केंद्र, पटना",
    district: "Patna",
    lead_department: "उद्योग विभाग (Industries Department)",
    lead_department_code: "INDUSTRIES",
    presided_by: "माननीय मुख्यमंत्री श्री सम्राट चौधरी एवं उद्योग मंत्री",
    status: "CONFIRMED",
    status_label_hi: "पुष्टि (Confirmed)",
    agenda_points: [
      "₹50,000 करोड़ से अधिक के औद्योगिक समझौता ज्ञापनों (MoUs) पर हस्ताक्षर",
      "गया इंटीग्रेटेड मैन्युफैक्चरिंग सिटी (BIMCGL) के लिए प्रथम चरण भूमि आवंटन पत्र वितरण",
      "टेक्सटाइल, लेदर, लॉजिस्टिक्स व बायो-फ्यूल्स इकाइयों को सब्सिडी चेक",
      "प्लग-एंड-प्ले शेड 2.0 और औद्योगिक सिंगल विंडो पोर्टल का विस्तार",
    ],
    expected_attendees: "1,200+ राष्ट्रीय एवं वैश्विक उद्योगपति व निवेशक",
    key_initiatives: [
      "बिहार औद्योगिक निवेश प्रोत्साहन नीति",
      "बिहार टेक्सटाइल एवं लेदर पॉलिसी",
      "अमृत भारत औद्योगिक कॉरिडोर",
    ],
    priority_level: "CRITICAL",
    is_cm_event: true,
    coordinating_officer: "अपर मुख्य सचिव, उद्योग विभाग",
    livestream_available: true,
  },
  {
    id: "EVT-BIH-05",
    offset_days: 14,
    title_hi: "चौथा कृषि रोड मैप: राज्यव्यापी रबी महाभियान एवं किसान सम्मेलन",
    title_en: "Fourth Krishi Road Map: Statewide Rabi Mahabhiyan & Farmer Conclave",
    category: "AGRICULTURE",
    category_label_hi: "कृषि व ग्रामीण",
    event_time: "10:30 AM IST",
    venue: "डॉ. राजेंद्र प्रसाद केंद्रीय कृषि विश्वविद्यालय परिसर, पूसा (समस्तीपुर)",
    district: "Samastipur",
    lead_department: "कृषि विभाग एवं सहकारिता विभाग",
    lead_department_code: "AGRICULTURE",
    presided_by: "माननीय मुख्यमंत्री श्री सम्राट चौधरी एवं कृषि मंत्री",
    status: "SCHEDULED",
    status_label_hi: "शेड्यूल (Scheduled)",
    agenda_points: [
      "15 लाख प्रगतिशील किसानों को अनुदानित प्रमाणित बीज किटों का प्रत्यक्ष वितरण",
      "मक्का एवं मखाना प्रसंस्करण इकाइयों के लिए ₹250 करोड़ सब्सिडी चेक वितरण",
      "डिजिटल किसान पहचान पत्र व फसल क्षतिपूर्ति डायरेक्ट बेनिफिट ट्रांसफर (DBT)",
      "38 जिलों के लिए आधुनिक प्रचार-प्रसार कृषि रथों को हरी झंडी दिखाकर रवाना करना",
    ],
    expected_attendees: "20,000+ किसान, FPO प्रतिनिधि व कृषि वैज्ञानिक",
    key_initiatives: [
      "चौथा कृषि रोड मैप",
      "मखाना विकास मिशन",
      "सूक्ष्म सिंचाई (Drip Irrigation) योजना",
    ],
    priority_level: "HIGH",
    is_cm_event: true,
    coordinating_officer: "कृषि निदेशक, कृषि विभाग, बिहार",
    livestream_available: true,
  },
  {
    id: "EVT-BIH-06",
    offset_days: 18,
    title_hi: "मेगा रोजगार मेला एवं नव-नियुक्त 68,000 कर्मियों का नियुक्ति पत्र वितरण",
    title_en: "Statewide Mega Rozgar Mela & 68,000 Appointment Letters Distribution",
    category: "EMPLOYMENT",
    category_label_hi: "रोजगार व नियुक्तियां",
    event_time: "11:00 AM IST",
    venue: "ऐतिहासिक गांधी मैदान, पटना",
    district: "Patna",
    lead_department: "शिक्षा विभाग, स्वास्थ्य विभाग एवं सामान्य प्रशासन विभाग",
    lead_department_code: "EDUCATION",
    presided_by: "माननीय मुख्यमंत्री श्री सम्राट चौधरी",
    status: "PREPARATIONS_UNDERWAY",
    status_label_hi: "तैयारी जारी (Preparations Underway)",
    agenda_points: [
      "बीपीएससी द्वारा चयनित 45,000 माध्यमिक-उच्च माध्यमिक शिक्षकों को नियुक्ति पत्र",
      "स्वास्थ्य विभाग में 23,000 विशेषज्ञ डॉक्टरों, एएनएम व पैरामेडिकल स्टाफ की तैनाती",
      "डिजिटल सर्विस बुक और ऑन-स्पॉट स्कूल व अस्पताल पदस्थापन पत्र वितरण",
      "राज्य के उत्कृष्ट युवा प्रतिभाओं को विशेष मुख्यमंत्री मेधा सम्मान",
    ],
    expected_attendees: "75,000+ चयनित अभ्यर्थी, अभिभावक एवं प्रशासनिक अधिकारी",
    key_initiatives: [
      "मिशन 10 लाख सरकारी नौकरी व 10 लाख रोजगार",
      "बिहार राज्य शिक्षक नियुक्ति नियमावली",
      "स्वास्थ्य सेवा सुदृढ़ीकरण अभियान",
    ],
    priority_level: "CRITICAL",
    is_cm_event: true,
    coordinating_officer: "अपर मुख्य सचिव, शिक्षा विभाग",
    livestream_available: true,
  },
  {
    id: "EVT-BIH-07",
    offset_days: 22,
    title_hi: "हर घर नल का जल एवं स्वच्छ बिहार राष्ट्रीय समीक्षा महासम्मेलन",
    title_en: "Har Ghar Nal Ka Jal & Swachh Bihar National Review Summit",
    category: "INFRASTRUCTURE",
    category_label_hi: "अवसंरचना व जल",
    event_time: "02:00 PM IST",
    venue: "अधिवेशन भवन, पुराना सचिवालय परिसर, पटना",
    district: "Patna",
    lead_department: "लोक स्वास्थ्य अभियंत्रण विभाग (PHED) एवं पंचायती राज विभाग",
    lead_department_code: "PHED",
    presided_by: "माननीय मुख्यमंत्री व विभागीय मंत्री",
    status: "SCHEDULED",
    status_label_hi: "शेड्यूल (Scheduled)",
    agenda_points: [
      "38 जिलों के 1.14 लाख वार्डों में नल-जल अनुरक्षण मॉनिटरिंग ऐप 2.0 का लोकार्पण",
      "हर घर नल जल में 96.9% कवरेज की राष्ट्रीय Rank #5 उपलब्धि पर जिलों का सम्मान",
      "ग्रामीण ठोस एवं तरल अपशिष्ट प्रबंधन (SLWM) के 10,000 नए सोक-पिट्स का शुभारंभ",
      "आर्सेनिक एवं फ्लोराइड प्रभावित बस्तियों के लिए अत्याधुनिक वाटर ट्रीटमेंट प्लांट का लोकार्पण",
    ],
    expected_attendees: "3,000+ मुखिया, वार्ड सदस्य, जल अनुरक्षक व अभियंता",
    key_initiatives: [
      "हर घर नल का जल (सात निश्चय)",
      "स्वच्छ भारत मिशन ग्रामीण (ODF+)",
      "जल गुणवत्ता निगरानी व सर्विलांस (WQMIS)",
    ],
    priority_level: "HIGH",
    is_cm_event: true,
    coordinating_officer: "प्रधान सचिव, लोक स्वास्थ्य अभियंत्रण विभाग",
    livestream_available: true,
  },
  {
    id: "EVT-BIH-08",
    offset_days: 26,
    title_hi: "राजगीर महोत्सव एवं अंतरराष्ट्रीय खेल अकादमी व क्रिकेट स्टेडियम लोकार्पण",
    title_en: "Rajgir Mahotsav & International Sports Academy Grand Inauguration",
    category: "SPORTS",
    category_label_hi: "खेल व युवा",
    event_time: "04:00 PM IST",
    venue: "राज्य खेल अकादमी एवं अंतरराष्ट्रीय क्रिकेट स्टेडियम, राजगीर (नालंदा)",
    district: "Nalanda",
    lead_department: "कला, संस्कृति एवं युवा विभाग (खेल विभाग)",
    lead_department_code: "SPORTS",
    presided_by: "माननीय मुख्यमंत्री श्री सम्राट चौधरी",
    status: "SCHEDULED",
    status_label_hi: "शेड्यूल (Scheduled)",
    agenda_points: [
      "₹750 करोड़ लागत से निर्मित अंतरराष्ट्रीय क्रिकेट स्टेडियम एवं खेल परिसर का राष्ट्र को समर्पण",
      "एशियाई चैंपियंस ट्रॉफी की सफल मेजबानी के बाद विश्वस्तरीय हॉकी टर्फ 2.0 का शुभारंभ",
      "राष्ट्रीय खेलों में पदक विजेता 150 बिहारी खिलाड़ियों को आउट-ऑफ-टर्न पुलिस व प्रशासनिक नियुक्ति",
      "राजगीर महोत्सव का औपचारिक उद्घाटन व 3 दिवसीय सांस्कृतिक संध्या का आगाज",
    ],
    expected_attendees: "35,000+ खेल प्रेमी, खिलाड़ी, स्थानीय नागरिक व पर्यटक",
    key_initiatives: [
      "मेडल लाओ - नौकरी पाओ योजना",
      "बिहार खेल प्राधिकरण सुदृढ़ीकरण",
      "राजगीर टूरिज्म एंड स्पोर्ट्स हब",
    ],
    priority_level: "CRITICAL",
    is_cm_event: true,
    coordinating_officer: "महानिदेशक, बिहार राज्य खेल प्राधिकरण",
    livestream_available: true,
  },
  {
    id: "EVT-BIH-09",
    offset_days: 30,
    title_hi: "पटना मेट्रो रेल परियोजना: प्राथमिक कॉरिडोर ट्रायल रन एवं डिपो उद्घाटन",
    title_en: "Patna Metro Rail Project: Priority Corridor Trial Run & Depot Dedication",
    category: "INFRASTRUCTURE",
    category_label_hi: "अवसंरचना व जल",
    event_time: "11:30 AM IST",
    venue: "बैरिया आईएसबीटी मेट्रो डिपो एवं मलाही पकड़ी स्टेशन, पटना",
    district: "Patna",
    lead_department: "नगर विकास एवं आवास विभाग (UDHD) एवं पटना मेट्रो रेल निगम (PMRC)",
    lead_department_code: "UDHD",
    presided_by: "माननीय मुख्यमंत्री श्री सम्राट चौधरी एवं केंद्रीय शहरी विकास मंत्री",
    status: "SCHEDULED",
    status_label_hi: "शेड्यूल (Scheduled)",
    agenda_points: [
      "प्रायोरिटी कॉरिडोर (आईएसबीटी से मलाही पकड़ी) पर मेट्रो ट्रेन का औपचारिक हरी झंडी ट्रायल रन",
      "आधुनिक स्वचालित डिपो कंट्रोल सेंटर एवं विद्युत सब-स्टेशन का उद्घाटन",
      "पटना शहर में मल्टी-मॉडल ट्रांसपोर्ट हब के एकीकरण की घोषणा",
      "पटना मेट्रो स्मार्ट कार्ड एवं डिजिटल क्यूआर टिकटिंग ऐप का शुभारंभ",
    ],
    expected_attendees: "5,000+ शहरी नागरिक, मेट्रो अभियंता एवं प्रशासनिक अधिकारी",
    key_initiatives: [
      "पटना मेट्रो रेल परियोजना",
      "स्मार्ट सिटी पटना",
      "हरित शहरी गतिशीलता मिशन",
    ],
    priority_level: "CRITICAL",
    is_cm_event: true,
    coordinating_officer: "प्रबंध निदेशक (MD), पटना मेट्रो रेल निगम",
    livestream_available: true,
  },
  {
    id: "EVT-BIH-10",
    offset_days: 34,
    title_hi: "बिहार उद्यमिता शिखर सम्मेलन एवं स्टार्टअप इनोवेशन कॉन्क्लेव",
    title_en: "Bihar Entrepreneurship Summit & Startup Innovation Conclave",
    category: "INVESTOR_SUMMIT",
    category_label_hi: "उद्योग एवं निवेश",
    event_time: "10:00 AM IST",
    venue: "सम्राट अशोक कन्वेंशन केंद्र एवं बापू सभागार, पटना",
    district: "Patna",
    lead_department: "उद्योग विभाग एवं सूचना प्रावैधिकी विभाग (IT Dept)",
    lead_department_code: "INDUSTRIES",
    presided_by: "माननीय मुख्यमंत्री श्री सम्राट चौधरी एवं उद्योग मंत्री",
    status: "CONFIRMED",
    status_label_hi: "पुष्टि (Confirmed)",
    agenda_points: [
      "राज्य के 500+ शीर्ष स्टार्टअप्स को ₹10 लाख ब्याजमुक्त सीड-फंडिंग चेक वितरण",
      "बिहार स्टार्टअप हब (B-HUB) के नए इनक्यूबेशन सेंटर्स का लोकार्पण",
      "एंजेल इन्वेस्टर्स एवं वीसी फंड्स के साथ लाइव पिचिंग सत्र",
      "सफल युवा महिला उद्यमियों को 'बिहार वीमेन एंटरप्रेन्योर एक्सीलेंस अवार्ड'",
    ],
    expected_attendees: "3,500+ युवा उद्यमी, फाउंडर्स, छात्र व एंजेल निवेशक",
    key_initiatives: [
      "बिहार स्टार्टअप नीति 2022",
      "युवा उद्यमी योजना",
      "महिला उद्यमी योजना",
    ],
    priority_level: "HIGH",
    is_cm_event: true,
    coordinating_officer: "निदेशक, तकनीकी विकास एवं स्टार्टअप प्रभाग",
    livestream_available: true,
  },
  {
    id: "EVT-BIH-11",
    offset_days: 38,
    title_hi: "मिथिला मखाना महोत्सव एवं अंतरराष्ट्रीय जीआई उत्पाद एक्सपो",
    title_en: "Mithila Makhana Mahotsav & International GI Products Expo",
    category: "AGRICULTURE",
    category_label_hi: "कृषि व ग्रामीण",
    event_time: "11:00 AM IST",
    venue: "दरभंगा राज परिसर एवं जुबली हॉल, दरभंगा",
    district: "Darbhanga",
    lead_department: "उद्योग विभाग, कृषि विभाग एवं मखाना अनुसंधान केंद्र",
    lead_department_code: "AGRICULTURE",
    presided_by: "माननीय मुख्यमंत्री श्री सम्राट चौधरी एवं कृषि मंत्री",
    status: "SCHEDULED",
    status_label_hi: "शेड्यूल (Scheduled)",
    agenda_points: [
      "जीआई टैग प्राप्त 'मिथिला मखाना' के वैश्विक निर्यात विस्तार के लिए 12 अंतरराष्ट्रीय बायर्स के साथ एमओयू",
      "दरभंगा, मधुबनी, सहरसा व कटिहार के 10,000 मखाना उत्पादक किसानों को विशेष सहायता",
      "आधुनिक मखाना पॉपिंग एवं पैकेजिंग क्लस्टर का शिलान्यास",
      "मखाना आधारित मूल्यवर्धित उत्पादों (कुकीज, बार, पास्ता) की प्रदर्शनी",
    ],
    expected_attendees: "15,000+ किसान, निर्यातक व कृषि उद्यमी",
    key_initiatives: [
      "मखाना बोर्ड गठन",
      "एक जिला एक उत्पाद (ODOP)",
      "जीआई प्रमाणन विस्तार",
    ],
    priority_level: "HIGH",
    is_cm_event: true,
    coordinating_officer: "जिला पदाधिकारी (डीएम), दरभंगा",
    livestream_available: true,
  },
  {
    id: "EVT-BIH-12",
    offset_days: 43,
    title_hi: "खेलो इंडिया यूथ गेम्स एवं राष्ट्रीय खेल पदक विजेता अभिनंदन समारोह",
    title_en: "Khelo India Youth Games & National Sports Champions Felicitation",
    category: "SPORTS",
    category_label_hi: "खेल व युवा",
    event_time: "03:30 PM IST",
    venue: "पाटलिपुत्र खेल परिसर, कंकड़बाग, पटना",
    district: "Patna",
    lead_department: "खेल विभाग, बिहार सरकार",
    lead_department_code: "SPORTS",
    presided_by: "माननीय मुख्यमंत्री श्री सम्राट चौधरी एवं खेल मंत्री",
    status: "CONFIRMED",
    status_label_hi: "पुष्टि (Confirmed)",
    agenda_points: [
      "खेलो इंडिया एवं राष्ट्रीय खेल 2026 में पदक विजेता 150 खिलाड़ियों को ₹15 करोड़ का नकद पुरस्कार",
      "38 जिलों में नव-निर्मित 100 बहुउद्देशीय खेल शेड्स एवं इनडोर हॉलों का ई-लोकार्पण",
      "बिहार खेल छात्रवृत्ति 2026 के अंतर्गत 2,000 उदीयमान एथलीटों को वित्तीय सहायता",
      "बिहार राज्य खेल अकादमी के वार्षिक कैलेंडर एवं एथलीट ट्रैकिंग पोर्टल का विमोचन",
    ],
    expected_attendees: "8,000+ खिलाड़ी, कोच, खेल संघ प्रतिनिधि एवं छात्र",
    key_initiatives: [
      "मेडल लाओ - नौकरी पाओ",
      "मुख्यमंत्री खेल विकास कोष",
      "टैलेंट हंट अभियान",
    ],
    priority_level: "HIGH",
    is_cm_event: true,
    coordinating_officer: "महानिदेशक, बिहार राज्य खेल प्राधिकरण",
    livestream_available: true,
  },
  {
    id: "EVT-BIH-13",
    offset_days: 48,
    title_hi: "गंगा जल आपूर्ति योजना: नवादा एवं नालंदा तृतीय चरण विस्तार समीक्षा",
    title_en: "Ganga Water Supply Scheme: Nawada & Nalanda Phase-3 Expansion Review",
    category: "INFRASTRUCTURE",
    category_label_hi: "अवसंरचना व जल",
    event_time: "10:30 AM IST",
    venue: "मोकामा इंटेक वेल एवं नवादा वाटर ट्रीटमेंट प्लांट परिसर, नवादा",
    district: "Nawada",
    lead_department: "जल संसाधन विभाग एवं लोक स्वास्थ्य अभियंत्रण विभाग (PHED)",
    lead_department_code: "WATER_RESOURCES",
    presided_by: "माननीय मुख्यमंत्री श्री सम्राट चौधरी एवं जल संसाधन मंत्री",
    status: "SCHEDULED",
    status_label_hi: "शेड्यूल (Scheduled)",
    agenda_points: [
      "नवादा नगर परिषद के 33 वार्डों में शुद्ध पेयजल आपूर्ति के औपचारिक ट्रायल का निरीक्षण",
      "राजगीर व गयाजी में प्रतिदिन 5 लाख लीटर अतिरिक्त रिफाइंड जल भंडारण क्षमता का लोकार्पण",
      "फल्गु नदी में रबर डैम के द्वितीय चरण के जल प्रवाह प्रबंधन की तकनीकी समीक्षा",
      "दक्षिण बिहार के भूजल स्तर सुधार के लिए कृत्रिम रिचार्ज वेल्स नेटवर्क की शुरुआत",
    ],
    expected_attendees: "3,500+ स्थानीय नागरिक, जल वैज्ञानिक एवं अभियंता",
    key_initiatives: [
      "गंगा जल आपूर्ति योजना (हर घर गंगाजल)",
      "जल-जीवन-हरियाली अभियान",
      "दक्षिणी बिहार जल सुरक्षा",
    ],
    priority_level: "CRITICAL",
    is_cm_event: true,
    coordinating_officer: "सचिव, जल संसाधन विभाग",
    livestream_available: true,
  },
  {
    id: "EVT-BIH-14",
    offset_days: 54,
    title_hi: "बिहार स्टेट पावर: कजरा एवं पीरपैंती 1,000 MW सोलर मेगा पार्क शिलान्यास",
    title_en: "Bihar State Power: Kajra & Pirpainti 1,000 MW Solar Mega Park Groundbreaking",
    category: "INFRASTRUCTURE",
    category_label_hi: "अवसंरचना व जल",
    event_time: "12:00 PM IST",
    venue: "सोलर पावर पार्क स्थल, कजरा (लखीसराय)",
    district: "Lakhisarai",
    lead_department: "ऊर्जा विभाग एवं बिहार स्टेट पावर होल्डिंग कंपनी (BSPHCL)",
    lead_department_code: "ENERGY",
    presided_by: "माननीय मुख्यमंत्री श्री सम्राट चौधरी एवं ऊर्जा मंत्री",
    status: "SCHEDULED",
    status_label_hi: "शेड्यूल (Scheduled)",
    agenda_points: [
      "लखीसराय (कजरा) में 250 MW सोलर प्लांट एवं बैटरी स्टोरेज सिस्टम का शिलान्यास",
      "भागलपुर (पीरपैंती) में 450 MW सोलर परियोजना के भूमि पूजन की शुरुआत",
      "ग्रीन एनर्जी ओपन एक्सेस पोर्टल 2.0 का लोकार्पण",
      "बिहार के 10 लाख किसानों को कृषि फीडर पर सौर-ऊर्जा संचालित पंपों का कनेक्शन",
    ],
    expected_attendees: "10,000+ स्थानीय नागरिक, ऊर्जा विशेषज्ञ व तकनीकी टीमें",
    key_initiatives: [
      "बिहार सौर ऊर्जा नीति 2023",
      "कुसुम योजना (KUSUM)",
      "हरित ऊर्जा आत्मनिर्भर बिहार",
    ],
    priority_level: "HIGH",
    is_cm_event: true,
    coordinating_officer: "सीएमडी, बिहार स्टेट पावर होल्डिंग कंपनी",
    livestream_available: true,
  },
  {
    id: "EVT-BIH-15",
    offset_days: 62,
    title_hi: "विश्व प्रसिद्ध पितृपक्ष महासंगम एवं विष्णुपद कॉरिडोर विकास समीक्षा",
    title_en: "Pitrupaksha Mahasangam & Vishnupad Temple Corridor Development Review",
    category: "CULTURE",
    category_label_hi: "संस्कृति व पर्यटन",
    event_time: "02:30 PM IST",
    venue: "विष्णुपद मंदिर परिसर एवं समाहरणालय सभागार, गयाजी",
    district: "Gaya",
    lead_department: "पर्यटन विभाग, राजस्व एवं भूमि सुधार विभाग व जिला प्रशासन",
    lead_department_code: "TOURISM",
    presided_by: "माननीय मुख्यमंत्री श्री सम्राट चौधरी",
    status: "UPCOMING",
    status_label_hi: "आगामी (Upcoming)",
    agenda_points: [
      "विष्णुपद मंदिर कॉरिडोर परियोजना (लागत ₹1,200 करोड़) की विस्तृत डीपीआर एवं भूमि अधिग्रहण समीक्षा",
      "फल्गु नदी में निरंतर जल भंडारण हेतु सीता कुंड एवं देवघाट पर अतिरिक्त रबर डैम की योजना",
      "तीर्थयात्रियों के लिए 50,000 क्षमता वाले टेंट सिटी एवं शेड कॉम्प्लेक्स की समीक्षा",
      "डिजिटल पिंड दान पोर्टल एवं हेल्पलाइन 14417 के राष्ट्रीय प्रचार का शुभारंभ",
    ],
    expected_attendees: "पंडा समिति, तीर्थ पुरोहित, स्थानीय जनप्रतिनिधि एवं वरिष्ठ अधिकारी",
    key_initiatives: [
      "गयाजी विष्णुपद कॉरिडोर",
      "फल्गु रबर डैम 2.0",
      "धार्मिक पर्यटन सर्किट",
    ],
    priority_level: "HIGH",
    is_cm_event: true,
    coordinating_officer: "जिला पदाधिकारी (डीएम), गया",
    livestream_available: true,
  },
  {
    id: "EVT-BIH-16",
    offset_days: 70,
    title_hi: "115वें बिहार दिवस की शीर्ष समिति बैठक एवं थीम लोगो विमोचन",
    title_en: "115th Bihar Diwas Apex Committee Meeting & Global Theme Unveiling",
    category: "PLANNING",
    category_label_hi: "राज्य महोत्सव योजना",
    event_time: "03:30 PM IST",
    venue: "संवाद कक्ष, मुख्यमंत्री सचिवालय, पटना",
    district: "Patna",
    lead_department: "शिक्षा विभाग एवं सूचना व जनसंपर्क विभाग (IPRD)",
    lead_department_code: "EDUCATION",
    presided_by: "माननीय मुख्यमंत्री श्री सम्राट चौधरी",
    status: "UPCOMING",
    status_label_hi: "आगामी (Upcoming)",
    agenda_points: [
      "बिहार दिवस के मुख्य थीम ('युवा शक्ति, विरासत एवं आत्मनिर्भर बिहार') का चयन",
      "38 जिलों के साथ-साथ दिल्ली, मुंबई, कोलकाता एवं 15 वैश्विक दूतावासों में समारोह की रूपरेखा",
      "बिहार गौरव सम्मान के नामांकन दिशा-निर्देशों का विमोचन",
      "राज्य के 75,000 सरकारी विद्यालयों में राज्यव्यापी पेंटिंग, वाद-विवाद व विज्ञान प्रदर्शनी कैलेंडर जारी करना",
    ],
    expected_attendees: "शीर्ष प्रशासनिक समिति, बुद्धिजीवी, साहित्यकार व प्रमुख सचिव",
    key_initiatives: [
      "बिहार दिवस राज्यव्यापी उत्सव",
      "बिहार गौरव सम्मान",
      "विरासत संरक्षण अभियान",
    ],
    priority_level: "HIGH",
    is_cm_event: true,
    coordinating_officer: "सचिव, सूचना एवं जनसंपर्क विभाग (IPRD)",
    livestream_available: true,
  },
];

/**
 * Computes dynamic upcoming dates and countdowns relative to current execution time
 */
export function getDynamicGovtEvents(): GovtEventItem[] {
  const today = new Date();
  return RAW_GOVT_EVENT_TEMPLATES.map((item) => {
    const eventDate = new Date(today);
    eventDate.setDate(today.getDate() + item.offset_days);

    const yyyy = eventDate.getFullYear();
    const mm = String(eventDate.getMonth() + 1).padStart(2, "0");
    const dd = String(eventDate.getDate()).padStart(2, "0");
    const event_date = `${yyyy}-${mm}-${dd}`;

    const { offset_days, ...rest } = item;
    return {
      ...rest,
      event_date,
      days_remaining: offset_days,
      countdown_label: `${offset_days} दिन शेष`,
    };
  });
}

export const FALLBACK_GOVT_EVENTS: GovtEventItem[] = getDynamicGovtEvents();

export function computeEventsSummary(events: GovtEventItem[]): GovtEventsSummary {
  const total = events.length;
  const cmEvents = events.filter((e) => e.is_cm_event).length;
  const confirmed = events.filter((e) => e.status === "CONFIRMED").length;
  const thisWeek = events.filter((e) => e.days_remaining <= 7).length;
  const thisMonth = events.filter((e) => e.days_remaining <= 30).length;
  const depts = new Set(events.map((e) => e.lead_department_code)).size;
  const districts = new Set(events.map((e) => e.district)).size;

  const catBreakdown: Record<string, number> = {};
  events.forEach((e) => {
    catBreakdown[e.category] = (catBreakdown[e.category] || 0) + 1;
  });

  return {
    total_upcoming_events: total,
    cm_events_count: cmEvents,
    confirmed_events_count: confirmed,
    this_week_events_count: thisWeek,
    this_month_events_count: thisMonth,
    participating_departments_count: depts,
    covered_districts_count: districts,
    categories_breakdown: catBreakdown,
    last_updated: new Date().toISOString(),
  };
}

export const FALLBACK_GOVT_EVENTS_SUMMARY: GovtEventsSummary = computeEventsSummary(FALLBACK_GOVT_EVENTS);

export interface GetUpcomingEventsParams {
  category?: string;
  district?: string;
  status?: string;
  timeframe?: "WEEK" | "MONTH" | "ALL";
  search?: string;
}

export const EventsService = {
  /**
   * Fetch all upcoming government programs with optional filtering
   */
  async getUpcomingEvents(
    params: GetUpcomingEventsParams = {}
  ): Promise<ServiceResult<GovtEventsListResponse>> {
    try {
      const query = new URLSearchParams();
      if (params.category && params.category !== "ALL") {
        query.set("category", params.category);
      }
      if (params.district && params.district !== "ALL") {
        query.set("district", params.district);
      }
      if (params.status && params.status !== "ALL") {
        query.set("status", params.status);
      }
      if (params.timeframe && params.timeframe !== "ALL") {
        query.set("timeframe", params.timeframe);
      }
      if (params.search && params.search.trim()) {
        query.set("search", params.search.trim());
      }

      const qs = query.toString() ? `?${query.toString()}` : "";
      const response = await apiFetch<GovtEventsListResponse>(
        `${API_CONFIG.endpoints.eventsUpcoming}${qs}`
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const errorMsg =
        err instanceof ApiError
          ? `${err.statusCode || err.code}: ${err.message}`
          : err instanceof Error
          ? err.message
          : "Unknown error fetching upcoming events";

      // Recompute dynamic events with current date
      const dynamicEvents = getDynamicGovtEvents();
      let filtered = [...dynamicEvents];

      if (params.category && params.category !== "ALL") {
        filtered = filtered.filter(
          (e) =>
            e.category.toUpperCase() === params.category?.toUpperCase() ||
            e.category_label_hi.includes(params.category || "")
        );
      }
      if (params.district && params.district !== "ALL") {
        filtered = filtered.filter(
          (e) => e.district.toLowerCase() === params.district?.toLowerCase()
        );
      }
      if (params.status && params.status !== "ALL") {
        filtered = filtered.filter((e) => e.status === params.status);
      }
      if (params.timeframe === "WEEK") {
        filtered = filtered.filter((e) => e.days_remaining <= 7);
      } else if (params.timeframe === "MONTH") {
        filtered = filtered.filter((e) => e.days_remaining <= 30);
      }
      if (params.search && params.search.trim()) {
        const q = params.search.trim().toLowerCase();
        filtered = filtered.filter(
          (e) =>
            e.title_hi.toLowerCase().includes(q) ||
            e.title_en.toLowerCase().includes(q) ||
            e.venue.toLowerCase().includes(q) ||
            e.lead_department.toLowerCase().includes(q)
        );
      }

      filtered.sort((a, b) => a.days_remaining - b.days_remaining);

      const categories = Array.from(new Set(dynamicEvents.map((e) => e.category)));
      const districts = Array.from(new Set(dynamicEvents.map((e) => e.district)));
      const summary = computeEventsSummary(dynamicEvents);

      return {
        data: {
          total: dynamicEvents.length,
          filtered: filtered.length,
          categories,
          districts,
          events: filtered,
          summary,
        },
        isFallback: true,
        error: errorMsg,
      };
    }
  },

  /**
   * Fetch executive summary KPIs for events
   */
  async getSummary(): Promise<ServiceResult<GovtEventsSummary>> {
    try {
      const response = await apiFetch<GovtEventsSummary>(
        API_CONFIG.endpoints.eventsSummary
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const errorMsg =
        err instanceof ApiError
          ? `${err.statusCode || err.code}: ${err.message}`
          : err instanceof Error
          ? err.message
          : "Unknown error fetching events summary";

      const dynamicEvents = getDynamicGovtEvents();
      return {
        data: computeEventsSummary(dynamicEvents),
        isFallback: true,
        error: errorMsg,
      };
    }
  },

  /**
   * Fetch a single event dossier by ID
   */
  async getEventById(id: string): Promise<ServiceResult<GovtEventItem>> {
    try {
      const response = await apiFetch<GovtEventItem>(
        `${API_CONFIG.endpoints.eventDetail}/${id}`
      );
      return {
        data: response.data,
        isFallback: false,
        error: null,
      };
    } catch (err: unknown) {
      const errorMsg =
        err instanceof ApiError
          ? `${err.statusCode || err.code}: ${err.message}`
          : err instanceof Error
          ? err.message
          : "Unknown error fetching event detail";
      const dynamicEvents = getDynamicGovtEvents();
      const found = dynamicEvents.find((e) => e.id === id) || null;
      return {
        data: found,
        isFallback: true,
        error: errorMsg,
      };
    }
  },
};
