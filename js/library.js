/* Engonow Teach — thư viện bộ đề (bản nháp, chờ Bộ phận Học thuật duyệt).
   Xếp theo mạch nội dung của Chương trình GDPT 2018, lớp 6–9, không theo bộ sách.
   Công thức viết giữa hai dấu $ … $ (KaTeX); công thức hoá học dùng \ce{…}. */
(function () {
  'use strict';
  var L = [];
  function add(id, subject, grade, strand, title, game, data) {
    L.push({ id: id, subject: subject, grade: grade, strand: strand, title: title, game: game, data: data, source: 'library', status: 'draft' });
  }

  /* ───────────── TIẾNG ANH ───────────── */
  add('en6-1', 'en', 6, 'Từ vựng', 'Đồ dùng học tập và trường lớp', 'pairs', { pairs: [
    ['ruler', 'thước kẻ'], ['notebook', 'quyển vở'], ['calculator', 'máy tính cầm tay'], ['pencil case', 'hộp bút'],
    ['school bag', 'cặp sách'], ['compass', 'com-pa'], ['rubber', 'cục tẩy'], ['library', 'thư viện'],
    ['playground', 'sân chơi'], ['timetable', 'thời khoá biểu']
  ] });
  add('en6-2', 'en', 6, 'Ngữ pháp', 'Danh từ đếm được và không đếm được', 'sort', { groups: [
    { name: 'Countable', items: ['apple', 'egg', 'sandwich', 'banana', 'bottle', 'book'] },
    { name: 'Uncountable', items: ['water', 'rice', 'milk', 'bread', 'sugar', 'homework'] }
  ] });
  add('en7-1', 'en', 7, 'Ngữ pháp', 'Xếp từ thành câu: thì quá khứ đơn', 'order', { rounds: [
    { prompt: 'Put the words in order.', steps: ['I', 'visited', 'my grandparents', 'last weekend.'] },
    { prompt: 'Put the words in order.', steps: ['Did', 'you', 'watch', 'the film', 'yesterday?'] },
    { prompt: 'Put the words in order.', steps: ['She', "didn't", 'go', 'to school', 'last Monday.'] },
    { prompt: 'Put the words in order.', steps: ['Where', 'did', 'they', 'go', 'on holiday?'] },
    { prompt: 'Put the words in order.', steps: ['My brother', 'bought', 'a new bike', 'two days ago.'] }
  ] });
  add('en7-2', 'en', 7, 'Ngữ pháp', 'Ôn ngữ pháp lớp 7', 'board', { categories: [
    { name: 'Comparisons', questions: [
      { points: 100, q: 'A cat is ___ (small) than a horse.', a: 'smaller' },
      { points: 200, q: 'This book is ___ (interesting) than that one.', a: 'more interesting' },
      { points: 300, q: 'My house is not as ___ (big) as yours.', a: 'big' } ] },
    { name: 'Past simple', questions: [
      { points: 100, q: 'What is the past simple of "go"?', a: 'went' },
      { points: 200, q: 'Make it negative: He played tennis.', a: "He didn't play tennis." },
      { points: 300, q: 'Ask a question for the underlined part: They saw a film. (the film)', a: 'What did they see?' } ] },
    { name: 'Quantifiers', questions: [
      { points: 100, q: '___ milk do you want? (How much / How many)', a: 'How much' },
      { points: 200, q: "There aren't ___ eggs in the fridge. (some / any)", a: 'any' },
      { points: 300, q: 'Rewrite with "a lot of": She has many friends.', a: 'She has a lot of friends.' } ] },
    { name: 'Time prepositions', questions: [
      { points: 100, q: '___ Monday', a: 'on' },
      { points: 200, q: "___ 7 o'clock", a: 'at' },
      { points: 300, q: '___ July', a: 'in' } ] }
  ] });
  add('en8-1', 'en', 8, 'Ngữ pháp', 'Động từ đi với to V hay V-ing', 'sort', { groups: [
    { name: 'Verb + to V', items: ['want', 'decide', 'hope', 'plan', 'agree', 'promise'] },
    { name: 'Verb + V-ing', items: ['enjoy', 'finish', 'avoid', 'mind', 'suggest', 'practise'] }
  ] });
  add('en8-2', 'en', 8, 'Từ vựng', 'Bảo vệ môi trường', 'pairs', { pairs: [
    ['pollution', 'sự ô nhiễm'], ['recycle', 'tái chế'], ['habitat', 'môi trường sống'],
    ['endangered species', 'loài có nguy cơ tuyệt chủng'], ['carbon footprint', 'dấu chân carbon'],
    ['single-use', 'dùng một lần'], ['ecosystem', 'hệ sinh thái'], ['protect', 'bảo vệ'],
    ['waste', 'rác thải'], ['renewable energy', 'năng lượng tái tạo']
  ] });
  add('en9-1', 'en', 9, 'Ngữ pháp', 'Ôn ngữ pháp lớp 9', 'board', { categories: [
    { name: 'Passive voice', questions: [
      { points: 100, q: 'Make it passive: People speak English here.', a: 'English is spoken here.' },
      { points: 200, q: 'Make it passive: They built this bridge in 1990.', a: 'This bridge was built in 1990.' },
      { points: 300, q: 'Make it passive: Someone will repair the road.', a: 'The road will be repaired.' } ] },
    { name: 'Conditionals', questions: [
      { points: 100, q: 'If it rains, we ___ (stay) at home.', a: 'will stay' },
      { points: 200, q: 'If I ___ (be) you, I would study harder.', a: 'were' },
      { points: 300, q: 'If she had more time, she ___ (learn) French.', a: 'would learn' } ] },
    { name: 'Relative clauses', questions: [
      { points: 100, q: 'The man ___ lives next door is a doctor. (who / which)', a: 'who' },
      { points: 200, q: 'The book ___ I bought yesterday is great. (who / which)', a: 'which' },
      { points: 300, q: 'Join the sentences: I met a girl. Her father is a pilot.', a: 'I met a girl whose father is a pilot.' } ] },
    { name: 'Wishes', questions: [
      { points: 100, q: 'I wish I ___ (have) a bike.', a: 'had' },
      { points: 200, q: 'She wishes she ___ (can) swim.', a: 'could' },
      { points: 300, q: "It's raining. I wish it ___ .", a: "weren't raining (wasn't raining)" } ] }
  ] });
  add('en9-2', 'en', 9, 'Ngữ pháp', 'Xếp từ thành câu: câu tường thuật', 'order', { rounds: [
    { prompt: 'Put the words in order.', steps: ['She said', 'that she', 'was tired.'] },
    { prompt: 'Put the words in order.', steps: ['He told me', 'that he', 'would come', 'the next day.'] },
    { prompt: 'Put the words in order.', steps: ['Mai asked', 'if I', 'liked', 'English.'] },
    { prompt: 'Put the words in order.', steps: ['The teacher', 'asked us', 'where', 'we lived.'] },
    { prompt: 'Put the words in order.', steps: ['They said', 'they were', 'watching TV', 'at that time.'] }
  ] });

  /* ───────────── TOÁN ───────────── */
  add('ma6-1', 'math', 6, 'Số và Đại số', 'Số nguyên tố và hợp số', 'sort', { groups: [
    { name: 'Số nguyên tố', items: ['2', '3', '5', '7', '11', '13', '17', '19', '23'] },
    { name: 'Hợp số', items: ['4', '6', '9', '15', '21', '25', '27', '33', '49'] },
    { name: 'Không thuộc cả hai', items: ['0', '1'] }
  ] });
  add('ma6-2', 'math', 6, 'Số và Đại số', 'Phân số, số thập phân, phần trăm', 'pairs', { pairs: [
    ['$\\frac{1}{2}$', '0,5'], ['$\\frac{1}{4}$', '0,25'], ['$\\frac{3}{4}$', '75%'], ['$\\frac{1}{5}$', '20%'],
    ['$\\frac{3}{5}$', '0,6'], ['$\\frac{1}{10}$', '10%'], ['$\\frac{7}{10}$', '0,7'], ['$\\frac{1}{8}$', '0,125'],
    ['$\\frac{2}{5}$', '40%'], ['$\\frac{9}{20}$', '45%']
  ] });
  add('ma7-1', 'math', 7, 'Số và Đại số', 'Số hữu tỉ và số vô tỉ', 'sort', { groups: [
    { name: 'Số hữu tỉ', items: ['$\\frac{3}{4}$', '$-2$', '$0{,}25$', '$\\sqrt{16}$', '$0{,}(3)$', '$1\\frac{1}{2}$', '$0$'] },
    { name: 'Số vô tỉ', items: ['$\\sqrt{2}$', '$\\pi$', '$\\sqrt{3}$', '$-\\sqrt{5}$', '$\\sqrt{10}$', '$0{,}1010010001\\ldots$'] }
  ] });
  add('ma7-2', 'math', 7, 'Tổng hợp', 'Ôn Toán 7', 'board', { categories: [
    { name: 'Số thực', questions: [
      { points: 100, q: '$\\sqrt{49} = \\;?$', a: '$7$' },
      { points: 200, q: '$|-3{,}5| = \\;?$', a: '$3{,}5$' },
      { points: 300, q: 'Làm tròn $2{,}718$ đến hàng phần trăm.', a: '$2{,}72$' } ] },
    { name: 'Tỉ lệ thức', questions: [
      { points: 100, q: 'Tìm $x$: $\\frac{x}{4} = \\frac{3}{2}$', a: '$x = 6$' },
      { points: 200, q: 'Tìm $x$: $\\frac{2}{x} = \\frac{6}{9}$', a: '$x = 3$' },
      { points: 300, q: 'Chia 60 thành hai phần tỉ lệ với 2 và 3.', a: '24 và 36' } ] },
    { name: 'Góc và đường thẳng song song', questions: [
      { points: 100, q: 'Hai góc đối đỉnh có số đo thế nào với nhau?', a: 'Bằng nhau' },
      { points: 200, q: 'Hai góc kề bù có tổng số đo bằng bao nhiêu?', a: '$180^\\circ$' },
      { points: 300, q: 'Một đường thẳng cắt hai đường thẳng song song. Hai góc so le trong thế nào với nhau?', a: 'Bằng nhau' } ] },
    { name: 'Tam giác', questions: [
      { points: 100, q: 'Tổng số đo ba góc của một tam giác bằng bao nhiêu?', a: '$180^\\circ$' },
      { points: 200, q: 'Tam giác có hai góc $50^\\circ$ và $60^\\circ$. Tính góc còn lại.', a: '$70^\\circ$' },
      { points: 300, q: 'Tam giác cân có góc ở đỉnh $40^\\circ$. Tính mỗi góc ở đáy.', a: '$70^\\circ$' } ] }
  ] });
  add('ma8-1', 'math', 8, 'Số và Đại số', 'Hằng đẳng thức đáng nhớ', 'pairs', { pairs: [
    ['$(a+b)^2$', '$a^2+2ab+b^2$'], ['$(a-b)^2$', '$a^2-2ab+b^2$'], ['$a^2-b^2$', '$(a-b)(a+b)$'],
    ['$(a+b)^3$', '$a^3+3a^2b+3ab^2+b^3$'], ['$(a-b)^3$', '$a^3-3a^2b+3ab^2-b^3$'],
    ['$a^3+b^3$', '$(a+b)(a^2-ab+b^2)$'], ['$a^3-b^3$', '$(a-b)(a^2+ab+b^2)$'], ['$(x+3)^2$', '$x^2+6x+9$']
  ] });
  add('ma8-2', 'math', 8, 'Số và Đại số', 'Giải phương trình bậc nhất một ẩn', 'order', { rounds: [
    { prompt: 'Xếp các bước giải phương trình $3x - 5 = 2x + 7$.', steps: ['$3x - 5 = 2x + 7$', '$3x - 2x = 7 + 5$', '$x = 12$', 'Vậy phương trình có nghiệm $x = 12$.'] },
    { prompt: 'Xếp các bước giải phương trình $2(x+3) = 4x - 2$.', steps: ['$2x + 6 = 4x - 2$', '$2x - 4x = -2 - 6$', '$-2x = -8$', '$x = 4$'] },
    { prompt: 'Xếp các bước giải phương trình $\\frac{x}{2} + 1 = \\frac{x}{3} + 2$.', steps: ['Nhân hai vế với 6: $3x + 6 = 2x + 12$', '$3x - 2x = 12 - 6$', '$x = 6$', 'Thử lại: $\\frac{6}{2} + 1 = \\frac{6}{3} + 2 = 4$'] },
    { prompt: 'Xếp các bước giải bài toán bằng cách lập phương trình.', steps: ['Chọn ẩn và đặt điều kiện cho ẩn', 'Biểu diễn các đại lượng chưa biết theo ẩn', 'Lập phương trình', 'Giải phương trình', 'Đối chiếu điều kiện rồi trả lời'] }
  ] });
  add('ma9-1', 'math', 9, 'Số và Đại số', 'Giải phương trình bậc hai và hệ phương trình', 'order', { rounds: [
    { prompt: 'Xếp các bước giải phương trình $x^2 - 5x + 6 = 0$.', steps: ['Xác định $a = 1,\\ b = -5,\\ c = 6$', '$\\Delta = b^2 - 4ac = 25 - 24 = 1$', '$\\Delta > 0$ nên phương trình có hai nghiệm phân biệt', '$x_1 = \\frac{5+1}{2} = 3,\\ x_2 = \\frac{5-1}{2} = 2$'] },
    { prompt: 'Xếp các bước giải hệ $\\begin{cases} x + y = 5 \\\\ x - y = 1 \\end{cases}$', steps: ['Cộng từng vế hai phương trình: $2x = 6$', '$x = 3$', 'Thay vào $x + y = 5$ được $y = 2$', 'Vậy hệ có nghiệm $(3;\\,2)$.'] },
    { prompt: 'Xếp các bước giải phương trình $2x^2 - 8 = 0$.', steps: ['$2x^2 = 8$', '$x^2 = 4$', '$x = 2$ hoặc $x = -2$'] }
  ] });
  add('ma9-2', 'math', 9, 'Tổng hợp', 'Ôn Toán 9', 'board', { categories: [
    { name: 'Căn bậc hai', questions: [
      { points: 100, q: '$\\sqrt{81} = \\;?$', a: '$9$' },
      { points: 200, q: 'Rút gọn $\\sqrt{50}$.', a: '$5\\sqrt{2}$' },
      { points: 300, q: 'Tính $\\sqrt{12} + \\sqrt{27}$.', a: '$5\\sqrt{3}$' } ] },
    { name: 'Hệ thức Vi-ét', questions: [
      { points: 100, q: 'Phương trình $x^2 - 7x + 10 = 0$ có $x_1 + x_2 = \\;?$', a: '$7$' },
      { points: 200, q: 'Phương trình $x^2 - 7x + 10 = 0$ có $x_1 x_2 = \\;?$', a: '$10$' },
      { points: 300, q: 'Tìm hai số có tổng bằng 9 và tích bằng 20.', a: '4 và 5' } ] },
    { name: 'Tỉ số lượng giác', questions: [
      { points: 100, q: '$\\sin 30^\\circ = \\;?$', a: '$\\frac{1}{2}$' },
      { points: 200, q: '$\\tan 45^\\circ = \\;?$', a: '$1$' },
      { points: 300, q: 'Tam giác vuông có hai cạnh góc vuông dài 3 và 4. Tính cạnh huyền.', a: '$5$' } ] },
    { name: 'Đường tròn', questions: [
      { points: 100, q: 'Góc nội tiếp chắn nửa đường tròn có số đo bằng bao nhiêu?', a: '$90^\\circ$' },
      { points: 200, q: 'Số đo góc nội tiếp so với số đo cung bị chắn thế nào?', a: 'Bằng một nửa số đo cung bị chắn' },
      { points: 300, q: 'Đường tròn bán kính 5 cm. Một dây cách tâm 3 cm dài bao nhiêu?', a: '8 cm' } ] }
  ] });

  /* ───────────── KHOA HỌC TỰ NHIÊN ───────────── */
  add('sc6-1', 'sci', 6, 'Mở đầu', 'Dụng cụ trong phòng thực hành', 'pairs', { pairs: [
    ['Cân điện tử', 'Đo khối lượng'], ['Nhiệt kế', 'Đo nhiệt độ'], ['Thước cuộn', 'Đo chiều dài'],
    ['Đồng hồ bấm giây', 'Đo thời gian'], ['Lực kế', 'Đo lực'], ['Bình chia độ', 'Đo thể tích chất lỏng'],
    ['Kính hiển vi quang học', 'Quan sát tế bào'], ['Kính lúp', 'Phóng to ảnh của vật nhỏ']
  ] });
  add('sc6-2', 'sci', 6, 'Chất và sự biến đổi của chất', 'Ba thể của chất', 'sort', { groups: [
    { name: 'Thể rắn', items: ['Nước đá', 'Thanh sắt', 'Muối ăn', 'Viên phấn', 'Đồng xu'] },
    { name: 'Thể lỏng', items: ['Nước cất', 'Dầu ăn', 'Xăng', 'Giấm ăn', 'Sữa'] },
    { name: 'Thể khí', items: ['Khí oxygen', 'Hơi nước', 'Khí carbon dioxide', 'Khí nitrogen', 'Không khí'] }
  ] });
  add('sc7-1', 'sci', 7, 'Chất và sự biến đổi của chất', 'Nguyên tố và kí hiệu hoá học', 'pairs', { pairs: [
    ['Hydrogen', 'H'], ['Oxygen', 'O'], ['Carbon', 'C'], ['Nitrogen', 'N'], ['Sodium', 'Na'],
    ['Iron', 'Fe'], ['Copper', 'Cu'], ['Calcium', 'Ca'], ['Potassium', 'K'], ['Chlorine', 'Cl']
  ] });
  add('sc7-2', 'sci', 7, 'Chất và sự biến đổi của chất', 'Kim loại, phi kim, khí hiếm', 'sort', { groups: [
    { name: 'Kim loại', items: ['Sodium (Na)', 'Iron (Fe)', 'Copper (Cu)', 'Aluminium (Al)', 'Calcium (Ca)', 'Magnesium (Mg)'] },
    { name: 'Phi kim', items: ['Oxygen (O)', 'Carbon (C)', 'Sulfur (S)', 'Chlorine (Cl)', 'Nitrogen (N)', 'Phosphorus (P)'] },
    { name: 'Khí hiếm', items: ['Helium (He)', 'Neon (Ne)', 'Argon (Ar)'] }
  ] });
  add('sc8-1', 'sci', 8, 'Chất và sự biến đổi của chất', 'Acid, base, oxide, muối', 'sort', { groups: [
    { name: 'Acid', items: ['$\\ce{HCl}$', '$\\ce{H2SO4}$', '$\\ce{HNO3}$', '$\\ce{CH3COOH}$'] },
    { name: 'Base', items: ['$\\ce{NaOH}$', '$\\ce{Ca(OH)2}$', '$\\ce{KOH}$', '$\\ce{Ba(OH)2}$'] },
    { name: 'Oxide', items: ['$\\ce{CO2}$', '$\\ce{CaO}$', '$\\ce{Fe2O3}$', '$\\ce{SO2}$'] },
    { name: 'Muối', items: ['$\\ce{NaCl}$', '$\\ce{CaCO3}$', '$\\ce{CuSO4}$', '$\\ce{KNO3}$'] }
  ] });
  add('sc8-2', 'sci', 8, 'Chất và sự biến đổi của chất', 'Lập phương trình hoá học', 'order', { rounds: [
    { prompt: 'Xếp các bước lập phương trình hoá học.', steps: ['Viết sơ đồ phản ứng', 'So sánh số nguyên tử của mỗi nguyên tố ở hai vế', 'Cân bằng số nguyên tử của mỗi nguyên tố', 'Kiểm tra và viết phương trình hoá học'] },
    { prompt: 'Hydrogen cháy trong oxygen tạo thành nước. Xếp các bước cân bằng.', steps: ['$\\ce{H2 + O2 -> H2O}$', 'Vế trái có 2 nguyên tử O, vế phải có 1', 'Thêm hệ số 2 trước $\\ce{H2O}$, rồi 2 trước $\\ce{H2}$', '$\\ce{2H2 + O2 -> 2H2O}$'] },
    { prompt: 'Xếp theo độ pH tăng dần.', steps: ['Dịch vị dạ dày (pH khoảng 2)', 'Giấm ăn (pH khoảng 3)', 'Nước tinh khiết (pH = 7)', 'Nước xà phòng (pH khoảng 10)'] }
  ] });
  add('sc9-1', 'sci', 9, 'Năng lượng và sự biến đổi', 'Đại lượng điện, đơn vị và công thức', 'pairs', { pairs: [
    ['Đơn vị cường độ dòng điện', 'ampe (A)'], ['Đơn vị hiệu điện thế', 'vôn (V)'], ['Đơn vị điện trở', 'ôm ($\\Omega$)'],
    ['Đơn vị công suất điện', 'oát (W)'], ['Định luật Ohm', '$I = \\frac{U}{R}$'], ['Công suất điện', '$P = UI$'],
    ['Điện trở đoạn mạch nối tiếp', '$R = R_1 + R_2$'], ['Điện trở đoạn mạch song song', '$\\frac{1}{R} = \\frac{1}{R_1} + \\frac{1}{R_2}$']
  ] });
  add('sc9-2', 'sci', 9, 'Tổng hợp', 'Ôn Khoa học tự nhiên 9', 'board', { categories: [
    { name: 'Năng lượng', questions: [
      { points: 100, q: 'Đơn vị của công và năng lượng là gì?', a: 'jun (J)' },
      { points: 200, q: 'Viết công thức tính động năng.', a: '$W_{\\text{đ}} = \\frac{1}{2}mv^2$' },
      { points: 300, q: 'Vật có trọng lượng 20 N ở độ cao 5 m so với mặt đất. Tính thế năng trọng trường.', a: '$W_t = P \\cdot h = 100\\ \\text{J}$' } ] },
    { name: 'Ánh sáng', questions: [
      { points: 100, q: 'Tia sáng bị gãy khúc khi đi qua mặt phân cách giữa hai môi trường trong suốt. Hiện tượng đó gọi là gì?', a: 'Khúc xạ ánh sáng' },
      { points: 200, q: 'Thấu kính có phần rìa mỏng hơn phần giữa là thấu kính gì?', a: 'Thấu kính hội tụ' },
      { points: 300, q: 'Ánh sáng trắng đi qua lăng kính bị tách thành dải màu. Hiện tượng đó gọi là gì?', a: 'Tán sắc ánh sáng' } ] },
    { name: 'Kim loại', questions: [
      { points: 100, q: 'Kim loại nào dẫn điện tốt nhất?', a: 'Bạc (Ag)' },
      { points: 200, q: 'Viết phương trình hoá học khi cho sắt vào dung dịch $\\ce{CuSO4}$.', a: '$\\ce{Fe + CuSO4 -> FeSO4 + Cu}$' },
      { points: 300, q: 'Trong dãy hoạt động hoá học, Mg hay Cu hoạt động mạnh hơn?', a: 'Mg (đứng trước Cu trong dãy)' } ] },
    { name: 'Di truyền', questions: [
      { points: 100, q: 'Phân tử nào mang thông tin di truyền trong tế bào?', a: 'DNA' },
      { points: 200, q: 'Bộ nhiễm sắc thể lưỡng bội của người có bao nhiêu chiếc?', a: '46 ($2n = 46$)' },
      { points: 300, q: 'Kể tên bốn loại nucleotide cấu tạo nên DNA.', a: 'A, T, G, C' } ] }
  ] });

  /* ───────────── TRẮC NGHIỆM (dùng cho màn chiếu và Đấu trường) ───────────── */
  function mc(q, a, b, c, d, ans) { return { q: q, options: [a, b, c, d], answer: 'ABCD'.indexOf(ans) }; }
  add('en8-3', 'en', 8, 'Tổng hợp', 'Trắc nghiệm ngữ pháp tổng hợp', 'quiz', { questions: [
    mc('She ___ to school every day.', 'go', 'goes', 'going', 'gone', 'B'),
    mc('They ___ football when it started to rain.', 'play', 'are playing', 'were playing', 'have played', 'C'),
    mc('This is ___ interesting book I have ever read.', 'more', 'the most', 'most', 'the more', 'B'),
    mc('If it ___ tomorrow, we will stay at home.', 'rains', 'will rain', 'rained', 'rain', 'A'),
    mc('I enjoy ___ to music in the evening.', 'listen', 'to listen', 'listening', 'listened', 'C'),
    mc('The bridge ___ in 1990.', 'built', 'was built', 'is built', 'builds', 'B'),
    mc("There isn't ___ milk in the fridge.", 'some', 'many', 'any', 'a', 'C'),
    mc('He has lived here ___ 2020.', 'for', 'since', 'in', 'at', 'B')
  ] });
  add('ma6-3', 'math', 6, 'Số và Đại số', 'Trắc nghiệm số và phép tính', 'quiz', { questions: [
    mc('$2^3 = \;?$', '$6$', '$8$', '$9$', '$5$', 'B'),
    mc('Ước chung lớn nhất của 12 và 18 là số nào?', '2', '3', '6', '12', 'C'),
    mc('$\\frac{3}{4} + \\frac{1}{4} = \;?$', '$\\frac{1}{2}$', '$1$', '$\\frac{4}{8}$', '$\\frac{3}{16}$', 'B'),
    mc('Số nào chia hết cho cả 2 và 5?', '25', '32', '40', '51', 'C'),
    mc('$(-5) + 8 = \;?$', '$-13$', '$-3$', '$3$', '$13$', 'C'),
    mc('25% của 80 là bao nhiêu?', '20', '25', '40', '60', 'A'),
    mc('Bội chung nhỏ nhất của 4 và 6 là số nào?', '2', '12', '24', '10', 'B'),
    mc('$0{,}5 \\times 0{,}2 = \;?$', '$1$', '$0{,}1$', '$0{,}01$', '$0{,}7$', 'B')
  ] });
  add('sc8-3', 'sci', 8, 'Chất và sự biến đổi của chất', 'Trắc nghiệm chất và phản ứng', 'quiz', { questions: [
    mc('Chất nào là acid?', '$\\ce{NaOH}$', '$\\ce{NaCl}$', '$\\ce{HCl}$', '$\\ce{CaO}$', 'C'),
    mc('Dung dịch có pH = 3 có môi trường gì?', 'Acid', 'Base', 'Trung tính', 'Không xác định được', 'A'),
    mc('Trong một phản ứng hoá học, đại lượng nào được bảo toàn?', 'Thể tích', 'Tổng khối lượng các chất', 'Nhiệt độ', 'Màu sắc', 'B'),
    mc('Công thức hoá học của nước là gì?', '$\\ce{CO2}$', '$\\ce{H2O}$', '$\\ce{O2}$', '$\\ce{H2O2}$', 'B'),
    mc('Khí nào duy trì sự cháy?', 'Nitrogen', 'Carbon dioxide', 'Oxygen', 'Helium', 'C'),
    mc('Quỳ tím chuyển sang màu gì trong dung dịch base?', 'Đỏ', 'Xanh', 'Vàng', 'Không đổi màu', 'B'),
    mc('Đơn vị của khối lượng mol là gì?', 'g', 'mol', 'g/mol', 'L/mol', 'C'),
    mc('Cân bằng $\\ce{Mg + O2 -> MgO}$. Hệ số của Mg là bao nhiêu?', '1', '2', '3', '4', 'B')
  ] });

  /* ───────────── ĐIỀN TỪ (dùng cho màn chiếu, Kiểm tra và Đấu trường) ─────────────
     Đáp án nằm trong ngoặc vuông; nhiều cách viết đúng ngăn bằng " / "; fi(câu, gợi ý, giải thích). */
  function fi(text, hint, explain) { var o = { text: text }; if (hint) o.hint = hint; if (explain) o.explain = explain; return o; }
  add('en8-4', 'en', 8, 'Ngữ pháp', 'Điền từ: hiện tại hoàn thành hay quá khứ đơn', 'fill', { items: [
    fi('She [has lived] in Da Nang since 2019.', '(live)', 'since + mốc thời gian: thì hiện tại hoàn thành.'),
    fi('We [visited] Hue last summer.', '(visit)', 'last summer là thời điểm đã qua: thì quá khứ đơn.'),
    fi('I [have never eaten / \'ve never eaten] sushi before.', '(never / eat)', 'Trải nghiệm tính đến bây giờ, có before: thì hiện tại hoàn thành.'),
    fi('My father [bought] this bike two years ago.', '(buy)', 'ago: thì quá khứ đơn. buy → bought.'),
    fi('[Have] you [finished] your homework yet?', '(finish)', 'yet trong câu hỏi: thì hiện tại hoàn thành.'),
    fi('They [have known / \'ve known] each other for ten years.', '(know)', 'for + khoảng thời gian kéo dài đến bây giờ: thì hiện tại hoàn thành.'),
    fi('Nam [did not go / didn\'t go] to school yesterday because he was ill.', '(not / go)', 'yesterday: thì quá khứ đơn, phủ định dùng did not + động từ nguyên mẫu.'),
    fi('How long [have] you [studied / been studying] English?', '(study)', 'How long hỏi về việc kéo dài đến bây giờ: thì hiện tại hoàn thành.')
  ] });
  add('en9-3', 'en', 9, 'Ngữ pháp', 'Viết lại câu: câu ước, câu bị động, câu tường thuật', 'fill', { items: [
    fi('Rewrite the sentence. I don\'t have a laptop. → [I wish I had a laptop.]', 'I wish …', 'Ước cho hiện tại: I wish + quá khứ đơn.'),
    fi('Rewrite the sentence. People speak English all over the world. → [English is spoken all over the world.]', 'English …', 'Bị động thì hiện tại đơn: is/are + V3.'),
    fi('Rewrite the sentence. "I am tired," Lan said. → [Lan said that she was tired. / Lan said she was tired.]', 'Lan said …', 'Câu tường thuật: lùi thì, đổi I thành she.'),
    fi('Rewrite the sentence. It is a pity I can\'t swim. → [I wish I could swim.]', 'I wish …', 'Ước cho hiện tại: can → could.'),
    fi('Rewrite the sentence. They built this school in 1990. → [This school was built in 1990.]', 'This school …', 'Bị động thì quá khứ đơn: was/were + V3.'),
    fi('Rewrite the sentence. "Do you like coffee?" he asked me. → [He asked me if I liked coffee. / He asked me whether I liked coffee.]', 'He asked me …', 'Tường thuật câu hỏi Yes/No: if hoặc whether, lùi thì, không đảo trợ động từ.')
  ] });
  add('ma6-4', 'math', 6, 'Số và Đại số', 'Điền số: phép tính với số nguyên và phân số', 'fill', { items: [
    fi('$(-7) + 12 =$ [5]'),
    fi('$15 - (-4) =$ [19]', '', 'Trừ một số âm là cộng với số đối của nó: $15 + 4$.'),
    fi('$(-6) \\times 3 =$ [-18 / −18]', '', 'Tích của hai số khác dấu là một số âm.'),
    fi('Ước chung lớn nhất của 24 và 36 là [12].'),
    fi('Bội chung nhỏ nhất của 6 và 8 là [24].'),
    fi('$\\frac{1}{2} + \\frac{1}{4} =$ [3/4]', 'Viết phân số dạng a/b', 'Quy đồng mẫu số: $\\frac{2}{4} + \\frac{1}{4}$.'),
    fi('25% của 80 là [20].', '', '$80 \\times \\frac{25}{100} = 20$.'),
    fi('$2^4 =$ [16]', '', '$2 \\times 2 \\times 2 \\times 2$.')
  ] });
  add('sc8-4', 'sci', 8, 'Chất và sự biến đổi của chất', 'Điền từ: acid, base và phản ứng hoá học', 'fill', { items: [
    fi('Dung dịch acid làm quỳ tím chuyển sang màu [đỏ].'),
    fi('Dung dịch base làm quỳ tím chuyển sang màu [xanh].'),
    fi('Dung dịch có pH = 7 có môi trường [trung tính].'),
    fi('Trong một phản ứng hoá học, tổng [khối lượng] các chất được bảo toàn.', '', 'Định luật bảo toàn khối lượng.'),
    fi('Công thức hoá học của nước là [H2O].'),
    fi('Khí [oxygen / oxi] duy trì sự cháy.'),
    fi('Acid tác dụng với base tạo thành [muối] và nước.', '', 'Phản ứng trung hoà.'),
    fi('Đơn vị của khối lượng mol là [g/mol].')
  ], bank: true });

  window.EOT_LIBRARY = L;
})();
