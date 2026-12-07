/* Engonow Teach — gói nội dung 2 (bản nháp, chờ Bộ phận Học thuật duyệt).
   1) 20 chùm collocation theo chủ đề, trình độ B2, dùng cho IELTS.
   2) Bộ luyện theo định dạng đề Tiếng Anh Kỳ thi tốt nghiệp THPT (định dạng áp dụng từ năm 2025).
   3) Bộ luyện theo định dạng phần Tiếng Anh của bài thi V-ACT (ĐGNL ĐHQG-HCM), theo đề minh hoạ 2026.
   Mọi câu hỏi và bài đọc ở đây do Đội ngũ học thuật Engonow tự soạn theo định dạng; không chép từ đề chính thức.
   Đoạn văn dùng chung cho một câu hỏi đặt giữa [[ … ]] ở đầu câu; phần gạch chân viết giữa __ … __. */
(function () {
  'use strict';
  var L = window.EOT_LIBRARY = window.EOT_LIBRARY || [];
  var TRACKS = [
    { id: 'gdpt', code: 'GD', name: 'Lớp 6–9 theo Chương trình GDPT 2018', short: 'Lớp 6–9', note: 'Tiếng Anh, Toán và Khoa học tự nhiên, xếp theo mạch nội dung.', units: [] },
    { id: 'col', code: 'COL', name: 'Collocation theo chủ đề · B2, dùng cho IELTS', short: 'Collocation B2', note: '20 chủ đề, mỗi chủ đề 10 cụm từ đi kèm. Mỗi bài có một bộ lật thẻ và một bộ trắc nghiệm; sau mỗi 5 bài có một bộ ôn trộn.', units: [] },
    { id: 'thpt', code: 'TN', name: 'Tốt nghiệp THPT · Tiếng Anh (định dạng từ năm 2025)', short: 'Tốt nghiệp THPT', note: 'Sáu bộ theo đúng thứ tự các nhóm câu của đề 40 câu, 50 phút. Câu hỏi tự soạn theo định dạng, không phải đề chính thức.', units: [] },
    { id: 'vact', code: 'VA', name: 'V-ACT · phần Tiếng Anh (ĐGNL ĐHQG-HCM)', short: 'V-ACT', note: 'Năm bộ theo năm nhóm câu của phần Tiếng Anh trong đề minh hoạ 2026. Câu hỏi tự soạn theo định dạng, không phải đề chính thức.', units: [] }
  ];
  var T = {}; TRACKS.forEach(function (t) { T[t.id] = t; });
  window.EOT_TRACKS = TRACKS;

  /* các bộ lớp 6–9 đã có: gom thành bài theo môn và lớp, đánh số theo thứ tự */
  (function () {
    var names = { en: 'Tiếng Anh', math: 'Toán', sci: 'Khoa học tự nhiên' }, map = {}, order = [];
    L.forEach(function (s) {
      if (s.track) return;
      var k = s.subject + s.grade; s.track = 'gdpt';
      if (!map[k]) { map[k] = { title: names[s.subject] + ' ' + s.grade, sets: [] }; order.push(k); }
      map[k].sets.push(s.id);
    });
    order.forEach(function (k, i) {
      var u = map[k]; u.no = (i < 9 ? '0' : '') + (i + 1); T.gdpt.units.push(u);
      u.sets.forEach(function (id, j) { L.forEach(function (s) { if (s.id === id) s.no = 'GD-' + u.no + '.' + (j + 1); }); });
    });
  })();

  function add(track, id, no, level, strand, title, game, data, extra) {
    var s = { id: id, subject: 'en', grade: track === 'col' ? 11 : 12, strand: strand, title: title, game: game, data: data, source: 'library', status: 'draft', track: track, no: no, level: level };
    if (extra) Object.keys(extra).forEach(function (k) { s[k] = extra[k]; });
    L.push(s); return s;
  }
  /* đáp án đúng đặt lần lượt ở A, C, B, D … để khoá trải đều */
  var turn = 0, SPOT = [0, 2, 1, 3, 1, 3, 0, 2, 3, 0, 2, 1];
  function m(q, right, d1, d2, d3) {
    var at = SPOT[turn++ % SPOT.length], opts = [d1, d2, d3]; opts.splice(at, 0, right);
    return { q: q, options: opts, answer: at };
  }
  function ctx(text, q) { return '[[' + text + ']]' + q; }

  /* ───────────── 1. COLLOCATION THEO CHỦ ĐỀ ─────────────
     mỗi dòng: cụm từ | nghĩa | câu có chỗ trống | từ đúng | ba từ sai, cách nhau bằng dấu | */
  var COL = [
    ['Education', 'Giáo dục', [
      ['acquire knowledge', 'tiếp thu kiến thức', 'University is not only a place to ___ knowledge but also to build character.', 'acquire', 'catch|win|earn'],
      ['meet the entry requirements', 'đáp ứng yêu cầu đầu vào', 'Applicants must ___ the entry requirements before they are offered a place.', 'meet', 'reach|touch|arrive'],
      ['tuition fees', 'học phí', 'Rising ___ fees prevent many students from going to university.', 'tuition', 'teaching|lesson|learning'],
      ['compulsory education', 'giáo dục bắt buộc', 'In many countries, ___ education ends at the age of sixteen.', 'compulsory', 'forced|pressed|obliged'],
      ['broaden your horizons', 'mở rộng tầm nhìn', "Studying abroad can ___ young people's horizons.", 'broaden', 'enlarge|lengthen|stretch'],
      ['a heavy workload', 'khối lượng bài vở nặng', 'Final-year students often struggle with a ___ workload.', 'heavy', 'thick|strong|deep'],
      ['sit an exam', 'dự thi', 'More than a million students ___ the national exam every June.', 'sit', 'seat|join|play'],
      ['drop out of school', 'bỏ học giữa chừng', 'Some teenagers ___ out of school to support their families.', 'drop', 'fall|go|step'],
      ['hands-on experience', 'kinh nghiệm thực tế', 'Internships give students ___ experience of the workplace.', 'hands-on', 'hand-made|by-hand|handy'],
      ['lifelong learning', 'học tập suốt đời', 'In a fast-changing job market, ___ learning has become essential.', 'lifelong', 'lifelike|longlife|livelong']
    ]],
    ['Work and careers', 'Công việc và sự nghiệp', [
      ['pursue a career', 'theo đuổi sự nghiệp', 'She moved to Singapore to ___ a career in finance.', 'pursue', 'chase|hunt|run'],
      ['job satisfaction', 'sự hài lòng trong công việc', 'For many employees, job ___ matters more than a high salary.', 'satisfaction', 'pleasure|gladness|delight'],
      ['work-life balance', 'cân bằng giữa công việc và cuộc sống', 'Flexible hours help staff achieve a better work-life ___.', 'balance', 'scale|level|equal'],
      ['meet a deadline', 'kịp hạn chót', 'The team worked overnight to ___ the deadline.', 'meet', 'catch|touch|arrive'],
      ['earn a living', 'kiếm sống', 'He ___ a living by repairing motorbikes.', 'earns', 'wins|gains|takes'],
      ['a competitive salary', 'mức lương cạnh tranh', 'The company offers a ___ salary and good benefits.', 'competitive', 'competing|contesting|rival'],
      ['career prospects', 'triển vọng nghề nghiệp', 'A second language can improve your career ___.', 'prospects', 'views|sights|scenes'],
      ['take on responsibility', 'đảm nhận trách nhiệm', 'New managers must be ready to ___ on more responsibility.', 'take', 'put|get|make'],
      ['work overtime', 'làm thêm giờ', 'Nurses often have to work ___ during busy periods.', 'overtime', 'overhour|extra-time|longtime'],
      ['hand in your notice', 'nộp đơn xin nghỉ việc', 'She handed in her ___ after ten years at the firm.', 'notice', 'announcement|message|warning']
    ]],
    ['Technology', 'Công nghệ', [
      ['cutting-edge technology', 'công nghệ tiên tiến nhất', 'The hospital uses ___ technology to detect diseases early.', 'cutting-edge', 'sharp-edge|top-edge|cutting-side'],
      ['become obsolete', 'trở nên lỗi thời', 'Many devices ___ obsolete within a few years.', 'become', 'come|arrive|turn into'],
      ['store data', 'lưu trữ dữ liệu', 'Cloud services allow companies to ___ data securely.', 'store', 'stock|shop|pile'],
      ['a technological breakthrough', 'bước đột phá công nghệ', 'The invention was praised as a major technological ___.', 'breakthrough', 'breakdown|breakout|break-in'],
      ['digital literacy', 'năng lực số', 'Schools should teach digital ___ from an early age.', 'literacy', 'literature|letter|reading'],
      ['keep up with', 'bắt kịp', 'Older workers sometimes struggle to ___ up with new software.', 'keep', 'hold|stay|stand'],
      ['rely heavily on', 'phụ thuộc nhiều vào', 'Modern businesses rely ___ on the internet.', 'heavily', 'weightily|hardly|thickly'],
      ['user-friendly', 'dễ dùng, thân thiện với người dùng', 'The app is so ___ that even young children can use it.', 'user-friendly', 'user-kindly|use-friendly|friendly-user'],
      ['protect your privacy', 'bảo vệ quyền riêng tư', 'Users should take steps to ___ their privacy online.', 'protect', 'prevent|avoid|forbid'],
      ['artificial intelligence', 'trí tuệ nhân tạo', '___ intelligence is already used to translate texts and recognise faces.', 'Artificial', 'Fake|False|Man-made']
    ]],
    ['The environment', 'Môi trường', [
      ['tackle climate change', 'giải quyết biến đổi khí hậu', 'Governments must work together to ___ climate change.', 'tackle', 'hit|kick|strike'],
      ['carbon footprint', 'lượng phát thải carbon của mỗi người', 'Cycling to work is a simple way to reduce your carbon ___.', 'footprint', 'footstep|fingerprint|footpath'],
      ['renewable energy', 'năng lượng tái tạo', 'Solar and wind power are forms of ___ energy.', 'renewable', 'renewing|repeated|recycled'],
      ['raise awareness', 'nâng cao nhận thức', 'The campaign aims to ___ awareness of plastic pollution.', 'raise', 'rise|lift|grow'],
      ['endangered species', 'loài có nguy cơ tuyệt chủng', 'The reserve protects several ___ species.', 'endangered', 'dangerous|risky|harmful'],
      ['dispose of waste', 'xử lý, thải bỏ rác', 'Factories must dispose ___ chemical waste safely.', 'of', 'with|off|out'],
      ['greenhouse gas emissions', 'khí thải nhà kính', 'Greenhouse gas ___ from transport are still rising.', 'emissions', 'missions|omissions|admissions'],
      ['natural habitat', 'môi trường sống tự nhiên', 'Deforestation destroys the natural ___ of many animals.', 'habitat', 'habit|inhabitant|household'],
      ['environmentally friendly', 'thân thiện với môi trường', 'More shoppers now choose environmentally ___ products.', 'friendly', 'kindly|lovely|likely'],
      ['run out of', 'cạn kiệt', 'Some regions may ___ out of fresh water within decades.', 'run', 'go|fall|walk']
    ]],
    ['Health', 'Sức khoẻ', [
      ['a balanced diet', 'chế độ ăn cân bằng', 'A ___ diet includes plenty of fruit and vegetables.', 'balanced', 'equal|levelled|weighed'],
      ['a sedentary lifestyle', 'lối sống ít vận động', 'A ___ lifestyle increases the risk of heart disease.', 'sedentary', 'seated|sitting-down|stationary'],
      ['take regular exercise', 'tập thể dục đều đặn', 'Doctors advise adults to ___ regular exercise.', 'take', 'make|play|practise'],
      ['life expectancy', 'tuổi thọ trung bình', 'Life ___ has increased thanks to better healthcare.', 'expectancy', 'expectation|hope|waiting'],
      ['suffer from', 'bị, mắc phải', 'Many office workers suffer ___ back pain.', 'from', 'with|of|by'],
      ['mental health', 'sức khoẻ tinh thần', "Schools are paying more attention to students' ___ health.", 'mental', 'mind|brain|spirit'],
      ['relieve stress', 'giảm căng thẳng', 'Listening to music helps me ___ stress.', 'relieve', 'loose|unload|resolve'],
      ['processed food', 'thực phẩm chế biến sẵn', '___ food is often high in salt and sugar.', 'Processed', 'Proceeded|Progressed|Produced'],
      ['make a full recovery', 'hồi phục hoàn toàn', 'After the operation, she ___ a full recovery.', 'made', 'did|took|got'],
      ['access to healthcare', 'tiếp cận dịch vụ y tế', 'People in remote areas have limited ___ to healthcare.', 'access', 'entrance|reach|approach']
    ]],
    ['Travel and tourism', 'Du lịch', [
      ['a tourist attraction', 'điểm thu hút khách du lịch', 'Ha Long Bay is a major tourist ___.', 'attraction', 'attention|attracting|attractive'],
      ['off the beaten track', 'nơi ít người lui tới', 'They prefer villages that are off the ___ track.', 'beaten', 'bitten|hit|broken'],
      ['boost the local economy', 'thúc đẩy kinh tế địa phương', 'Tourism can ___ the local economy.', 'boost', 'rise|higher|heighten'],
      ['peak season', 'mùa cao điểm', 'Hotel prices double during the ___ season.', 'peak', 'top|height|summit'],
      ['go sightseeing', 'đi tham quan', 'We went ___ in Hue on the first day.', 'sightseeing', 'sightsee|sightseen|sightlooking'],
      ['cultural heritage', 'di sản văn hoá', 'Hoi An is famous for its rich cultural ___.', 'heritage', 'heritance|inherit|property'],
      ['travel on a tight budget', 'du lịch với kinh phí eo hẹp', 'Students usually travel on a tight ___.', 'budget', 'wallet|pocket|bill'],
      ['mass tourism', 'du lịch đại trà', '___ tourism has damaged some fragile islands.', 'Mass', 'Mess|Crowd|Many'],
      ['book in advance', 'đặt trước', 'It is cheaper to book flights well in ___.', 'advance', 'advanced|front|before'],
      ['local cuisine', 'ẩm thực địa phương', 'Trying the local ___ is the best part of any trip.', 'cuisine', 'cooker|kitchen|chef']
    ]],
    ['Family and relationships', 'Gia đình và các mối quan hệ', [
      ['a close-knit family', 'gia đình gắn bó', 'She grew up in a close-___ family.', 'knit', 'tied|sewn|woven'],
      ['bring up children', 'nuôi dạy con', 'Grandparents often help to ___ up the children.', 'bring', 'grow|rise|take'],
      ['the generation gap', 'khoảng cách thế hệ', 'Technology has widened the generation ___.', 'gap', 'hole|space|distance'],
      ['get on well with', 'hoà thuận với', 'He gets ___ well with his colleagues.', 'on', 'up|in|at'],
      ['extended family', 'đại gia đình nhiều thế hệ', 'In the past, the ___ family lived under one roof.', 'extended', 'expanded|extensive|lengthened'],
      ['the main breadwinner', 'người kiếm tiền chính trong nhà', 'His mother is the main ___ in the family.', 'breadwinner', 'breadmaker|moneywinner|breadearner'],
      ['form a friendship', 'kết bạn, gây dựng tình bạn', 'They ___ a close friendship at university.', 'formed', 'did|took|grew'],
      ['take after', 'giống (bố, mẹ)', 'She takes ___ her father: both are very patient.', 'after', 'on|over|up'],
      ['single-parent family', 'gia đình chỉ có bố hoặc mẹ', 'The number of ___-parent families has grown in many cities.', 'single', 'alone|only|one-side'],
      ['resolve a conflict', 'giải quyết mâu thuẫn', 'Good listeners can ___ a conflict before it grows.', 'resolve', 'dissolve|absolve|involve']
    ]],
    ['Media and advertising', 'Truyền thông và quảng cáo', [
      ['go viral', 'lan truyền rất nhanh trên mạng', 'The video went ___ within hours.', 'viral', 'virus|virtual|vital'],
      ['breaking news', 'tin nóng', 'The channel interrupted the film for ___ news.', 'breaking', 'broken|hot|burning'],
      ['target audience', 'khán giả mục tiêu', 'Teenagers are the target ___ of this advert.', 'audience', 'spectator|crowd|watchers'],
      ['fake news', 'tin giả', 'Readers should check sources to avoid ___ news.', 'fake', 'faulty|untruth|lie'],
      ['launch a campaign', 'tung ra một chiến dịch', 'The brand ___ a new advertising campaign before Tet.', 'launched', 'threw|fired|shot'],
      ['brand loyalty', 'lòng trung thành với thương hiệu', 'Good service builds brand ___.', 'loyalty', 'royalty|faith|honesty'],
      ['an invasion of privacy', 'sự xâm phạm quyền riêng tư', 'Publishing those photos was an ___ of privacy.', 'invasion', 'invention|attack|entering'],
      ['a reliable source', 'nguồn đáng tin cậy', 'Always quote a ___ source in your essay.', 'reliable', 'relying|believing|trusty'],
      ["catch someone's attention", 'thu hút sự chú ý', "A good headline ___ the reader's attention.", 'catches', 'picks|pulls|collects'],
      ['social media platform', 'nền tảng mạng xã hội', 'Most teenagers use at least one social media ___.', 'platform', 'stage|station|floor']
    ]],
    ['Crime and the law', 'Tội phạm và pháp luật', [
      ['commit a crime', 'phạm tội', 'People who ___ a crime should face the consequences.', 'commit', 'do|make|perform'],
      ['break the law', 'vi phạm pháp luật', 'Drivers who ___ the law may lose their licence.', 'break', 'crack|tear|cut'],
      ['a prison sentence', 'án tù', 'He received a five-year prison ___.', 'sentence', 'phrase|paragraph|statement'],
      ['juvenile crime', 'tội phạm vị thành niên', '___ crime is a growing concern in some large cities.', 'Juvenile', 'Junior|Childish|Minor'],
      ['act as a deterrent', 'có tác dụng răn đe', 'Heavy fines act as a ___ to speeding.', 'deterrent', 'detergent|different|defender'],
      ['community service', 'lao động công ích', 'The teenager was ordered to do 100 hours of community ___.', 'service', 'serving|servant|duty'],
      ['be released from prison', 'được ra tù', 'Many people find it hard to get a job after being ___ from prison.', 'released', 'relieved|relaxed|resigned'],
      ['law-abiding citizens', 'công dân tuân thủ pháp luật', 'Most people are law-___ citizens.', 'abiding', 'obeying|following|keeping'],
      ['crime prevention', 'phòng chống tội phạm', 'Better street lighting is a cheap form of crime ___.', 'prevention', 'prevent|protection|avoiding'],
      ['pay a fine', 'nộp tiền phạt', 'She had to ___ a fine for parking illegally.', 'pay', 'give|spend|cost']
    ]],
    ['Government and society', 'Chính quyền và xã hội', [
      ['impose a ban', 'áp đặt lệnh cấm', 'The city ___ a ban on single-use plastic bags.', 'imposed', 'composed|exposed|supposed'],
      ['allocate money', 'phân bổ ngân sách', 'More money should be ___ to rural schools.', 'allocated', 'located|relocated|dislocated'],
      ['raise taxes', 'tăng thuế', 'The government plans to ___ taxes on tobacco.', 'raise', 'rise|arise|grow'],
      ['bridge the gap', 'thu hẹp khoảng cách', 'Scholarships help to ___ the gap between rich and poor students.', 'bridge', 'cross|tie|join'],
      ['public services', 'dịch vụ công', 'Taxes pay for ___ services such as hospitals and schools.', 'public', 'popular|people|common'],
      ['below the poverty line', 'dưới ngưỡng nghèo', 'Millions of families still live below the poverty ___.', 'line', 'limit|border|edge'],
      ['take measures', 'thực hiện biện pháp', 'The authorities must ___ measures to reduce traffic accidents.', 'take', 'do|give|put'],
      ['the standard of living', 'mức sống', 'Economic growth has raised the ___ of living.', 'standard', 'standing|grade|stage'],
      ['have the right to', 'có quyền được', 'Every child has the ___ to an education.', 'right', 'rule|law|true'],
      ['voluntary work', 'công việc tình nguyện', 'Many students do ___ work during the summer.', 'voluntary', 'volunteered|willing|free-will']
    ]],
    ['Money and the economy', 'Tiền bạc và kinh tế', [
      ['economic growth', 'tăng trưởng kinh tế', 'Tourism has contributed to rapid economic ___.', 'growth', 'grow|grown|height'],
      ['the cost of living', 'chi phí sinh hoạt', 'The ___ of living in big cities keeps rising.', 'cost', 'price|fee|charge'],
      ['make ends meet', 'xoay xở cho đủ sống', 'Many families struggle to make ends ___.', 'meet', 'meat|match|join'],
      ['get into debt', 'rơi vào cảnh nợ nần', 'He got into ___ after losing his job.', 'debt', 'loan|owe|due'],
      ['save up for', 'để dành tiền mua', 'She is saving ___ for a new laptop.', 'up', 'on|out|off'],
      ['disposable income', 'thu nhập còn lại để chi tiêu', 'Young professionals have more ___ income than students.', 'disposable', 'disposed|throwaway|available'],
      ['consumer spending', 'chi tiêu của người tiêu dùng', 'Consumer ___ rises sharply before Tet.', 'spending', 'spend|paying|expense'],
      ['invest in', 'đầu tư vào', 'The country should invest more ___ education.', 'in', 'on|to|for'],
      ['value for money', 'đáng đồng tiền', 'The set lunch is good ___ for money.', 'value', 'price|worth|cost'],
      ['the unemployment rate', 'tỷ lệ thất nghiệp', 'The unemployment ___ fell to its lowest point in years.', 'rate', 'speed|scale|step']
    ]],
    ['City life and housing', 'Đời sống đô thị và nhà ở', [
      ['traffic congestion', 'ùn tắc giao thông', 'Traffic ___ costs commuters hours every week.', 'congestion', 'digestion|suggestion|question'],
      ['the rush hour', 'giờ cao điểm', 'Avoid the city centre during the ___ hour.', 'rush', 'hurry|quick|fast'],
      ['affordable housing', 'nhà ở giá vừa túi tiền', 'Young families need more ___ housing.', 'affordable', 'payable|buyable|cheapable'],
      ['urban sprawl', 'đô thị mở rộng tràn lan', 'Urban ___ is swallowing farmland around the city.', 'sprawl', 'crawl|scroll|spray'],
      ['public transport', 'giao thông công cộng', 'Better ___ transport would reduce car use.', 'public', "common|popular|people's"],
      ['the pace of life', 'nhịp sống', 'The ___ of life in the countryside is slower.', 'pace', 'step|race|space'],
      ['high-rise buildings', 'nhà cao tầng', 'The skyline is now full of high-___ buildings.', 'rise', 'raise|tall|up'],
      ['a residential area', 'khu dân cư', 'The factory is too close to a ___ area.', 'residential', "resident's|living-in|housed"],
      ['densely populated', 'đông dân, mật độ dân số cao', 'Ho Chi Minh City is a ___ populated city.', 'densely', 'fully|strongly|tightly'],
      ['green spaces', 'không gian xanh', 'Parks and other green ___ make cities healthier.', 'spaces', 'rooms|gaps|holes']
    ]],
    ['Food and diet', 'Ăn uống', [
      ['eating habits', 'thói quen ăn uống', "Children copy their parents' eating ___.", 'habits', 'hobbies|customs|manners'],
      ['home-cooked meals', 'bữa ăn nấu tại nhà', 'Home-___ meals are usually healthier than takeaways.', 'cooked', 'cooking|cook|cooker'],
      ['nutritional value', 'giá trị dinh dưỡng', 'Instant noodles have little nutritional ___.', 'value', 'price|worth|cost'],
      ['cut down on', 'cắt giảm', 'You should cut ___ on sugary drinks.', 'down', 'off|out|up'],
      ['a food shortage', 'tình trạng thiếu lương thực', 'The drought caused a severe food ___.', 'shortage', 'shortness|shortcut|shortening'],
      ['skip breakfast', 'bỏ bữa sáng', 'Teenagers who ___ breakfast find it harder to concentrate.', 'skip', 'jump|pass|escape'],
      ['organic vegetables', 'rau hữu cơ', 'Demand for ___ vegetables is growing among city shoppers.', 'organic', 'organ|organised|origin'],
      ['have a sweet tooth', 'hảo ngọt', "He has a sweet ___ and can't resist dessert.", 'tooth', 'mouth|tongue|taste'],
      ['food poisoning', 'ngộ độc thực phẩm', 'Several guests got food ___ after the party.', 'poisoning', 'poison|poisonous|toxic'],
      ['staple food', 'lương thực chính', 'Rice is the ___ food of most Asian countries.', 'staple', 'stable|stapler|steady']
    ]],
    ['Culture and traditions', 'Văn hoá và truyền thống', [
      ['preserve traditions', 'gìn giữ truyền thống', 'Festivals help to ___ local traditions.', 'preserve', 'reserve|deserve|serve'],
      ['pass down', 'truyền lại cho đời sau', 'These recipes have been passed ___ from mother to daughter.', 'down', 'over|off|away'],
      ['cultural diversity', 'sự đa dạng văn hoá', 'Big cities are known for their cultural ___.', 'diversity', 'diversion|division|divorce'],
      ['a sense of identity', 'ý thức về bản sắc', 'Language gives people a ___ of identity.', 'sense', 'sensation|feel|sight'],
      ['a work of art', 'tác phẩm nghệ thuật', 'The museum bought a famous ___ of art.', 'work', 'job|task|labour'],
      ['culture shock', 'sốc văn hoá', 'Exchange students often experience culture ___ at first.', 'shock', 'shake|strike|surprise'],
      ['traditional values', 'giá trị truyền thống', 'Some people fear that traditional ___ are disappearing.', 'values', 'prices|worths|costs'],
      ['a live performance', 'buổi biểu diễn trực tiếp', 'Nothing compares with a ___ performance.', 'live', 'alive|living|lively'],
      ['hold an exhibition', 'tổ chức triển lãm', 'The gallery will ___ an exhibition of young painters.', 'hold', 'keep|take|carry'],
      ['mother tongue', 'tiếng mẹ đẻ', 'Children learn their mother ___ without formal lessons.', 'tongue', 'mouth|voice|speech']
    ]],
    ['Science and research', 'Khoa học và nghiên cứu', [
      ['conduct research', 'tiến hành nghiên cứu', 'The team ___ research into sleep and memory.', 'conducted', 'made|acted|played'],
      ['carry out an experiment', 'thực hiện thí nghiệm', 'Students ___ out experiments in the lab every week.', 'carry', 'bring|take|make'],
      ['scientific evidence', 'bằng chứng khoa học', 'There is strong scientific ___ that exercise improves mood.', 'evidence', 'evident|proofs|witness'],
      ['the findings suggest', 'kết quả nghiên cứu cho thấy', 'The ___ of the study suggest that sleep affects learning.', 'findings', 'foundings|founds|searches'],
      ['make a discovery', 'có một phát hiện', 'Scientists have ___ an important discovery about the virus.', 'made', 'done|found|taken'],
      ['space exploration', 'khám phá vũ trụ', 'Some people argue that space ___ is a waste of money.', 'exploration', 'explosion|exploitation|explanation'],
      ['test a hypothesis', 'kiểm chứng giả thuyết', 'The experiment was designed to ___ the hypothesis.', 'test', 'exam|quiz|taste'],
      ['side effects', 'tác dụng phụ', 'The new drug has few side ___.', 'effects', 'affects|results|impacts'],
      ['reach a conclusion', 'đi đến kết luận', 'It is too early to ___ a conclusion.', 'reach', 'arrive|go|come'],
      ['collect data', 'thu thập dữ liệu', 'Researchers ___ data from 2,000 households.', 'collected', 'selected|elected|corrected']
    ]],
    ['Sport and leisure', 'Thể thao và giải trí', [
      ['take up a sport', 'bắt đầu chơi một môn thể thao', 'He took ___ swimming at the age of forty.', 'up', 'on|in|over'],
      ['keep fit', 'giữ cơ thể khoẻ mạnh', 'Jogging is a cheap way to keep ___.', 'fit', 'fitted|fitness|fitting'],
      ['team spirit', 'tinh thần đồng đội', 'Playing football builds team ___.', 'spirit', 'soul|ghost|mind'],
      ['break a record', 'phá kỷ lục', 'She ___ the national record in the 100 metres.', 'broke', 'cut|destroyed|crashed'],
      ['sports facilities', 'cơ sở vật chất thể thao', 'The town needs better sports ___ for young people.', 'facilities', 'faculties|utilities|furnitures'],
      ['in your spare time', 'lúc rảnh rỗi', 'What do you do in your ___ time?', 'spare', 'space|rest|empty'],
      ['win a medal', 'giành huy chương', 'The team ___ three gold medals at the games.', 'won', 'beat|defeated|succeeded'],
      ['a sense of achievement', 'cảm giác đạt được thành quả', 'Finishing a marathon gives runners a great sense of ___.', 'achievement', 'achieve|archive|arrival'],
      ['outdoor activities', 'hoạt động ngoài trời', 'Children today spend less time on ___ activities.', 'outdoor', 'outdoing|outgoing|outer'],
      ['be in good shape', 'có thể trạng tốt', 'You need to be in good ___ to climb that mountain.', 'shape', 'figure|size|pattern']
    ]],
    ['Transport', 'Giao thông', [
      ['commute to work', 'đi lại hằng ngày đến chỗ làm', 'Thousands of people ___ to work by motorbike.', 'commute', 'communicate|compute|commit'],
      ['ease congestion', 'giảm ùn tắc', 'A new metro line should ___ congestion in the centre.', 'ease', 'easy|soften|loosen'],
      ['road safety', 'an toàn giao thông đường bộ', 'Schools teach road ___ to young cyclists.', 'safety', 'safe|saving|security'],
      ['a means of transport', 'phương tiện giao thông', 'The motorbike is the most popular ___ of transport in Vietnam.', 'means', 'mean|meaning|medium'],
      ['bus fares', 'giá vé xe buýt', 'Bus ___ are much cheaper than taxi rides.', 'fares', 'fees|fairs|fines'],
      ['exceed the speed limit', 'chạy quá tốc độ cho phép', 'He was fined for ___ the speed limit.', 'exceeding', 'excelling|succeeding|proceeding'],
      ['fasten your seat belt', 'thắt dây an toàn', 'Please ___ your seat belt before take-off.', 'fasten', 'fast|lock|close'],
      ['get stuck in traffic', 'bị kẹt xe', 'We got ___ in traffic for two hours.', 'stuck', 'sticked|struck|stocked'],
      ['exhaust fumes', 'khói thải từ xe cộ', 'Exhaust ___ from old buses pollute the air.', 'fumes', 'fames|smokes|steams'],
      ['cycle lanes', 'làn đường dành cho xe đạp', 'The city has built new cycle ___ along the river.', 'lanes', 'lines|rows|strips']
    ]],
    ['Globalisation', 'Toàn cầu hoá', [
      ['multinational companies', 'công ty đa quốc gia', '___ companies create jobs in developing countries.', 'Multinational', 'Multinationality|Many-nation|Multi-country'],
      ['international trade', 'thương mại quốc tế', 'International ___ has lowered the price of many goods.', 'trade', 'deal|swap|sale'],
      ['cultural exchange', 'giao lưu văn hoá', 'Student programmes encourage cultural ___.', 'exchange', 'change|switch|turn'],
      ['a global village', 'ngôi làng toàn cầu', 'The internet has turned the world into a global ___.', 'village', 'town|country|city'],
      ['cheap labour', 'lao động giá rẻ', 'Some firms move abroad in search of cheap ___.', 'labour', 'labourer|working|job'],
      ['lose your cultural identity', 'đánh mất bản sắc văn hoá', 'Small communities fear ___ their cultural identity.', 'losing', 'missing|dropping|failing'],
      ['foreign investment', 'đầu tư nước ngoài', 'The province has attracted a great deal of foreign ___.', 'investment', 'investigation|invention|invitation'],
      ['compete in the global market', 'cạnh tranh trên thị trường toàn cầu', 'Local brands must improve quality to ___ in the global market.', 'compete', 'complete|compose|compare'],
      ['imported goods', 'hàng nhập khẩu', '___ goods are often more expensive than local ones.', 'Imported', 'Importing|Important|Imposed'],
      ['a language barrier', 'rào cản ngôn ngữ', 'The language ___ makes it hard for newcomers to find work.', 'barrier', 'border|carrier|fence']
    ]],
    ['Energy and resources', 'Năng lượng và tài nguyên', [
      ['fossil fuels', 'nhiên liệu hoá thạch', 'Burning ___ fuels releases carbon dioxide.', 'fossil', 'fossilised|ancient|stone'],
      ['solar panels', 'tấm pin mặt trời', 'Many households have installed ___ panels on their roofs.', 'solar', 'sun|sunny|sunlight'],
      ['energy consumption', 'mức tiêu thụ năng lượng', 'Air conditioners increase energy ___ in summer.', 'consumption', 'consumer|assumption|conception'],
      ['conserve energy', 'tiết kiệm năng lượng', 'Turning off unused lights helps to ___ energy.', 'conserve', 'reserve|deserve|observe'],
      ['natural resources', 'tài nguyên thiên nhiên', 'The country is rich in natural ___ such as coal and gas.', 'resources', 'sources|resorts|recourses'],
      ['a power cut', 'sự cố mất điện', 'The storm caused a power ___ across the district.', 'cut', 'stop|close|drop'],
      ['generate electricity', 'sản xuất điện', 'Wind turbines ___ electricity without producing smoke.', 'generate', 'generalise|grow|born'],
      ['energy-efficient', 'tiết kiệm điện', 'Energy-___ appliances cut household bills.', 'efficient', 'effective|sufficient|proficient'],
      ['meet the demand', 'đáp ứng nhu cầu', 'Power plants cannot ___ the growing demand for electricity.', 'meet', 'catch|touch|arrive'],
      ['alternative sources of energy', 'nguồn năng lượng thay thế', 'Scientists are searching for ___ sources of energy.', 'alternative', 'alternately|optional|another']
    ]],
    ['Goals and personal growth', 'Mục tiêu và phát triển bản thân', [
      ['set a goal', 'đặt mục tiêu', 'Successful learners ___ clear goals for each week.', 'set', 'put|place|lay'],
      ['fulfil your potential', 'phát huy hết tiềm năng', 'Good teachers help students to ___ their potential.', 'fulfil', 'fill|full|refill'],
      ['overcome obstacles', 'vượt qua trở ngại', 'She ___ many obstacles to become a doctor.', 'overcame', 'overtook|overdid|overpassed'],
      ['take a risk', 'chấp nhận rủi ro', 'Entrepreneurs must be willing to ___ risks.', 'take', 'do|make|play'],
      ['learn from your mistakes', 'học từ sai lầm', 'Wise people learn ___ their mistakes.', 'from', 'by|of|with'],
      ['your comfort zone', 'vùng an toàn của bản thân', 'Travelling alone pushes you out of your comfort ___.', 'zone', 'region|room|field'],
      ['build confidence', 'xây dựng sự tự tin', 'Speaking in front of the class helps to ___ confidence.', 'build', 'construct|rise|erect'],
      ['time management', 'quản lý thời gian', 'Good time ___ is essential in the exam.', 'management', 'manager|manage|arrangement'],
      ['make progress', 'tiến bộ', 'He has ___ great progress in his writing.', 'made', 'done|taken|got'],
      ['work towards a goal', 'nỗ lực hướng tới mục tiêu', 'She is working ___ a scholarship in Japan.', 'towards', 'forwards|afterwards|upwards']
    ]]
  ];

  COL.forEach(function (c, i) {
    var no = (i < 9 ? '0' : '') + (i + 1), en = c[0], vi = c[1], items = c[2], unit = { no: no, title: en + ' · ' + vi, sets: [], plan: true };
    add('col', 'col-' + no + 'a', 'COL-' + no + 'A', 'B2', 'Collocation', en + ': cụm từ và nghĩa', 'pairs', { pairs: items.map(function (x) { return [x[0], x[1]]; }) });
    add('col', 'col-' + no + 'b', 'COL-' + no + 'B', 'B2', 'Collocation', en + ': chọn từ đi kèm', 'quiz', { questions: items.map(function (x) { var d = x[4].split('|'); return m(x[2], x[3], d[0], d[1], d[2]); }) });
    unit.sets = ['col-' + no + 'a', 'col-' + no + 'b']; T.col.units.push(unit);
    /* sau mỗi 5 chủ đề: một bộ ôn trộn 15 câu, lấy 3 câu của mỗi chủ đề, không ghi tên chủ đề */
    if ((i + 1) % 5 === 0) {
      var k = (i + 1) / 5, qs = [], j, a;
      for (a = 0; a < 3; a++) for (j = i - 4; j <= i; j++) { var x = COL[j][2][(a * 3 + j) % 10], d = x[4].split('|'); qs.push(m(x[2], x[3], d[0], d[1], d[2])); }
      add('col', 'col-on' + k, 'COL-ÔN' + k, 'B2', 'Ôn trộn', 'Ôn trộn bài ' + (i - 3) + ' đến ' + (i + 1) + ': 15 câu không báo trước chủ đề', 'quiz', { questions: qs });
      T.col.units.push({ no: 'Ô' + k, title: 'Ôn trộn bài ' + (i - 3) + ' đến ' + (i + 1), sets: ['col-on' + k], review: true });
    }
  });

  /* ───────────── 2. TỐT NGHIỆP THPT · TIẾNG ANH (định dạng từ năm 2025) ───────────── */
  var AD = 'GREEN STEPS CLUB: JOIN US THIS SUMMER!\nAre you interested (1) ___ protecting the environment? Our club is looking for (2) ___ volunteers aged 15 to 18. Members will take part in a (3) ___ of outdoor activities such as planting trees and cleaning beaches. No experience is needed, (4) ___ you must be willing to work in a team. Every volunteer (5) ___ a certificate at the end of the programme. Sign up now and (6) ___ a difference to your community!';
  var NOTICE = 'NOTICE: SCHOOL LIBRARY, NEW OPENING HOURS\nFrom Monday 5 May, the library will stay open (1) ___ 7 p.m. on weekdays to help students prepare for their final exams. Students (2) ___ wish to use the group-study rooms must book at least one day in advance. Please remember (3) ___ your student card with you. Food and drinks are not (4) ___ in the reading area. If you need any (5) ___ information, please contact the librarian. We look forward to (6) ___ you there.';
  function gap(text, n, right, d1, d2, d3) { return m(ctx(text, 'Chọn phương án đúng cho chỗ trống (' + n + ').'), right, d1, d2, d3); }
  add('thpt', 'tn-01', 'TN-01', 'Lớp 12', 'Đọc điền từ', 'Quảng cáo và thông báo: điền từ vào chỗ trống', 'quiz', { questions: [
    gap(AD, 1, 'in', 'on', 'at', 'with'), gap(AD, 2, 'enthusiastic', 'enthusiasm', 'enthusiastically', 'enthuse'),
    gap(AD, 3, 'variety', 'kind', 'deal', 'plenty'), gap(AD, 4, 'but', 'so', 'or', 'because'),
    gap(AD, 5, 'will receive', 'receive', 'receiving', 'has received'), gap(AD, 6, 'make', 'do', 'take', 'have'),
    gap(NOTICE, 1, 'until', 'by', 'at', 'since'), gap(NOTICE, 2, 'who', 'which', 'whom', 'whose'),
    gap(NOTICE, 3, 'to bring', 'bringing', 'bring', 'brought'), gap(NOTICE, 4, 'allowed', 'allowing', 'allow', 'to allow'),
    gap(NOTICE, 5, 'further', 'farther', 'farthest', 'far'), gap(NOTICE, 6, 'seeing', 'see', 'to see', 'seen')
  ] }, { nocopy: true });

  var LEAF = 'SAVE ENERGY AT HOME: FIVE SMALL STEPS\nDid you know that the average household wastes a large (1) ___ of electricity every year? Here is how to cut your bills.\n• Switch (2) ___ the lights when you leave a room.\n• Replace old bulbs with energy-(3) ___ ones.\n• Unplug chargers that are not (4) ___ use.\n• Dry clothes outside (5) ___ using a dryer.\n• Set your air conditioner to 26°C or (6) ___.\nSmall changes add up!';
  add('thpt', 'tn-02', 'TN-02', 'Lớp 12', 'Đọc điền từ', 'Tờ rơi: điền từ vào chỗ trống', 'quiz', { questions: [
    gap(LEAF, 1, 'amount', 'number', 'deal', 'many'), gap(LEAF, 2, 'off', 'out', 'down', 'away'),
    gap(LEAF, 3, 'saving', 'saved', 'save', 'savings'), gap(LEAF, 4, 'in', 'on', 'at', 'by'),
    gap(LEAF, 5, 'instead of', 'because of', 'in spite of', 'in case of'), gap(LEAF, 6, 'higher', 'more high', 'highest', 'high')
  ] }, { nocopy: true });

  add('thpt', 'tn-03', 'TN-03', 'Lớp 12', 'Sắp xếp câu', 'Sắp xếp câu thành hội thoại, thư và đoạn văn', 'order', { rounds: [
    { prompt: 'Sắp xếp các lượt lời thành một đoạn hội thoại hợp lý.', steps: ['Hi Lan, are you free on Saturday morning?', 'Yes, I am. Why do you ask?', 'Our class is cleaning up the park. Would you like to join us?'] },
    { prompt: 'Sắp xếp các lượt lời thành một đoạn hội thoại hợp lý.', steps: ['Have you decided what to study after school?', "Not yet. I'm choosing between nursing and teaching.", 'Why not talk to the career adviser? She helped me a lot.', 'Good idea. Do I need an appointment?', 'Yes, you can book one at the school office.'] },
    { prompt: 'Sắp xếp các câu thành một lá thư hoàn chỉnh. Thư mở đầu bằng "Dear Minh,".', steps: ['Thank you for inviting me to your graduation party.', "I'm afraid I can't come because I'll be away with my family that weekend.", "I'm really sorry to miss such an important day.", "Let's meet for coffee when I get back so I can hear all about it.", 'Congratulations again, and have a wonderful time!'] },
    { prompt: 'Sắp xếp các câu thành một đoạn văn hoàn chỉnh.', steps: ['Volunteering brings benefits to both the community and the volunteers themselves.', 'First, it gives young people a chance to help those in need.', 'It also helps them develop skills such as teamwork and communication.', 'As a result, many volunteers become more confident at school and at work.', 'For these reasons, every student should try volunteering at least once.'] },
    { prompt: 'Sắp xếp các câu thành một đoạn văn hoàn chỉnh.', steps: ['Online learning has become a common part of school life.', 'Its biggest advantage is flexibility, since students can study whenever they want.', 'However, it also requires a high level of self-discipline.', 'Without a clear timetable, many learners fall behind.', 'Therefore, students should plan their week carefully before each course begins.'] }
  ] }, { nocopy: true });

  var FARM = 'City farming is growing fast around the world. In many crowded cities, people now grow vegetables on rooftops, balconies and even walls, (1) ___. This trend began as a hobby, but it has become a serious answer to several urban problems. First, food grown nearby does not need to travel long distances, (2) ___. Second, green roofs keep buildings cooler in summer, so less electricity is used for air conditioning. (3) ___ Neighbours who rarely spoke to each other now share tools, seeds and advice. However, city farming is not without difficulties. Space is limited, and (4) ___. Experts therefore suggest that local governments should support these projects (5) ___.';
  add('thpt', 'tn-04', 'TN-04', 'Lớp 12', 'Đọc điền câu', 'Đọc đoạn văn: điền cụm từ hoặc câu vào chỗ trống', 'quiz', { questions: [
    gap(FARM, 1, 'turning unused space into small farms', 'which they turn unused space', 'turned unused space to small farms', 'to be turning unused space'),
    gap(FARM, 2, 'which reduces pollution from transport', 'that reducing pollution from transport', 'it reduces pollution from transport', 'reduced pollution by transport'),
    gap(FARM, 3, 'City farms also bring communities together.', 'City farms cost residents a great deal of money.', 'Many roofs are too old to be used.', 'Vegetables are cheaper in supermarkets.'),
    gap(FARM, 4, 'not every building is strong enough to carry a garden', 'every building is not strong to carry enough a garden', 'buildings being strong enough for gardens', 'so that gardens carry strong buildings'),
    gap(FARM, 5, 'by offering training and small grants', 'to offering training and small grants', 'by offer training and small grants', 'which offering training and small grants')
  ] }, { nocopy: true });

  var SLEEP = 'Linh, a sixteen-year-old student in Da Nang, used to go to bed after midnight. Like many of her classmates, she spent her evenings finishing homework and then scrolling through short videos on her phone. In the morning she felt exhausted, and by the third lesson she could hardly keep her eyes open.\n\nThings changed when her biology teacher asked the class to keep a sleep diary for two weeks. Linh was surprised to discover that she was sleeping fewer than six hours a night. She also noticed a pattern: the later she used her phone, the longer it took her to fall asleep. Her teacher explained that the bright light from screens can trick the brain into thinking it is still daytime.\n\nLinh decided to try a simple experiment. She left her phone on the desk, not beside her pillow, and set a fixed bedtime of 10.30 p.m. The first few nights were difficult, and she often lay awake feeling bored. After a week, however, she began to fall asleep more quickly. She woke up before her alarm and felt more alert in class.\n\nNot everything improved. Linh still has to stay up late before important tests, and she admits that she sometimes breaks her own rule at weekends. Nevertheless, she believes the experiment taught her something valuable: small habits, repeated every day, can make a bigger difference than one great effort.';
  add('thpt', 'tn-05', 'TN-05', 'Lớp 12', 'Đọc hiểu', 'Đọc hiểu 1: thói quen ngủ của một học sinh (8 câu)', 'quiz', { questions: [
    m(ctx(SLEEP, 'Which of the following could be the best title for the passage?'), 'How one student changed her sleep habits', 'Why teenagers should give up their phones', 'The history of sleep research', 'A biology lesson about the human brain'),
    m(ctx(SLEEP, 'The word "exhausted" in paragraph 1 is CLOSEST in meaning to ___.'), 'extremely tired', 'rather bored', 'very nervous', 'quite hungry'),
    m(ctx(SLEEP, 'According to paragraph 2, what surprised Linh?'), 'How little she was sleeping each night', 'How long the sleep diary took to write', 'How many classmates used their phones at night', 'How bright her phone screen was'),
    m(ctx(SLEEP, 'According to her teacher, why can screens make it harder to fall asleep?'), 'Their light makes the brain believe it is still day.', 'Their sound keeps the brain busy.', 'They make students worry about homework.', 'They make the bedroom too warm.'),
    m(ctx(SLEEP, 'Which of the following is NOT mentioned as part of Linh\'s experiment?'), 'Drinking warm milk before going to bed', 'Leaving her phone on the desk', 'Going to bed at the same time every night', 'Continuing after several difficult nights'),
    m(ctx(SLEEP, 'The word "alert" in paragraph 3 is OPPOSITE in meaning to ___.'), 'sleepy', 'awake', 'careful', 'active'),
    m(ctx(SLEEP, 'Which of the following is TRUE according to paragraph 4?'), 'Linh does not always follow her rule at weekends.', 'Linh never stays up late any more.', 'Linh has decided to stop the experiment.', 'Linh now sleeps ten hours every night.'),
    m(ctx(SLEEP, 'Which of the following can be inferred from the passage?'), 'Small, regular changes can be more effective than one big effort.', 'Schools should ban phones completely.', 'Teachers should give students less homework.', 'Sleep diaries are too difficult for teenagers to keep.')
  ] }, { nocopy: true });

  var CAFE = 'In a small community hall, a retired electrician is bending over a broken toaster while its owner watches closely. At the next table, a university student is learning how to sew a button back onto a coat. This is a repair café, a free meeting place where volunteers help their neighbours fix things that would otherwise be thrown away.\n\nThe idea is simple, but it challenges the way many of us shop. For decades, manufacturers have made products that are cheap to buy and difficult to mend. When a kettle stops working, replacing it is usually quicker than finding someone who can repair it. As a result, huge quantities of electrical goods end up in landfill every year, together with the metals and plastics they contain.\n\nRepair cafés try to break this cycle. Visitors do not simply hand over their broken items and leave; they are expected to sit beside the volunteer and take part. In this way, practical knowledge that was once passed down within families is shared again. Many visitors say that they leave with more than a working lamp: they leave with the confidence to open a device and look inside.\n\nCritics point out that such cafés can only deal with a tiny fraction of the waste that modern societies produce. They also note that some products are deliberately designed so that they cannot be opened without special tools. Supporters accept these limits. Their aim, they argue, is not to repair everything but to change attitudes. If customers begin to ask how long a product will last and whether it can be mended, companies will eventually have to listen.';
  add('thpt', 'tn-06', 'TN-06', 'Lớp 12', 'Đọc hiểu', 'Đọc hiểu 2: quán sửa đồ của cộng đồng (10 câu)', 'quiz', { questions: [
    m(ctx(CAFE, 'According to paragraph 1, what is a repair café?'), 'A free place where volunteers help people fix broken things', 'A shop that sells second-hand electrical goods', 'A café where retired electricians meet students', 'A school that trains people to become electricians'),
    m(ctx(CAFE, 'The word "mend" in paragraph 2 is CLOSEST in meaning to ___.'), 'repair', 'sell', 'design', 'recycle'),
    m(ctx(CAFE, 'According to paragraph 2, why do people usually replace a broken kettle?'), 'Because buying a new one is quicker than getting it repaired', 'Because new kettles are of better quality', 'Because repair shops refuse to fix kettles', 'Because old kettles are dangerous to use'),
    m(ctx(CAFE, 'The word "they" in paragraph 2 refers to ___.'), 'electrical goods', 'manufacturers', 'landfill sites', 'repair cafés'),
    m(ctx(CAFE, 'According to paragraph 3, what are visitors expected to do?'), 'Take part in the repair with the volunteer', 'Pay for the tools that are used', 'Leave their items and come back later', 'Teach the volunteers new skills'),
    m(ctx(CAFE, 'Which of the following best paraphrases "they leave with more than a working lamp" in paragraph 3?'), 'They gain something besides a repaired object.', 'They take home several repaired lamps.', 'They are given a new lamp for free.', 'They leave before the lamp has been repaired.'),
    m(ctx(CAFE, 'The word "deliberately" in paragraph 4 is OPPOSITE in meaning to ___.'), 'accidentally', 'carefully', 'cheaply', 'secretly'),
    m(ctx(CAFE, 'What do critics say about repair cafés?'), 'They can handle only a very small share of all waste.', 'They make people buy more products.', 'They use tools that are too expensive.', 'They take work away from electricians.'),
    m(ctx(CAFE, 'Which of the following is NOT true according to the passage?'), 'Visitors have to pay a small fee for each repair.', 'Some products cannot be opened without special tools.', 'Volunteers and visitors work side by side.', 'Many electrical goods are thrown away every year.'),
    m(ctx(CAFE, 'According to supporters, what is the main aim of repair cafés?'), 'To change the way people think about the products they buy', 'To repair every broken product in the community', 'To force companies to close their factories', 'To give retired workers a new job')
  ] }, { nocopy: true });
  ['Quảng cáo và thông báo: điền từ (dạng câu 1–6)', 'Tờ rơi: điền từ (dạng câu 7–12)', 'Sắp xếp câu (dạng câu 13–17)', 'Đọc điền cụm từ, câu (dạng câu 18–22)', 'Đọc hiểu 1 (dạng câu 23–30)', 'Đọc hiểu 2 (dạng câu 31–40)'].forEach(function (t, i) { T.thpt.units.push({ no: '0' + (i + 1), title: t, sets: ['tn-0' + (i + 1)] }); });

  /* ───────────── 3. V-ACT · PHẦN TIẾNG ANH (dạng câu theo đề minh hoạ 2026) ───────────── */
  add('vact', 'va-01', 'VA-01', 'Lớp 12', 'Hoàn thành câu', 'Chọn từ hoặc cụm từ để hoàn thành câu', 'quiz', { questions: [
    m('By the time the rescue team arrived, the villagers ___ to higher ground.', 'had moved', 'have moved', 'will move', 'move'),
    m('The new library, ___ was opened last month, has attracted thousands of visitors.', 'which', 'that', 'where', 'who'),
    m('If I ___ about the scholarship earlier, I would have applied for it.', 'had known', 'knew', 'have known', 'would know'),
    m('Hardly ___ the station when the train left.', 'had we reached', 'we had reached', 'did we reach', 'we reached'),
    m('It was ___ that we finished it in one sitting.', 'such a delicious meal', 'so a delicious meal', 'such delicious a meal', 'a so delicious meal'),
    m('She is looking forward ___ her grandparents this weekend.', 'to visiting', 'to visit', 'visiting', 'for visiting'),
    m('Despite ___ hard, he did not pass the entrance exam.', 'studying', 'he studied', 'of studying', 'studied'),
    m('The government has taken several ___ to reduce air pollution.', 'measures', 'ways', 'manners', 'roads'),
    m('Not until the results were announced ___ how well she had done.', 'did she realise', 'she realised', 'she did realise', 'realised she'),
    m('The more you practise speaking, ___ you will become.', 'the more confident', 'more confident', 'the most confident', 'confident more')
  ] });
  function err(q, a, b, c, d, ans) { return { q: q, options: [a, b, c, d], answer: 'ABCD'.indexOf(ans) }; }
  add('vact', 'va-02', 'VA-02', 'Lớp 12', 'Tìm lỗi sai', 'Tìm phần gạch chân có lỗi trong câu', 'quiz', { questions: [
    err('__The number__ (A) of students __who study__ (B) abroad __have increased__ (C) significantly __in recent__ (D) years.', 'The number', 'who study', 'have increased', 'in recent', 'C'),
    err('__Although__ (A) the weather was bad, __but__ (B) the match __went ahead__ (C) __as planned__ (D).', 'Although', 'but', 'went ahead', 'as planned', 'B'),
    err('She __suggested__ (A) __to go__ (B) to the museum __because__ (C) it was __raining__ (D).', 'suggested', 'to go', 'because', 'raining', 'B'),
    err('__Each of__ (A) the students __has__ (B) to submit __their essay__ (C) __until Friday__ (D).', 'Each of', 'has', 'their essay', 'until Friday', 'D'),
    err('The film was __so bored__ (A) that __half of__ (B) the audience __left__ (C) __before the end__ (D).', 'so bored', 'half of', 'left', 'before the end', 'A'),
    err('There __are__ (A) many reasons __why__ (B) young people __moving__ (C) to cities __these days__ (D).', 'are', 'why', 'moving', 'these days', 'C'),
    err('He __has worked__ (A) for this company __for__ (B) ten years and __know__ (C) everyone __in it__ (D).', 'has worked', 'for', 'know', 'in it', 'C'),
    err('__Despite of__ (A) the heavy traffic, we __arrived__ (B) at the airport __in time__ (C) __for__ (D) our flight.', 'Despite of', 'arrived', 'in time', 'for', 'A'),
    err('My brother is __interested on__ (A) __learning__ (B) how computers __work__ (C) and __are built__ (D).', 'interested on', 'learning', 'work', 'are built', 'A'),
    err('The teacher __made__ (A) us __rewrite__ (B) the report __because__ (C) it contained too __much__ (D) mistakes.', 'made', 'rewrite', 'because', 'much', 'D')
  ] });
  function same(s) { return 'Câu nào diễn đạt lại đúng nhất câu sau? "' + s + '"'; }
  add('vact', 'va-03', 'VA-03', 'Lớp 12', 'Câu đồng nghĩa', 'Chọn câu diễn đạt lại đúng nhất', 'quiz', { questions: [
    m(same('It is not necessary for you to bring a dictionary.'), "You don't have to bring a dictionary.", "You mustn't bring a dictionary.", "You shouldn't have brought a dictionary.", "You can't bring a dictionary."),
    m(same("'I'll call you when I arrive,' Nam said to me."), 'Nam promised to call me when he arrived.', 'Nam asked me to call him when he arrived.', 'Nam said that I will call you when I arrive.', 'Nam promised calling me when I arrived.'),
    m(same('The last time I saw her was three years ago.'), "I haven't seen her for three years.", "I didn't see her for three years.", 'I have seen her three years ago.', 'I saw her for three years.'),
    m(same('People believe that the temple was built in the 15th century.'), 'The temple is believed to have been built in the 15th century.', 'The temple is believed to be building in the 15th century.', 'The temple was believed building in the 15th century.', 'People are believed to build the temple in the 15th century.'),
    m(same("She was so tired that she couldn't finish the report."), 'She was too tired to finish the report.', 'She was tired enough to finish the report.', "She wasn't tired, so she finished the report.", 'She was very tired, but she finished the report.'),
    m(same('I regret not taking your advice.'), 'I wish I had taken your advice.', 'I wish I took your advice.', 'I regret to take your advice.', "If only I hadn't taken your advice."),
    m(same("Without your help, I couldn't have passed the exam."), "If you hadn't helped me, I couldn't have passed the exam.", "If you didn't help me, I can't pass the exam.", 'Unless you helped me, I passed the exam.', 'If you had helped me, I could have passed the exam.'),
    m(same('He started learning Japanese five years ago.'), 'He has been learning Japanese for five years.', 'He has learned Japanese five years ago.', 'He was learning Japanese since five years.', 'He had learned Japanese in five years.'),
    m(same('No other city in the country is as crowded as this one.'), 'This is the most crowded city in the country.', 'This city is as crowded as other cities in the country.', 'Other cities in the country are more crowded than this one.', 'This city is less crowded than any other city in the country.'),
    m(same('Although he was ill, he went to work.'), 'In spite of his illness, he went to work.', 'Despite he was ill, he went to work.', 'Because of his illness, he went to work.', 'He was ill, so he went to work.')
  ] });

  var GARDEN = "When Hoa Binh Secondary School turned an empty corner of its playground into a vegetable garden, the teachers expected the project to last a single term. Three years later, the garden supplies the school kitchen with herbs and salad twice a week, and looking after it has become part of the science timetable.\n\nThe garden was started by a group of Year 8 students who had complained that their lessons about plants were 'only pictures in a book'. Their teacher challenged them to design a real experiment instead. The students tested which vegetables grew best in the local soil, recorded the results and presented them to the head teacher, who agreed to provide a small budget.\n\nRunning the garden has not been easy. In the first summer, most of the plants died because nobody watered them during the holidays. The students solved the problem by building a simple watering system from used plastic bottles and by creating a holiday rota for families living near the school.\n\nTeachers say the greatest benefit is not the food itself. Students who once found science dull now ask questions, measure, compare and argue about evidence. In other words, they behave like scientists.";
  add('vact', 'va-04', 'VA-04', 'Lớp 12', 'Đọc hiểu', 'Đọc hiểu 1: vườn rau của một trường học (7 câu)', 'quiz', { questions: [
    m(ctx(GARDEN, 'What is the passage mainly about?'), 'How a school garden became a lasting learning project', 'How to grow vegetables in poor soil', 'Why school kitchens should buy local food', 'How teachers plan the science timetable'),
    m(ctx(GARDEN, 'According to paragraph 2, why was the garden started?'), 'Students wanted their lessons about plants to be more practical.', 'The head teacher wanted to save money on food.', 'Parents asked the school for a greener playground.', 'The school kitchen needed more vegetables.'),
    m(ctx(GARDEN, 'The word "them" in paragraph 2 ("presented them to the head teacher") refers to ___.'), 'the results', 'the students', 'the vegetables', 'the lessons'),
    m(ctx(GARDEN, 'What happened during the first summer?'), 'Most plants died because they were not watered.', 'The garden produced too many vegetables.', 'The watering system broke down.', 'Families refused to help with the garden.'),
    m(ctx(GARDEN, 'The word "rota" in paragraph 3 is closest in meaning to ___.'), "a list showing whose turn it is to do a job", 'a tool used for digging', 'a container made from plastic bottles', 'a sum of money paid to helpers'),
    m(ctx(GARDEN, 'Which of the following is NOT true according to the passage?'), 'The head teacher refused to give the project any money.', 'The garden has lasted longer than the teachers expected.', 'Students built a watering system from used bottles.', 'Caring for the garden is now part of science lessons.'),
    m(ctx(GARDEN, 'What does the writer mean by saying the students "behave like scientists"?'), 'They investigate questions and use evidence.', 'They wear laboratory coats in the garden.', 'They plan to study science at university.', 'They know more than their teachers.')
  ] }, { nocopy: true });

  var APPS = 'Translation apps can now turn a restaurant menu or a street sign into another language within seconds. For travellers, this is a remarkable convenience. For language learners, however, the technology raises an awkward question: if a phone can translate for us, why spend years learning a foreign language?\n\nOne answer is that translation and communication are not the same thing. An app can replace words, but it cannot judge whether a sentence is polite, funny or offensive in a particular situation. A learner who has practised with real people gradually develops this judgement; a machine user borrows it one sentence at a time and never keeps it.\n\nA second answer concerns the mind itself. Learning a language is slow precisely because it changes the learner. Each new structure has to be noticed, tried, corrected and tried again until it becomes automatic. This effort is uncomfortable, yet it is the reason the knowledge lasts. A translation that appears instantly on a screen demands no such effort and is usually forgotten just as quickly.\n\nNone of this means that learners should avoid technology. Used wisely, an app is an excellent dictionary and a patient partner for checking a first draft. The danger lies in using it as a substitute for thinking. The learners who benefit most are those who write their own sentence first and consult the machine second.';
  add('vact', 'va-05', 'VA-05', 'Lớp 12', 'Đọc hiểu', 'Đọc hiểu 2: ứng dụng dịch và việc học ngoại ngữ (8 câu)', 'quiz', { questions: [
    m(ctx(APPS, 'What is the main purpose of the passage?'), 'To argue that translation apps cannot replace language learning', 'To explain how translation apps are built', 'To compare the prices of different translation apps', 'To describe the history of language teaching'),
    m(ctx(APPS, 'The word "awkward" in paragraph 1 is closest in meaning to ___.'), 'difficult to deal with', 'easy to answer', 'old-fashioned', 'amusing'),
    m(ctx(APPS, 'According to paragraph 2, what is an app unable to do?'), 'Decide whether a sentence suits a particular situation', 'Replace words in one language with words in another', 'Translate a menu within seconds', 'Help travellers read street signs'),
    m(ctx(APPS, 'The word "it" at the end of paragraph 2 ("never keeps it") refers to ___.'), 'this judgement', 'a sentence', 'the app', 'a machine'),
    m(ctx(APPS, 'According to paragraph 3, why does learning a language take a long time?'), 'Each structure must be practised until it becomes automatic.', 'Most learners do not have enough free time.', 'Teachers correct too few mistakes.', 'Good learning materials are hard to find.'),
    m(ctx(APPS, 'The word "substitute" in paragraph 4 is closest in meaning to ___.'), 'replacement', 'support', 'reward', 'reason'),
    m(ctx(APPS, 'Which statement would the writer most probably agree with?'), 'Writing your own sentence before checking it with an app is a good habit.', 'Learners should stop using technology altogether.', 'Travellers should learn every language before a trip.', 'Translation apps will soon make teachers unnecessary.'),
    m(ctx(APPS, "Which word best describes the writer's attitude towards translation apps?"), 'cautiously positive', 'strongly negative', 'indifferent', 'entirely enthusiastic')
  ] }, { nocopy: true });
  ['Hoàn thành câu (dạng câu 31–35)', 'Tìm lỗi sai (dạng câu 36–40)', 'Câu đồng nghĩa (dạng câu 41–45)', 'Đọc hiểu 1 (dạng câu 46–52)', 'Đọc hiểu 2 (dạng câu 53–60)'].forEach(function (t, i) { T.vact.units.push({ no: '0' + (i + 1), title: t, sets: ['va-0' + (i + 1)] }); });
})();
