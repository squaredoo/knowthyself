/* Majlis al-Mawadda: all guide text (ar/en), page data and design tokens.
   Copied unchanged from content.json in the delivered web package; edit the text here. */
window.MAWADDA_CONTENT = {
  "meta": {
    "id": "majlis-al-mawadda",
    "version": "1.0",
    "languages": [
      "ar",
      "en"
    ],
    "defaultLanguage": "ar",
    "direction": {
      "ar": "rtl",
      "en": "ltr"
    },
    "title": {
      "ar": "مجلس المودّة",
      "en": "Majlis al-Mawadda"
    },
    "subtitle": {
      "ar": "دليل الاجتماع العائلي الأسبوعي",
      "en": "A Guide to the Weekly Family Gathering"
    },
    "tagline": {
      "ar": "ساعةٌ دافئة . . تبني أسرة",
      "en": "One warm hour .. that builds a family"
    },
    "description": {
      "ar": "دليلٌ عمليّ للوالدين لتنظيم الجلسة الأسبوعية في البيت",
      "en": "A practical guide for parents to run a weekly gathering at home"
    },
    "series": {
      "ar": [
        "خطبة الجمعة",
        "التبليغ العائلي",
        "أسرٌ حصينة ومزدهرة"
      ],
      "en": [
        "Friday Sermon",
        "Faith in the Family",
        "Strong and Flourishing Homes"
      ]
    },
    "coverImage": "assets/cover.jpg"
  },
  "design": {
    "colors": {
      "paper": "#f3f2ee",
      "sand": "#f3deba",
      "ink": "#535353",
      "inkStrong": "#2e2d2c",
      "inkMuted": "#747676",
      "titleTeal": "#1f5855",
      "khaki": "#d6c492",
      "sage": "#abc4aa",
      "teal": "#a0c1b7",
      "taupe": "#a9907e",
      "tan": "#cfb599",
      "lavender": "#d7bfd4",
      "labelSage": "#cad1b0",
      "subTeal": "#b1cbc2",
      "edge": "#e9e5ce"
    },
    "fonts": {
      "display": {
        "family": "AlQabas",
        "use": "main titles",
        "fallback": "Tajawal (Google Fonts), weight 800"
      },
      "heading": {
        "family": "Yakout Linotype Light",
        "use": "section labels, literary names in tables, page headers",
        "fallback": "Noto Naskh Arabic"
      },
      "bodyAr": {
        "family": "Adobe Arabic",
        "use": "Arabic body text",
        "fallback": "Amiri"
      },
      "bodyEn": {
        "family": "Caladea",
        "use": "English body text",
        "fallback": "Cambria, Georgia, serif"
      }
    },
    "radius": "16px",
    "notes": "Calm, simple layout. Dotted rules above and below page headers. The four 'keys to success' circles use tan, teal, lavender, khaki in that order."
  },
  "pages": [
    {
      "id": "idea",
      "header": {
        "ar": "فكرة المجلس العائلي الأسبوعي",
        "en": "The Idea of the Weekly Family Majlis"
      },
      "title": {
        "ar": "ما هذا المجلس؟",
        "en": "What is this gathering?"
      },
      "nature": {
        "ar": "ليس زيارةً عائلية، ولا درساً أسبوعياً، ولا مجرّد جلسة عادية؛ بل مجلسٌ توجيهي يُمسك فيه الأبوان زمام التوجيه والقيادة في الأسرة، ويتفاعل فيه الأبناء تفاعلاً ثقافياً واجتماعياً.",
        "en": "It is not a family visit, nor a weekly lesson, nor just an ordinary get-together. It is a guiding majlis, where the parents take the lead in guiding the family, and the children take part culturally and socially.",
        "highlight": {
          "ar": "مجلسٌ توجيهي",
          "en": "a guiding majlis"
        }
      },
      "components": [
        {
          "id": "parents",
          "title": {
            "ar": "التوجيه الوالدي",
            "en": "Parents’ Guidance"
          },
          "color": "khaki",
          "items": [
            "spark",
            "dreaming",
            "home-today",
            "days-of-god"
          ]
        },
        {
          "id": "children",
          "title": {
            "ar": "تفاعل الأبناء",
            "en": "Children’s Participation"
          },
          "color": "sage",
          "items": [
            "preparation",
            "spring-of-hearts",
            "story-of-occasion",
            "little-minbar",
            "joy-corner"
          ]
        }
      ],
      "duration": {
        "label": {
          "ar": "مدّته",
          "en": "Duration"
        },
        "value": {
          "ar": "ساعتان إلى ساعتين ونصف",
          "en": "Two to two and a half hours"
        }
      },
      "atmosphere": {
        "label": {
          "ar": "أجواؤه",
          "en": "Atmosphere"
        },
        "value": {
          "ar": "عائلية، تعاونية، تجمع بين الجِدّ والمرح",
          "en": "Family-centred, cooperative, balancing seriousness and fun"
        }
      },
      "keysToSuccess": {
        "label": {
          "ar": "عوامل نجاحه",
          "en": "Keys to success"
        },
        "items": [
          {
            "id": "roles",
            "ar": "توزيع الأدوار",
            "en": "Shared roles",
            "color": "tan"
          },
          {
            "id": "commitment",
            "ar": "التزام الأبوين",
            "en": "Parents’ commitment",
            "color": "teal"
          },
          {
            "id": "gradual",
            "ar": "التدرّج في المهام",
            "en": "Gradual tasks",
            "color": "lavender"
          },
          {
            "id": "positivity",
            "ar": "الإيجابية، وتجنّب العتاب والغضب",
            "en": "Positivity, no blame or anger",
            "color": "khaki"
          }
        ]
      }
    },
    {
      "id": "before",
      "header": {
        "ar": "ورقة العمل الأولى",
        "en": "Worksheet One"
      },
      "title": {
        "ar": "قبل الجلسة",
        "en": "Before the Gathering"
      },
      "lead": {
        "ar": "يملؤها الأبوان معاً قبل الجلسة بثلاثة أيام على الأقل، ليتّسع للأبناء وقت التحضير.",
        "en": "Both parents fill this in together at least three days ahead, so the children have time to prepare."
      },
      "fields": [
        {
          "id": "day",
          "type": "text",
          "label": {
            "ar": "اليوم",
            "en": "Day"
          }
        },
        {
          "id": "time",
          "type": "time",
          "label": {
            "ar": "الساعة",
            "en": "Time"
          }
        },
        {
          "id": "place",
          "type": "text",
          "label": {
            "ar": "المكان",
            "en": "Place"
          }
        },
        {
          "id": "theme",
          "type": "text",
          "wide": true,
          "label": {
            "ar": "موضوع الأسبوع أو القيمة المراد غرسها",
            "en": "This week’s theme, or the value to instil"
          }
        }
      ],
      "rolesTable": {
        "label": {
          "ar": "توزيع الأدوار",
          "en": "Assigning roles"
        },
        "columns": [
          {
            "id": "segment",
            "ar": "الفقرة",
            "en": "Segment",
            "source": "segments.name"
          },
          {
            "id": "purpose",
            "ar": "وظيفتها",
            "en": "Purpose",
            "source": "segments.purpose"
          },
          {
            "id": "owner",
            "ar": "المسؤول",
            "en": "Responsible",
            "input": "text",
            "default": "segments.defaultOwner"
          },
          {
            "id": "content",
            "ar": "ما سيقدّمه",
            "en": "What they will present",
            "input": "text"
          },
          {
            "id": "ready",
            "ar": "جاهز",
            "en": "Ready",
            "input": "checkbox"
          }
        ],
        "rows": [
          "spark",
          "dreaming",
          "home-today",
          "days-of-god",
          "spring-of-hearts",
          "story-of-occasion",
          "little-minbar",
          "joy-corner",
          "table-of-love"
        ]
      },
      "checklist": {
        "label": {
          "ar": "قائمة التجهيز",
          "en": "Preparation checklist"
        },
        "items": [
          {
            "id": "theme-agreed",
            "ar": "اتّفق الأبوان على موضوع الأسبوع ورسالته.",
            "en": "Parents agreed on this week’s theme and message."
          },
          {
            "id": "children-informed",
            "ar": "أُبلغ كل ابن بفقرته وموعدها.",
            "en": "Each child knows their segment and its time."
          },
          {
            "id": "tasks-suited",
            "ar": "رُوعي في المهام عمر كل ابن وقدرته، وزيدت تدريجياً.",
            "en": "Tasks suit each child’s age and ability, and grow gradually."
          },
          {
            "id": "activity-tested",
            "ar": "اختير النشاط الاجتماعي وجُرّب.",
            "en": "The social activity is chosen and tested."
          },
          {
            "id": "space-ready",
            "ar": "جُهّز المكان والضيافة.",
            "en": "The space and refreshments are ready."
          },
          {
            "id": "screens-off",
            "ar": "أُطفئت الشاشات والهواتف إلا ما يلزم للفقرات.",
            "en": "Screens and phones are off, except what a segment needs."
          }
        ]
      }
    },
    {
      "id": "programme",
      "header": {
        "ar": "ورقة العمل الثانية",
        "en": "Worksheet Two"
      },
      "title": {
        "ar": "برنامج الجلسة",
        "en": "The Programme"
      },
      "lead": {
        "ar": "برنامج مقترح في ١٣٥ دقيقة، يتناوب فيه توجيه الأبوين مع فقرات الأبناء. عدّلوا الدقائق بما يناسب أسرتكم، واكتبوا وقت البدء الفعلي.",
        "en": "A suggested 135-minute programme, alternating the parents’ guidance with the children’s segments. Adjust the minutes to suit your family, and note the actual start time of each segment."
      },
      "columns": [
        {
          "id": "order",
          "ar": "#",
          "en": "#"
        },
        {
          "id": "segment",
          "ar": "الفقرة",
          "en": "Segment"
        },
        {
          "id": "purpose",
          "ar": "وظيفتها",
          "en": "Purpose"
        },
        {
          "id": "presenter",
          "ar": "يقدّمها",
          "en": "Presented by"
        },
        {
          "id": "minutes",
          "ar": "دقيقة",
          "en": "Min",
          "input": "number"
        },
        {
          "id": "start",
          "ar": "البدء",
          "en": "Start",
          "input": "time",
          "note": "Optional: auto-fill from the session start time plus the running total of minutes"
        }
      ],
      "rows": [
        {
          "order": 1,
          "segment": "welcome",
          "presenter": {
            "ar": "الأب أو الأم",
            "en": "Father or Mother"
          },
          "minutes": 5
        },
        {
          "order": 2,
          "segment": "spring-of-hearts",
          "presenter": {
            "ar": "أحد الأبناء",
            "en": "One of the children"
          },
          "minutes": 10
        },
        {
          "order": 3,
          "segment": "spark",
          "presenter": {
            "ar": "الأب أو الأم",
            "en": "Father or Mother"
          },
          "minutes": 15
        },
        {
          "order": 4,
          "segment": "days-of-god",
          "purposeOverride": {
            "ar": "وقفة مع المناسبة: يُفيد أحد الأبناء ويعلّق الأبوان",
            "en": "Marking the occasion: a child shares, parents comment"
          },
          "presenter": {
            "ar": "ابن والأبوان",
            "en": "A child and parents"
          },
          "minutes": 10
        },
        {
          "order": 5,
          "segment": "little-minbar",
          "presenter": {
            "ar": "أحد الأبناء",
            "en": "One of the children"
          },
          "minutes": 15
        },
        {
          "order": 6,
          "segment": "table-of-love",
          "purposeOverride": {
            "ar": "استراحة وضيافة",
            "en": "Break and refreshments"
          },
          "presenter": {
            "ar": "الجميع",
            "en": "Everyone"
          },
          "minutes": 15
        },
        {
          "order": 7,
          "segment": "joy-corner",
          "presenter": {
            "ar": "الجميع",
            "en": "Everyone"
          },
          "minutes": 30
        },
        {
          "order": 8,
          "segment": "home-today",
          "presenter": {
            "ar": "الأبوان",
            "en": "Parents"
          },
          "minutes": 10
        },
        {
          "order": 9,
          "segment": "dreaming",
          "purposeOverride": {
            "ar": "رؤى مستقبلية، مع مشاورة الأبناء",
            "en": "Future vision, consulting the children"
          },
          "presenter": {
            "ar": "الأبوان",
            "en": "Parents"
          },
          "minutes": 15
        },
        {
          "order": 10,
          "segment": "fragrant-close",
          "presenter": {
            "ar": "الأب أو الأم",
            "en": "Father or Mother"
          },
          "minutes": 10
        }
      ],
      "totalMinutes": 135,
      "reminder": {
        "title": {
          "ar": "تذكيرٌ بالأجواء",
          "en": "A reminder about the atmosphere"
        },
        "icon": "check-circle",
        "items": [
          {
            "ar": "الثناء على كل مشاركة قبل أي ملاحظة، والملاحظة تُقال لاحقاً على انفراد.",
            "en": "Praise every contribution before any remark; remarks are made later, in private."
          },
          {
            "ar": "لا عتاب ولا غضب، ولا فتح لملفات المشكلات في هذا المجلس.",
            "en": "No blame, no anger, and no reopening of problems in this majlis."
          },
          {
            "ar": "الجِدّ في الفقرات التوجيهية، والمرح في النشاط والضيافة.",
            "en": "Seriousness in the guidance segments; fun in the activity and refreshments."
          }
        ]
      }
    },
    {
      "id": "after",
      "header": {
        "ar": "ورقة العمل الثالثة",
        "en": "Worksheet Three"
      },
      "title": {
        "ar": "بعد الجلسة",
        "en": "After the Gathering"
      },
      "lead": {
        "ar": "يجلس الأبوان وحدهما بعد الجلسة عشر دقائق، فيقيّمانها ويثبّتان ما يُبنى عليه.",
        "en": "The parents sit alone for ten minutes afterwards to review the gathering and settle what to build on."
      },
      "evaluation": {
        "label": {
          "ar": "تقييم الجلسة",
          "en": "Reviewing the gathering"
        },
        "scale": [
          {
            "id": "yes",
            "ar": "نعم",
            "en": "Yes"
          },
          {
            "id": "partly",
            "ar": "جزئياً",
            "en": "Partly"
          },
          {
            "id": "no",
            "ar": "لا",
            "en": "No"
          }
        ],
        "hasNote": true,
        "items": [
          {
            "id": "roles",
            "ar": "توزيع الأدوار: شارك كل فرد بدور",
            "en": "Shared roles: everyone had a part"
          },
          {
            "id": "commitment",
            "ar": "التزام الأبوين: في الموعد والإعداد والحضور",
            "en": "Parents’ commitment: on time, prepared, present"
          },
          {
            "id": "gradual",
            "ar": "التدرّج: مهام تناسب عمر كل ابن وقدرته",
            "en": "Gradual tasks: suited to each child’s age and ability"
          },
          {
            "id": "positivity",
            "ar": "الإيجابية: خلت من العتاب والغضب",
            "en": "Positivity: free of blame and anger"
          },
          {
            "id": "atmosphere",
            "ar": "الأجواء: جمعت بين الجِدّ والمرح",
            "en": "Atmosphere: balanced seriousness and fun"
          }
        ]
      },
      "reflection": {
        "label": {
          "ar": "ما الذي نجح؟ وما الذي نغيّره؟",
          "en": "What worked? What will we change?"
        },
        "fields": [
          {
            "id": "best",
            "type": "textarea",
            "ar": "أجمل ما في الجلسة",
            "en": "The best moment of the gathering"
          },
          {
            "id": "change",
            "type": "textarea",
            "ar": "ما نغيّره في المرة القادمة",
            "en": "What we will change next time"
          },
          {
            "id": "child-care",
            "type": "textarea",
            "ar": "ابنٌ يحتاج إلى عناية أو تشجيع خاص",
            "en": "A child who needs special care or encouragement"
          }
        ]
      },
      "followUp": {
        "label": {
          "ar": "المتابعة للأسبوع القادم",
          "en": "Follow-up for next week"
        },
        "columns": [
          {
            "id": "task",
            "ar": "المهمة أو الفقرة",
            "en": "Task or segment",
            "input": "text"
          },
          {
            "id": "owner",
            "ar": "المسؤول",
            "en": "Responsible",
            "input": "text"
          },
          {
            "id": "date",
            "ar": "الموعد",
            "en": "Date",
            "input": "date"
          }
        ],
        "minRows": 3,
        "canAddRows": true
      },
      "closingChecklist": [
        {
          "id": "thanked",
          "ar": "شُكر الأبناء على مشاركتهم خلال الأسبوع، لا في الجلسة وحدها.",
          "en": "The children were thanked during the week, not only at the gathering."
        },
        {
          "id": "followed-up",
          "ar": "تابع الأبوان ما اتُّفق عليه في «نحلم معاً».",
          "en": "Parents followed up on what was agreed in “Dreaming Together”."
        }
      ]
    }
  ],
  "segments": [
    {
      "id": "welcome",
      "group": "opening",
      "name": {
        "ar": "أهلاً بالأحبة",
        "en": "Welcome, Loved Ones"
      },
      "purpose": {
        "ar": "افتتاح وترحيب",
        "en": "Opening and welcome"
      },
      "defaultOwner": {
        "ar": "الأب أو الأم",
        "en": "Father or Mother"
      }
    },
    {
      "id": "spark",
      "group": "parents",
      "name": {
        "ar": "قبسٌ من نور",
        "en": "A Spark of Light"
      },
      "purpose": {
        "ar": "كلمة توجيهية: قيمة أو موعظة قصيرة يُراد غرسها",
        "en": "Guiding word: a value or short reminder to instil"
      },
      "defaultOwner": {
        "ar": "الأب / الأم",
        "en": "Father / Mother"
      },
      "color": "tan"
    },
    {
      "id": "dreaming",
      "group": "parents",
      "name": {
        "ar": "نحلم معاً",
        "en": "Dreaming Together"
      },
      "purpose": {
        "ar": "رؤى مستقبلية: أهداف الأسرة وطموحاتها وخططها",
        "en": "Future vision: the family’s goals, hopes and plans"
      },
      "defaultOwner": {
        "ar": "الأب / الأم",
        "en": "Father / Mother"
      },
      "color": "teal"
    },
    {
      "id": "home-today",
      "group": "parents",
      "name": {
        "ar": "بيتنا اليوم",
        "en": "Our Home Today"
      },
      "purpose": {
        "ar": "إحاطة أسرية: إطلاع الأبناء على شؤون الأسرة وقراراتها",
        "en": "Family update: sharing family matters and decisions with the children"
      },
      "defaultOwner": {
        "ar": "الأب / الأم",
        "en": "Father / Mother"
      },
      "color": "lavender"
    },
    {
      "id": "days-of-god",
      "group": "parents",
      "name": {
        "ar": "أيام الله",
        "en": "The Days of God"
      },
      "purpose": {
        "ar": "وقفة مع مناسبة دينية أو عائلية قريبة",
        "en": "Marking an upcoming religious or family occasion"
      },
      "defaultOwner": {
        "ar": "الأب / الأم",
        "en": "Father / Mother"
      },
      "color": "taupe"
    },
    {
      "id": "preparation",
      "group": "children",
      "name": {
        "ar": "التجهيز والإعداد",
        "en": "Preparation"
      },
      "purpose": {
        "ar": "يستعدّ كلٌّ منهم لفقرته قبل موعد الجلسة",
        "en": "Each child prepares their part before the gathering"
      },
      "color": "tan",
      "inProgramme": false
    },
    {
      "id": "spring-of-hearts",
      "group": "children",
      "name": {
        "ar": "ربيع القلوب",
        "en": "Spring of Hearts"
      },
      "purpose": {
        "ar": "قراءة قرآن",
        "en": "Qur’an recitation"
      },
      "color": "teal"
    },
    {
      "id": "story-of-occasion",
      "group": "children",
      "name": {
        "ar": "حكاية المناسبة",
        "en": "Story of the Occasion"
      },
      "purpose": {
        "ar": "إفادة يُعدّها أحد الأبناء عن المناسبة",
        "en": "A short talk a child prepares on the occasion"
      },
      "color": "khaki",
      "note": "In the programme it is merged into 'days-of-god' (row 4)"
    },
    {
      "id": "little-minbar",
      "group": "children",
      "name": {
        "ar": "منبر الصغار",
        "en": "The Little Minbar"
      },
      "purpose": {
        "ar": "عرض يُعدّه أحد الأبناء في موضوع",
        "en": "A presentation a child prepares on a topic"
      },
      "color": "taupe"
    },
    {
      "id": "joy-corner",
      "group": "children",
      "name": {
        "ar": "ساحة الفرح",
        "en": "The Joy Corner"
      },
      "purpose": {
        "ar": "نشاط اجتماعي: مقطع هادف، أو لعبة تفاعلية، أو مسرحية",
        "en": "Social activity: a meaningful video, an interactive game, or a short play"
      },
      "color": "lavender"
    },
    {
      "id": "table-of-love",
      "group": "shared",
      "name": {
        "ar": "سُفرة المحبة",
        "en": "The Table of Love"
      },
      "purpose": {
        "ar": "إعداد الضيافة وتقديمها",
        "en": "Preparing and serving refreshments"
      }
    },
    {
      "id": "fragrant-close",
      "group": "closing",
      "name": {
        "ar": "مسك الختام",
        "en": "A Fragrant Close"
      },
      "purpose": {
        "ar": "شكر وتقدير، وتكليفات الأسبوع القادم، ودعاء",
        "en": "Thanks, next week’s tasks, and a supplication"
      },
      "defaultOwner": {
        "ar": "الأب أو الأم",
        "en": "Father or Mother"
      }
    }
  ]
};
