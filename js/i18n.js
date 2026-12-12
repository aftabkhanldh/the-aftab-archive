/* =====================================================================
   THE AFTAB ARCHIVE — BILINGUAL I18N ENGINE (ENGLISH / HINDI DEVANAGARI)
   ===================================================================== */
window.ArchiveI18n = (() => {
  const STORAGE_KEY = 'aftab_archive_lang';
  let currentLang = localStorage.getItem(STORAGE_KEY) === 'hi' ? 'hi' : 'en';

  const CAT_HI = {
    'All': 'सभी',
    'Quantum Physics': 'क्वांटम भौतिकी',
    'Cosmology & Singularity': 'ब्रह्मांड विज्ञान व सिंगुलैरिटी',
    'Philosophy & Existence': 'दर्शन व अस्तित्व',
    'Neuroscience & Consciousness': 'तंत्रिका विज्ञान व चेतना',
    'Human Psychology': 'मानव मनोविज्ञान',
    'Artificial Intelligence': 'कृत्रिम बुद्धिमत्ता (AI)',
    'Religion, Belief & Reality': 'धर्म, आस्था और यथार्थ',
    'My Own Theories & Thoughts': 'मेरे अपने सिद्धांत व विचार'
  };

  const STATUS_HI = {
    'All': 'सभी',
    'Research-backed': 'शोध-आधारित',
    'Personal perspective': 'व्यक्तिगत दृष्टिकोण',
    'Hypothesis': 'परिकल्पना',
    'Open question': 'खुला प्रश्न',
    'Speculation': 'चिंतन / अनुमान'
  };

  const GAL_CAT_HI = {
    'All': 'सभी',
    'Cosmology': 'ब्रह्मांड विज्ञान',
    'Quantum Physics': 'क्वांटम भौतिकी',
    'Neuroscience': 'तंत्रिका विज्ञान',
    'Evolution & Life': 'विकास व जीवन की उत्पत्ति',
    'God & Philosophy': 'ईश्वर व दर्शन',
    'AI & Future': 'AI व भविष्य',
    'Psychology': 'मनोविज्ञान'
  };

  const HERO_QUESTIONS = {
    en: [
      'Big Bang se pehle kya tha, ya "pehle" ka matlab hi nahi?',
      'Kya free will sach mein exist karta hai?',
      'Kya Ishwar ek hakikat hai ya insaani kalpana ka sahara?',
      'Kya consciousness dimaag ki paidaaish hai ya universe ka niyam?',
      'Nihilism ke baad insaan apna matlab khud kaise banata hai?'
    ],
    hi: [
      'बिग बैंग से पहले क्या था, या "पहले" शब्द का कोई अर्थ ही नहीं?',
      'क्या स्वतंत्र इच्छा (Free Will) सच में अस्तित्व रखती है?',
      'क्या ईश्वर एक वास्तविकता है या मानवीय कल्पना का सहारा?',
      'क्या चेतना मस्तिष्क की उपज है या ब्रह्मांड का कोई मूल नियम?',
      'शून्यवाद के बाद मनुष्य अपना अर्थ स्वयं कैसे गढ़ता है?'
    ]
  };

  const AI_SUGGESTIONS = {
    en: [
      'What is nihilism?',
      'Aftab God ke existence par kya sochte hain?',
      'Big Bang se pehle kya tha?',
      'Explain quantum observer paradox',
      'Does free will really exist?'
    ],
    hi: [
      'निहिलिज़्म (शून्यवाद) क्या है?',
      'ईश्वर के अस्तित्व पर आफ़ताब क्या सोचते हैं?',
      'बिग बैंग से पहले क्या था?',
      'क्वांटम ऑब्ज़र्वर पैराडॉक्स समझाइए',
      'क्या फ्री विल (स्वतंत्र इच्छा) सच में होती है?'
    ]
  };

  const BOOK_NOTES_HI = {
    'A Brief History of Time': 'स्पेसटाइम, ब्लैक होल, एन्ट्रॉपी और "नो-बाउंड्री" ब्रह्मांड को समझने का कालजयी प्रवेशद्वार।',
    'Cosmos': 'विज्ञान को केवल सूत्रों की तरह नहीं, बल्कि ब्रह्मांड के प्रति गहरी विनम्रता और कविता के रूप में देखने की पुस्तक।',
    'The Myth of Sisyphus': 'बेतुके (Absurd) ब्रह्मांड में बिना झूठे सहारों के साहस और आनंद के साथ जीने का घोषणापत्र।',
    'Thinking, Fast and Slow': 'मानव मस्तिष्क के सिस्टम 1 और सिस्टम 2 पूर्वाग्रहों को उजागर करने वाला बुनियादी शोध।',
    'The Demon-Haunted World': 'अंधविश्वास के बजाय प्रमाण, तर्क और वैज्ञानिक संदेहवाद का दीपक।',
    'Free Will': 'सचेत निर्णय, विचारों के उद्गम और नैतिक उत्तरदायित्व पर तीक्ष्ण दार्शनिक पड़ताल।',
    'The Order of Time': 'समय कोई सार्वभौमिक घड़ी नहीं है — क्वांटम स्तर पर समय की संरचना कैसे पिघल जाती है।',
    'Superintelligence': 'AGI, आत्म-सुधार और मानवता के दीर्घकालिक एलाइनमेंट संकटों का गहन विश्लेषण।',
    'Behave': 'एक मानवीय कर्म से एक सेकंड पहले के न्यूरॉन्स से लेकर लाखों वर्षों के विकासवाद तक का पूरा हिसाब।',
    'Sapiens': 'साझा कहानियों, मिथकों और भाषा ने कैसे होमो सेपियन्स को धरती की सबसे प्रभावशाली प्रजाति बनाया।'
  };

  const CREDENTIALS = {
    en: [
      'BSc Computer Science',
      'INTJ · Architect',
      '136 IQ',
      'Hafiz-e-Quran (27 Paara)',
      'Urdu Fokania',
      'Penetration Testing & Malware Analysis',
      'Android · AI · Photography'
    ],
    hi: [
      'BSc कंप्यूटर साइंस',
      'INTJ · आर्किटेक्ट',
      '136 IQ',
      'हाफ़िज़-ए-क़ुरआन (27 पारा)',
      'उर्दू फ़ोकानिया',
      'पेनिट्रेशन टेस्टिंग व मैलवेयर विश्लेषण',
      'एंड्रॉइड · AI · फ़ोटोग्राफ़ी'
    ]
  };

  const CHAPTERS = {
    en: [
      {
        kicker: 'CHAPTER I · AGE 4–12 · DISCIPLINE & ROOTS',
        title: 'The Quiet Child & The Weight of Discipline',
        paragraphs: [
          'Born into a deeply religious home where his father was a respected Maulana, maktab teacher, and school principal. Strict discipline and five daily prayers began at age four; by six or seven, he was sent away to a strict madrasa hostel.',
          'While other children played during their single evening hour of freedom, <span class="story-highlight" tabindex="0">that small boy sat alone near a quiet graveyard holding his parents\' photograph in tears.</span> Yet by age 10–12 he had already completed <strong>Urdu Fokania</strong> and memorized <strong>27 Paara of the Quran</strong> — proving his later questions never came from ignorance, but from intimate understanding.'
        ]
      },
      {
        kicker: 'CHAPTER II · LOSS & SURVIVAL',
        title: 'Loss, The Abyss & Rebuilding from Zero',
        paragraphs: [
          'Losing his father changed everything. Sudden, unguided freedom collided with deep grief — pulling him into a brutal three-year spiral of severe addiction and alcohol that nearly cost him his life.',
          'Yet even through that storm, he stood on his own two feet: learning mobile hardware repair, phone flashing, financial work, self-funding <strong>BSc Computer Science</strong>, and diving into <strong>cybersecurity &amp; malware analysis</strong>. <span class="story-highlight" tabindex="0">Society only saw the surface — measuring him harshly against his revered Maulana father, judging loudly without ever seeing the scars or the fight to survive.</span>'
        ]
      },
      {
        kicker: 'CHAPTER III · PATTERN RECOGNITION',
        title: 'The Pattern Observer & Nature\'s Unwritten Law',
        paragraphs: [
          'Studying both broken code and human behavior sharpened a rare <strong>INTJ pattern-reading mind</strong>. Looking closely at nature, evolution, and society shattered comforting illusions: nature writes no moral script, and most human expectations — even around family, pride, and future security — quietly revolve around need and unspoken bargains.',
          '<span class="story-highlight" tabindex="0">Seeing through those patterns made shallow social scripts impossible to wear.</span>'
        ]
      },
      {
        kicker: 'CHAPTER IV · THE ONE SACRED EXCEPTION',
        title: 'The One Exception: Maa (Unconditional Fire)',
        paragraphs: [
          'Every cold theory breaks before one living truth. Even for a mind convinced that the world runs only on need, <strong>his mother</strong> stood outside every selfish equation.',
          'When a three-year abyss of severe addiction brought him to the edge of death, she absorbed every wound without condition and pulled him back into life. <span class="story-highlight" tabindex="0">No philosophy, no logic can repay that quiet devotion — it remains the one sacred exception this skeptic bows before.</span>'
        ]
      },
      {
        kicker: 'CHAPTER V · SOLITUDE & LEGACY',
        title: 'Solitude, Truth & Echoes of Socrates and Machiavelli',
        paragraphs: [
          'Today, living quietly within the four walls of his room, breaking systems to rebuild them stronger and questioning the universe itself, whispers still follow him from crowds that fear anyone who thinks independently.',
          '<span class="story-highlight" tabindex="0">History keeps one ancient rule from Socrates to Machiavelli: the world rarely understands — and seldom leaves in peace — a mind that reads every pattern and refuses to lie.</span> So instead of fighting the noise, he builds <strong>The Aftab Archive</strong> — <em>Break. Learn. Rebuild.</em>'
        ]
      }
    ],
    hi: [
      {
        kicker: 'अध्याय I · उम्र 4–12 · अनुशासन और जड़ें',
        title: 'ख़ामोश बचपन और सख़्त अनुशासन का बोझ',
        paragraphs: [
          'एक बेहद धार्मिक परिवार में जन्म, जहाँ पिता एक सम्मानित मौलाना, मकतब के उस्ताद और स्कूल के प्रधानाचार्य थे। चार साल की उम्र से पाँच वक़्त की नमाज़ और कठोर अनुशासन शुरू हो गया; छह-सात की उम्र में उन्हें एक सख़्त मदरसा हॉस्टल भेज दिया गया।',
          'शाम को जब बाक़ी बच्चे आज़ादी के एक घंटे में खेलते थे, <span class="story-highlight" tabindex="0">वह छोटा सा बच्चा कब्रिस्तान के पास अकेला बैठकर अपने माता-पिता की तस्वीर सीने से लगाए रोता रहता था।</span> फिर भी 10–12 की उम्र तक उन्होंने <strong>उर्दू फ़ोकानिया</strong> पूरा किया और <strong>क़ुरआन के 27 पारे हिफ़्ज़</strong> कर लिए — यह साबित करते हुए कि उनके बाद के सवाल अज्ञान से नहीं, गहरी समझ से निकले थे।'
        ]
      },
      {
        kicker: 'अध्याय II · क्षति और संघर्ष',
        title: 'पिता का जाना, अँधेरी खाई और शून्य से पुनर्निर्माण',
        paragraphs: [
          'पिता को खो देने ने सब कुछ बदल दिया। अचानक मिली दिशाहीन आज़ादी और गहरे सदमे ने उन्हें तीन साल के एक भयावह नशे और शराब के भँवर में खींच लिया, जिसने लगभग उनकी जान ले ली थी।',
          'फिर भी उस तूफ़ान के बीच वे अपने पैरों पर खड़े हुए: मोबाइल हार्डवेयर रिपेयर, फ़ोन फ़्लैशिंग, फाइनेंशियल काम सीखकर ख़ुद <strong>BSc कंप्यूटर साइंस</strong> की फ़ीस भरी और <strong>साइबर सुरक्षा व मैलवेयर विश्लेषण</strong> में उतर गए। <span class="story-highlight" tabindex="0">समाज ने केवल सतह देखी — उनके सम्मानित मौलाना पिता से तुलना कर कठोर फ़ैसले सुनाए, बिना उन ज़ख़्मों या ज़िंदा बचने की लड़ाई को देखे।</span>'
        ]
      },
      {
        kicker: 'अध्याय III · पैटर्न की परख',
        title: 'पैटर्न देखने वाला मन और प्रकृति का अलिखित नियम',
        paragraphs: [
          'टूटे हुए कोड और मानवीय व्यवहार दोनों का अध्ययन करने से एक दुर्लभ <strong>INTJ पैटर्न-रीडिंग दिमाग़</strong> तराशा गया। प्रकृति, विकासवाद और समाज को क़रीब से देखने पर कई मीठे भ्रम टूट गए: प्रकृति कोई नैतिक स्क्रिप्ट नहीं लिखती, और ज़्यादातर मानवीय अपेक्षाएँ — परिवार, सम्मान और भविष्य की सुरक्षा के इर्द-गिर्द भी — चुपचाप ज़रूरत और अनकहे सौदों पर टिकी होती हैं।',
          '<span class="story-highlight" tabindex="0">इन पैटर्न के आर-पार देख लेने के बाद सतही सामाजिक नक़ाब पहनना असंभव हो गया।</span>'
        ]
      },
      {
        kicker: 'अध्याय IV · एकमात्र पवित्र अपवाद',
        title: 'एक अपवाद: माँ (निःस्वार्थ अग्नि)',
        paragraphs: [
          'हर ठंडा सिद्धांत एक ज़िंदा सच के सामने टूट जाता है। जिस दिमाग़ को यह यक़ीन हो चुका था कि दुनिया सिर्फ़ ज़रूरत से चलती है, <strong>उनकी माँ</strong> उस हर स्वार्थी समीकरण से बाहर खड़ी रहीं।',
          'जब तीन साल के भयानक नशे की खाई उन्हें मौत के मुहाने तक ले आई, तो माँ ने बिना किसी शर्त हर घाव अपने ऊपर झेला और उन्हें मौत से वापस खींच लाईं। <span class="story-highlight" tabindex="0">कोई दर्शन, कोई तर्क उस शांत समर्पण का क़र्ज़ नहीं चुका सकता — वह इस संदेहवादी मन का एकमात्र पवित्र अपवाद हैं।</span>'
        ]
      },
      {
        kicker: 'अध्याय V · एकांत और विरासत',
        title: 'एकांत, सत्य और सुकरात व मैकियावेली की गूँज',
        paragraphs: [
          'आज अपने कमरे की चार दीवारों में शांत रहकर, सिस्टम को तोड़कर मज़बूत बनाते हुए और ब्रह्मांड पर सवाल उठाते हुए भी, उन भीड़ की फुसफुसाहटें उनका पीछा करती हैं जो स्वतंत्र सोच से डरती हैं।',
          '<span class="story-highlight" tabindex="0">सुकरात से लेकर मैकियावेली तक इतिहास एक ही पुराना नियम दोहराता है: दुनिया उस दिमाग़ को न ठीक से समझ पाती है, न चैन से जीने देती है जो हर पैटर्न पढ़ ले और झूठ बोलने से इनकार कर दे।</span> इसलिए शोर से लड़ने के बजाय वे <strong>द आफ़ताब आर्काइव</strong> गढ़ते हैं — <em>Break. Learn. Rebuild.</em>'
        ]
      }
    ]
  };

  const SHAYARI = {
    hi: [
      'कमरे की ख़ामोशी में भी लोगों को मेरी आहट चुभती रही,',
      'मैं भीड़ से अलग क्या चला, हर ज़ुबान पर मेरी कहानी बदलती रही।',
      'सत्ताईस पारों की तिलावत से लेकर ब्रह्मांड के सवालों तक,',
      'हर रिश्ता ज़रूरत का सौदा लगा — बस एक माँ थी, जो मौत के मुँह से मुझे खींच लाई।',
      'मैकियावेली हो या सुकरात, इस दुनिया का दस्तूर पुराना है —',
      'जो पैटर्न पढ़ ले और सवाल उठा दे, उसे ज़माना कभी चैन से जीने नहीं देता।'
    ],
    en: [
      'Even behind closed doors, my silence unsettled the crowd;',
      'I only stepped off their script, yet every tongue rewrote my name.',
      'From twenty-seven chapters of memorized scripture to the edge of the cosmos,',
      'Every bond looked like a bargain of need — except one mother, who pulled me back from death itself.',
      'From Socrates to Machiavelli, history keeps one ancient rule:',
      'The world never forgives the solitary mind that sees too clearly and dares to question.'
    ]
  };

  const STR = {
    en: {
      brandSub: 'INTELLECTUAL LEGACY',
      navHome: 'Home',
      navLibrary: 'Library',
      navGallery: 'Gallery',
      navVoice: 'Voice',
      navAi: 'Aftab AI',
      navConnect: 'Connect',
      introKicker: 'FROM SINGULARITY TO CONSCIOUSNESS',
      introSub: 'BY AFTAB KHAN · A MIND · A UNIVERSE · AN EVERLASTING ARCHIVE',
      introSkip: 'Enter Archive ↗',
      heroBadge: '<span class="pulse-dot"></span> PERSONAL KNOWLEDGE &amp; INTELLECTUAL LEGACY',
      heroAuthorName: 'AFTAB KHAN',
      heroAuthorRole: 'INDEPENDENT THINKER · COSMOLOGY, MIND &amp; PHILOSOPHY',
      heroHeadline: 'एक दिमाग़।<br>एक ब्रह्मांड।<i>Ek kabhi na khatam hone wali khoj.</i>',
      heroLead: 'Quantum physics, singularity, agnostic inquiry, philosophy aur insaani dimaag ke sawaal — likhe, bole aur archive kiye hue. Ek zinda kitaab jo aage bhi seekhne walon ke kaam aaye.',
      heroQuote: '“Main jawab dene nahi aaya. Main sawaal poochhne aaya hoon — kyunki <span>sawaal hi ek zinda dimaag ka sabse imaandaar saboot hai.</span>”',
      ctaLibrary: 'Explore Library ↗',
      ctaAi: 'Ask Aftab AI ✳',
      ctaIntro: '✦ Cosmic Intro',
      apkKicker: '✦ NATIVE ANDROID EDITION',
      apkTitle: 'Download The Archive App',
      apkPill1: 'Offline Reading Room',
      apkPill2: 'Aftab AI',
      apkPill3: 'Live Sync',
      domainsTitle: 'Knowledge Domains',
      domainsLink: 'All 8 Domains →',
      universalTitle: 'Universal Questions <small>— Core Essays</small>',
      universalLink: 'Open Library →',
      manifestoKicker: 'EXISTENTIAL NOTE',
      manifestoQuote: '“Nihilism ka matlab yeh nahi ki zindagi bekaar hai — matlab yeh hai ki upar se koi script thopi nahi gayi. <em>Matlab dhoondhna band karo, matlab banana shuru karo.</em>”',
      manifestoAuthor: '— Aftab Khan',
      manifestoTagline: 'EXPLORE · QUESTION · UNDERSTAND · PRESERVE',
      libKicker: '01 / DIGITAL ARCHIVE',
      libTitle: 'Knowledge Library',
      tabEssays: 'Essays',
      tabBooks: 'Books & Credits',
      tabSaved: 'Saved',
      searchPlaceholder: 'Search — God, Big Bang, Nihilism, Free Will, Quantum…',
      booksLead: 'In books, scientists aur philosophers ne meri thinking aur is archive ki buniyad ko shape kiya hai. Har essay mein inka proper intellectual credit diya gaya hai.',
      savedEmpty: 'Abhi koi essay bookmark nahi hai. Reading Room mein ☆ dabakar save karo.',
      summaryAll: '{n} Essays in Archive',
      summaryFiltered: 'Showing {m} of {n} Essays',
      noEssaysFound: 'Is filter ya search se koi essay nahi mila. Filter reset karke dekho.',
      completedBadge: 'Completed ✓',
      readSuffix: '% read',
      pageLabel: 'Page {p} / {t}',
      scrollMode: 'Scroll Mode',
      galKicker: '02 / VISUAL ARCHIVE',
      galTitle: 'Cosmos, Mind & Existence',
      galLead: 'Deep space singularities, quantum paradoxes, evolution, God & existential philosophy, aur human neuroscience ke 100 curated visual artifacts — har ek apne Universal Fact ke saath.',
      galSearchPlaceholder: 'Filter 100 artifacts — Black Hole, Sisyphus, DNA, Neurons, Entanglement, God…',
      galArtifacts: '{n} Artifacts',
      galLoadMore: 'Load More Artifacts ({r} remaining) ↓',
      galNoMatch: 'Koi artifact match nahi hua. Filter badal kar dekho.',
      cardFactLabel: 'FACT:',
      lbFactLabel: '✦ UNIVERSAL FACT',
      lbSwipeHint: '← / → or Swipe',
      lbCloudVisual: 'Archive Cloud Visual',
      voiceKicker: '03 / SPOKEN REFLECTIONS',
      voiceTitle: 'The Voice',
      voiceLead: 'Spoken essays, late-night reflections aur recorded discussions — kyunki har khayal sirf kagaz par nahi, awaaz mein bhi zinda rehta hai.',
      voiceTranscript: 'Read Spoken Transcript',
      voiceEpisodesTitle: 'All Episodes',
      aiKicker: '04 / DUAL-LAYER ARCHIVE INTELLIGENCE',
      aiTitle: 'Aftab AI',
      aiModeK: 'Explore Knowledge',
      aiModeA: 'Explore Aftab\'s Mind',
      aiModeNoteK: '<strong>Explore Knowledge:</strong> Science, philosophy, cosmology aur universal questions — Aftab ke documented notes se clearly alag rakh kar.',
      aiModeNoteA: '<strong>Explore Aftab\'s Mind:</strong> Sirf Aftab ke documented essays aur recordings se jawab, exact clickable sources ke saath.',
      aiStripK: '<span class="pulse-dot"></span> ACTIVE LAYER · EXPLORE KNOWLEDGE',
      aiStripScopeK: 'General Science · Cosmology · Philosophy',
      aiStripA: '<span class="pulse-dot"></span> ACTIVE LAYER · EXPLORE AFTAB\'S MIND',
      aiStripScopeA: 'Aftab\'s Documented Archive Notes',
      aiWelcomeTag: 'ARCHIVE INTELLIGENCE · ONLINE',
      aiWelcomeBody: 'Brahmaand 13.8 arab saal se khamosh hai — par sawaal poochhna kabhi band nahi hua. <strong>Quantum reality, Ishwar ka wajood, consciousness, ya Aftab ke documented khayal</strong> — aaj kis raaz ko kholna hai?',
      aiInputPlaceholder: 'Koi bhi gehra sawaal poochho (Hindi / English / Hinglish)…',
      aiSearching: 'Searching archive & synthesizing…',
      aiLayerK: 'EXPLORE KNOWLEDGE · SCIENCE & PHILOSOPHY',
      aiLayerA: 'AFTAB\'S MIND · DOCUMENTED ARCHIVE',
      connKicker: '05 / DIRECT PRIVATE MESSAGING',
      connTitle: 'Chat with AK',
      connLead: 'Koi sawaal, disagreement, life perspective ya idea share karna ho — apna private account sign in karo aur seedha chat karo. Jab bhi Aftab reply karenge, yahin live dikh jayega.',
      connSignIn: 'Sign In',
      connCreateAcc: 'Create Account',
      connName: 'Your Name',
      connNamePh: 'e.g. Aarav / Sara',
      connEmail: 'Email',
      connPassLabel: 'Password <small>(taaki sirf tum apni private chat aur AK ke replies dekh sako)</small>',
      connPassPh: 'Minimum 6 characters',
      connBtnLogin: 'Enter Private Chat →',
      connBtnSignup: 'Create Account & Start Chat →',
      connSubStatus: 'Private live thread with Aftab Khan',
      connSignOut: 'Sign Out',
      connMsgPh: 'Write your message to Aftab…',
      aboutKicker: '06 / THE MIND BEHIND THE ARCHIVE',
      aboutTitle: 'About Aftab Khan',
      aboutPortraitTag: 'INDEPENDENT THINKER · ENDLESS STUDENT',
      aboutBioKicker: 'BIOGRAPHY & CREED',
      aboutBioTitle: '“I break things to make them stronger.”',
      aboutBioP1: 'Main <strong>Aftab Khan</strong> hoon — ek independent thinker, skeptical observer aur endless student. Mera technical safar <strong>cybersecurity, Linux, Android aur malware analysis</strong> se shuru hua, jahan maine systems ko tod kar unke andar ka asli mechanism samajhna seekha.',
      aboutBioP2: 'Wahi first-principles curiosity mujhe <strong>agnosticism, existential philosophy, quantum physics, cosmology aur human neuroscience</strong> tak le aayi. Main established beliefs ko bina sawaal kiye accept nahi karta — chahe woh technology ho, society ho ya Ishwar ka vichaar.',
      aboutCreedHtml: '<em>“I break things to make them stronger. Break. Learn. Rebuild.”</em><br><strong>“Security gets attention. Depth earns trust.”</strong>',
      aboutPortfolio: 'Portfolio ↗',
      aboutGithub: 'GitHub ↗',
      aboutInstagram: 'Instagram ↗',
      aboutEmail: 'Email ↗',
      aboutCredsKicker: 'VERIFIED IDENTITY & CREDENTIALS',
      aboutStoryKicker: 'THE UNSCRIPTED PATH · EK AKELA SAFAR',
      aboutStoryTitle: 'Five Chapters of Loss, Solitude & Clarity',
      shayariKicker: 'ILLUMINATED MANUSCRIPT · KHAMOSHI AUR SACHAAI',
      shayariTitle: 'Khamoshi Aur Sachaai',
      shayariCopy: 'Copy Verse',
      shayariHint: 'Tap or hover any line to illuminate ✦',
      aboutLegacyKicker: 'DIGITAL LEGACY CHARTER',
      aboutLegacyTitle: 'Built to outlive its creator.',
      aboutLegacyBody: 'Yeh archive kisi temporary algorithm ya social-media feed ke liye nahi bana. Har essay permanent structure, author attribution, date history aur exportable format mein preserve hota hai — taaki aane wale dashakon mein bhi jo log zindagi, vigyaan aur astitva ko samajhna chahein, woh yahan se seekh sakein.',
      toastGalaxyOn: 'Live Universe chalu ✦',
      toastGalaxyOff: 'Galaxy band (battery bachegi)',
      toastBmSaved: 'Saved to Bookmarks ★',
      toastBmRemoved: 'Removed from Bookmarks',
      toastShayariCopied: 'Shayari copied ✦',
      toastChatSynced: 'Chat synced ✓',
      toastLang: 'English Mode Active ✦'
    },
    hi: {
      brandSub: 'बौद्धिक धरोहर',
      navHome: 'मुख्य',
      navLibrary: 'पुस्तकालय',
      navGallery: 'ब्रह्मांड',
      navVoice: 'आवाज़',
      navAi: 'आफ़ताब AI',
      navConnect: 'संपर्क',
      introKicker: 'शून्यता से चेतना की ओर',
      introSub: 'आफ़ताब ख़ान · एक दिमाग़ · एक ब्रह्मांड · एक अमर धरोहर',
      introSkip: 'आर्काइव में प्रवेश करें ↗',
      heroBadge: '<span class="pulse-dot"></span> व्यक्तिगत ज्ञान व बौद्धिक धरोहर',
      heroAuthorName: 'आफ़ताब ख़ान',
      heroAuthorRole: 'स्वतंत्र विचारक · ब्रह्मांड विज्ञान, मन और दर्शन',
      heroHeadline: 'एक दिमाग़।<br>एक ब्रह्मांड।<i>एक कभी न ख़त्म होने वाली खोज।</i>',
      heroLead: 'क्वांटम भौतिकी, सिंगुलैरिटी, अज्ञेयवादी पड़ताल, दर्शन और मानवीय मस्तिष्क के गहरे प्रश्न — लिखे, कहे और सहेजे गए। एक जीवित पुस्तक जो आने वाले जिज्ञासुओं का मार्गदर्शन करे।',
      heroQuote: '“मैं जवाब देने नहीं आया। मैं सवाल पूछने आया हूँ — क्योंकि <span>सवाल ही एक ज़िंदा दिमाग़ का सबसे ईमानदार सबूत है।</span>”',
      ctaLibrary: 'पुस्तकालय देखें ↗',
      ctaAi: 'आफ़ताब AI से पूछें ✳',
      ctaIntro: '✦ ब्रह्मांड परिचय',
      apkKicker: '✦ नेटिव एंड्रॉइड संस्करण',
      apkTitle: 'आर्काइव ऐप डाउनलोड करें',
      apkPill1: 'ऑफ़लाइन रीडिंग रूम',
      apkPill2: 'आफ़ताब AI',
      apkPill3: 'लाइव सिंक',
      domainsTitle: 'ज्ञान के क्षेत्र',
      domainsLink: 'सभी 8 क्षेत्र →',
      universalTitle: 'सार्वभौमिक प्रश्न <small>— मुख्य निबंध</small>',
      universalLink: 'पुस्तकालय खोलें →',
      manifestoKicker: 'अस्तित्ववादी टिप्पणी',
      manifestoQuote: '“शून्यवाद का अर्थ यह नहीं कि जीवन बेकार है — अर्थ यह है कि ऊपर से कोई स्क्रिप्ट थोपी नहीं गई। <em>अर्थ ढूँढना बंद करो, अर्थ गढ़ना शुरू करो।</em>”',
      manifestoAuthor: '— आफ़ताब ख़ान',
      manifestoTagline: 'खोजें · प्रश्न करें · समझें · सहेजें',
      libKicker: '01 / डिजिटल आर्काइव',
      libTitle: 'ज्ञान पुस्तकालय',
      tabEssays: 'निबंध',
      tabBooks: 'पुस्तकें व संदर्भ',
      tabSaved: 'सहेजे गए',
      searchPlaceholder: 'खोजें — ईश्वर, बिग बैंग, शून्यवाद, फ्री विल, क्वांटम…',
      booksLead: 'इन पुस्तकों, वैज्ञानिकों और दार्शनिकों ने मेरी सोच और इस आर्काइव की नींव को आकार दिया है। हर निबंध में इनका उचित बौद्धिक श्रेय दिया गया है।',
      savedEmpty: 'अभी कोई निबंध बुकमार्क नहीं है। रीडिंग रूम में ☆ दबाकर सहेजें।',
      summaryAll: 'पुस्तकालय में {n} निबंध',
      summaryFiltered: '{n} में से {m} निबंध दिखाए जा रहे हैं',
      noEssaysFound: 'इस फ़िल्टर या खोज से कोई निबंध नहीं मिला। फ़िल्टर रीसेट करके देखें।',
      completedBadge: 'पूर्ण ✓',
      readSuffix: '% पढ़ा',
      pageLabel: 'पृष्ठ {p} / {t}',
      scrollMode: 'स्क्रॉल मोड',
      galKicker: '02 / दृश्य आर्काइव',
      galTitle: 'ब्रह्मांड, मन और अस्तित्व',
      galLead: 'डीप स्पेस सिंगुलैरिटी, क्वांटम विरोधाभास, विकासवाद, ईश्वर व अस्तित्व दर्शन, और मानव तंत्रिका विज्ञान की 100 संकलित दृश्य कृतियाँ — हर एक अपने अद्भुत तथ्य के साथ।',
      galSearchPlaceholder: '100 कृतियाँ फ़िल्टर करें — ब्लैक होल, DNA, न्यूरॉन्स, ईश्वर…',
      galArtifacts: '{n} कृतियाँ',
      galLoadMore: 'और कृतियाँ देखें ({r} शेष) ↓',
      galNoMatch: 'कोई कृति मेल नहीं खाई। फ़िल्टर बदलकर देखें।',
      cardFactLabel: 'तथ्य:',
      lbFactLabel: '✦ अद्भुत तथ्य',
      lbSwipeHint: '← / → या स्वाइप करें',
      lbCloudVisual: 'आर्काइव क्लाउड दृश्य',
      voiceKicker: '03 / ध्वनि चिंतन',
      voiceTitle: 'द वॉइस (आवाज़)',
      voiceLead: 'कहे गए निबंध, देर रात के चिंतन और रिकॉर्ड की गई चर्चाएँ — क्योंकि हर विचार केवल कागज़ पर नहीं, आवाज़ में भी ज़िंदा रहता है।',
      voiceTranscript: 'बोला गया पाठ पढ़ें',
      voiceEpisodesTitle: 'सभी एपिसोड',
      aiKicker: '04 / दो-स्तरीय आर्काइव बुद्धिमत्ता',
      aiTitle: 'आफ़ताब AI',
      aiModeK: 'ज्ञान की खोज',
      aiModeA: 'आफ़ताब का मन',
      aiModeNoteK: '<strong>ज्ञान की खोज:</strong> विज्ञान, दर्शन, ब्रह्मांड विज्ञान और सार्वभौमिक प्रश्न — आफ़ताब के दर्ज नोट्स से स्पष्ट रूप से अलग रखकर।',
      aiModeNoteA: '<strong>आफ़ताब का मन:</strong> केवल आफ़ताब के दर्ज निबंधों और रिकॉर्डिंग से उत्तर, सटीक क्लिक करने योग्य स्रोतों के साथ।',
      aiStripK: '<span class="pulse-dot"></span> सक्रिय स्तर · ज्ञान की खोज',
      aiStripScopeK: 'सामान्य विज्ञान · ब्रह्मांड विज्ञान · दर्शन',
      aiStripA: '<span class="pulse-dot"></span> सक्रिय स्तर · आफ़ताब का मन',
      aiStripScopeA: 'आफ़ताब के दर्ज आर्काइव नोट्स',
      aiWelcomeTag: 'आर्काइव बुद्धिमत्ता · ऑनलाइन',
      aiWelcomeBody: 'ब्रह्मांड 13.8 अरब वर्षों से ख़ामोश है — पर सवाल पूछना कभी बंद नहीं हुआ। <strong>क्वांटम यथार्थ, ईश्वर का अस्तित्व, चेतना, या आफ़ताब के दर्ज विचार</strong> — आज किस रहस्य को खोलना है?',
      aiInputPlaceholder: 'कोई भी गहरा सवाल पूछें (हिन्दी / अंग्रेज़ी / हिंग्लिश)…',
      aiSearching: 'आर्काइव खोजा और संश्लेषित किया जा रहा है…',
      aiLayerK: 'ज्ञान की खोज · विज्ञान व दर्शन',
      aiLayerA: 'आफ़ताब का मन · दर्ज आर्काइव',
      connKicker: '05 / सीधा निजी संवाद',
      connTitle: 'AK से चैट करें',
      connLead: 'कोई सवाल, असहमति, जीवन का दृष्टिकोण या विचार साझा करना हो — अपना निजी खाता साइन इन करें और सीधे संवाद करें। जब भी आफ़ताब उत्तर देंगे, यहीं लाइव दिखेगा।',
      connSignIn: 'साइन इन',
      connCreateAcc: 'खाता बनाएँ',
      connName: 'आपका नाम',
      connNamePh: 'जैसे आरव / सारा',
      connEmail: 'ईमेल',
      connPassLabel: 'पासवर्ड <small>(ताकि केवल आप अपनी निजी चैट और AK के उत्तर देख सकें)</small>',
      connPassPh: 'कम से कम 6 अक्षर',
      connBtnLogin: 'निजी चैट में प्रवेश करें →',
      connBtnSignup: 'खाता बनाएँ और चैट शुरू करें →',
      connSubStatus: 'आफ़ताब ख़ान के साथ निजी लाइव संवाद',
      connSignOut: 'साइन आउट',
      connMsgPh: 'आफ़ताब को अपना संदेश लिखें…',
      aboutKicker: '06 / आर्काइव के पीछे का मन',
      aboutTitle: 'आफ़ताब ख़ान के बारे में',
      aboutPortraitTag: 'स्वतंत्र विचारक · अनंत विद्यार्थी',
      aboutBioKicker: 'जीवनी व सिद्धांत',
      aboutBioTitle: '“मैं चीज़ों को तोड़ता हूँ ताकि उन्हें और मज़बूत बना सकूँ।”',
      aboutBioP1: 'मैं <strong>आफ़ताब ख़ान</strong> हूँ — एक स्वतंत्र विचारक, संदेहशील पर्यवेक्षक और अनंत विद्यार्थी। मेरा तकनीकी सफ़र <strong>साइबर सुरक्षा, लिनक्स, एंड्रॉइड और मैलवेयर विश्लेषण</strong> से शुरू हुआ, जहाँ मैंने सिस्टम को तोड़कर उनके भीतर की असली कार्यप्रणाली समझना सीखा।',
      aboutBioP2: 'वही प्रथम-सिद्धांत जिज्ञासा मुझे <strong>अज्ञेयवाद, अस्तित्ववादी दर्शन, क्वांटम भौतिकी, ब्रह्मांड विज्ञान और मानव तंत्रिका विज्ञान</strong> तक ले आई। मैं स्थापित मान्यताओं को बिना सवाल किए स्वीकार नहीं करता — चाहे वह तकनीक हो, समाज हो या ईश्वर का विचार।',
      aboutCreedHtml: '<em>“मैं चीज़ों को तोड़ता हूँ ताकि उन्हें और मज़बूत बना सकूँ। Break. Learn. Rebuild.”</em><br><strong>“सुरक्षा ध्यान खींचती है। गहराई भरोसा कमाती है।”</strong>',
      aboutPortfolio: 'पोर्टफ़ोलियो ↗',
      aboutGithub: 'गिटहब ↗',
      aboutInstagram: 'इंस्टाग्राम ↗',
      aboutEmail: 'ईमेल ↗',
      aboutCredsKicker: 'सत्यापित पहचान व उपलब्धियाँ',
      aboutStoryKicker: 'अनलिखी राह · एक अकेला सफ़र',
      aboutStoryTitle: 'क्षति, एकांत और स्पष्टता के पाँच अध्याय',
      shayariKicker: 'प्रकाशित पांडुलिपि · ख़ामोशी और सच्चाई',
      shayariTitle: 'ख़ामोशी और सच्चाई',
      shayariCopy: 'शायरी कॉपी करें',
      shayariHint: 'चमकाने के लिए किसी भी पंक्ति पर टैप या होवर करें ✦',
      aboutLegacyKicker: 'डिजिटल विरासत घोषणापत्र',
      aboutLegacyTitle: 'अपने निर्माता से अधिक समय तक जीवित रहने के लिए निर्मित।',
      aboutLegacyBody: 'यह आर्काइव किसी अस्थायी एल्गोरिदम या सोशल-मीडिया फ़ीड के लिए नहीं बना है। हर निबंध स्थायी संरचना, लेखक के नाम, तिथि इतिहास और सहेजने योग्य प्रारूप में संरक्षित रहता है — ताकि आने वाले दशकों में भी जो लोग जीवन, विज्ञान और अस्तित्व को समझना चाहें, वे यहाँ से सीख सकें।',
      toastGalaxyOn: 'लाइव ब्रह्मांड चालू ✦',
      toastGalaxyOff: 'गैलेक्सी बंद (बैटरी बचेगी)',
      toastBmSaved: 'बुकमार्क में सहेजा गया ★',
      toastBmRemoved: 'बुकमार्क से हटाया गया',
      toastShayariCopied: 'शायरी कॉपी हो गई ✦',
      toastChatSynced: 'चैट सिंक हो गई ✓',
      toastLang: 'हिन्दी मोड सक्रिय ✦'
    }
  };

  function getLang() {
    return currentLang;
  }

  function setLang(lang) {
    currentLang = lang === 'hi' ? 'hi' : 'en';
    try { localStorage.setItem(STORAGE_KEY, currentLang); } catch (_) {}
    document.documentElement.lang = currentLang;
    applyDOM();
    return currentLang;
  }

  function toggleLang() {
    return setLang(currentLang === 'en' ? 'hi' : 'en');
  }

  function t(key, vars) {
    const table = STR[currentLang] || STR.en;
    let val = table[key] ?? STR.en[key] ?? '';
    if (vars && typeof val === 'string') {
      Object.keys(vars).forEach(k => {
        val = val.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
      });
    }
    return val;
  }

  function applyDOM() {
    document.documentElement.lang = currentLang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      const v = t(k);
      if (v) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const k = el.getAttribute('data-i18n-html');
      const v = t(k);
      if (v) el.innerHTML = v;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const k = el.getAttribute('data-i18n-placeholder');
      const v = t(k);
      if (v) el.setAttribute('placeholder', v);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
      const k = el.getAttribute('data-i18n-aria');
      const v = t(k);
      if (v) el.setAttribute('aria-label', v);
    });
  }

  function mapCategory(cat) {
    return currentLang === 'hi' ? (CAT_HI[cat] || cat) : cat;
  }

  function mapStatus(st) {
    return currentLang === 'hi' ? (STATUS_HI[st] || st) : st;
  }

  function mapGalleryCategory(cat) {
    return currentLang === 'hi' ? (GAL_CAT_HI[cat] || cat) : cat;
  }

  function getHeroQuestions() {
    return HERO_QUESTIONS[currentLang] || HERO_QUESTIONS.en;
  }

  function getAiSuggestions() {
    return AI_SUGGESTIONS[currentLang] || AI_SUGGESTIONS.en;
  }

  function getBookNote(b) {
    return currentLang === 'hi' ? (BOOK_NOTES_HI[b.title] || b.note) : b.note;
  }

  function getCredentials() {
    return CREDENTIALS[currentLang] || CREDENTIALS.en;
  }

  function getChapters() {
    return CHAPTERS[currentLang] || CHAPTERS.en;
  }

  function getShayari(langOverride) {
    const l = langOverride || currentLang;
    return SHAYARI[l] || SHAYARI.hi;
  }

  return {
    getLang,
    setLang,
    toggleLang,
    t,
    applyDOM,
    mapCategory,
    mapStatus,
    mapGalleryCategory,
    getHeroQuestions,
    getAiSuggestions,
    getBookNote,
    getCredentials,
    getChapters,
    getShayari
  };
})();
