/* MODLENTA site builder — content packs. Hand-written copy, no model. */
window.GEN_DATA = (function () {
  'use strict';

  var pal = {
    restaurant: [
      { id: 'ember', tone: 'dark', bg: '#120E0C', panel: '#1B1512', ink: '#F4EBDE', dim: '#B4A390', acc: '#D9673C', line: 'rgba(244,235,222,.17)', disp: "Georgia,'Iowan Old Style','Times New Roman',serif", art: 'orb' },
      { id: 'olive', alt: true, tone: 'light', bg: '#F6F2E7', panel: '#FCF9F1', ink: '#1B2118', dim: '#5B6555', acc: '#3F6B3B', line: 'rgba(27,33,24,.16)', disp: "Georgia,'Iowan Old Style','Times New Roman',serif", art: 'arcs' }
    ],
    clinic: [
      { id: 'clean', tone: 'light', bg: '#FBFCFD', panel: '#F2F6F9', ink: '#0D1A22', dim: '#516570', acc: '#0E7C86', line: 'rgba(13,26,34,.13)', disp: "'Helvetica Neue',Helvetica,Arial,sans-serif", art: 'arcs' },
      { id: 'deep', alt: true, tone: 'dark', bg: '#0B1520', panel: '#0F1E2C', ink: '#EAF3F8', dim: '#9CB2C0', acc: '#45C4E0', line: 'rgba(234,243,248,.15)', disp: "'Helvetica Neue',Helvetica,Arial,sans-serif", art: 'orb' }
    ],
    barber: [
      { id: 'brass', tone: 'dark', bg: '#101010', panel: '#171717', ink: '#F1EADD', dim: '#A69D8D', acc: '#C9A227', line: 'rgba(241,234,221,.16)', disp: "'Helvetica Neue',Helvetica,Arial,sans-serif", art: 'bars' },
      { id: 'bone', alt: true, tone: 'light', bg: '#F1EDE6', panel: '#F8F5EF', ink: '#17150F', dim: '#5E594E', acc: '#9E2B25', line: 'rgba(23,21,15,.16)', disp: "'Helvetica Neue',Helvetica,Arial,sans-serif", art: 'grid' }
    ],
    law: [
      { id: 'ink', tone: 'dark', bg: '#0C0F14', panel: '#11161E', ink: '#EEE9E0', dim: '#9A9DA2', acc: '#B08D57', line: 'rgba(238,233,224,.15)', disp: "Georgia,'Iowan Old Style','Times New Roman',serif", art: 'arcs' },
      { id: 'paper', alt: true, tone: 'light', bg: '#FAF7F0', panel: '#F3EEE4', ink: '#14171B', dim: '#5A5F66', acc: '#1E3A5F', line: 'rgba(20,23,27,.15)', disp: "Georgia,'Iowan Old Style','Times New Roman',serif", art: 'orb' }
    ],
    gym: [
      { id: 'volt', tone: 'dark', bg: '#08090A', panel: '#101214', ink: '#F2F4EF', dim: '#98A094', acc: '#D7FF3E', line: 'rgba(242,244,239,.15)', disp: "'Helvetica Neue',Helvetica,Arial,sans-serif", art: 'bars' },
      { id: 'blood', alt: true, tone: 'dark', bg: '#0D0A0A', panel: '#151011', ink: '#F5EFEC', dim: '#A99E99', acc: '#E23A2E', line: 'rgba(245,239,236,.15)', disp: "'Helvetica Neue',Helvetica,Arial,sans-serif", art: 'orb' }
    ],
    shop: [
      { id: 'studio', tone: 'light', bg: '#F4F2EE', panel: '#FBFAF7', ink: '#121316', dim: '#5C6067', acc: '#2E6BFF', line: 'rgba(18,19,22,.14)', disp: "'Helvetica Neue',Helvetica,Arial,sans-serif", art: 'grid' },
      { id: 'noir', alt: true, tone: 'dark', bg: '#0A0A0C', panel: '#111114', ink: '#F0EEE9', dim: '#9A9A9F', acc: '#C6F542', line: 'rgba(240,238,233,.15)', disp: "'Helvetica Neue',Helvetica,Arial,sans-serif", art: 'bars' }
    ]
  };

  var types = [
    {
      id: 'restaurant', n: '01',
      label: { en: 'Restaurant', ar: 'مطعم' },
      kicker: { en: 'RESTAURANT', ar: 'مطعم' },
      tag: { en: 'Cooked to order, served warm.', ar: 'بيتطبخ على الطلب، وبيوصل سخن.' },
      lead: { en: 'A neighbourhood kitchen with a short menu that changes with the season. Bread from the oven, everything else made here.', ar: 'مطبخ في الحي، منيو قصيرة بتتغير مع الموسم. العيش من الفرن، والباقي كله بيتعمل هنا.' },
      cta: { en: 'Book a table', ar: 'احجز ترابيزة' },
      cta2: { en: 'See the menu', ar: 'شوف المنيو' },
      blocks: [
        {
          k: 'menu', title: { en: 'THE MENU', ar: 'المنيو' },
          sub: { en: 'Sample dishes and prices — swap in your own.', ar: 'أطباق وأسعار تجريبية — غيّرها بأسعارك.' },
          groups: [
            { t: { en: 'TO START', ar: 'المقبلات' }, items: [
              { n: { en: 'Hommous, warm bread', ar: 'حمص مع عيش سخن' }, d: { en: 'Olive oil, cumin, a squeeze of lemon.', ar: 'زيت زيتون وكمون وعصرة ليمون.' }, p: '40' },
              { n: { en: 'Grilled halloumi', ar: 'جبنة حلوم مشوية' }, d: { en: 'Charred, with tomato and mint.', ar: 'مشوية على الفحم، مع طماطم ونعناع.' }, p: '55' },
              { n: { en: 'Lentil soup', ar: 'شوربة عدس' }, d: { en: 'Thick, with fried onion on top.', ar: 'تقيلة، وعليها بصل مقلي.' }, p: '35' }
            ] },
            { t: { en: 'FROM THE OVEN', ar: 'من الفرن' }, items: [
              { n: { en: 'Slow lamb shoulder', ar: 'كتف ضاني على نار هادية' }, d: { en: 'Six hours, with rice and almonds.', ar: 'ست ساعات، مع رز ولوز.' }, p: '180' },
              { n: { en: 'Grilled sea bass', ar: 'قشر بياض مشوي' }, d: { en: 'Whole, herbs, charred lemon.', ar: 'سمكة كاملة، أعشاب، وليمون مشوي.' }, p: '165' },
              { n: { en: 'Roast chicken', ar: 'فراخ مشوية' }, d: { en: 'Garlic, thyme, potatoes underneath.', ar: 'توم وزعتر، وبطاطس تحتها.' }, p: '140' }
            ] },
            { t: { en: 'SWEET', ar: 'الحلو' }, items: [
              { n: { en: 'Basbousa', ar: 'بسبوسة' }, d: { en: 'Warm, with cream.', ar: 'سخنة، مع قشطة.' }, p: '45' },
              { n: { en: 'Rice pudding', ar: 'رز بلبن' }, d: { en: 'Cinnamon on top.', ar: 'وعليها قرفة.' }, p: '40' }
            ] }
          ]
        },
        {
          k: 'facts', title: { en: 'WHAT WE DO', ar: 'بنعمل إيه' },
          items: [
            { t: { en: 'Everything made here', ar: 'كله بيتعمل هنا' }, d: { en: 'No bought-in sauces, no freezer.', ar: 'مفيش صوصات جاهزة ولا فريزر.' } },
            { t: { en: 'Bread twice a day', ar: 'عيش مرتين في اليوم' }, d: { en: 'Baked at noon and again at six.', ar: 'بيتخبز الضهر وتاني الساعة ستة.' } },
            { t: { en: 'Tables from six', ar: 'الترابيزات من ستة' }, d: { en: 'After nine, walk in and we will find you one.', ar: 'بعد تسعة، ادخل واحنا هنلاقيلك واحدة.' } }
          ]
        }
      ],
      hours: [
        { d: { en: 'Tuesday – Sunday', ar: 'الثلاثاء – الأحد' }, v: { en: '12:00 – 23:00', ar: '12:00 – 23:00' } },
        { d: { en: 'Monday', ar: 'الاثنين' }, v: { en: 'Closed', ar: 'مقفول' } }
      ],
      visitNote: { en: 'Two minutes from the corniche. Parking on the side street.', ar: 'دقيقتين من الكورنيش. الباركينج في الشارع الجانبي.' }
    },

    {
      id: 'clinic', n: '02',
      label: { en: 'Clinic', ar: 'عيادة' },
      kicker: { en: 'CLINIC', ar: 'عيادة' },
      tag: { en: 'Care that fits your day.', ar: 'رعاية على قد يومك.' },
      lead: { en: 'Appointments that start on time, and a doctor who explains what is happening before doing it.', ar: 'مواعيد بتبدأ في وقتها، ودكتور بيشرح اللي بيحصل قبل ما يعمله.' },
      cta: { en: 'Book an appointment', ar: 'احجز معاد' },
      cta2: { en: 'See the services', ar: 'شوف الخدمات' },
      blocks: [
        {
          k: 'list', title: { en: 'WHAT WE SEE', ar: 'بنكشف على إيه' },
          sub: { en: 'Sample list — keep what you offer and delete the rest.', ar: 'قائمة تجريبية — سيب اللي بتقدمه وامسح الباقي.' },
          items: [
            { t: { en: 'General consultation', ar: 'كشف عام' }, d: { en: '30 minutes. History, examination, and a written plan.', ar: '٣٠ دقيقة. تاريخ مرضي، كشف، وخطة مكتوبة.' } },
            { t: { en: 'Child check-up', ar: 'كشف أطفال' }, d: { en: 'Growth, vaccination record, and the small things parents worry about.', ar: 'نمو، تطعيمات، وكل الحاجات الصغيرة اللي بتقلق الأهل.' } },
            { t: { en: 'Follow-up visit', ar: 'زيارة متابعة' }, d: { en: '20 minutes. For results and adjusting treatment.', ar: '٢٠ دقيقة. للنتايج وتعديل العلاج.' } },
            { t: { en: 'Blood pressure and glucose', ar: 'ضغط وسكر' }, d: { en: '15 minutes, walk in, no appointment.', ar: '١٥ دقيقة، من غير معاد.' } },
            { t: { en: 'Home visit', ar: 'زيارة منزلية' }, d: { en: 'Within the city, by arrangement.', ar: 'جوه المدينة، بالاتفاق.' } }
          ]
        },
        {
          k: 'steps', title: { en: 'HOW IT WORKS', ar: 'بتشتغل إزاي' },
          items: [
            { t: { en: 'Call or message', ar: 'اتصل أو ابعت' }, d: { en: 'Tell us the problem in one line. We will tell you how soon to come.', ar: 'قول المشكلة في سطر. هنقولك تجي إمتى.' } },
            { t: { en: 'Pick a time', ar: 'اختار معاد' }, d: { en: 'Same day where we can, otherwise the next morning.', ar: 'نفس اليوم لو نقدر، وإلا تاني يوم الصبح.' } },
            { t: { en: 'Come in', ar: 'اتفضل' }, d: { en: 'Bring any tests you already have. The notes are yours to keep.', ar: 'هات أي تحاليل معاك. الملاحظات بتاعتك.' } }
          ]
        }
      ],
      hours: [
        { d: { en: 'Saturday – Thursday', ar: 'السبت – الخميس' }, v: { en: '10:00 – 20:00', ar: '10:00 – 20:00' } },
        { d: { en: 'Friday', ar: 'الجمعة' }, v: { en: 'Closed', ar: 'مقفول' } }
      ],
      visitNote: { en: 'Ground floor, lift access. Most insurers accepted — ask when you book.', ar: 'الدور الأرضي، فيه أسانسير. معظم شركات التأمين مقبولة — اسأل وانت بتحجز.' }
    },

    {
      id: 'barber', n: '03',
      label: { en: 'Barbershop', ar: 'حلاقة' },
      kicker: { en: 'BARBERSHOP', ar: 'حلاقة' },
      tag: { en: 'Sharp lines. No waiting.', ar: 'قصّة نضيفة. من غير استنى.' },
      lead: { en: 'Three chairs, walk in or book. Hot towel, cold drink, and a cut that still holds its shape three weeks later.', ar: 'تلات كراسي، ادخل أو احجز. فوطة سخنة، وحاجة باردة، وقصّة لسه محافظة على شكلها بعد تلات أسابيع.' },
      cta: { en: 'Book a chair', ar: 'احجز كرسي' },
      cta2: { en: 'Prices', ar: 'الأسعار' },
      blocks: [
        {
          k: 'price', title: { en: 'PRICES', ar: 'الأسعار' },
          sub: { en: 'Sample prices — change them to yours.', ar: 'أسعار تجريبية — غيّرها بأسعارك.' },
          items: [
            { n: { en: 'Haircut', ar: 'قص شعر' }, d: { en: 'Wash, cut, style. 40 minutes.', ar: 'غسيل، قص، تصفيف. ٤٠ دقيقة.' }, p: '90' },
            { n: { en: 'Skin fade', ar: 'فيد' }, d: { en: 'Clipper work, finished with a razor.', ar: 'بالماكينة، ويتقفل بالموس.' }, p: '110' },
            { n: { en: 'Beard trim', ar: 'تشذيب دقن' }, d: { en: 'Shape, line, oil.', ar: 'شكل، خط، وزيت.' }, p: '60' },
            { n: { en: 'Hot towel shave', ar: 'حلاقة بفوطة سخنة' }, d: { en: 'Twenty minutes, straight razor.', ar: 'عشرين دقيقة، بالموس.' }, p: '90' },
            { n: { en: 'Kids cut', ar: 'قص أطفال' }, d: { en: 'Under ten. We are patient.', ar: 'تحت عشر سنين. احنا صبورين.' }, p: '70' }
          ]
        },
        {
          k: 'facts', title: { en: 'WHY HERE', ar: 'ليه هنا' },
          items: [
            { t: { en: 'One chair, one man', ar: 'كرسي لراجل' }, d: { en: 'No queue jumping, no rushing the last cut.', ar: 'مفيش حد بياخد دور حد، ومفيش استعجال.' } },
            { t: { en: 'Clean tools', ar: 'أدوات نضيفة' }, d: { en: 'New blade every shave, sterilised clippers.', ar: 'موسة جديدة كل حلاقة، وماكينة معقمة.' } },
            { t: { en: 'Open late', ar: 'فاتحين لوقت متأخر' }, d: { en: 'Until ten, six days a week.', ar: 'لحد عشرة، ست أيام في الأسبوع.' } }
          ]
        }
      ],
      hours: [
        { d: { en: 'Saturday – Thursday', ar: 'السبت – الخميس' }, v: { en: '11:00 – 22:00', ar: '11:00 – 22:00' } },
        { d: { en: 'Friday', ar: 'الجمعة' }, v: { en: '14:00 – 22:00', ar: '14:00 – 22:00' } }
      ],
      visitNote: { en: 'Walk in, or message to hold a chair. Last cut starts thirty minutes before close.', ar: 'ادخل على طول، أو ابعت تحجز كرسي. آخر حلاقة بتبدأ نص ساعة قبل القفل.' }
    }
  ];

  return { pal: pal, types: types };
})();
