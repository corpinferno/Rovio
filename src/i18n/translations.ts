import type { Language, TransportType } from '../types/travel';

const VEHICLE_LABELS: Record<Language, Record<TransportType, string>> = {
  tr: {
    car: 'Otomobil',
    suv: 'SUV',
    pickup: 'Pickup',
    plane: 'Uçak',
    train: 'Tren',
    tram: 'Tramvay',
    bus: 'Otobüs',
    motorcycle: 'Motosiklet',
    bicycle: 'Bisiklet',
    ship: 'Gemi / Feribot',
    walk: 'Yürüyüş',
  },
  en: {
    car: 'Car',
    suv: 'SUV',
    pickup: 'Pickup',
    plane: 'Plane',
    train: 'Train',
    tram: 'Tram',
    bus: 'Bus',
    motorcycle: 'Motorcycle',
    bicycle: 'Bicycle',
    ship: 'Ship / Ferry',
    walk: 'Walk',
  },
  ja: {
    car: '乗用車',
    suv: 'SUV',
    pickup: 'ピックアップ',
    plane: '飛行機',
    train: '電車',
    tram: '路面電車',
    bus: 'バス',
    motorcycle: 'バイク',
    bicycle: '自転車',
    ship: '船・フェリー',
    walk: '徒歩',
  },
  ko: {
    car: '승용차',
    suv: 'SUV',
    pickup: '픽업트럭',
    plane: '비행기',
    train: '기차',
    tram: '트램',
    bus: '버스',
    motorcycle: '오토바이',
    bicycle: '자전거',
    ship: '배 / 페리',
    walk: '도보',
  },
  de: {
    car: 'Auto',
    suv: 'SUV',
    pickup: 'Pickup',
    plane: 'Flugzeug',
    train: 'Zug',
    tram: 'Straßenbahn',
    bus: 'Bus',
    motorcycle: 'Motorrad',
    bicycle: 'Fahrrad',
    ship: 'Schiff / Fähre',
    walk: 'Zu Fuß',
  },
  fr: {
    car: 'Voiture',
    suv: 'SUV',
    pickup: 'Pick-up',
    plane: 'Avion',
    train: 'Train',
    tram: 'Tramway',
    bus: 'Bus',
    motorcycle: 'Moto',
    bicycle: 'Vélo',
    ship: 'Bateau / Ferry',
    walk: 'Marche',
  },
  es: {
    car: 'Coche',
    suv: 'SUV',
    pickup: 'Pickup',
    plane: 'Avión',
    train: 'Tren',
    tram: 'Tranvía',
    bus: 'Autobús',
    motorcycle: 'Moto',
    bicycle: 'Bicicleta',
    ship: 'Barco / Ferry',
    walk: 'A pie',
  },
};

export const getVehicleLabel = (type: TransportType, lang: Language): string => {
  return VEHICLE_LABELS[lang]?.[type] ?? VEHICLE_LABELS.tr[type];
};

export interface Translations {
  appName: string;
  nav: {
    home: string;
    trips: string;
    videos: string;
    settings: string;
  };
  common: {
    cancel: string;
    save: string;
    create: string;
    edit: string;
    delete: string;
    close: string;
    add: string;
    change: string;
    remove: string;
    city: string;
    country: string;
    cities: string;
    countries: string;
    km: string;
    photos: string;
    stop: string;
    stops: string;
    speed: string;
    watch: string;
    preview: string;
    download: string;
    play: string;
    pause: string;
    replay: string;
    lightTheme: string;
    darkTheme: string;
  };
  home: {
    slides: [
      { title: string; subtitle: string; cta: string },
      { title: string; subtitle: string; cta: string },
      { title: string; subtitle: string; cta: string }
    ];
    newTrip: string;
    myTrips: string;
    showcaseTitle: string;
    showcaseSubtitle: string;
    recentTrips: string;
    seeAll: string;
    totalCities: string;
    totalCountries: string;
    totalDistance: string;
    savedVideos: string;
  };
  trips: {
    title: string;
    countLabel: (n: number) => string;
    newTrip: string;
    backToAll: string;
    createVideo: string;
    renderingVideo: string;
    videoReadyTitle: string;
    videoReadyDesc: string;
    goToVideos: string;
    stopsAndRoutes: string;
    addStop: string;
    emptyStops: string;
    emptyStopsDesc: string;
    emptyTrips: string;
  };
  tripModal: {
    newTitle: string;
    editTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    coverLabel: string;
    pickCover: string;
    changeCover: string;
    removeCover: string;
    startLocation: string;
    endLocation: string;
    stepVehicle: string;
    stepColor: string;
    errorName: string;
    errorLocations: string;
  };
  stopModal: {
    newTitle: string;
    editTitle: string;
    locationLabel: string;
    noteLabel: string;
    notePlaceholder: string;
    photosLabel: (n: number) => string;
    addPhoto: string;
    replacePhoto: string;
    errorRequired: string;
  };
  videos: {
    title: string;
    subtitle: string;
    countLabel: (n: number) => string;
    emptyTitle: string;
    emptyDesc: string;
    goToTrips: string;
    exporting: string;
    formatLabel: string;
    destinationsTitle: string;
  };
  settings: {
    title: string;
    themeTitle: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
    languageTitle: string;
    selectLanguage: string;
    aboutTitle: string;
    aboutText: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  tr: {
    appName: 'ROVIO',
    nav: { home: 'Ana Sayfa', trips: 'Seyahatlerim', videos: 'Videolarım', settings: 'Ayarlar' },
    common: {
      cancel: 'İptal', save: 'Kaydet', create: 'Oluştur', edit: 'Düzenle', delete: 'Sil',
      close: 'Kapat', add: 'Ekle', change: 'Değiştir', remove: 'Kaldır', city: 'Şehir',
      country: 'Ülke', cities: 'şehir', countries: 'ülke', km: 'km', photos: 'fotoğraf',
      stop: 'durak', stops: 'durak', speed: 'Hız', watch: 'Görüntüle', preview: 'Önizle',
      download: 'İndir', play: 'Oynat', pause: 'Duraklat', replay: 'Baştan',
      lightTheme: 'Açık Tema', darkTheme: 'Koyu Tema',
    },
    home: {
      slides: [
        { title: 'Rotanı Seç', subtitle: 'Başlangıç, bitiş ve ara duraklarını il ve ilçe bazında belirle.', cta: 'Yeni Seyahat' },
        { title: 'Resmini Yükle', subtitle: 'Her duraktan favori karelerini ekle, yolculuğuna anlam kat.', cta: 'Seyahatlerim' },
        { title: 'Videonu Oluştur', subtitle: 'Hareketli araçlar ve fotoğraf geçişleriyle videonu indir.', cta: 'Videolarım' },
      ],
      newTrip: 'Yeni Seyahat',
      myTrips: 'Seyahatlerim',
      showcaseTitle: 'Örnek Seyahat Videosu',
      showcaseSubtitle: 'Durak fotoğrafları, yakınlaşan araç kamerası ve kapanış özeti ile canlı örnek.',
      recentTrips: 'Seyahatlerin',
      seeAll: 'Tümü',
      totalCities: 'Şehir',
      totalCountries: 'Ülke',
      totalDistance: 'Toplam km',
      savedVideos: 'Video',
    },
    trips: {
      title: 'Seyahatlerim',
      countLabel: (n) => `${n} kayıtlı seyahat`,
      newTrip: 'Yeni Seyahat',
      backToAll: 'Tüm Seyahatler',
      createVideo: 'Video Oluştur',
      renderingVideo: 'Video hazırlanıyor...',
      videoReadyTitle: 'Video Videolarım sekmesine eklendi',
      videoReadyDesc: 'Videolarım sekmesinden izleyebilir, hızını değiştirebilir veya indirebilirsiniz.',
      goToVideos: 'Videolarıma Git',
      stopsAndRoutes: 'Duraklar ve Araçlar',
      addStop: 'Durak Ekle',
      emptyStops: 'Henüz durak eklenmemiş',
      emptyStopsDesc: 'Yeni durak ekleyerek rotanızı oluşturun.',
      emptyTrips: 'Henüz bir seyahat oluşturmadınız.',
    },
    tripModal: {
      newTitle: 'Yeni Seyahat Oluştur', editTitle: 'Seyahati Düzenle',
      nameLabel: 'Seyahat adı', namePlaceholder: 'Örn: Karadeniz Turu',
      coverLabel: 'Kapak fotoğrafı', pickCover: 'Fotoğraf ekle',
      changeCover: 'Değiştir', removeCover: 'Kaldır',
      startLocation: 'Başlangıç konumu', endLocation: 'Bitiş konumu',
      stepVehicle: '1. Araç seçimi', stepColor: '2. Renk seçimi',
      errorName: 'Lütfen bir seyahat adı girin.',
      errorLocations: 'Lütfen başlangıç ve bitiş konumlarını seçin.',
    },
    stopModal: {
      newTitle: 'Yeni Durak Ekle', editTitle: 'Durağı Düzenle',
      locationLabel: 'Konum (il, ilçe, eyalet, ülke)',
      noteLabel: 'Not (isteğe bağlı)', notePlaceholder: 'Bu durakla ilgili kısa bir not...',
      photosLabel: (n) => `Fotoğraflar (${n})`, addPhoto: 'Fotoğraf ekle',
      replacePhoto: 'Değiştir', errorRequired: 'Lütfen bir konum arayıp seçin.',
    },
    videos: {
      title: 'Videolarım', subtitle: '',
      countLabel: (n) => `${n} kayıtlı video`, emptyTitle: 'Henüz video oluşturulmadı',
      emptyDesc: 'Seyahatlerim sekmesinden bir seyahat seçip Video Oluştur butonuna dokunun.',
      goToTrips: 'Seyahatlerime Git', exporting: 'Video dosyası hazırlanıyor...',
      formatLabel: '', destinationsTitle: 'Gidilen Hedefler',
    },
    settings: {
      title: 'Ayarlar', themeTitle: 'Tema', themeLight: 'Açık', themeDark: 'Koyu',
      themeSystem: 'Sistem', languageTitle: 'Dil', selectLanguage: 'Dil Seçin',
      aboutTitle: 'Uygulama Hakkında',
      aboutText: 'ROVIO, seyahatlerinizi renkli bir dünya haritası üzerinde canlandırıp fotoğraflı animasyonlu videolara dönüştürmenizi sağlar.',
    },
  },
  en: {
    appName: 'ROVIO',
    nav: { home: 'Home', trips: 'My Trips', videos: 'My Videos', settings: 'Settings' },
    common: {
      cancel: 'Cancel', save: 'Save', create: 'Create', edit: 'Edit', delete: 'Delete',
      close: 'Close', add: 'Add', change: 'Change', remove: 'Remove', city: 'City',
      country: 'Country', cities: 'cities', countries: 'countries', km: 'km', photos: 'photos',
      stop: 'stop', stops: 'stops', speed: 'Speed', watch: 'Watch', preview: 'Preview',
      download: 'Download', play: 'Play', pause: 'Pause', replay: 'Replay',
      lightTheme: 'Light Theme', darkTheme: 'Dark Theme',
    },
    home: {
      slides: [
        { title: 'Pick Your Route', subtitle: 'Choose start, finish, and stops down to province and district.', cta: 'New Trip' },
        { title: 'Upload Photos', subtitle: 'Attach your favorite shots at each stop for rich story transitions.', cta: 'My Trips' },
        { title: 'Create Your Video', subtitle: 'Export animated videos with lively scaling vehicles and stats.', cta: 'My Videos' },
      ],
      newTrip: 'New Trip', myTrips: 'My Trips',
      showcaseTitle: 'Featured Sample Video',
      showcaseSubtitle: 'Live loop with zooming camera, stop photos, and closing postcard deck.',
      recentTrips: 'Your Trips', seeAll: 'See All',
      totalCities: 'Cities', totalCountries: 'Countries', totalDistance: 'Total km', savedVideos: 'Videos',
    },
    trips: {
      title: 'My Trips', countLabel: (n) => `${n} saved ${n === 1 ? 'trip' : 'trips'}`,
      newTrip: 'New Trip', backToAll: 'All Trips', createVideo: 'Create Video',
      renderingVideo: 'Rendering video...', videoReadyTitle: 'Added to My Videos',
      videoReadyDesc: 'Watch, adjust speed, or download inside My Videos.',
      goToVideos: 'Open My Videos', stopsAndRoutes: 'Stops & Vehicles', addStop: 'Add Stop',
      emptyStops: 'No stops yet', emptyStopsDesc: 'Add your first stop to build your route.',
      emptyTrips: 'You have not created a trip yet.',
    },
    tripModal: {
      newTitle: 'Create New Trip', editTitle: 'Edit Trip',
      nameLabel: 'Trip name', namePlaceholder: 'e.g. Black Sea Drive',
      coverLabel: 'Cover photo', pickCover: 'Add photo', changeCover: 'Change', removeCover: 'Remove',
      startLocation: 'Start location', endLocation: 'End location',
      stepVehicle: '1. Choose vehicle', stepColor: '2. Choose color',
      errorName: 'Please enter a trip name.', errorLocations: 'Please select both locations.',
    },
    stopModal: {
      newTitle: 'Add Stop', editTitle: 'Edit Stop',
      locationLabel: 'Location (city, district, state, country)',
      noteLabel: 'Note (optional)', notePlaceholder: 'A short note about this stop...',
      photosLabel: (n) => `Photos (${n})`, addPhoto: 'Add photo', replacePhoto: 'Replace',
      errorRequired: 'Please search and select a location.',
    },
    videos: {
      title: 'My Videos', subtitle: '',
      countLabel: (n) => `${n} saved ${n === 1 ? 'video' : 'videos'}`, emptyTitle: 'No videos yet',
      emptyDesc: 'Open a trip in My Trips and tap Create Video.',
      goToTrips: 'Go to My Trips', exporting: 'Preparing video file...',
      formatLabel: '', destinationsTitle: 'Visited Destinations',
    },
    settings: {
      title: 'Settings', themeTitle: 'Theme', themeLight: 'Light', themeDark: 'Dark',
      themeSystem: 'System', languageTitle: 'Language', selectLanguage: 'Select Language',
      aboutTitle: 'About',
      aboutText: 'ROVIO animates your journeys on a vibrant world map and turns them into animated story videos with photos.',
    },
  },
  ja: {
    appName: 'ROVIO',
    nav: { home: 'ホーム', trips: '旅行リスト', videos: '動画', settings: '設定' },
    common: {
      cancel: 'キャンセル', save: '保存', create: '作成', edit: '編集', delete: '削除',
      close: '閉じる', add: '追加', change: '変更', remove: '削除', city: '都市',
      country: '国', cities: '都市', countries: 'か国', km: 'km', photos: '枚',
      stop: '経由地', stops: '経由地', speed: '速度', watch: '再生', preview: 'プレビュー',
      download: '保存', play: '再生', pause: '一時停止', replay: '最初から',
      lightTheme: 'ライト', darkTheme: 'ダーク',
    },
    home: {
      slides: [
        { title: 'ルートを選択', subtitle: '出発地・目的地・経由地を市区町村まで細かく設定。', cta: '新規作成' },
        { title: '写真をアップロード', subtitle: '各地点の思い出写真を追加してストーリーを彩ろう。', cta: '旅行リスト' },
        { title: '動画を作成', subtitle: '動く乗り物と写真スライドで動画を生成。', cta: '動画一覧' },
      ],
      newTrip: '新規旅行', myTrips: '旅行リスト',
      showcaseTitle: 'サンプル旅行動画',
      showcaseSubtitle: 'ズームする乗り物、写真表示、まとめカード付きの常時再生サンプル。',
      recentTrips: 'あなたの旅行', seeAll: 'すべて表示',
      totalCities: '都市', totalCountries: '国', totalDistance: '合計 km', savedVideos: '動画',
    },
    trips: {
      title: '旅行リスト', countLabel: (n) => `${n} 件の旅行`, newTrip: '新規旅行',
      backToAll: '一覧に戻る', createVideo: '動画を作成', renderingVideo: '動画を作成中...',
      videoReadyTitle: '動画タブに追加しました',
      videoReadyDesc: '再生・速度変更・ダウンロードができます。',
      goToVideos: '動画を見る', stopsAndRoutes: '経由地と乗り物', addStop: '経由地を追加',
      emptyStops: '経由地がありません', emptyStopsDesc: '最初の地点を追加してください。',
      emptyTrips: 'まだ旅行が作成されていません。',
    },
    tripModal: {
      newTitle: '新しい旅行を作成', editTitle: '旅行を編集',
      nameLabel: '旅行名', namePlaceholder: '例: ヨーロッパ周遊',
      coverLabel: 'カバー写真', pickCover: '写真を追加', changeCover: '変更', removeCover: '削除',
      startLocation: '出発地', endLocation: '目的地',
      stepVehicle: '1. 乗り物を選択', stepColor: '2. カラーを選択',
      errorName: '旅行名を入力してください。', errorLocations: '出発地と目的地を選択してください。',
    },
    stopModal: {
      newTitle: '経由地を追加', editTitle: '経由地を編集',
      locationLabel: '場所（市区町村・都道府県・国）',
      noteLabel: 'メモ（任意）', notePlaceholder: 'この場所についてのメモ...',
      photosLabel: (n) => `写真 (${n})`, addPhoto: '写真を追加', replacePhoto: '差し替え',
      errorRequired: '場所を検索して選択してください。',
    },
    videos: {
      title: '動画', subtitle: '',
      countLabel: (n) => `${n} 本の動画`, emptyTitle: '動画はまだありません',
      emptyDesc: '旅行リストから旅行を開き「動画を作成」を押してください。',
      goToTrips: '旅行リストへ', exporting: '動画ファイルを書き出し中...',
      formatLabel: '', destinationsTitle: '訪れた目的地',
    },
    settings: {
      title: '設定', themeTitle: 'テーマ', themeLight: 'ライト', themeDark: 'ダーク',
      themeSystem: 'システム', languageTitle: '言語', selectLanguage: '言語を選択',
      aboutTitle: 'アプリについて',
      aboutText: 'ROVIO は旅のルートを鮮やかな世界地図上でアニメーション化し、写真付きアニメーション動画を作成できます。',
    },
  },
  ko: {
    appName: 'ROVIO',
    nav: { home: '홈', trips: '내 여행', videos: '내 영상', settings: '설정' },
    common: {
      cancel: '취소', save: '저장', create: '만들기', edit: '편집', delete: '삭제',
      close: '닫기', add: '추가', change: '변경', remove: '제거', city: '도시',
      country: '국가', cities: '도시', countries: '개국', km: 'km', photos: '장',
      stop: '경유지', stops: '경유지', speed: '속도', watch: '보기', preview: '미리보기',
      download: '다운로드', play: '재생', pause: '일시정지', replay: '다시 재생',
      lightTheme: '라이트', darkTheme: '다크',
    },
    home: {
      slides: [
        { title: '경로 선택', subtitle: '출발지·도착지·경유지를 시/군/구 단위까지 선택하세요.', cta: '새 여행' },
        { title: '사진 업로드', subtitle: '각 장소의 사진을 추가해 여행 스토리를 완성하세요.', cta: '내 여행' },
        { title: '영상 제작', subtitle: '움직이는 이동수단과 사진으로 영상을 만드세요.', cta: '내 영상' },
      ],
      newTrip: '새 여행', myTrips: '내 여행',
      showcaseTitle: '샘플 여행 영상',
      showcaseSubtitle: '줌 카메라, 사진 전환, 마무리 카드가 포함된 상시 재생 예시입니다.',
      recentTrips: '최근 여행', seeAll: '전체 보기',
      totalCities: '도시', totalCountries: '국가', totalDistance: '총 km', savedVideos: '영상',
    },
    trips: {
      title: '내 여행', countLabel: (n) => `여행 ${n}개`, newTrip: '새 여행',
      backToAll: '전체 목록', createVideo: '영상 만들기', renderingVideo: '영상 생성 중...',
      videoReadyTitle: '내 영상에 추가되었습니다',
      videoReadyDesc: '내 영상 탭에서 재생, 배속 조절, 다운로드할 수 있습니다.',
      goToVideos: '내 영상 보기', stopsAndRoutes: '경유지 및 이동수단', addStop: '경유지 추가',
      emptyStops: '경유지가 없습니다', emptyStopsDesc: '첫 번째 장소를 추가하세요.',
      emptyTrips: '아직 만든 여행이 없습니다.',
    },
    tripModal: {
      newTitle: '새 여행 만들기', editTitle: '여행 편집',
      nameLabel: '여행 이름', namePlaceholder: '예: 유럽 투어',
      coverLabel: '커버 사진', pickCover: '사진 추가', changeCover: '변경', removeCover: '제거',
      startLocation: '출발지', endLocation: '도착지',
      stepVehicle: '1. 이동수단 선택', stepColor: '2. 색상 선택',
      errorName: '여행 이름을 입력하세요.', errorLocations: '출발지와 도착지를 선택하세요.',
    },
    stopModal: {
      newTitle: '경유지 추가', editTitle: '경유지 편집',
      locationLabel: '위치 (시/군/구, 지역, 국가)',
      noteLabel: '메모 (선택)', notePlaceholder: '이 장소에 대한 메모...',
      photosLabel: (n) => `사진 (${n})`, addPhoto: '사진 추가', replacePhoto: '교체',
      errorRequired: '위치를 검색해서 선택하세요.',
    },
    videos: {
      title: '내 영상', subtitle: '',
      countLabel: (n) => `영상 ${n}개`, emptyTitle: '생성된 영상이 없습니다',
      emptyDesc: '내 여행에서 여행을 열고 영상 만들기를 누르세요.',
      goToTrips: '내 여행으로', exporting: '영상 파일 준비 중...',
      formatLabel: '', destinationsTitle: '방문한 목적지',
    },
    settings: {
      title: '설정', themeTitle: '테마', themeLight: '라이트', themeDark: '다크',
      themeSystem: '시스템', languageTitle: '언어', selectLanguage: '언어 선택',
      aboutTitle: '앱 정보',
      aboutText: 'ROVIO는 생동감 있는 세계 지도 위에 여행 경로를 애니메이션으로 표현해 사진이 담긴  영상으로 제작해 줍니다.',
    },
  },
  de: {
    appName: 'ROVIO',
    nav: { home: 'Start', trips: 'Reisen', videos: 'Videos', settings: 'Einstellungen' },
    common: {
      cancel: 'Abbrechen', save: 'Speichern', create: 'Erstellen', edit: 'Bearbeiten', delete: 'Löschen',
      close: 'Schließen', add: 'Hinzufügen', change: 'Ändern', remove: 'Entfernen', city: 'Stadt',
      country: 'Land', cities: 'Städte', countries: 'Länder', km: 'km', photos: 'Fotos',
      stop: 'Stopp', stops: 'Stopps', speed: 'Tempo', watch: 'Ansehen', preview: 'Vorschau',
      download: 'Laden', play: 'Start', pause: 'Pause', replay: 'Nochmal',
      lightTheme: 'Hell', darkTheme: 'Dunkel',
    },
    home: {
      slides: [
        { title: 'Route wählen', subtitle: 'Start, Ziel und Stopps bis auf Stadt- und Bezirksebene.', cta: 'Neue Reise' },
        { title: 'Fotos hochladen', subtitle: 'Füge deine Lieblingsfotos zu jedem Stopp hinzu.', cta: 'Reisen' },
        { title: 'Video erstellen', subtitle: 'Animierte Fahrzeuge und Reisevideos mit Zusammenfassung.', cta: 'Videos' },
      ],
      newTrip: 'Neue Reise', myTrips: 'Reisen',
      showcaseTitle: 'Beispiel-Reisevideo',
      showcaseSubtitle: 'Dauerhaft laufendes Beispiel mit Zoom-Kamera, Fotos und Abschlusskarte.',
      recentTrips: 'Deine Reisen', seeAll: 'Alle',
      totalCities: 'Städte', totalCountries: 'Länder', totalDistance: 'Gesamt km', savedVideos: 'Videos',
    },
    trips: {
      title: 'Meine Reisen', countLabel: (n) => `${n} gespeicherte Reisen`, newTrip: 'Neue Reise',
      backToAll: 'Alle Reisen', createVideo: 'Video erstellen', renderingVideo: 'Video wird erstellt...',
      videoReadyTitle: 'Zu Videos hinzugefügt',
      videoReadyDesc: 'Unter Videos ansehen, Tempo ändern oder herunterladen.',
      goToVideos: 'Zu Videos', stopsAndRoutes: 'Stopps & Fahrzeuge', addStop: 'Stopp hinzufügen',
      emptyStops: 'Noch keine Stopps', emptyStopsDesc: 'Füge deinen ersten Stopp hinzu.',
      emptyTrips: 'Du hast noch keine Reise erstellt.',
    },
    tripModal: {
      newTitle: 'Neue Reise erstellen', editTitle: 'Reise bearbeiten',
      nameLabel: 'Reisename', namePlaceholder: 'z. B. Europatour',
      coverLabel: 'Titelbild', pickCover: 'Foto hinzufügen', changeCover: 'Ändern', removeCover: 'Entfernen',
      startLocation: 'Startort', endLocation: 'Zielort',
      stepVehicle: '1. Fahrzeug wählen', stepColor: '2. Farbe wählen',
      errorName: 'Bitte einen Reisenamen eingeben.', errorLocations: 'Bitte Start und Ziel wählen.',
    },
    stopModal: {
      newTitle: 'Stopp hinzufügen', editTitle: 'Stopp bearbeiten',
      locationLabel: 'Ort (Stadt, Bezirk, Region, Land)',
      noteLabel: 'Notiz (optional)', notePlaceholder: 'Kurze Notiz zum Stopp...',
      photosLabel: (n) => `Fotos (${n})`, addPhoto: 'Foto hinzufügen', replacePhoto: 'Ersetzen',
      errorRequired: 'Bitte einen Ort suchen und auswählen.',
    },
    videos: {
      title: 'Meine Videos', subtitle: '',
      countLabel: (n) => `${n} gespeicherte Videos`, emptyTitle: 'Noch keine Videos',
      emptyDesc: 'Öffne eine Reise und tippe auf Video erstellen.',
      goToTrips: 'Zu Reisen', exporting: 'Videodatei wird vorbereitet...',
      formatLabel: '', destinationsTitle: 'Besuchte Ziele',
    },
    settings: {
      title: 'Einstellungen', themeTitle: 'Design', themeLight: 'Hell', themeDark: 'Dunkel',
      themeSystem: 'System', languageTitle: 'Sprache', selectLanguage: 'Sprache wählen',
      aboutTitle: 'Über die App',
      aboutText: 'ROVIO animiert deine Routen auf einer lebendigen Weltkarte und erstellt animierte Reisevideos mit deinen Fotos.',
    },
  },
  fr: {
    appName: 'ROVIO',
    nav: { home: 'Accueil', trips: 'Voyages', videos: 'Vidéos', settings: 'Réglages' },
    common: {
      cancel: 'Annuler', save: 'Enregistrer', create: 'Créer', edit: 'Modifier', delete: 'Supprimer',
      close: 'Fermer', add: 'Ajouter', change: 'Changer', remove: 'Retirer', city: 'Ville',
      country: 'Pays', cities: 'villes', countries: 'pays', km: 'km', photos: 'photos',
      stop: 'étape', stops: 'étapes', speed: 'Vitesse', watch: 'Voir', preview: 'Aperçu',
      download: 'Télécharger', play: 'Lire', pause: 'Pause', replay: 'Rejouer',
      lightTheme: 'Clair', darkTheme: 'Sombre',
    },
    home: {
      slides: [
        { title: 'Choisis ton itinéraire', subtitle: 'Définis départ, arrivée et étapes jusqu’au district.', cta: 'Nouveau' },
        { title: 'Ajoute tes photos', subtitle: 'Illustre chaque étape avec tes plus beaux clichés.', cta: 'Voyages' },
        { title: 'Crée ta vidéo', subtitle: 'Exporte une vidéo animée avec véhicules et résumé.', cta: 'Vidéos' },
      ],
      newTrip: 'Nouveau voyage', myTrips: 'Voyages',
      showcaseTitle: 'Vidéo d’exemple',
      showcaseSubtitle: 'Aperçu continu avec zoom véhicule, photos et cartes finales.',
      recentTrips: 'Tes voyages', seeAll: 'Tout voir',
      totalCities: 'Villes', totalCountries: 'Pays', totalDistance: 'Total km', savedVideos: 'Vidéos',
    },
    trips: {
      title: 'Mes voyages', countLabel: (n) => `${n} voyages enregistrés`, newTrip: 'Nouveau',
      backToAll: 'Tous les voyages', createVideo: 'Créer la vidéo', renderingVideo: 'Création de la vidéo...',
      videoReadyTitle: 'Ajoutée à Mes vidéos',
      videoReadyDesc: 'Regarde, ajuste la vitesse ou télécharge depuis Mes vidéos.',
      goToVideos: 'Ouvrir Vidéos', stopsAndRoutes: 'Étapes & véhicules', addStop: 'Ajouter une étape',
      emptyStops: 'Aucune étape', emptyStopsDesc: 'Ajoute une première étape à ton trajet.',
      emptyTrips: 'Tu n’as pas encore créé de voyage.',
    },
    tripModal: {
      newTitle: 'Nouveau voyage', editTitle: 'Modifier le voyage',
      nameLabel: 'Nom du voyage', namePlaceholder: 'ex. Tour d’Europe',
      coverLabel: 'Photo de couverture', pickCover: 'Ajouter', changeCover: 'Changer', removeCover: 'Retirer',
      startLocation: 'Départ', endLocation: 'Arrivée',
      stepVehicle: '1. Véhicule', stepColor: '2. Couleur',
      errorName: 'Entre un nom de voyage.', errorLocations: 'Sélectionne le départ et l’arrivée.',
    },
    stopModal: {
      newTitle: 'Ajouter une étape', editTitle: 'Modifier l’étape',
      locationLabel: 'Lieu (ville, district, région, pays)',
      noteLabel: 'Note (optionnel)', notePlaceholder: 'Une petite note...',
      photosLabel: (n) => `Photos (${n})`, addPhoto: 'Ajouter', replacePhoto: 'Remplacer',
      errorRequired: 'Recherche et sélectionne un lieu.',
    },
    videos: {
      title: 'Mes vidéos', subtitle: '',
      countLabel: (n) => `${n} vidéos`, emptyTitle: 'Aucune vidéo',
      emptyDesc: 'Ouvre un voyage puis touche Créer la vidéo.',
      goToTrips: 'Mes voyages', exporting: 'Préparation du fichier...',
      formatLabel: '', destinationsTitle: 'Destinations visitées',
    },
    settings: {
      title: 'Réglages', themeTitle: 'Thème', themeLight: 'Clair', themeDark: 'Sombre',
      themeSystem: 'Système', languageTitle: 'Langue', selectLanguage: 'Choisir la langue',
      aboutTitle: 'À propos',
      aboutText: 'ROVIO anime vos voyages sur une carte du monde colorée et crée des vidéos animées avec vos photos.',
    },
  },
  es: {
    appName: 'ROVIO',
    nav: { home: 'Inicio', trips: 'Viajes', videos: 'Videos', settings: 'Ajustes' },
    common: {
      cancel: 'Cancelar', save: 'Guardar', create: 'Crear', edit: 'Editar', delete: 'Eliminar',
      close: 'Cerrar', add: 'Añadir', change: 'Cambiar', remove: 'Quitar', city: 'Ciudad',
      country: 'País', cities: 'ciudades', countries: 'países', km: 'km', photos: 'fotos',
      stop: 'parada', stops: 'paradas', speed: 'Velocidad', watch: 'Ver', preview: 'Vista previa',
      download: 'Descargar', play: 'Reproducir', pause: 'Pausa', replay: 'Repetir',
      lightTheme: 'Claro', darkTheme: 'Oscuro',
    },
    home: {
      slides: [
        { title: 'Elige tu ruta', subtitle: 'Marca inicio, destino y paradas hasta nivel de distrito.', cta: 'Nuevo' },
        { title: 'Sube tus fotos', subtitle: 'Añade recuerdos en cada parada para tu historia.', cta: 'Viajes' },
        { title: 'Crea tu video', subtitle: 'Exporta videos con vehículos animados y resumen.', cta: 'Videos' },
      ],
      newTrip: 'Nuevo viaje', myTrips: 'Viajes',
      showcaseTitle: 'Video de ejemplo',
      showcaseSubtitle: 'Muestra continua con zoom al vehículo, fotos y cierre en abanico.',
      recentTrips: 'Tus viajes', seeAll: 'Ver todo',
      totalCities: 'Ciudades', totalCountries: 'Países', totalDistance: 'Total km', savedVideos: 'Videos',
    },
    trips: {
      title: 'Mis viajes', countLabel: (n) => `${n} viajes guardados`, newTrip: 'Nuevo viaje',
      backToAll: 'Todos', createVideo: 'Crear video', renderingVideo: 'Generando video...',
      videoReadyTitle: 'Añadido a Mis videos',
      videoReadyDesc: 'Reproduce, cambia la velocidad o descarga desde Mis videos.',
      goToVideos: 'Ir a Videos', stopsAndRoutes: 'Paradas y vehículos', addStop: 'Añadir parada',
      emptyStops: 'Sin paradas', emptyStopsDesc: 'Añade tu primera parada.',
      emptyTrips: 'Aún no has creado viajes.',
    },
    tripModal: {
      newTitle: 'Crear nuevo viaje', editTitle: 'Editar viaje',
      nameLabel: 'Nombre del viaje', namePlaceholder: 'ej. Ruta Europea',
      coverLabel: 'Foto de portada', pickCover: 'Añadir', changeCover: 'Cambiar', removeCover: 'Quitar',
      startLocation: 'Origen', endLocation: 'Destino',
      stepVehicle: '1. Vehículo', stepColor: '2. Color',
      errorName: 'Introduce un nombre.', errorLocations: 'Selecciona origen y destino.',
    },
    stopModal: {
      newTitle: 'Añadir parada', editTitle: 'Editar parada',
      locationLabel: 'Ubicación (ciudad, distrito, región, país)',
      noteLabel: 'Nota (opcional)', notePlaceholder: 'Una nota breve...',
      photosLabel: (n) => `Fotos (${n})`, addPhoto: 'Añadir', replacePhoto: 'Reemplazar',
      errorRequired: 'Busca y selecciona una ubicación.',
    },
    videos: {
      title: 'Mis videos', subtitle: '',
      countLabel: (n) => `${n} videos`, emptyTitle: 'Sin videos aún',
      emptyDesc: 'Abre un viaje y toca Crear video.',
      goToTrips: 'Mis viajes', exporting: 'Preparando archivo...',
      formatLabel: '', destinationsTitle: 'Destinos visitados',
    },
    settings: {
      title: 'Ajustes', themeTitle: 'Tema', themeLight: 'Claro', themeDark: 'Oscuro',
      themeSystem: 'Sistema', languageTitle: 'Idioma', selectLanguage: 'Elegir idioma',
      aboutTitle: 'Acerca de',
      aboutText: 'ROVIO anima tus viajes en un mapa colorido y crea videos animados con tus fotos.',
    },
  },
};
