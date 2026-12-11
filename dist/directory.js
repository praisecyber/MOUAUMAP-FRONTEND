'use strict';

const centre = [5.4807, 7.5457];
const university = 'https://mouau.edu.ng';
const library = university + '/university-library/';
const academics = 'https://lms.mouau.edu.ng/course/index.php';
const research = university + '/wp-content/uploads/2026/03/MOUAU-RESEARCH-POLICY-AND-PLAN.pdf#page=9';
const venues = 'https://ccss.mouau.edu.ng/event-calendar/';
const campusGuide = 'https://goedu.ng/institutions/universities/federal/abia/michael-okpara-university-of-agriculture/location/';
const colleges = [
  ['CAERSE', 'Agricultural Economics, Rural Sociology and Extension'],
  ['CASAP', 'Animal Science and Animal Production'],
  ['CAFST', 'Applied Food Sciences and Tourism'],
  ['CCSS', 'Crop and Soil Sciences'],
  ['COED', 'Education'],
  ['CEET', 'Engineering and Engineering Technology'],
  ['COLMAS', 'Management Sciences'],
  ['COLNAS', 'Natural and Applied Sciences'],
  ['CNREM', 'Natural Resources and Environmental Management'],
  ['COLPAS', 'Physical and Applied Sciences'],
  ['CVM', 'Veterinary Medicine']
];
function entry(name, category, icon, source, alias = '') {
  return { name, category, icon, source, alias,
    info: 'This directory entry has no confirmed map pin. Search Google Maps by name for location results.' };
}

// A place with a real, verified map coordinate (from on-the-ground map data),
// shown with an exact pin instead of the generic "search by name" note.
function pinned(name, category, icon, point, info, source, alias = '') {
  return { name, category, icon, point, info, source, alias };
}

const places = [
  { name: 'Umudike Main Campus', category: 'Campus', icon: 'M', point: centre,
    info: 'General campus location along the Umuahia–Ikot Ekpene Road.', source: campusGuide },
  entry('Main University Gate', 'Campus', 'G', campusGuide, 'main entrance'),
  entry('Gate Six', 'Campus', 'G', university + '/gallery/', 'Gate 6'),
  entry('Senate Building', 'Campus', 'S', campusGuide),
  ...colleges.map(([code, name]) => entry('College of ' + name, 'Academics', 'A', academics, code)),
  entry('Postgraduate School', 'Academics', 'A', research, 'PG School'),
  entry('School of General Studies', 'Academics', 'A', research, 'SGS'),
  entry('Continuing Education Centre', 'Academics', 'A', 'https://colpas.mouau.edu.ng/continuing-education-centre/', 'CEC'),
  pinned('University Library', 'Libraries', 'L', [5.4779583, 7.5434676],
    'University library and information services.', 'https://www.google.com/maps?cid=11231928398415225153'),
  ...colleges.map(([code, name]) => entry(code + ' Library', 'Libraries', 'L', library, name)),
  pinned('IBB Hostel', 'Hostels', 'H', [5.4807944, 7.5421500],
    'Student hostel on the campus grounds.', 'https://www.google.com/maps?cid=16978653899441493617'),
  ...['Old Male Hostel', 'Old Female Hostel', 'NDDC Hostel', 'Goodluck Ebele Jonathan Hostel'].map(name =>
    entry(name, 'Hostels', 'H', 'https://repository.mouau.edu.ng/works/solid-waste-management-in-university-hostels-in-nigeria-case-study-mouau-7-2')),
  ...['Anyim Pius Anyim Auditorium', 'University Pavilion', 'ICAN Lecture Theatre'].map(name => entry(name, 'Venues', 'V', venues)),
  entry('Student Affairs', 'Services', 'S', university + '/student-affairs/'),
  entry('Registry', 'Services', 'S', university + '/contact-us-registry/'),
  entry('Academic Affairs Unit', 'Services', 'S', 'https://caerse.mouau.edu.ng/academic-affairs-unit/'),
  entry('Bursary', 'Services', 'S', university + '/contact-us-bursary/'),
  entry('Directorate of ICT', 'Services', 'S', university + '/directorate-of-ict/', 'ICT Centre DICT'),
  entry('Physical Planning Unit', 'Services', 'S', 'https://casap.mouau.edu.ng/physical-planning-unit/'),
  pinned('Mouau Microfinance Bank', 'Services', '$', [5.4787784, 7.5422622],
    'On-campus bank with ATM, walk-in and drive-through service.', 'https://www.google.com/maps?cid=15577811705879212129', 'MOUAU MFB'),
  pinned('Ecobank – Michael Okpara University Branch', 'Services', '$', [5.4807421, 7.5451022],
    'Bank branch with ATM, close to the main gate.', 'https://www.google.com/maps?cid=6230916738544021979', 'Ecobank'),
  pinned('Union Bank', 'Services', '$', [5.4839581, 7.5418404],
    'Bank branch with ATM and drive-through.', 'https://www.google.com/maps?cid=7294411519975721654'),
  entry('University Health Services', 'Health', '+', university + '/health-services/', 'campus clinic medical centre'),
  entry('Veterinary Teaching Hospital', 'Health', '+', research),
  entry('UniPod Innovation Hub', 'Research & Innovation', 'U',
    university + '/wp-content/uploads/2025/05/MOUAU-News-Vol-1.-No-14.pdf#page=3', 'UNDP'),
  entry('Teaching and Research Farms', 'Research & Innovation', 'R', 'https://ccss.mouau.edu.ng/research-training-unit/'),
  ...['MOUAU Extension Centre', 'Centre for Molecular Biosciences and Biotechnology',
    'Centre of Excellence in Root Crops Research and Development', 'Centre for Entrepreneurship Development',
    'Centre for Gender and Child Development'].map(name => entry(name, 'Research & Innovation', 'R', research)),
  pinned('Anglican Chapel of the Holy Spirit (ANCOHOS)', 'Surrounding Community', 'C', [5.4769589, 7.5400848],
    'Anglican chapel on the MOUAU campus, open for daily worship.', 'https://www.google.com/maps?cid=15983698307111383877', 'ANCOHOS'),
  pinned('DLCF MOUAU', 'Surrounding Community', 'C', [5.4823878, 7.5414973],
    'Deeper Life campus fellowship, meets in D-Block Room 215.', 'https://www.google.com/maps?cid=4330736947271786702'),
  pinned('Chapel of Power Anglican Church', 'Surrounding Community', 'C', [5.4800614, 7.5436801],
    'Anglican church serving the Umudike community.', 'https://www.google.com/maps?cid=13917730703805956194'),
  pinned('National Root Crops Research Institute – Library', 'Surrounding Community', 'R', [5.4760956, 7.5477259],
    'Research library at NRCRI Umudike, next to the campus.', 'https://www.google.com/maps?cid=8103383066745169550', 'NRCRI Library'),
  pinned('National Root Crops Research Institute', 'Surrounding Community', 'R', [5.4833993, 7.5408132],
    'Federal agricultural research institute neighbouring the university.', 'https://www.google.com/maps?cid=429336429046603518', 'NRCRI')
];

window.MOUAU_PLACES = places;
