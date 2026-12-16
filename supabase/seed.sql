-- الشفق للسياحة — بيانات أولية مولّدة من محتوى الموقع الحالي (alshafqtours.com)
-- نفّذ بعد schema.sql و rls.sql.

insert into public.destinations (slug, name, image, published) values
  ('georgia', 'جورجيا', 'assets/img/dest-georgia.webp', true),
  ('turkey', 'تركيا', 'assets/img/dest-turkey.webp', true),
  ('azerbaijan', 'أذربيجان', 'assets/img/dest-azerbaijan.webp', true),
  ('bosnia', 'البوسنة والهرسك', 'assets/img/dest-bosnia.webp', true),
  ('malaysia', 'ماليزيا', 'assets/img/dest-malaysia.webp', true),
  ('maldives', 'المالديف', 'assets/img/dest-indonesia.webp', true),
  ('thailand', 'تايلاند', 'assets/img/dest-thailand.webp', true),
  ('indonesia', 'إندونيسيا', 'assets/img/dest-indonesia.webp', true),
  ('armenia', 'أرمينيا', 'assets/img/dest-armenia.webp', true),
  ('poland', 'بولندا', 'assets/img/dest-poland.webp', true),
  ('czech-hungary', 'براغ وبودابست', 'assets/img/dest-prague.webp', true),
  ('london', 'لندن', 'assets/img/dest-london.webp', true),
  ('mauritius', 'موريشيوس', 'assets/img/dest-singapore.webp', true),
  ('kazakhstan', 'كازاخستان', 'assets/img/dest-kazakhstan.webp', true),
  ('vienna', 'فيينا', 'assets/img/dest-vienna.webp', true),
  ('egypt', 'مصر', 'assets/img/dest-egypt.webp', true),
  ('russia', 'روسيا', 'assets/img/dest-russia.webp', true)
on conflict (slug) do update set name = excluded.name, image = excluded.image;

insert into public.tours (slug, title, destination, country, city, days, nights, price_from, currency, price_unit, image, summary, source_url, published) values
  ('georgia-tbilisi-batumi-8-days', 'باكدج جورجيا – تبليسي وباتومي', 'georgia', 'جورجيا', 'تبليسي وباتومي', 8, 7, 6990, 'SAR', 'لشخصين', 'assets/img/tour-georgia.webp', 'ثمانية أيام بين تبليسي وباتومي: جولة المدينة، ومتسخيتا وكازبيجي، ثم الانتقال إلى ساحل البحر الأسود، بإقامة سبع ليالٍ مع الإفطار وسيارة خاصة مع سائق.', 'https://alshafqtours.com/st_tour/باكدج-جورجيا-تبليسي-وباتومي-8-أيام-7-ل/', true),
  ('north-turkey-7-days', 'باكدج الشمال التركي المتكامل', 'turkey', 'تركيا', 'أوزنجول وأيدر وطرابزون', 7, 6, 5490, 'SAR', 'لشخصين', 'assets/img/tour-northturkey.webp', 'برنامج الشمال التركي بين أوزنجول وآيدر وريزا: إقامة ست ليالٍ مع الإفطار، سيارة عائلية خاصة مع سائق، وجولات بين البحيرة والمرتفعات والقرى.', 'https://alshafqtours.com/st_tour/باكدج-الشمال-التركي-المتكامل-7-أيام-6-لي/', true),
  ('krakow-poland-6-days', 'باكدج كراكوف – بولندا', 'poland', 'بولندا', 'كراكوف', 6, 5, 5990, 'SAR', 'لشخصين', 'assets/img/tour-krakow.webp', 'ستة أيام في كراكوف: المدينة القديمة، ومنجم الملح، ورحلة إلى زاكوباني، بإقامة خمس ليالٍ في فندق أربع نجوم مع الإفطار وسيارة خاصة.', 'https://alshafqtours.com/st_tour/باكدج-كراكوف-بولندا-6-أيام-5-ليالي-يبد/', true),
  ('sarajevo-bosnia-7-days', 'باكدج سراييفو – البوسنة والهرسك', 'bosnia', 'البوسنة والهرسك', 'سراييفو وموستار', 7, 6, 7290, 'SAR', 'لشخصين', 'assets/img/tour-sarajevo.webp', 'البوسنة والهرسك بين سراييفو وموستار: المدينة القديمة، والجبال الأولمبية، وجولة موستار والشلالات، بإقامة ست ليالٍ مع الإفطار وسيارة خاصة مع سائق.', 'https://alshafqtours.com/st_tour/bosnia-magical-escape-8-days/', true),
  ('phuket-thailand-7-days', 'باكدج بوكيت – تايلاند', 'thailand', 'تايلاند', 'بوكيت', 7, 6, 6990, 'SAR', 'لشخصين', 'assets/img/tour-phuket.webp', 'سبعة أيام في بوكيت: إقامة ست ليالٍ في فندق أربع نجوم قريب من الشاطئ، جولات خاصة، وتنقلات للرحلات والجزر حسب البرنامج، بسيارة خاصة مكيفة.', 'https://alshafqtours.com/st_tour/باكدج-بوكيت-تايلاند-7-أيام-6-ليالي-يبد/', true),
  ('trabzon-6-days', 'باكدج طرابزون', 'turkey', 'تركيا', 'طرابزون وأوزنجول', 6, 5, 4290, 'SAR', 'لشخصين', 'assets/img/tour-northturkey.webp', 'ستة أيام في طرابزون: إقامة في فندق أربع نجوم مع الإفطار، سيارة خاصة مع سائق، وجولات إلى أوزنجول وحيدر نبي ودير سوميلا، مع شريحة إنترنت.', 'https://alshafqtours.com/st_tour/باكدج-طرابزون-6-أيام-5-ليالي-يبدأ-من-4290-ري/', true),
  ('istanbul-6-days', 'باكدج إسطنبول', 'turkey', 'تركيا', 'إسطنبول', 6, 5, 5490, 'SAR', 'لشخصين', 'assets/img/tour-istanbul.webp', 'ستة أيام في إسطنبول: جولة البوسفور والمعالم التاريخية، وزيارة تشاملجا ومناطق مختارة، بإقامة خمس ليالٍ مع الإفطار وسيارة خاصة مع سائق.', 'https://alshafqtours.com/st_tour/باكدج-إسطنبول-6-أيام-5-ليالي-يبدأ-من-5490-ري/', true),
  ('baku-azerbaijan-7-days', 'باكدج أذربيجان – باكو', 'azerbaijan', 'أذربيجان', 'باكو', 7, 6, 4990, 'SAR', 'لشخصين', 'assets/img/tour-baku.webp', 'سبعة أيام في باكو: المدينة القديمة، وجبل النار ومعبد النار، وجولات وتسوق، بإقامة ست ليالٍ في فندق أربع نجوم مع الإفطار.', 'https://alshafqtours.com/st_tour/باكدج-أذربيجان-باكو-7-أيام-6-ليالي-يبد/', true),
  ('bali-indonesia-7-days', 'باكدج بالي – إندونيسيا', 'indonesia', 'إندونيسيا', 'بالي', 7, 6, 7990, 'SAR', 'لشخصين', 'assets/img/tour-bali.webp', 'سبعة أيام في بالي: الشلالات وحقول الأرز، وجولة أولوواتو، وتنقلات للأنشطة والتجارب المائية، بإقامة ست ليالٍ في منتجع أو فندق أربع نجوم.', 'https://alshafqtours.com/st_tour/باكدج-بالي-إندونيسيا-7-أيام-6-ليالي-يب/', true),
  ('london-england-5-days', 'باكدج لندن – إنجلترا', 'london', 'بريطانيا', 'لندن', 5, 4, 7990, 'SAR', 'لشخصين', 'assets/img/tour-london.webp', 'خمسة أيام في لندن: جولة لأشهر المعالم، ساعة بيغ بن وقصر باكنغهام، وهايد بارك ومناطق مختارة، بإقامة أربع ليالٍ في فندق أربع نجوم وسط المدينة.', 'https://alshafqtours.com/st_tour/باكدج-لندن-إنجلترا-5-أيام-4-ليالي-يبدأ/', true),
  ('yerevan-armenia-7-days', 'باكدج يريفان – أرمينيا', 'armenia', 'أرمينيا', 'يريفان', 7, 6, 4990, 'SAR', 'لشخصين', 'assets/img/tour-armenia.webp', 'سبعة أيام في أرمينيا: بحيرة سيفان، وتساغكادزور، ومعبد غارني والمناطق المحيطة، بإقامة ست ليالٍ مع الإفطار وسيارة خاصة مع سائق.', 'https://alshafqtours.com/st_tour/باكدج-يريفان-أرمينيا-7-أيام-6-ليالي-يب/', true),
  ('malaysia-8-days', 'باكدج ماليزيا الساحر – ٨ أيام', 'malaysia', 'ماليزيا', 'سيلانجور ولنكاوي وكوالالمبور', 8, 7, 3400, 'SAR', 'للفرد', 'assets/img/tour-malaysia.webp', 'ماليزيا بين سيلانجور ولنكاوي وكوالالمبور: شلالات روانج وكهوف باتو، وبامبو هيلز، وجولات بحرية في لنكاوي، ويوم في صن واي.', 'https://alshafqtours.com/st_tour/magical-malaysia-8-days/', true),
  ('malaysia-premium-10-nights', 'بكدج ماليزيا المميز – ١٠ ليالٍ', 'malaysia', 'ماليزيا', 'سيلانجور وبينانج وكوالالمبور', 11, 10, 5200, 'SAR', 'للفرد', 'assets/img/tour-malaysia10.webp', 'عشرة أيام بين ثلاث مدن ماليزية: سيلانجور وبينانج وكوالالمبور، مع الانتقال بين المدن بسيارة خاصة مع سائق، وإقامة مع الإفطار اليومي.', 'https://alshafqtours.com/st_tour/malaysia-premium-package-10-days-2-persons/', true),
  ('maldives-dual-villa-4-nights', 'سحر المالديف – تجربة الفيلات المزدوجة', 'maldives', 'المالديف', 'فيلا فوق الماء + فيلا شاطئية', 5, 4, 5900, 'SAR', '', 'assets/img/tour-maldives1.webp', 'أربع ليالٍ في المالديف بين فيلا فوق الماء وأخرى على الشاطئ، مع جميع الوجبات الرئيسية يوميًا وقارب سريع مشترك، في تجربة مناسبة للأزواج.', 'https://alshafqtours.com/st_tour/maldives-dual-villa-experience-4-nights/', true),
  ('maldives-paradise-island-3-days', 'المالديف – فيلا شاطئية في Villa Nautica', 'maldives', 'المالديف', 'جزيرة بارادايس', 4, 3, 4500, 'SAR', '', 'assets/img/tour-maldives2.webp', 'ثلاث ليالٍ في فيلا شاطئية داخل منتجع Villa Nautica في جزيرة بارادايس، مع إقامة كاملة وانتقال بقارب سريع من وإلى المنتجع.', 'https://alshafqtours.com/st_tour/maldives-paradise-island-villa-nautica-17-19-march/', true),
  ('mauritius-8-days', 'بكدج جزيرة موريشيوس – ٨ أيام / ٧ ليالٍ', 'mauritius', 'موريشيوس', 'موريشيوس', 8, 7, 6200, 'SAR', '', 'assets/img/tour-mauritius.webp', 'ثمانية أيام في موريشيوس: إقامة سبع ليالٍ مع الإفطار، وجولات يومية بسيارة خاصة لمدة ثماني ساعات لزيارة أرض السبعة ألوان وشلالات شمرال وعالم مغامرات كاسيلا.', 'https://alshafqtours.com/st_tour/mauritius-package-8-days-7-nights/', true),
  ('prague-budapest-5-days', 'باكدج براغ وبودابست', 'czech-hungary', 'التشيك والمجر', 'براغ وبودابيست', 5, 4, 5490, 'SAR', '', 'assets/img/tour-prague.webp', 'خمسة أيام بين براغ وبودابيست: قلعة براغ وجسر تشارلز وساحة المدينة القديمة، وقلعة بودا والبرلمان المجري وجولة على نهر الدانوب.', 'https://alshafqtours.com/st_tour/prague-budapest/', true)
on conflict (slug) do update set
  title = excluded.title, destination = excluded.destination, country = excluded.country,
  city = excluded.city, days = excluded.days, nights = excluded.nights,
  price_from = excluded.price_from, price_unit = excluded.price_unit,
  image = excluded.image, summary = excluded.summary, source_url = excluded.source_url;

-- مواعيد الرحلات: الموقع الحالي لا ينشر تقويم مغادرات.
-- الباقة الوحيدة التي تذكر تاريخًا صريحًا هي المالديف (17–19 مارس). أضف بقية المواعيد من لوحة الإدارة.
insert into public.tour_dates (tour_slug, starts_on, nights, seats, price, note, published) values
  ('maldives-paradise-island-3-days', '2027-03-17', 3, 0, 4500.00, 'التاريخ المذكور في صفحة الباقة على الموقع الحالي', true)
on conflict (tour_slug, starts_on) do nothing;
