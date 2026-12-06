export const departments = [
  { id: 'cardiology', name: 'Kardiologiya', icon: '♥', doctors: 8 },
  { id: 'neurology', name: 'Nevrologiya', icon: '◉', doctors: 5 },
  { id: 'pediatrics', name: 'Pediatriya', icon: '☀', doctors: 7 },
  { id: 'ophthalmology', name: 'Oftalmologiya', icon: '◌', doctors: 4 },
];

export const doctors = [
  { id: '1', name: 'Dr. Aysel Məmmədova', specialty: 'Kardioloq', searchTerms:'Kardiologiya ürək damar sinə ağrısı təzyiq', experience: 12, rating: 4.9, reviews: 124, room: '204', nextSlot: 'Bu gün, 14:30', availability: 'today', gender: 'female', languages: ['Azərbaycan','Rus'], insurance: true, city: 'Bakı', hospital: 'Mərkəzi Klinika', modes: ['Klinikada', 'Onlayn'], price: 60 },
  { id: '2', name: 'Dr. Elvin Əliyev', specialty: 'Nevroloq', searchTerms:'Nevrologiya baş ağrısı miqren sinir başgicəllənmə', experience: 9, rating: 4.8, reviews: 87, room: '310', nextSlot: 'Sabah, 09:00', availability: 'tomorrow', gender: 'male', languages: ['Azərbaycan','İngilis'], insurance: false, city: 'Bakı', hospital: 'Medera Hospital', modes: ['Klinikada'], price: 55 },
  { id: '3', name: 'Dr. Nigar Həsənli', specialty: 'Pediatr', searchTerms:'Pediatriya uşaq körpə qızdırma', experience: 15, rating: 5, reviews: 201, room: '112', nextSlot: 'Bu gün, 16:00', availability: 'today', gender: 'female', languages: ['Azərbaycan','İngilis'], insurance: true, city: 'Gəncə', hospital: 'Ailə Klinikası', modes: ['Klinikada', 'Onlayn'], price: 50 },
  { id: '4', name: 'Dr. Lalə Qasımova', specialty: 'Oftalmoloq', searchTerms:'Oftalmologiya göz görmə eynək', experience: 11, rating: 4.9, reviews: 98, room: '118', nextSlot: 'Bu gün, 17:00', availability: 'today', gender: 'female', languages: ['Azərbaycan','Rus'], insurance: true, city: 'Bakı', hospital: 'Mərkəzi Klinika', modes: ['Klinikada'], price: 45 },
  { id: '5', name: 'Dr. Orxan Abbasov', specialty: 'Ortoped-travmatoloq', searchTerms:'Ortopediya travmatologiya sümük oynaq bel ağrısı zədə', experience: 14, rating: 4.8, reviews: 156, room: '225', nextSlot: 'Sabah, 11:30', availability: 'tomorrow', gender: 'male', languages: ['Azərbaycan','İngilis'], insurance: true, city: 'Bakı', hospital: 'Medera Hospital', modes: ['Klinikada','Onlayn'], price: 65 },
  { id: '6', name: 'Dr. Günel Rzayeva', specialty: 'Dermatoloq', searchTerms:'Dermatologiya dəri saç dırnaq səpki allergiya', experience: 8, rating: 4.7, reviews: 74, room: '207', nextSlot: 'Bu gün, 15:30', availability: 'today', gender: 'female', languages: ['Azərbaycan','Rus','İngilis'], insurance: false, city: 'Bakı', hospital: 'Mərkəzi Klinika', modes: ['Klinikada','Onlayn'], price: 55 },
  { id: '7', name: 'Dr. Murad Cəfərov', specialty: 'Qastroenteroloq', searchTerms:'Qastroenterologiya mədə həzm qarın ağrısı qıcqırma', experience: 13, rating: 4.9, reviews: 132, room: '304', nextSlot: 'Sabah, 10:00', availability: 'tomorrow', gender: 'male', languages: ['Azərbaycan','Rus'], insurance: true, city: 'Gəncə', hospital: 'Ailə Klinikası', modes: ['Klinikada'], price: 60 },
  { id: '8', name: 'Dr. Sevinc Hüseynova', specialty: 'Endokrinoloq', searchTerms:'Endokrinologiya hormon diabet qalxanabənzər vəz çəki', experience: 10, rating: 4.8, reviews: 109, room: '216', nextSlot: 'Bu gün, 13:00', availability: 'today', gender: 'female', languages: ['Azərbaycan','İngilis'], insurance: true, city: 'Bakı', hospital: 'Medera Hospital', modes: ['Klinikada','Onlayn'], price: 60 },
  { id: '9', name: 'Dr. Tural İsmayılov', specialty: 'LOR', searchTerms:'qulaq burun boğaz angina eşitmə sinusit', experience: 7, rating: 4.7, reviews: 65, room: '109', nextSlot: 'Sabah, 12:00', availability: 'tomorrow', gender: 'male', languages: ['Azərbaycan','Rus'], insurance: false, city: 'Sumqayıt', hospital: 'Şəhər Klinikası', modes: ['Klinikada'], price: 45 },
  { id: '10', name: 'Dr. Ülkər Səfərova', specialty: 'Ailə həkimi', searchTerms:'ümumi müayinə terapevt ailə həkimi soyuqdəymə halsızlıq yönləndirmə', experience: 16, rating: 4.9, reviews: 184, room: '101', nextSlot: 'Bu gün, 12:30', availability: 'today', gender: 'female', languages: ['Azərbaycan','Rus','İngilis'], insurance: true, city: 'Bakı', hospital: 'Mərkəzi Klinika', modes: ['Klinikada','Onlayn'], price: 40 },
];

export const appointments = [
  { id: 'a1', doctor: 'Dr. Aysel Məmmədova', specialty: 'Kardioloq', date: '24 noyabr', time: '14:30', queue: 12, currentQueue: 8, status: 'scheduled' },
  { id: 'a2', doctor: 'Dr. Elvin Əliyev', specialty: 'Nevroloq', date: '18 noyabr', time: '10:00', queue: 5, currentQueue: 5, status: 'completed' },
];

export const todayPatients = [
  { id: 'p1', name: 'Kamran Quliyev', time: '09:00', queue: 1, complaint: 'Sinə nahiyəsində ağrı', status: 'completed' },
  { id: 'p2', name: 'Leyla Hüseynova', time: '09:30', queue: 2, complaint: 'Ürək döyüntüsünün artması', status: 'in_progress' },
  { id: 'p3', name: 'Murad İsmayılov', time: '10:00', queue: 3, complaint: 'Nəfəs darlığı', status: 'scheduled' },
];

export const pendingDoctors = [
  { id: 'd1', name: 'Dr. Səbinə Rzayeva', specialty: 'Dermatoloq', license: 'AZ-MD-48291', date: 'Bu gün' },
  { id: 'd2', name: 'Dr. Orxan Abbasov', specialty: 'Travmatoloq', license: 'AZ-MD-51703', date: 'Dünən' },
];
