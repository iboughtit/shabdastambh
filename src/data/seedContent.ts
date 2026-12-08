import { Article, BreakingAlert, Reel, SiteSettings } from '../types';

export const MEDIA_ASSETS = {
  heroMain:
    'https://lh3.googleusercontent.com/aida/ALJJyrCaf4QR-t3dv32MGLqGxt68tXUg9kwXLA4Eo703gEYL4WB_4LHtgGTS--kDNK0ynnm_bfdaej8rDYTrOh51tnZCd1uz6BDBw8bJNcm8KnsZxODdZo2Pg8pYVIPpuDeqC-HblxpIH7aDPOY81gBzZQmVGd9Yd79RYXipsOnEpe2p7kB8ORXuJtbg6_A5n550rBNj-mIERRsuhl5kMIoj4Tljqw9Mb-kA7E55thk4Csg5pLa-',
  heroSidePolitics:
    'https://lh3.googleusercontent.com/aida/ALJJyrAiIKRzjjZO1HJU96wRP7i-QVbCt5MB0M90SfWyy1IdNP-KVeyaRjYaPrWlKSGEVISe1EbsPG6AbHAJlGorQI_i6JEYIsV3g6JYHnw7_019qFSWhB4eZ3sGd3J_um0ONXKO-ybaS3Csyaro9kCgYFUxGgDvPZeRxtBKswAVRDWpmZ7BXX47eRTby0ive5oao63fWJY5LvHQGmVZgxPplYdvNOVp_TAkxO9n37RoirKGsjCb3A',
  heroSideTech:
    'https://lh3.googleusercontent.com/aida/ALJJyrCisP0n35LsRh1i7-HrIzJ4WOvW1150gZW_2KX5bd8HF7MjFgA5SvZb9stp0rr2TMMIcBz4PZCvIsgwVMMp8aOqkkouPVWB87b2vRsTmR6Ndc83T_FPR9GHrwUBcJD8XypPm_Z3s1VmmYwqJfqRfygkDCu3g_OI5KbLEFYXx5nZynRtlZM_fdA7DIDBT9mHqNZuV_f4aIlaVA2dy6pZBfCkcx26LrhG_T0n3eRYHFUWIwJwKFE',
  heroSideSports:
    'https://lh3.googleusercontent.com/aida/ALJJyrA9aSRle8gzZIb2-jJYBIYGLZvy9pET87dpGqMit4ADMCGMK-K2ErB-B3OnU0cD1s_SJxYa4XvKky9_5NwlWgFVB9wHKm4gJdyOduzEsRG4LLa9lXS0Uj_7A4I9u5FvGLAhvaNnRMuwfmnZ6LkZEZNJqxKLGE-M7zj_JDSjCSj8Zlj7jl5TqFpIwVsOX5UvBZnUeDM7MfKiQea-lbXLtRyYd6oG2_3ccrvOyBxw1iRtL1EtzVE',
  newsMaharashtra:
    'https://lh3.googleusercontent.com/aida/ALJJyrBUUYwmXI1snrKg6-DGRtDwzTwo-3cRXzyiAWTLDf7r1drtri9M3RMmeY39afPhVqbnajCP7I_B-0IqpiD0IvsNaSOexB3O40Rbj9_0yBLz0vfLgOPmWle0lFmv9NNANHgsw3bjPnBkL1OOmDz00ik9Qv4RHqs9SX1nc6tHMwZeCBnrzrHW0ta8tCUz23O0lUT91uOvd-neR85eG4whMwwaBAwxdkQUl2SD2b4NVKnlz_TtoW35mo6w4Q',
  newsBusiness:
    'https://lh3.googleusercontent.com/aida/ALJJyrAN120fPjMUsSaTLd-NMy6u1zpPRQB2Ah7c4jsWjBJu6tD6SGKIqT8e7KSrVeO1m7a1lTpNcLl-qBRLDxo_OYCPT51MW5pIoUM_8288yyAe-YBk3BLWRfmB8XwfI0GYEzphzS1zK55cR1-0jZ0_dd6c7ZL1bydQGGB-RLAGAkoy4IcCAaAjwR3tLDal9DrFHgo6bANeN8n9BccgW5qSIjuK9NPIf7nZ9TxQBSvrT_wF7YrVv2O9ww',
  newsEntertainment:
    'https://lh3.googleusercontent.com/aida/ALJJyrAd2d3yFoZ1pT3Cdu9mkxMkcqtDGFaPZ-tKl-VJXyRf0aKFivnZAyKnUkUvL2jN3UewUs1v884wgBoVjscT6GBOqpZoh5tuuK8OZEQnPg2aXMUMg9fFOwB4Az36xhJpPNlutbd3efgFkzK7qm9heKuZEvR3qcmqUtdy-IJGQmNcKsv2yefXDNZvZuSIpBeDGjzeJYJx33VT4Xd4FzeNNDAwYkxbAwoXLSOUfdBw9gBjQdE-a6PdRi2Kd9sw7g',
  videoThumbStudio:
    'https://lh3.googleusercontent.com/aida/ALJJyrCAkRj9grEwNuNxPxc_GDA7Su0r1Kzbk6ahdaHcfVAVaWCzQRI75q1-uXvffvDvHXPNaWBiG8CLKI_lqTnWywHhLxpsOD_nZ_hIRgi6bYLejPtu44J7n_kVAhs0iSY8wFVpoLd3DgBCdvPJjGZ6yi0tULLauLK23UGKexGr9J_EK7nkV4hFcX9nzoMb26JWkUvp1z7YBkhQxKYl-tfr9dRvudWlCQJ75IGWTm_78QzcH4AVT0BRoQ',
  videoThumbField:
    'https://lh3.googleusercontent.com/aida/ALJJyrByUm7ZBOGbBG3zXvYuzaoq_ZEQSWROaSUQwDBjtZBPfx2PXC8jqxjHXY8jFdu0amTGoP02hRHEge9PfLdQHyFxfc-VCrtgL4ibYI761hVm2aif43vFL2ru7CYB5W6LEMpv45JhbnLlxodb92LcNmZHavYD6ojgBIm9RUaemJpZMgKFyoLH8p098CmiFvcNhwx7NkyAMjBJ5iiGE1eiCT7-JJR7403L3HOcSXA3qp11jseIP8WEnA',
  reelKonkanRail:
    'https://lh3.googleusercontent.com/aida/ALJJyrBvmN3LhupZwhc4i7R0eekLO0lDiqAZciNOS4o-JQH-b0sDcNiqxJewI3wn59j6e7pKordtueQ6gBkmGQWXjJChloEelBfMXXoQUsjPNT83yxuV3LJp6gU2VGbLN7NmmT1esZKlO4PFgk52zPGftUF12BH5pQoGfFkSkce1Zs605-OB9jL4hgYYgGiYM_aj_hDAiSxxJr1IP6aJ3aYv97ro6GLx2xiVnNFIzoDQdXWUFrgd9TAljSz3ZD0',
  reelMumbaiMetro:
    'https://lh3.googleusercontent.com/aida/ALJJyrAnHSlQJimZpndWvAlWOEXwQOTud2sNZriSdNPGgNkcEb1XtucngIPNUAAxAFrPEYAFvA_tynuum3KGhdAt8Hvz9BubEx-P1Es7yL2FMxgARZhFzOrVA9Ym2LeVljcUrTQFjXp7D2EIz3LZIaMMFk7A7YF9J0WQzkaKeSrGdajvMnCsf5cMEf1ehTGQgm7EDU6tiLA8ICK9jQFKPWoK36AaFyo5XTNvuNg85kYAkmPN-OVuhzgEg7JWgxy3',
  reelBudgetExplainer:
    'https://lh3.googleusercontent.com/aida/ALJJyrBkjWF2WDMXvA_6HcdjA_XybHv4kaoSCi5fw7Rgdc0b-794d8GVmL24IeaMNPz-tEJqxV5ReXh4wkqJv6SV0Xb61NhSSF8q2dhoyx4nzz2LnJPIYbJ6Q38jomoqJHyuH1VL5Hku37PtlJcUNPZREG90lj-MYR0mpkyT18BlcwC2fdkyS2f1WwDvq6BEnCJxjdUA65L5-P7bGm-WcoCjNxC_ZNb09BHvytnMKcAiJCzioDLPQ6dJevzF1fqvNm0EwA',
};

export const MEDIA_LIBRARY_ITEMS = [
  { id: 'media-1', label: 'Konkan Coastal Expressway', aspect: '16:9', url: MEDIA_ASSETS.heroMain },
  { id: 'media-2', label: 'Maharashtra Legislative Assembly', aspect: '4:3', url: MEDIA_ASSETS.heroSidePolitics },
  { id: 'media-3', label: 'Pune Semiconductor Cleanroom', aspect: '4:3', url: MEDIA_ASSETS.heroSideTech },
  { id: 'media-4', label: 'Wankhede Floodlights Test', aspect: '4:3', url: MEDIA_ASSETS.heroSideSports },
  { id: 'media-5', label: 'Pune Metro Elevated Corridor', aspect: '16:9', url: MEDIA_ASSETS.newsMaharashtra },
  { id: 'media-6', label: 'Mumbai BKC Financial Towers', aspect: '16:9', url: MEDIA_ASSETS.newsBusiness },
  { id: 'media-7', label: 'IFFI Marathi Cinema Stage', aspect: '16:9', url: MEDIA_ASSETS.newsEntertainment },
  { id: 'media-8', label: 'Prime News Studio Bulletin', aspect: '16:9', url: MEDIA_ASSETS.videoThumbStudio },
  { id: 'media-9', label: 'Vidarbha Canal Field Report', aspect: '16:9', url: MEDIA_ASSETS.videoThumbField },
  { id: 'media-10', label: 'Reel: Konkan Coastal Rail', aspect: '9:16', url: MEDIA_ASSETS.reelKonkanRail },
  { id: 'media-11', label: 'Reel: Mumbai Metro Aqua Line', aspect: '9:16', url: MEDIA_ASSETS.reelMumbaiMetro },
  { id: 'media-12', label: 'Reel: RBI Rate Explainer', aspect: '9:16', url: MEDIA_ASSETS.reelBudgetExplainer },
];

export const INITIAL_SETTINGS: SiteSettings = {
  publicationName: 'SHABDastambh News',
  tagline: 'Independent bilingual digital journalism covering Maharashtra, national affairs, business, technology, and public policy.',
  deskEmail: 'desk@shabdastambhnews.in',
  instagramHandle: '@shabdhastambhnews',
  autoplayReels: true,
};

export const INITIAL_BREAKING_ALERTS: BreakingAlert[] = [
  {
    id: 'brk-konkan-rail',
    headline: 'Maharashtra Cabinet approves ₹42,000 Cr Konkan Coastal Rail & Expressway Link',
    language: 'en',
    active: true,
    linkedArticleId: 'art-konkan-rail',
    authorId: 'newsroom_seed',
  },
  {
    id: 'brk-winter-session',
    headline: 'शीतकालीन सत्र में किसानों के राहत पैकेज और शहरी परिवहन पर सर्वदलीय सहमति',
    language: 'hi',
    active: true,
    linkedArticleId: 'art-winter-session',
    authorId: 'newsroom_seed',
  },
  {
    id: 'brk-rbi-repo',
    headline: 'RBI holds repo rate steady as manufacturing output hits 14-month high',
    language: 'en',
    active: true,
    linkedArticleId: 'art-rbi-repo',
    authorId: 'newsroom_seed',
  },
];

export const INITIAL_ARTICLES: Article[] = [
  {
    id: 'art-konkan-rail',
    title: 'Maharashtra clears ₹42,000 crore coastal rail corridor linking Mumbai, Raigad and Ratnagiri',
    excerpt:
      'Phase-one tenders for the high-capacity freight and passenger link will open in January, cutting Konkan travel time by nearly three hours while connecting three port clusters.',
    body: `MUMBAI — The Maharashtra Cabinet on Tuesday cleared the detailed project report for the ₹42,000 crore Konkan Coastal Rail and Expressway Link, marking the state's largest multimodal transit investment along the western shoreline.

Officials from the Maharashtra State Infrastructure Development Corporation confirmed that phase-one tenders will open in January 2027, spanning 298 kilometres from Panvel through Alibaug, Roha, Chiplun, and Ratnagiri before tying into deep-water port spurs.

Designed for 160 km/h semi-high-speed passenger trains alongside dedicated double-stack freight corridors, the alignment is projected to reduce Mumbai-to-Ratnagiri travel times by nearly three hours during peak monsoon and festival seasons.

"Every district along the Konkan coast has asked for resilient all-weather logistics," said a senior transport planner at Mantralaya. "By integrating container terminals at Jaigad and Dighi directly with the rail spine, horticulture exporters and fisheries cooperatives will gain same-day cold-chain access to Navi Mumbai."

Environmental clearances include 44 kilometres of elevated viaducts over estuarine mangroves and acoustic barriers near coastal bird sanctuaries. Land acquisition is expected to be completed through negotiated consent packages by mid-2027.`,
    category: 'Maharashtra',
    author: 'Rajesh Kulkarni, State Bureau',
    placement: 'Hero Lead',
    status: 'Published',
    language: 'en',
    imageUrl: MEDIA_ASSETS.heroMain,
    readTime: '5 MIN READ',
    publishedLabel: '08 DEC 2026',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-winter-session',
    title: 'शीतकालीन सत्र: किसानों के राहत पैकेज और शहरी परिवहन पर सर्वदलीय सहमति',
    excerpt:
      'नागपुर में आयोजित विधानमंडल के शीतकालीन सत्र में विदर्भ व मराठवाड़ा के किसानों के लिए विशेष सिंचाई सहायता और मेट्रो विस्तार प्रस्ताव पारित।',
    body: `नागपुर — महाराष्ट्र विधानमंडल के शीतकालीन सत्र के दूसरे दिन किसानों के राहत पैकेज और प्रमुख महानगरों में एकीकृत सार्वजनिक परिवहन नीति पर सर्वदलीय सहमति बन गई।

सदन में पेश किए गए प्रस्ताव के तहत बेमौसम बारिश से प्रभावित कपास, सोयाबीन और प्याज उत्पादक किसानों को सीधे बैंक खातों में सहायता राशि हस्तांतरित की जाएगी। कृषि विभाग ने 15 दिनों के भीतर जिला स्तर पर सर्वेक्षण पूरा करने का निर्देश जारी किया है।

शहरी विकास मंत्रालय ने मुंबई, पुणे और नागपुर में कॉमन मोबिलिटी कार्ड को फीडर इलेक्ट्रिक बसों से जोड़ने की घोषणा की। विपक्ष और सत्ता पक्ष के सदस्यों ने ग्रामीण कोल्ड-चेन नेटवर्क को प्राथमिक कृषि सहकारी समितियों से जोड़ने के सुझाव का स्वागत किया।`,
    category: 'Politics',
    author: 'Priya Sawant',
    placement: 'Hero Side',
    status: 'Published',
    language: 'hi',
    imageUrl: MEDIA_ASSETS.heroSidePolitics,
    readTime: '4 MIN READ',
    publishedLabel: '35m ago',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-pune-semiconductor',
    title: 'Pune semiconductor packaging hub signs ₹6,800 Cr R&D pact with IIT Bombay',
    excerpt:
      'The joint consortium will establish an advanced OSAT testing line in Chakan and train 4,500 silicon verification engineers over five years.',
    body: `PUNE — A consortium of domestic electronics manufacturers and global substrate suppliers has signed a ₹6,800 crore research and advanced packaging agreement with IIT Bombay to anchor Pune's upcoming semiconductor corridor in Chakan.

The five-year partnership will build shared failure-analysis cleanrooms, thermal reliability labs, and automotive-grade silicon packaging testbeds catering to India's electric vehicle and telecom hardware ecosystems.

Faculty leads at IIT Bombay noted that the initiative will fund 300 doctoral fellowships and hands-on fabless verification bootcamps for engineering colleges across Maharashtra.`,
    category: 'Technology',
    author: 'Ananya Deshmukh',
    placement: 'Hero Side',
    status: 'Published',
    language: 'en',
    imageUrl: MEDIA_ASSETS.heroSideTech,
    readTime: '4 MIN READ',
    publishedLabel: '1h ago',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-wankhede-test',
    title: 'Wankhede gears up for decisive day-night Test with pace-friendly surface',
    excerpt:
      'Curators retain an even grass cover under Mumbai floodlights as India fine-tunes its bowling combination for the series finale.',
    body: `MUMBAI — Groundsmen at Wankhede Stadium have left a disciplined 4mm layer of live grass on the central strip ahead of Friday's decisive day-night Test, setting up an intriguing contest between seam movement under the twilight breeze and spin on days four and five.

Mumbai Cricket Association officials confirmed that upgraded LED stadium towers have undergone glare calibration to improve pink-ball visibility along the Marine Drive end. Over 32,000 spectators are expected daily with dedicated Western Railway late-night shuttle services.`,
    category: 'Sports',
    author: 'Rohan Patwardhan',
    placement: 'Hero Side',
    status: 'Published',
    language: 'en',
    imageUrl: MEDIA_ASSETS.heroSideSports,
    readTime: '3 MIN READ',
    publishedLabel: '2h ago',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-pune-metro-feeder',
    title: 'Pune Metro Phase-2 feeder buses launch across 14 IT corridor stations',
    excerpt:
      'Commuters using unified smart cards will receive a 20% discount on last-mile electric shuttles starting next Monday.',
    body: `PUNE — MahaMetro and PMPML have jointly rolled out 90 air-conditioned electric feeder buses linking 14 elevated stations along the Hinjewadi, Baner, and Shivajinagar corridors.

Buses will depart every six minutes during peak office hours between 8:00 AM and 11:30 AM, synced directly with train arrivals via live platform display boards. Commuters tapping the unified Pune One Mobility Card will automatically receive a 20% fare rebate on connecting shuttle legs.`,
    category: 'Local News',
    author: 'Ananya Deshmukh',
    placement: 'Top Stories',
    status: 'Published',
    language: 'en',
    imageUrl: MEDIA_ASSETS.newsMaharashtra,
    readTime: '3 MIN READ',
    publishedLabel: '08 Dec 2026',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-rbi-repo',
    title: 'RBI holds repo rate steady as core manufacturing output hits 14-month high',
    excerpt:
      'Banking and infrastructure indices gained 1.4% in early Mumbai trading following the monetary policy commentary.',
    body: `MUMBAI — The Reserve Bank of India's Monetary Policy Committee voted to keep the benchmark repo rate unchanged on Tuesday, citing resilient domestic demand and a 14-month high in core manufacturing PMI readings.

Governor's commentary highlighted moderating food inflation across kharif arrivals while emphasizing prudent liquidity management for MSME credit lines. Nifty Bank and infrastructure stocks climbed 1.4% in afternoon trade at Dalal Street.`,
    category: 'Business',
    author: 'Siddharth Nair',
    placement: 'Top Stories',
    status: 'Published',
    language: 'en',
    imageUrl: MEDIA_ASSETS.newsBusiness,
    readTime: '4 MIN READ',
    publishedLabel: '08 Dec 2026',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-dpi-exports',
    title: 'Digital public infrastructure exports expand to four Southeast Asian nations',
    excerpt:
      'Interoperable payments and verifiable credential rails built on India Stack enter bilateral pilot rollouts.',
    body: `NEW DELHI — India has signed technical cooperation frameworks with four Southeast Asian partners to deploy open-source digital public infrastructure covering instant retail payments and paperless trade registries.

Industry analysts say the interoperable rails will streamline remittances and reduce cross-border settlement costs for Indian small businesses operating in ASEAN markets.`,
    category: 'National',
    author: 'Devika Menon',
    placement: 'Trending',
    status: 'Published',
    language: 'en',
    imageUrl: MEDIA_ASSETS.heroSidePolitics,
    readTime: '4 MIN READ',
    publishedLabel: '25m ago',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-samruddhi-ev',
    title: 'नागपुर-मुंबई समृद्धि महामार्ग पर नए ई-चार्जिंग स्टेशन शुरू',
    excerpt:
      'हर 40 किलोमीटर पर फास्ट चार्जिंग हब और यात्री सुविधा केंद्रों के संचालन से इलेक्ट्रिक वाहनों का सफर सुगम।',
    body: `नागपुर — महाराष्ट्र राज्य सड़क विकास निगम (MSRDC) ने नागपुर-मुंबई समृद्धि महामार्ग पर 18 नए अल्ट्रा-फास्ट ईवी चार्जिंग स्टेशन शुरू कर दिए हैं।

इन स्टेशनों पर 120 किलोवाट क्षमता वाले ड्यूल-गन चार्जर लगाए गए हैं, जिनसे लंबी दूरी की इलेक्ट्रिक कारें मात्र 25 मिनट में 80 प्रतिशत तक चार्ज हो सकेंगी। सौर ऊर्जा से संचालित इन हब पर 24 घंटे आपातकालीन सहायता भी उपलब्ध रहेगी।`,
    category: 'Maharashtra',
    author: 'Priya Sawant',
    placement: 'Trending',
    status: 'Published',
    language: 'hi',
    imageUrl: MEDIA_ASSETS.heroMain,
    readTime: '3 MIN READ',
    publishedLabel: '50m ago',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-marathi-iffi',
    title: 'Marathi cinema retrospective draws record turnout at IFFI Goa showcase',
    excerpt:
      'Restored 4K prints of classic stage-to-screen adaptations sparked packed masterclasses with contemporary filmmakers.',
    body: `PANAJI — A curated retrospective celebrating seven decades of Marathi cinema drew standing-room-only crowds at IFFI Goa, with newly restored 4K archival prints earning acclaim from international festival programmers.

Directors and cinematographers from Pune and Mumbai announced a joint fellowship to digitise 40 endangered regional film negatives before the end of next year.`,
    category: 'Entertainment',
    author: 'Vikramaditya Joshi',
    placement: 'Trending',
    status: 'Published',
    language: 'en',
    imageUrl: MEDIA_ASSETS.newsEntertainment,
    readTime: '4 MIN READ',
    publishedLabel: '1h ago',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-bhashini-ai',
    title: 'Bhashini AI adds real-time Konkani and Ahirani voice translation models',
    excerpt:
      'District citizen helplines and mandi price portals across western Maharashtra will pilot hands-free voice queries.',
    body: `NEW DELHI — National language platform Bhashini has released low-latency speech recognition and translation models for Konkani and Ahirani dialects, expanding voice-first public service access across coastal and northern Maharashtra.

Agricultural market committees in Jalgaon, Dhule, and Sindhudurg will integrate the API into WhatsApp-based crop advisory helplines starting January.`,
    category: 'Technology',
    author: 'Ananya Deshmukh',
    placement: 'Trending',
    status: 'Published',
    language: 'en',
    imageUrl: MEDIA_ASSETS.heroSideTech,
    readTime: '3 MIN READ',
    publishedLabel: '2h ago',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-ev-battery',
    title: 'Parliamentary panel recommends unified EV battery recycling norms across states',
    excerpt:
      'Manufacturers will be required to track lithium-ion cells from factory gate to certified recovery centres.',
    body: `NEW DELHI — A bipartisan parliamentary standing committee has proposed a unified national digital passport for electric vehicle batteries to recover critical cobalt, nickel, and lithium domestically.

Under the draft framework, automakers and fleet operators will register pack serial numbers on a central registry to ensure safe end-of-life collection through accredited recycling hubs.`,
    category: 'National',
    author: 'Ananya Deshmukh',
    placement: 'Latest',
    status: 'Published',
    language: 'en',
    imageUrl: MEDIA_ASSETS.heroSideTech,
    readTime: '3 MIN READ',
    publishedLabel: '12m ago',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-mumbai-film-week',
    title: 'Mumbai Independent Film Week opens with 28 restored regional classics',
    excerpt:
      'Screenings across Dadar and Bandra will include director Q&As and sound restoration workshops.',
    body: `MUMBAI — The 11th edition of Mumbai Independent Film Week opened at Plaza Cinema in Dadar with a slate of 28 newly restored regional films alongside debut documentaries from across western India.

Organisers noted strong student participation in analog sound-restoration workshops hosted in partnership with independent archive collectives.`,
    category: 'Entertainment',
    author: 'Vikramaditya Joshi',
    placement: 'Latest',
    status: 'Published',
    language: 'en',
    imageUrl: MEDIA_ASSETS.newsEntertainment,
    readTime: '3 MIN READ',
    publishedLabel: '42m ago',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-nashik-coldchain',
    title: 'नाशिक में अंगूर और प्याज निर्यात के लिए नई कोल्ड-चेन सुविधा का उद्घाटन',
    excerpt:
      'सहकारी समितियों के माध्यम से किसानों को सीधे बंदरगाहों तक माल भेजने में मदद मिलेगी।',
    body: `नाशिक — निफाड़ और लासलगांव क्षेत्र के उत्पादकों के लिए आधुनिक तापमान-नियंत्रित कोल्ड-चेन और पैकहाउस सुविधा का मंगलवार को उद्घाटन किया गया।

इस केंद्र से यूरोप और खाड़ी देशों को निर्यात होने वाले अंगूर व प्याज की शेल्फ लाइफ 35 प्रतिशत तक बढ़ेगी और किसानों को सीधे जेएनपीए बंदरगाह तक रेफर कंटेनर सेवा मिल सकेगी।`,
    category: 'Maharashtra',
    author: 'Priya Sawant',
    placement: 'Latest',
    status: 'Published',
    language: 'hi',
    imageUrl: MEDIA_ASSETS.videoThumbField,
    readTime: '3 MIN READ',
    publishedLabel: '1h ago',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-upi-crossborder',
    title: 'UPI cross-border merchant settlements cross ₹1,200 crore monthly mark',
    excerpt:
      'Indian travellers and SMEs drove sharp adoption across Singapore, UAE, France, and Sri Lanka QR corridors.',
    body: `MUMBAI — Cross-border merchant payments processed via UPI linkages crossed ₹1,200 crore in November, reflecting rapid uptake among Indian tourists and business travellers across eight international corridors.

NPCI International expects two additional European retail payment gateways to go live before the summer travel quarter.`,
    category: 'Business',
    author: 'Siddharth Nair',
    placement: 'Latest',
    status: 'Published',
    language: 'en',
    imageUrl: MEDIA_ASSETS.newsBusiness,
    readTime: '3 MIN READ',
    publishedLabel: '2h ago',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-maha-athletics',
    title: 'Maharashtra athletics squad secures six gold medals at National Open meet',
    excerpt:
      'Sprinters and javelin athletes from Kolhapur and Pune academies swept the podium on the final day.',
    body: `BENGALURU — Maharashtra's state athletics contingent clinched six gold medals at the National Open Championships, propelled by personal-best performances in the 400m hurdles, 4x400m mixed relay, and women's javelin throw.`,
    category: 'Sports',
    author: 'Rohan Patwardhan',
    placement: 'Latest',
    status: 'Published',
    language: 'en',
    imageUrl: MEDIA_ASSETS.heroSideSports,
    readTime: '2 MIN READ',
    publishedLabel: '3h ago',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-thane-mangrove',
    title: 'Thane creek mangrove conservation boardwalk opens to weekend visitors',
    excerpt:
      'Elevated timber walkways and birding decks offer guided ecology tours without disturbing tidal mudflats.',
    body: `THANE — The Maharashtra Mangrove Cell has opened a 1.2-kilometre elevated timber boardwalk along the Thane Creek Flamingo Sanctuary, allowing families and student researchers to observe migratory waders up close.`,
    category: 'Local News',
    author: 'Meera Gokhale',
    placement: 'Latest',
    status: 'Published',
    language: 'en',
    imageUrl: MEDIA_ASSETS.heroMain,
    readTime: '3 MIN READ',
    publishedLabel: '3h ago',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-highway-corridors',
    title: 'Centre outlines winter highway expansion across 18 tier-2 corridors',
    excerpt:
      'Expressway bypasses in Nashik, Kolhapur, Indore, and Surat receive fast-track EPC clearances.',
    body: `NEW DELHI — The Ministry of Road Transport and Highways unveiled a winter construction roadmap covering 18 high-traffic tier-2 logistics corridors, aiming to cut urban freight bottlenecks across western and central India.`,
    category: 'National',
    author: 'Devika Menon',
    placement: 'Beat',
    status: 'Published',
    language: 'en',
    imageUrl: MEDIA_ASSETS.heroSidePolitics,
    readTime: '4 MIN READ',
    publishedLabel: '4h ago',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-doc-collective',
    title: 'Independent documentary makers form new distribution collective in Mumbai',
    excerpt:
      'Over 60 non-fiction filmmakers pool theatrical and campus screening rights across 12 Indian cities.',
    body: `MUMBAI — More than sixty documentary directors and producers have launched an independent distribution cooperative in Bandra to bring investigative and cultural non-fiction films to college auditoriums and neighbourhood theatres.`,
    category: 'Entertainment',
    author: 'Vikramaditya Joshi',
    placement: 'Beat',
    status: 'Published',
    language: 'en',
    imageUrl: MEDIA_ASSETS.newsEntertainment,
    readTime: '3 MIN READ',
    publishedLabel: '5h ago',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-isro-coastal',
    title: 'ISRO-backed startups test next-gen coastal weather telemetry satellites',
    excerpt:
      'Micro-satellites deliver 15-minute Arabian Sea wind-shear alerts directly to Konkan fishing harbours.',
    body: `BENGALURU — Two space-tech startups incubated under IN-SPACe completed sea-trial calibrations for compact weather telemetry payloads designed to transmit hyper-local cyclone and squall advisories to coastal fishing vessels.`,
    category: 'Technology',
    author: 'Ananya Deshmukh',
    placement: 'Beat',
    status: 'Published',
    language: 'en',
    imageUrl: MEDIA_ASSETS.heroSideTech,
    readTime: '4 MIN READ',
    publishedLabel: '5h ago',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-draft-semiconductor-policy',
    title: 'Draft: Maharashtra MSME Export Credit Guarantee Framework 2027',
    excerpt:
      'Internal editorial draft reviewing state budget allocations for electronics and textile clusters.',
    body: `MUMBAI — Editorial working draft analyzing proposed working-capital subsidies for tier-2 industrial estates in Aurangabad, Solapur, and Amravati ahead of the state budget session.`,
    category: 'Business',
    author: 'Siddharth Nair',
    placement: 'Latest',
    status: 'Draft',
    language: 'en',
    imageUrl: MEDIA_ASSETS.newsBusiness,
    readTime: '4 MIN READ',
    publishedLabel: 'Draft',
    authorId: 'newsroom_seed',
  },
  {
    id: 'art-scheduled-budget',
    title: 'Scheduled: Deep-dive on Pune-Nashik Semi-High-Speed Rail Alignment',
    excerpt:
      'Scheduled for 14:00 IST release with interactive route station breakdown and agricultural cargo projections.',
    body: `PUNE — Scheduled special report tracing the 235 km Pune-Nashik rail corridor, examining proposed station hubs in Chakan, Rajgurunagar, Narayangaon, and Sinnar.`,
    category: 'Maharashtra',
    author: 'Rajesh Kulkarni',
    placement: 'Top Stories',
    status: 'Scheduled',
    language: 'en',
    imageUrl: MEDIA_ASSETS.newsMaharashtra,
    readTime: '6 MIN READ',
    publishedLabel: 'Scheduled 14:00 IST',
    authorId: 'newsroom_seed',
  },
];

export const INITIAL_REELS: Reel[] = [
  {
    id: 'reel-konkan-rail',
    title: 'Konkan Coastal Rail: 3 hours faster from Mumbai to Ratnagiri',
    description: 'Phase-1 tenders open in January, connecting three coastal port clusters.',
    category: 'Maharashtra',
    format: '9:16 Vertical Reel',
    duration: '0:58',
    posterUrl: MEDIA_ASSETS.reelKonkanRail,
    reporter: 'Rajesh Kulkarni',
    language: 'en',
    status: 'Published',
    likesCount: 1420,
    linkedArticleId: 'art-konkan-rail',
    authorId: 'newsroom_seed',
  },
  {
    id: 'reel-mumbai-metro',
    title: 'मुंबई मेट्रो एक्वा लाइन: पहले दिन यात्रियों का अनुभव और फीडबैक',
    description: 'Commuters share feedback on feeder shuttles and unified smart card ticketing.',
    category: 'Local News',
    format: '9:16 Vertical Reel',
    duration: '0:45',
    posterUrl: MEDIA_ASSETS.reelMumbaiMetro,
    reporter: 'Priya Sawant',
    language: 'hi',
    status: 'Published',
    likesCount: 2140,
    linkedArticleId: 'art-pune-metro-feeder',
    authorId: 'newsroom_seed',
  },
  {
    id: 'reel-rbi-explainer',
    title: 'RBI Repo Rate Hold: What it means for home EMIs in 50 seconds',
    description: 'Our business desk breaks down borrowing rates and manufacturing growth.',
    category: 'Business',
    format: '9:16 Vertical Reel',
    duration: '0:52',
    posterUrl: MEDIA_ASSETS.reelBudgetExplainer,
    reporter: 'Ananya Deshmukh',
    language: 'en',
    status: 'Published',
    likesCount: 980,
    linkedArticleId: 'art-rbi-repo',
    authorId: 'newsroom_seed',
  },
  {
    id: 'vid-prime-bulletin',
    title: "Ground Report: How Maharashtra's coastal rail link reshapes Konkan trade",
    description: 'Prime time studio breakdown with infrastructure planners and port operators.',
    category: 'Prime Bulletin',
    format: '16:9 Studio Bulletin',
    duration: '08:42',
    posterUrl: MEDIA_ASSETS.videoThumbStudio,
    reporter: 'Aarav Kulkarni',
    language: 'en',
    status: 'Published',
    likesCount: 3120,
    linkedArticleId: 'art-konkan-rail',
    authorId: 'newsroom_seed',
  },
  {
    id: 'vid-vidarbha-canal',
    title: 'Vidarbha irrigation canal modernisation enters final phase',
    description: 'Field dispatch from Amravati and Yavatmal examining water delivery gains.',
    category: 'Field Dispatch',
    format: '16:9 Studio Bulletin',
    duration: '05:18',
    posterUrl: MEDIA_ASSETS.videoThumbField,
    reporter: 'Priya Sawant',
    language: 'en',
    status: 'Published',
    likesCount: 1650,
    linkedArticleId: 'art-winter-session',
    authorId: 'newsroom_seed',
  },
  {
    id: 'vid-rbi-msme',
    title: "What RBI's rate hold means for homebuyers and MSMEs",
    description: 'BKC desk analysis of liquidity support and small enterprise credit growth.',
    category: 'Explainer',
    format: '16:9 Studio Bulletin',
    duration: '04:12',
    posterUrl: MEDIA_ASSETS.newsBusiness,
    reporter: 'Siddharth Nair',
    language: 'en',
    status: 'Published',
    likesCount: 1290,
    linkedArticleId: 'art-rbi-repo',
    authorId: 'newsroom_seed',
  },
  {
    id: 'vid-marathi-iffi',
    title: 'Marathi Cinema Retrospective: Voices from IFFI Goa',
    description: 'Conversations with directors restoring archival Marathi classics.',
    category: 'Culture',
    format: '16:9 Studio Bulletin',
    duration: '06:05',
    posterUrl: MEDIA_ASSETS.newsEntertainment,
    reporter: 'Vikramaditya Joshi',
    language: 'en',
    status: 'Published',
    likesCount: 890,
    linkedArticleId: 'art-marathi-iffi',
    authorId: 'newsroom_seed',
  },
];

export function formatCountShort(n: number): string {
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(n);
}
