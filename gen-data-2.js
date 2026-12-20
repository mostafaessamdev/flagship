/* MODLENTA site builder — content packs, part two. */
(function () {
  'use strict';
  var D = window.GEN_DATA;
  if (!D) return;

  D.types.push(
    {
      id: 'law', n: '04',
      label: { en: 'Law office', ar: 'مكتب محاماة' },
      kicker: { en: 'LAW OFFICE', ar: 'مكتب محاماة' },
      tag: { en: 'Clear advice. Careful work.', ar: 'رأي واضح. شغل مظبوط.' },
      lead: { en: 'Contracts, companies and disputes, explained in language you can act on, with the fee agreed before the work starts.', ar: 'عقود وشركات ومنازعات، بشرح تقدر تتصرف على أساسه، والأتعاب بتتفق عليها قبل ما الشغل يبدأ.' },
      cta: { en: 'Request a consultation', ar: 'اطلب استشارة' },
      cta2: { en: 'What we handle', ar: 'بنتولى إيه' },
      blocks: [
        {
          k: 'list', title: { en: 'WHAT WE HANDLE', ar: 'بنتولى إيه' },
          sub: { en: 'Sample practice areas — keep yours and delete the rest.', ar: 'مجالات تجريبية — سيب مجالاتك وامسح الباقي.' },
          items: [
            { t: { en: 'Contracts and agreements', ar: 'العقود والاتفاقيات' }, d: { en: 'Drafting, review, and the clauses that decide what happens when things go wrong.', ar: 'صياغة ومراجعة، والبنود اللي بتحدد يحصل إيه لما الأمور تتلخبط.' } },
            { t: { en: 'Company formation', ar: 'تأسيس الشركات' }, d: { en: 'Structure, registration, and the shareholder agreement nobody wants to talk about.', ar: 'الهيكل، التسجيل، واتفاقية الشركاء اللي محدش بيحب يتكلم فيها.' } },
            { t: { en: 'Labour and employment', ar: 'العمل والعمالة' }, d: { en: 'Contracts, termination, and internal policy that holds up.', ar: 'عقود، إنهاء خدمة، وسياسات داخلية تصمد.' } },
            { t: { en: 'Commercial disputes', ar: 'المنازعات التجارية' }, d: { en: 'Negotiation first, court when it is the cheaper answer.', ar: 'التفاوض الأول، والمحكمة لما تبقى الحل الأرخص.' } },
            { t: { en: 'Property and leases', ar: 'العقارات والإيجارات' }, d: { en: 'Commercial leases, renewals, and the exit you hope not to need.', ar: 'إيجارات تجارية، تجديد، والخروج اللي بتتمنى مش تحتاجه.' } }
          ]
        },
        {
          k: 'steps', title: { en: 'HOW WE WORK', ar: 'بنشتغل إزاي' },
          items: [
            { t: { en: 'First call', ar: 'أول مكالمة' }, d: { en: 'Fifteen minutes, no charge, to see whether this is a job for us.', ar: 'ربع ساعة، ببلاش، نشوف إذا كان ده شغلنا ولا لأ.' } },
            { t: { en: 'Scope and fee, in writing', ar: 'النطاق والأتعاب، مكتوبين' }, d: { en: 'What we will do, what it costs, and what is not included.', ar: 'هنعمل إيه، بكام، وإيه اللي مش داخل.' } },
            { t: { en: 'The work, with a name on it', ar: 'الشغل، وله اسم' }, d: { en: 'One person answers your calls. You are not passed around.', ar: 'شخص واحد بيرد عليك. مش بتتحول من حد لحد.' } }
          ]
        }
      ],
      hours: [
        { d: { en: 'Sunday – Thursday', ar: 'الأحد – الخميس' }, v: { en: '09:00 – 17:00', ar: '09:00 – 17:00' } },
        { d: { en: 'Friday – Saturday', ar: 'الجمعة – السبت' }, v: { en: 'By appointment', ar: 'بمعاد' } }
      ],
      visitNote: { en: 'Consultations by appointment. Bring any contract or letter you already have.', ar: 'الاستشارات بمعاد. هات أي عقد أو خطاب معاك.' }
    },

    {
      id: 'gym', n: '05',
      label: { en: 'Gym', ar: 'جيم' },
      kicker: { en: 'GYM', ar: 'جيم' },
      tag: { en: 'Train like it matters.', ar: 'اتمرن كإنه بيفرق.' },
      lead: { en: 'Free weights, machines, and classes on a schedule that does not change every week. Someone shows you how the equipment works before you touch it.', ar: 'أوزان حرة، أجهزة، وكلاسات بجدول مش بيتغير كل أسبوع. وحد بيوريك الأجهزة بتشتغل إزاي قبل ما تلمسها.' },
      cta: { en: 'Start a trial week', ar: 'ابدأ أسبوع تجريبي' },
      cta2: { en: 'Classes', ar: 'الكلاسات' },
      blocks: [
        {
          k: 'plans', title: { en: 'MEMBERSHIP', ar: 'الاشتراك' },
          sub: { en: 'Sample prices — set your own before this goes live.', ar: 'أسعار تجريبية — حدد أسعارك قبل ما الموقع ينزل.' },
          items: [
            { n: { en: 'Month', ar: 'شهر' }, p: '700', d: { en: 'Rolling, cancel any time.', ar: 'متجدد، تلغي في أي وقت.' }, f: [
              { en: 'All classes included', ar: 'كل الكلاسات' },
              { en: 'Locker and towel', ar: 'لوكر وفوطة' },
              { en: 'No joining fee', ar: 'من غير رسوم اشتراك' }
            ] },
            { n: { en: 'Three months', ar: 'تلات شهور' }, p: '1800', d: { en: 'Two weeks free against monthly.', ar: 'أسبوعين ببلاش عن الشهري.' }, f: [
              { en: 'Everything in month', ar: 'كل حاجة في الشهري' },
              { en: 'One session with a coach', ar: 'جلسة مع كوتش' },
              { en: 'Guest pass each month', ar: 'دخول ضيف كل شهر' }
            ] },
            { n: { en: 'Year', ar: 'سنة' }, p: '6000', d: { en: 'The cheapest way to be sure.', ar: 'أرخص طريقة تبقى متأكد.' }, f: [
              { en: 'Everything in three months', ar: 'كل حاجة في التلات شهور' },
              { en: 'Programme reviewed monthly', ar: 'البرنامج بيتراجع كل شهر' },
              { en: 'Freeze for a month, once', ar: 'تجميد شهر مرة واحدة' }
            ] }
          ]
        },
        {
          k: 'table', title: { en: 'THE WEEK', ar: 'الأسبوع' },
          head: [{ en: 'CLASS', ar: 'الكلاس' }, { en: 'DAYS', ar: 'الأيام' }, { en: 'TIME', ar: 'الوقت' }],
          rows: [
            [{ en: 'Strength', ar: 'قوة' }, { en: 'Sun, Tue, Thu', ar: 'الأحد، الثلاثاء، الخميس' }, { en: '18:00', ar: '18:00' }],
            [{ en: 'Conditioning', ar: 'لياقة' }, { en: 'Sat, Mon, Wed', ar: 'السبت، الاثنين، الأربعاء' }, { en: '19:00', ar: '19:00' }],
            [{ en: 'Mobility', ar: 'مرونة' }, { en: 'Friday', ar: 'الجمعة' }, { en: '11:00', ar: '11:00' }],
            [{ en: 'Open floor', ar: 'الأرض مفتوحة' }, { en: 'Every day', ar: 'كل يوم' }, { en: '07:00 – 23:00', ar: '07:00 – 23:00' }]
          ]
        }
      ],
      hours: [
        { d: { en: 'Every day', ar: 'كل يوم' }, v: { en: '07:00 – 23:00', ar: '07:00 – 23:00' } },
        { d: { en: 'Classes', ar: 'الكلاسات' }, v: { en: 'As above', ar: 'زي اللي فوق' } }
      ],
      visitNote: { en: 'First week free, and someone walks you through the floor before you start.', ar: 'أول أسبوع ببلاش، وحد بيمشي معاك على الأرض قبل ما تبدأ.' }
    },

    {
      id: 'shop', n: '06',
      label: { en: 'Shop', ar: 'متجر' },
      kicker: { en: 'SHOP', ar: 'متجر' },
      tag: { en: 'Made here. Sent anywhere.', ar: 'بيتعمل هنا. وبيتبعت لأي مكان.' },
      lead: { en: 'Small batches, packed the same day, and a person on the phone if something arrives wrong.', ar: 'كميات صغيرة، بتتغلف نفس اليوم، وحد بيرد على التليفون لو حاجة وصلت غلط.' },
      cta: { en: 'Order on WhatsApp', ar: 'اطلب على واتساب' },
      cta2: { en: 'What we make', ar: 'بنعمل إيه' },
      blocks: [
        {
          k: 'cards', title: { en: 'WHAT WE MAKE', ar: 'بنعمل إيه' },
          sub: { en: 'Sample categories — replace with your products.', ar: 'أقسام تجريبية — بدّلها بمنتجاتك.' },
          items: [
            { t: { en: 'Ceramics', ar: 'سيراميك' }, d: { en: 'Bowls, cups and small plates, thrown one at a time. No two the same.', ar: 'أطباق وفناجين وطبق صغير، كل واحدة على حدة. مفيش اتنين زي بعض.' }, m: { en: 'From 180', ar: 'من 180' } },
            { t: { en: 'Textiles', ar: 'منسوجات' }, d: { en: 'Cotton from a mill two hours away, cut and sewn here.', ar: 'قطن من مصنع على بعد ساعتين، بيتقص ويتخيط هنا.' }, m: { en: 'From 260', ar: 'من 260' } },
            { t: { en: 'Paper', ar: 'ورق' }, d: { en: 'Notebooks and cards, made to be written in, not looked at.', ar: 'نوت بوك وكروت، معمولة تتكتب فيها مش تتفرج عليها.' }, m: { en: 'From 90', ar: 'من 90' } },
            { t: { en: 'Gifts', ar: 'هدايا' }, d: { en: 'Boxes put together for the occasion, with a card written by hand.', ar: 'بوكسات بتتجهز للمناسبة، وكارت مكتوب بالإيد.' }, m: { en: 'From 400', ar: 'من 400' } }
          ]
        },
        {
          k: 'steps', title: { en: 'ORDERING', ar: 'الطلب' },
          items: [
            { t: { en: 'Pick what you want', ar: 'اختار اللي عايزه' }, d: { en: 'Message a photo of what you liked, or ask us what is in stock.', ar: 'ابعت صورة للحاجة اللي عجبتك، أو اسألنا المتاح إيه.' } },
            { t: { en: 'We confirm and pack', ar: 'بنأكد ونغلف' }, d: { en: 'Same day if it is before four. You get a photo before it leaves.', ar: 'نفس اليوم لو قبل أربعة. وبتاخد صورة قبل ما يطلع.' } },
            { t: { en: 'Delivery', ar: 'التوصيل' }, d: { en: 'Two to four days inside the country, paid on arrival or in advance.', ar: '٢–٤ أيام جوه البلد، دفع عند الاستلام أو مقدم.' } }
          ]
        }
      ],
      hours: [
        { d: { en: 'Saturday – Thursday', ar: 'السبت – الخميس' }, v: { en: '10:00 – 21:00', ar: '10:00 – 21:00' } },
        { d: { en: 'Friday', ar: 'الجمعة' }, v: { en: '14:00 – 21:00', ar: '14:00 – 21:00' } }
      ],
      visitNote: { en: 'Order online or come to the workshop. Pickup is free.', ar: 'اطلب أونلاين أو تعالى الورشة. الاستلام ببلاش.' }
    }
  );
})();
