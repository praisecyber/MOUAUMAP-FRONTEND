import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { FiArrowRight, FiArrowUpRight, FiBell, FiCheckCircle, FiCompass, FiDownload, FiGift, FiHome, FiLogOut, FiMapPin, FiMessageCircle, FiNavigation, FiPlusSquare, FiSearch, FiSend, FiShare2, FiUser, FiWifiOff, FiX } from 'react-icons/fi';
import { FaAndroid, FaApple, FaWindows } from 'react-icons/fa';
import {
  askCampusAssistant,
  createEmailAccount,
  enablePushNotifications,
  isFirebaseConfigured,
  logAppEvent,
  signInWithEmail,
  signInWithGoogle,
  signOut,
  subscribeToAuth,
  unregisterPushNotifications,
  watchNativePushTokenRefresh
} from './firebase.js';
import {
  MdBusiness,
  MdCategory,
  MdDirectionsWalk,
  MdEvent,
  MdGroups,
  MdHotel,
  MdKeyboardArrowDown,
  MdLocalLibrary,
  MdLocationOn,
  MdMedicalServices,
  MdMenu,
  MdClose,
  MdPrint,
  MdSchool,
  MdScience,
  MdSearch
} from 'react-icons/md';

const centre = [5.4807, 7.5457];

/* ------------------------------------------------------------------ */
/*  Landing page (UNIPOD MOUAU inspired)                               */
/* ------------------------------------------------------------------ */

const pathways = [
  {
    title: 'Search the directory',
    body: 'Look up any building, office or service by name and jump straight to it on the map.',
    cta: 'Explore the directory',
    action: 'search'
  },
  {
    title: 'Walk with directions',
    body: 'Get clear turn-by-turn walking guidance from where you stand to any pinned spot.',
    cta: 'Start walking',
    action: 'walk'
  },
  {
    title: 'Browse by category',
    body: 'Filter academics, hostels, health, venues and services to see the campus at a glance.',
    cta: 'View categories',
    action: 'categories'
  },
  {
    title: 'Print the campus poster',
    body: 'Save or print a clean, labelled campus map for orientation, notice boards and events.',
    cta: 'Open the poster',
    action: 'poster'
  }
];

const pathwayIcons = {
  search: MdSearch,
  walk: MdDirectionsWalk,
  categories: MdCategory,
  poster: MdPrint
};

const buttonBase = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
const buttonPrimary = buttonBase + ' bg-[#1a8f3c] text-white shadow-sm hover:bg-[#12331e] focus-visible:outline-[#1a8f3c]';
const buttonDarkPrimary = buttonBase + ' bg-[#76c986] text-[#102416] shadow-[0_12px_30px_rgba(54,145,77,.22)] hover:bg-[#8ad596] focus-visible:outline-[#a2e8ad]';
const buttonDarkSecondary = buttonBase + ' border border-white/25 bg-white/[.04] text-white hover:bg-white/10 focus-visible:outline-white';
const buttonText = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-2 py-2 text-sm font-bold text-[#1a8f3c] transition-colors hover:text-[#12331e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a8f3c]';

const campusAreas = [
  { label: 'Campus Access & Core Landmarks', icon: MdLocationOn },
  { label: 'Academic Units', icon: MdSchool },
  { label: 'Library System', icon: MdLocalLibrary },
  { label: 'Student Accommodation', icon: MdHotel },
  { label: 'Shared Event & Lecture Spaces', icon: MdEvent },
  { label: 'Administrative & Operational Services', icon: MdBusiness },
  { label: 'Health & Clinical Support', icon: MdMedicalServices },
  { label: 'Research & Innovation Facilities', icon: MdScience },
  { label: 'Surrounding Community', icon: MdGroups }
];

const audiences = [
  {
    title: 'Make getting to class easier',
    body: 'Find lecture halls, hostels, the library and everyday services from one campus map.',
    action: 'search',
    cta: 'Find campus places',
    icon: MdSchool,
    image: 'https://mouau.edu.ng/wp-content/uploads/2020/05/IBB-Hostel-1.jpg',
    imageAlt: 'IBB Hostel on the MOUAU campus'
  },
  {
    title: 'Move between campus units',
    body: 'Quickly locate offices, colleges, meeting venues and key services across MOUAU.',
    action: 'search',
    cta: 'Find offices & services',
    icon: MdBusiness,
    image: 'https://mouau.edu.ng/wp-content/uploads/2020/05/MOUAUWA-Event-Center-1.jpg',
    imageAlt: 'MOUAU Event Centre'
  },
  {
    title: 'Arrive and get around with confidence',
    body: 'Locate the main entrance and your destination, then find your way between them.',
    action: 'search',
    cta: 'Plan your visit',
    icon: MdLocationOn,
    image: 'https://mouau.edu.ng/wp-content/uploads/2020/05/MOUAU-ROAD-TO-GATE-SIX.jpg',
    imageAlt: 'Main entrance to MOUAU'
  },
  {
    title: 'Discover spaces for collaboration',
    body: 'Explore MOUAU research centres, farms and innovation facilities.',
    action: 'categories',
    cta: 'Explore campus facilities',
    icon: MdScience,
    image: 'https://fmino.gov.ng/wp-content/uploads/2026/07/IMG-20260707-WA0085.jpg',
    imageAlt: 'MOUAU Manu-Tech UniPod'
  }
];

const gallery = [
  {
    name: 'Main University Gate',
    tag: 'Campus landmark',
    body: 'The main entrance on the Umuahia–Ikot Ekpene Road — the natural place to start your visit.',
    img: 'https://mouau.edu.ng/wp-content/uploads/2020/05/MOUAU-ROAD-TO-GATE-SIX.jpg'
  },
  {
    name: 'University Library',
    tag: 'Library system',
    body: 'The main library and information services hub, with college reading rooms nearby.',
    img: 'https://mouau.edu.ng/wp-content/uploads/2020/05/MOUAU-Library-1.jpg'
  },
  {
    name: 'MOUAUWA Event Centre',
    tag: 'Events & lectures',
    body: 'A venue used for university events, conferences and organised campus gatherings.',
    img: 'https://mouau.edu.ng/wp-content/uploads/2020/05/MOUAUWA-Event-Center-1.jpg'
  },
  {
    name: 'MOUAU Poultry Farm',
    tag: 'Research & innovation',
    body: 'One of the university farms where practical agriculture training and research take place.',
    img: 'https://mouau.edu.ng/wp-content/uploads/2020/05/Poultry-Farm.jpg'
  },
  {
    name: 'IBB Hostel',
    tag: 'Student accommodation',
    body: 'A student residence on the campus grounds, a short walk from lecture halls and the library.',
    img: 'https://mouau.edu.ng/wp-content/uploads/2020/05/IBB-Hostel-1.jpg'
  },
  {
    name: 'Goodluck Ebele Transformation Hostel',
    tag: 'Student accommodation',
    body: 'One of MOUAU’s student residential facilities for campus life and accommodation.',
    img: 'https://mouau.edu.ng/wp-content/uploads/2020/05/goodluck-ebele-transformation-hostel-1.jpg'
  },
  {
    name: 'NDDC Hostel',
    tag: 'Student accommodation',
    body: 'A university hostel providing residential accommodation for MOUAU students.',
    img: 'https://mouau.edu.ng/wp-content/uploads/2020/05/NDDC-Hostel.jpg'
  },
  {
    name: 'CEET Car Wash Bay',
    tag: 'College of Engineering',
    body: 'A real College of Engineering and Engineering Technology facility built by MOUAU engineering students.',
    img: 'https://mouau.edu.ng/wp-content/uploads/2021/10/ceet-car-wash.jpg'
  },
  {
    name: 'MOUAU Manu-Tech UniPod',
    tag: 'Innovation & manufacturing',
    body: 'MOUAU’s manufacturing technology innovation hub, with prototyping and advanced manufacturing facilities.',
    img: 'https://fmino.gov.ng/wp-content/uploads/2026/07/IMG-20260707-WA0085.jpg'
  },
];

function LandingPage({ onExplore, onDownloads, onAction, onAccount, user }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div id="top" className="min-h-screen overflow-x-clip bg-[#f5f7f2] text-[#162018] font-['DM_Sans'] antialiased">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#12331e]/90 text-white shadow-[0_8px_24px_rgba(0,0,0,.12)] backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-10">
          <nav aria-label="Main navigation" className="flex min-h-[76px] items-center justify-between gap-3 sm:gap-6">
            <a href="#top" className="flex min-w-0 items-center gap-2.5 rounded-xl text-white no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a2e8ad] sm:gap-3">
              <span className="grid h-10 w-10 flex-none place-items-center rounded-xl border border-white/15 bg-white p-1.5 shadow-lg sm:h-11 sm:w-11">
                <img src="logos/crest.png" alt="" width="40" height="40" className="h-full w-full object-contain" />
              </span>
              <span className="min-w-0">
                <strong className="block truncate font-['Manrope'] text-[.9rem] sm:text-[1.02rem]">MOUAU Campus Map</strong>
                <small className="hidden truncate text-[.72rem] text-[#c8dacd] sm:block">Michael Okpara University of Agriculture</small>
              </span>
            </a>

            <div className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[.05] p-1 lg:flex">
              <a href="#pathways" className="rounded-full px-4 py-2 text-sm font-bold text-[#d7e4da] transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a2e8ad]">Explore</a>
              <a href="#places" className="rounded-full px-4 py-2 text-sm font-bold text-[#d7e4da] transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a2e8ad]">Places</a>
              <a href="#install" className="rounded-full px-4 py-2 text-sm font-bold text-[#d7e4da] transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a2e8ad]">Install</a>
              <button type="button" onClick={onDownloads} className="rounded-full px-4 py-2 text-sm font-bold text-[#d7e4da] transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a2e8ad]">Downloads</button>
            </div>

            <div className="flex flex-none items-center gap-2">
              <button type="button" onClick={onAccount}
                className="inline-flex min-h-11 max-w-[150px] items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[.05] px-3 text-[.8rem] font-bold text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a2e8ad]">
                <FiUser aria-hidden="true" size={16} />
                <span className="max-w-[100px] truncate">{user?.displayName || user?.email || 'Sign in'}</span>
              </button>
              <button onClick={onExplore}
                className={buttonDarkPrimary + ' min-h-11 gap-1.5 px-3 text-[.8rem] sm:gap-2 sm:px-4'}>
                <span className="sm:hidden">Map</span>
                <span className="hidden sm:inline">Open map</span>
                <FiArrowUpRight aria-hidden="true" size={16} />
              </button>
              <button type="button" aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen} aria-controls="mobile-navigation"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/[.05] text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a2e8ad] lg:hidden">
                {mobileMenuOpen ? <MdClose aria-hidden="true" size={22} /> : <MdMenu aria-hidden="true" size={22} />}
              </button>
            </div>
          </nav>

          {mobileMenuOpen && (
            <nav id="mobile-navigation" aria-label="Mobile navigation" className="grid gap-1 border-t border-white/10 pb-3 pt-2 lg:hidden">
              <a href="#pathways" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-4 py-3 text-sm font-bold text-[#e2eee5] transition hover:bg-white/10">Explore pathways</a>
              <a href="#places" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-4 py-3 text-sm font-bold text-[#e2eee5] transition hover:bg-white/10">Campus places</a>
              <a href="#install" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-4 py-3 text-sm font-bold text-[#e2eee5] transition hover:bg-white/10">Install the app</a>
              <button type="button" onClick={() => { setMobileMenuOpen(false); onDownloads(); }} className="rounded-xl px-4 py-3 text-left text-sm font-bold text-[#e2eee5] transition hover:bg-white/10">Download apps</button>
            </nav>
          )}
        </div>
      </header>

      <section className="relative overflow-hidden bg-[#12331e] text-white">
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#2f8a4a]/20 blur-3xl" />
        <div className="absolute -right-52 -top-52 h-[500px] w-[500px] rounded-full border-[90px] border-[#86d69a]/10" />
        <div className="relative max-w-6xl mx-auto px-5 sm:px-10">
          <div className="grid min-h-[600px] items-center gap-10 pb-14 pt-8 sm:min-h-[650px] sm:gap-12 sm:pb-16 sm:pt-10 md:grid-cols-[1.08fr_.92fr] md:pb-20 md:pt-6">
            <div className="relative z-10">
              <h1 className="m-0 max-w-[680px] font-['Manrope'] text-[clamp(2.7rem,9.5vw,6.25rem)] font-extrabold leading-[.92] tracking-[-.07em]">
                Find your way.<br />
                <span className="text-[#86d69a]">Own the campus.</span>
              </h1>
              <p className="mt-7 max-w-[590px] text-[1.05rem] leading-7 text-[#d7e4da]">
                Search every academic unit, hostel, service and landmark — then get clear walking directions wherever you need to go.
              </p>
              <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
                <button onClick={onDownloads}
                  className={buttonDarkPrimary + ' w-full sm:w-auto'}>
                  <FiDownload aria-hidden="true" size={22} />
                  Download for Android
                </button>
                <button onClick={onExplore}
                  className={buttonDarkSecondary + ' w-full sm:w-auto'}>
                  Explore web map <FiArrowUpRight aria-hidden="true" size={18} />
                </button>
              </div>
              <div className="mt-9 grid max-w-[520px] grid-cols-3 divide-x divide-white/15 border-t border-white/10 pt-5">
                <div><strong className="block font-['Manrope'] text-2xl text-white">60+</strong><small className="text-[#bcd1c1]">Campus places</small></div>
                <div className="pl-5"><strong className="block font-['Manrope'] text-2xl text-white">1 tap</strong><small className="text-[#bcd1c1]">Walking routes</small></div>
                <div className="pl-5"><strong className="block font-['Manrope'] text-2xl text-white">Free</strong><small className="text-[#bcd1c1]">Always</small></div>
              </div>
            </div>

            <div className="relative mx-auto h-[560px] w-full max-w-[470px]">
              <div className="absolute left-1/2 top-8 h-[500px] w-[min(282px,76vw)] -translate-x-1/2 rotate-[3deg] rounded-[40px] border-[8px] border-[#eaf0eb] bg-[#f5f7f2] p-[3px] shadow-[0_35px_80px_rgba(0,0,0,.38)] sm:top-6 sm:h-[510px] sm:w-[290px] sm:rotate-[4deg]">
                <div className="relative h-full overflow-hidden rounded-[30px] bg-[#f5f7f2]">
                  <div aria-hidden="true" className="absolute left-1/2 top-2 z-20 h-[19px] w-[76px] -translate-x-1/2 rounded-full bg-[#e6ece7]" />
                  <div className="flex h-full flex-col">
                    <div className="px-3 pt-3">
                      <div className="mb-3 flex items-center justify-between px-1 text-[8px] font-bold text-[#26342a]">
                        <span>9:41</span>
                        <span aria-hidden="true" className="flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-[#26342a]" />
                          <span className="h-[7px] w-3 rounded-sm border border-[#26342a]" />
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <img src="logos/crest.png" alt="" className="h-9 w-9 rounded-xl border border-[#e8eee8] bg-white p-1.5 shadow-sm" />
                        <div className="min-w-0">
                          <p className="m-0 text-[8px] font-extrabold tracking-[.08em] text-[#1a8f3c]">CAMPUS DIRECTORY</p>
                          <p className="m-0 text-[15px] font-extrabold leading-tight tracking-[-.03em] text-[#162018]">Explore MOUAU</p>
                        </div>
                        <span aria-hidden="true" className="ml-auto grid h-8 w-8 flex-none place-items-center rounded-full bg-white text-[#1a8f3c] shadow-sm">
                          <MdMenu size={18} />
                        </span>
                      </div>
                      <div className="mt-3 rounded-[14px] border border-[#edf1ed] bg-white px-3 py-2.5 shadow-[0_5px_14px_rgba(20,50,27,.08)]">
                        <div className="flex items-center gap-2">
                          <FiSearch aria-hidden="true" size={14} className="text-[#1a8f3c]" />
                          <div>
                            <p className="m-0 text-[8px] text-[#809085]">Find a campus place</p>
                            <p className="m-0 mt-0.5 text-[10px] font-extrabold text-[#162018]">University Library</p>
                          </div>
                          <FiArrowRight aria-hidden="true" size={13} className="ml-auto text-[#8b9b8e]" />
                        </div>
                      </div>
                      <div className="mt-2 flex gap-1.5 overflow-hidden">
                        {['Academics', 'Hostels', 'Libraries', 'Services'].map((item, index) => (
                          <span key={item} className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-[8px] font-bold ${index === 0 ? 'bg-[#286d3d] text-white' : 'border border-[#e8eee8] bg-white text-[#5d6a60]'}`}>
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="relative mt-2 min-h-0 flex-1 overflow-hidden bg-[#e4ebdf]">
                      <svg aria-hidden="true" viewBox="0 0 280 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
                        <rect width="280" height="300" fill="#e5ecdf" />
                        <path d="M-20 66 302 221M46-20l-24 340M201-20l-50 340M-20 262 300 44" fill="none" stroke="#cad8c4" strokeWidth="19" />
                        <path d="M-20 66 302 221M46-20l-24 340M201-20l-50 340M-20 262 300 44" fill="none" stroke="#fafbf5" strokeWidth="13" />
                        <path d="M-20 155 300 130M114-10l20 320" fill="none" stroke="#d4dfce" strokeWidth="9" />
                        <path d="M-20 155 300 130M114-10l20 320" fill="none" stroke="#fffdf7" strokeWidth="5" />
                        <path d="M18 18h42v27H18zM162 26h44v30h-44zM220 174h44v31h-44zM32 210h52v35H32z" fill="#c6d9bb" opacity=".8" />
                        <path d="M174 87h30v18h-30zM69 94h29v20H69zM206 239h34v23h-34z" fill="#d2dfc9" />
                      </svg>
                      <div className="absolute left-3 top-3 rounded-lg bg-white/95 px-2 py-1 text-[7px] font-bold text-[#55665a] shadow-sm">Umudike Campus</div>
                      <span aria-hidden="true" className="absolute left-[25%] top-[31%] grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-[#1a8f3c] text-white shadow-[0_3px_10px_rgba(0,0,0,.25)]">
                        <MdLocationOn size={18} />
                      </span>
                      <span aria-hidden="true" className="absolute left-[62%] top-[48%] grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-[#1a8f3c] text-white shadow-md">
                        <MdLocationOn size={15} />
                      </span>
                      <span aria-hidden="true" className="absolute left-[37%] top-[70%] grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-[#1a8f3c] text-white shadow-md">
                        <MdLocationOn size={15} />
                      </span>
                      <div className="absolute right-2 top-3 grid gap-1.5">
                        <span className="grid h-7 w-7 place-items-center rounded-lg bg-white text-[#526258] shadow-md"><FiPlusSquare size={14} /></span>
                        <span className="grid h-7 w-7 place-items-center rounded-lg bg-white text-[#1a8f3c] shadow-md"><FiNavigation size={14} /></span>
                      </div>
                      <div className="absolute bottom-2 left-2 right-2 rounded-xl border border-white/80 bg-white/95 p-2.5 shadow-[0_5px_18px_rgba(20,50,27,.18)]">
                        <p className="m-0 text-[8px] font-semibold text-[#78877b]">Nearest place</p>
                        <div className="mt-0.5 flex items-center justify-between gap-1">
                          <p className="m-0 text-[10px] font-extrabold text-[#162018]">University Library</p>
                          <span className="rounded-full bg-[#eaf6ed] px-1.5 py-0.5 text-[7px] font-bold text-[#1a8f3c]">Open map</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex h-5 items-center justify-center bg-[#f5f7f2]">
                      <span aria-hidden="true" className="h-1 w-16 rounded-full bg-[#26342a]/70" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute bottom-8 right-0 rounded-2xl border border-white/10 bg-white px-4 py-3 text-[#162018] shadow-xl sm:right-[-8px]">
                <p className="m-0 text-[10px] font-bold text-[#728077]">Nearest place</p>
                <p className="m-0 mt-1 text-sm font-extrabold">University Library</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pathways */}
      <section id="pathways" className="max-w-6xl mx-auto px-6 sm:px-10 py-20 sm:py-28">
        <p className="m-0 mb-3 text-[#1a8f3c] text-[.7rem] font-extrabold tracking-[.16em] uppercase">
          Start here
        </p>
        <h2 className="m-0 font-['Manrope'] font-extrabold tracking-[-0.03em] text-[clamp(1.9rem,4vw,2.8rem)] leading-tight">
          Pick a <em className="italic font-light text-[#1a8f3c]">pathway.</em>
        </h2>
        <p className="mt-4 max-w-2xl text-[#68786d] text-[.95rem] leading-relaxed">
          Choose what you want to do. Each option opens the map with the right tools already in place.
        </p>

        <div className="mt-12 grid sm:grid-cols-2 gap-5">
          {pathways.map((p, index) => {
            const Icon = pathwayIcons[p.action];
            return (
              <article key={p.title}
                className="group relative overflow-hidden rounded-[1.35rem] border border-[#e0e9e2] bg-white p-7 transition-all hover:-translate-y-1.5 hover:shadow-[0_20px_55px_rgba(28,79,43,.12)] hover:border-[#a9d8b4]">
                <span aria-hidden="true" className="absolute right-5 top-2 font-['Manrope'] text-[5.5rem] font-extrabold leading-none tracking-[-.08em] text-[#edf4ef] transition group-hover:text-[#dfeee3]">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span aria-hidden="true" className="relative mb-5 grid h-12 w-12 place-items-center rounded-2xl border border-[#d9eedf] bg-gradient-to-br from-[#f3fbf5] to-[#e3f3e7] text-[#16843a] shadow-sm">
                  <Icon size={24} />
                </span>
                <h3 className="relative m-0 font-['Manrope'] text-[1.25rem] font-bold text-[#111111]">{p.title}</h3>
                <p className="mt-2 mb-5 text-[#68786d] text-[.92rem] leading-relaxed">{p.body}</p>
                <button onClick={() => onAction(p.action)}
                  className={buttonText + ' hover:gap-2.5'}>
                  {p.cta} <FiArrowRight aria-hidden="true" size={16} />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Campus */}
      <section className="bg-white border-y border-[#e0e9e2]">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 py-20 sm:py-28">
          <p className="m-0 mb-3 text-[#1a8f3c] text-[.7rem] font-extrabold tracking-[.16em] uppercase">
            What is on the map
          </p>
          <h2 className="m-0 font-['Manrope'] font-extrabold tracking-[-0.03em] text-[clamp(1.9rem,4vw,2.8rem)] leading-tight">
            A campus built for <em className="italic font-light text-[#1a8f3c]">discovery.</em>
          </h2>
          <p className="mt-4 max-w-2xl text-[#68786d] text-[.95rem] leading-relaxed">
            From lecture halls and libraries to hostels, banks, clinics and research farms — the directory covers
            the places that matter across Umudike. Confirm locations and access before you set out.
          </p>

          <ul className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-3 list-none p-0">
            {campusAreas.map(({ label, icon: Icon }) => (
              <li key={label}
                className="flex items-center gap-3 rounded-xl border border-[#eaf6ed] bg-[#f8faf8] px-4 py-3.5 text-[#111111] font-semibold text-[.88rem]">
                <span aria-hidden="true" className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-[#e4f3e8] text-[#16843a]">
                  <Icon size={22} />
                </span>
                {label}
              </li>
            ))}
          </ul>

          <div className="mt-10">
            <button onClick={onExplore}
              className={buttonPrimary}>
              Explore the map <FiArrowRight aria-hidden="true" size={17} />
            </button>
          </div>
        </div>
      </section>

      {/* Places gallery */}
      <section id="places" className="bg-[#f3f6f3]">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 py-20 sm:py-28">
          <p className="m-0 mb-3 text-[#1a8f3c] text-[.7rem] font-extrabold tracking-[.16em] uppercase">
            Places on campus
          </p>
          <h2 className="m-0 font-['Manrope'] font-extrabold tracking-[-0.03em] text-[clamp(1.9rem,4vw,2.8rem)] leading-tight">
            See where you are <em className="italic font-light text-[#1a8f3c]">going.</em>
          </h2>
          <p className="mt-4 max-w-2xl text-[#68786d] text-[.95rem] leading-relaxed">
            A glimpse of some of the landmarks you will find pinned on the map. Tap any card to open the full directory.
          </p>
          <p className="mt-3 text-xs text-[#7a887e]">
            Photographs sourced from the <a href="https://mouau.edu.ng" target="_blank" rel="noreferrer" className="font-bold text-[#1a8f3c] underline underline-offset-2">official MOUAU website</a> and the <a href="https://fmino.gov.ng/abia-makes-history-as-nigerias-first-manu-tech-unipod-opens/" target="_blank" rel="noreferrer" className="font-bold text-[#1a8f3c] underline underline-offset-2">Federal Ministry of Information’s UniPod launch report</a>.
          </p>

          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {gallery.map(item => (
              <figure key={item.name}
                className="group m-0 overflow-hidden rounded-2xl border border-[#e0e9e2] bg-white transition-all hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(0,0,0,.12)]">
                <div className="overflow-hidden">
                  <img src={item.img} alt={item.name} loading="lazy" width="640" height="480"
                    className="block w-full aspect-[4/3] object-cover transition-transform duration-500 group-hover:scale-[1.06]" />
                </div>
                <figcaption className="p-6">
                  <p className="m-0 mb-2 text-[#1a8f3c] text-[.68rem] font-extrabold tracking-[.12em] uppercase">{item.tag}</p>
                  <h3 className="m-0 font-['Manrope'] text-[1.15rem] font-bold text-[#111111]">{item.name}</h3>
                  <p className="mt-2 mb-5 text-[#68786d] text-[.9rem] leading-relaxed">{item.body}</p>
                  <button onClick={onExplore}
                    className={buttonText + ' hover:gap-2.5'}>
                    Find on the map <FiArrowRight aria-hidden="true" size={16} />
                  </button>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Install the app */}
      <section id="install" className="border-t border-[#e0e9e2] bg-[#f3f6f3]">
        <div className="max-w-6xl mx-auto px-5 sm:px-10 py-16 sm:py-24">
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-[#12331e] shadow-[0_28px_80px_rgba(18,51,30,.18)]">
            <div aria-hidden="true" className="absolute -right-32 -top-44 h-96 w-96 rounded-full border-[64px] border-[#86d69a]/10" />
            <div aria-hidden="true" className="absolute -bottom-48 left-1/4 h-80 w-80 rounded-full bg-[#2f8a4a]/20 blur-3xl" />

            <div className="relative grid gap-7 p-5 sm:p-8 lg:grid-cols-[.95fr_1.05fr] lg:gap-10 lg:p-10">
              <div className="flex flex-col justify-center p-2 sm:p-4">
                <h2 className="m-0 max-w-lg font-['Manrope'] text-[clamp(2rem,4.2vw,3.35rem)] font-extrabold leading-[1.08] tracking-[-0.04em] text-white">
                  Your campus. <em className="font-light text-[#91dda0]">In your pocket.</em>
                </h2>
                <p className="mt-5 max-w-lg text-[.98rem] leading-relaxed text-[#d7e4da]">
                  Add MOUAU Campus Map to your home screen for quick directions and campus details, even when your connection drops.
                </p>

                <ul className="mt-7 grid list-none grid-cols-1 gap-2.5 p-0 sm:grid-cols-2">
                  {[
                    { icon: FiWifiOff, label: 'Works offline once installed' },
                    { icon: FiNavigation, label: 'Step-by-step walking directions' },
                    { icon: FiMapPin, label: '60+ campus places' },
                    { icon: FiGift, label: 'Free, no account needed' }
                  ].map(({ icon: Icon, label }) => (
                    <li key={label} className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[.05] px-3 py-3 text-[.82rem] font-semibold text-white">
                      <span aria-hidden="true" className="grid h-7 w-7 flex-none place-items-center rounded-lg bg-[#76c986] text-[#102416]">
                        <Icon size={16} strokeWidth={2.2} />
                      </span>
                      {label}
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-col gap-3 xl:flex-row">
                  <button onClick={onDownloads}
                    className={buttonDarkPrimary + ' w-full xl:w-auto xl:flex-none xl:whitespace-nowrap'}>
                    <FiDownload aria-hidden="true" size={19} />
                    Download for Android
                  </button>
                  <button onClick={onExplore}
                    className={buttonDarkSecondary + ' w-full xl:w-auto xl:flex-none xl:whitespace-nowrap'}>
                    Open the web map <FiArrowRight aria-hidden="true" size={17} />
                  </button>
                </div>
              </div>

              <div className="grid content-center gap-3">
                <div className="mb-1 flex items-center gap-2.5 px-1">
                  <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-lg bg-[#76c986] text-[#102416]">
                    <FiDownload size={16} />
                  </span>
                  <p className="m-0 text-[.7rem] font-extrabold tracking-[.14em] uppercase text-[#a2e8ad]">Install in a few taps</p>
                </div>
                <article className="rounded-2xl border border-white/80 bg-white p-5 shadow-[0_12px_35px_rgba(0,0,0,.1)] transition-shadow hover:shadow-[0_18px_42px_rgba(0,0,0,.16)] sm:p-6">
                  <div className="mb-4 flex items-center gap-3">
                    <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-[14px] bg-[#eaf6ed] text-[#178d43]">
                      <FaAndroid aria-hidden="true" size={27} />
                    </span>
                    <div>
                      <h3 className="m-0 font-['Manrope'] text-[1.05rem] font-extrabold text-[#162018]">Android</h3>
                      <p className="m-0 mt-0.5 text-xs text-[#68786d]">Install from your browser</p>
                    </div>
                  </div>
                  <ol className="m-0 grid list-none gap-3 p-0 text-[.84rem] leading-relaxed text-[#46564a]">
                    <li className="flex items-start gap-3">
                      <span aria-hidden="true" className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-lg bg-[#eaf6ed] text-[#1a8f3c]">
                        <FiDownload size={16} />
                      </span>
                      <span>Download the Android APK from the downloads page, or choose <strong className="text-[#162018]">Install app</strong> from your browser menu.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span aria-hidden="true" className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-lg bg-[#eaf6ed] text-[#1a8f3c]">
                        <FiCheckCircle size={16} />
                      </span>
                      <span>Confirm the install prompt.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span aria-hidden="true" className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-lg bg-[#eaf6ed] text-[#1a8f3c]">
                        <FiHome size={16} />
                      </span>
                      <span>Open MOUAU Map from your home screen.</span>
                    </li>
                  </ol>
                </article>

                <article className="rounded-2xl border border-white/80 bg-white p-5 shadow-[0_12px_35px_rgba(0,0,0,.1)] transition-shadow hover:shadow-[0_18px_42px_rgba(0,0,0,.16)] sm:p-6">
                  <div className="mb-4 flex items-center gap-3">
                    <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-[14px] bg-[#eef1ff] text-[#394b9e]">
                      <FaApple aria-hidden="true" size={27} />
                    </span>
                    <div>
                      <h3 className="m-0 font-['Manrope'] text-[1.05rem] font-extrabold text-[#162018]">iPhone &amp; iPad</h3>
                      <p className="m-0 mt-0.5 text-xs text-[#68786d]">Add it from Safari</p>
                    </div>
                  </div>
                  <ol className="m-0 grid list-none gap-3 p-0 text-[.84rem] leading-relaxed text-[#46564a]">
                    <li className="flex items-start gap-3">
                      <span aria-hidden="true" className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-lg bg-[#eef1ff] text-[#4c5db4]">
                        <FiCompass size={16} />
                      </span>
                      <span>Open this page in <strong className="text-[#162018]">Safari</strong>.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span aria-hidden="true" className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-lg bg-[#eef1ff] text-[#4c5db4]">
                        <FiShare2 size={16} />
                      </span>
                      <span>Tap the <strong className="text-[#162018]">Share</strong> button.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span aria-hidden="true" className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-lg bg-[#eef1ff] text-[#4c5db4]">
                        <FiPlusSquare size={16} />
                      </span>
                      <span>Choose <strong className="text-[#162018]">Add to Home Screen</strong>, then tap Add.</span>
                    </li>
                  </ol>
                </article>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Connect */}
      <section className="max-w-6xl mx-auto px-6 sm:px-10 py-20 sm:py-28">
        <p className="m-0 mb-3 text-[#1a8f3c] text-[.7rem] font-extrabold tracking-[.16em] uppercase">
          Built for the MOUAU community
        </p>
        <h2 className="m-0 font-['Manrope'] font-extrabold tracking-[-0.03em] text-[clamp(1.9rem,4vw,2.8rem)] leading-tight">
          A map for <em className="italic font-light text-[#1a8f3c]">every campus journey.</em>
        </h2>
        <p className="mt-4 max-w-2xl text-[#68786d] text-[.95rem] leading-relaxed">
          Whether you’re studying, working, visiting or collaborating, find the campus places and directions you need — without the guesswork.
        </p>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {audiences.map(a => {
            const AudienceIcon = a.icon;
            return (
              <article key={a.title}
                className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-[#e0e9e2] bg-white shadow-[0_8px_24px_rgba(16,54,30,.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#c5ddca] hover:shadow-[0_18px_44px_rgba(16,54,30,.12)]">
                <div className="relative h-36 overflow-hidden sm:h-40">
                  <img src={a.image} alt={a.imageAlt} loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#092516]/55 via-transparent to-black/5" />
                  <span aria-hidden="true" className="absolute bottom-3 right-4 grid h-11 w-11 place-items-center rounded-xl bg-white/95 text-[#1a8f3c] shadow-lg">
                    <AudienceIcon size={23} />
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <h3 className="m-0 font-['Manrope'] text-[1.2rem] font-extrabold leading-snug text-[#111111]">{a.title}</h3>
                  <p className="mt-2 mb-5 text-[#68786d] text-[.92rem] leading-relaxed">{a.body}</p>
                  <button onClick={() => onAction(a.action)}
                    className={buttonText + ' mt-auto hover:gap-2.5'}>
                    {a.cta} <FiArrowRight aria-hidden="true" size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-[#12331e] text-white">
        <img
          src="https://mouau.edu.ng/wp-content/uploads/2018/08/landing-inner-campustour.jpg"
          alt="" aria-hidden="true" loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-[linear-gradient(145deg,rgba(18,51,30,.92),rgba(10,26,16,.96))]" />
        <div className="relative max-w-4xl mx-auto px-6 sm:px-10 py-24 text-center">
          <h2 className="m-0 font-['Manrope'] font-extrabold tracking-[-0.03em] text-[clamp(1.9rem,4.5vw,3rem)] leading-tight">
            Take MOUAU with you.
          </h2>
          <p className="mt-4 text-[#d7e4da] text-[1rem]">
            Install the app on your phone and find your way around campus — even offline.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
            <button onClick={onDownloads}
              className={buttonDarkPrimary + ' w-full sm:w-auto'}>
              <FiDownload aria-hidden="true" size={20} />
              Download for Android
            </button>
            <button onClick={onExplore}
              className={buttonDarkSecondary + ' w-full sm:w-auto'}>
              Open web map <FiArrowRight aria-hidden="true" size={17} />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#111111] text-[#b3c5b7]">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 py-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <img src="logos/crest.png" alt="" width="36" height="36"
              className="w-9 h-9 object-contain p-1 rounded-lg bg-white" />
            <div>
              <strong className="block text-white font-['Manrope'] text-[.95rem]">MOUAU Campus Map</strong>
              <small className="text-[.74rem]">Michael Okpara University of Agriculture, Umudike</small>
            </div>
          </div>
          <p className="m-0 text-[.78rem]">
            Map data © OpenStreetMap contributors · Walking routes by OSRM
          </p>
        </div>
      </footer>
    </div>
  );
}

function DownloadsPage({ onHome, onExplore }) {
  return (
    <div id="downloads" className="min-h-screen bg-[#f5f7f2] text-[#162018] font-['DM_Sans'] antialiased">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#12331e]/95 text-white shadow-[0_8px_24px_rgba(0,0,0,.12)] backdrop-blur-xl">
        <div className="mx-auto flex min-h-[72px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-10">
          <button type="button" onClick={onHome} className="flex items-center gap-3 rounded-xl text-left text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a2e8ad]">
            <img src="logos/crest.png" alt="" width="40" height="40" className="h-10 w-10 rounded-xl bg-white p-1.5" />
            <span>
              <strong className="block font-['Manrope'] text-[.95rem]">MOUAU Campus Map</strong>
              <span className="hidden text-xs text-[#c8dacd] sm:block">Downloads</span>
            </span>
          </button>
          <button type="button" onClick={onExplore} className={buttonDarkSecondary + ' min-h-10 px-4 py-2'}>
            Open web map <FiArrowUpRight aria-hidden="true" size={16} />
          </button>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-5 py-14 sm:px-10 sm:py-20">
          <p className="mb-3 text-[.7rem] font-extrabold uppercase tracking-[.16em] text-[#1a8f3c]">Official app downloads</p>
          <h1 className="m-0 max-w-3xl font-['Manrope'] text-[clamp(2.2rem,6vw,4rem)] font-extrabold leading-[1.05] tracking-[-.05em]">
            Take MOUAU Map with you.
          </h1>
          <p className="mt-4 max-w-2xl text-[1rem] leading-relaxed text-[#5f6a62]">
            Choose the version for your device. The web map is also available in any modern browser.
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <article className="flex h-full flex-col rounded-[1.5rem] border border-[#dce7de] bg-white p-6 shadow-[0_12px_35px_rgba(16,54,30,.06)] sm:p-8">
              <span aria-hidden="true" className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-[#eaf6ed] text-[#168b3b]">
                <FaAndroid size={30} />
              </span>
              <p className="m-0 text-[.68rem] font-extrabold uppercase tracking-[.14em] text-[#1a8f3c]">Android · version 1.0.0</p>
              <h2 className="mb-0 mt-2 font-['Manrope'] text-2xl font-extrabold">Android app</h2>
              <p className="mt-3 flex-1 text-[.92rem] leading-relaxed text-[#5f6a62]">
                Download the APK to install MOUAU Campus Map on an Android phone or tablet.
              </p>
              <a href="downloads/MOUAU-Campus-Map-1.0.0-debug.apk" download
                className={buttonPrimary + ' mt-5 w-full sm:w-auto'}>
                <FiDownload aria-hidden="true" size={19} /> Download Android APK
              </a>
              <p className="mb-0 mt-4 text-xs leading-relaxed text-[#68786d]">
                After downloading, open the APK and follow Android’s install prompts. Android may ask you to allow installs from this browser.
              </p>
            </article>

            <article className="flex h-full flex-col rounded-[1.5rem] border border-[#dce7de] bg-white p-6 shadow-[0_12px_35px_rgba(16,54,30,.06)] sm:p-8">
              <span aria-hidden="true" className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-[#edf0fb] text-[#344793]">
                <FaWindows size={28} />
              </span>
              <p className="m-0 text-[.68rem] font-extrabold uppercase tracking-[.14em] text-[#1a8f3c]">Windows · version 1.0.0</p>
              <h2 className="mb-0 mt-2 font-['Manrope'] text-2xl font-extrabold">Windows desktop app</h2>
              <p className="mt-3 flex-1 text-[.92rem] leading-relaxed text-[#5f6a62]">
                Install the desktop app on a Windows PC. The setup wizard lets you choose where it is installed.
              </p>
              <a href="downloads/MOUAU-Campus-Map-Setup-1.0.0.exe" download
                className={buttonPrimary + ' mt-5 w-full sm:w-auto'}>
                <FiDownload aria-hidden="true" size={19} /> Download Windows installer
              </a>
              <p className="mb-0 mt-4 text-xs leading-relaxed text-[#68786d]">
                This installer is unsigned, so Windows may show a SmartScreen warning before installation.
              </p>
            </article>
          </div>

          <section className="mt-8 rounded-[1.5rem] border border-[#dce7de] bg-white p-6 sm:p-8">
            <h2 className="m-0 font-['Manrope'] text-xl font-extrabold">Using another device?</h2>
            <p className="mb-5 mt-2 max-w-2xl text-[.9rem] leading-relaxed text-[#5f6a62]">
              Open the web map on iPhone, iPad, Mac, or any device with a modern browser. On iPhone or iPad, use Safari’s Share menu and choose “Add to Home Screen” to install it like an app.
            </p>
            <button type="button" onClick={onExplore} className={buttonPrimary}>
              Open the web map <FiArrowRight aria-hidden="true" size={17} />
            </button>
          </section>
        </section>
      </main>

      <footer className="bg-[#111111] text-[#b3c5b7]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <strong className="font-['Manrope'] text-white">MOUAU Campus Map</strong>
          <button type="button" onClick={onHome} className="self-start text-left font-bold text-[#a2e8ad] hover:text-white sm:self-auto">
            Back to home
          </button>
        </div>
      </footer>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Campus map (Tailwind-styled)                                       */
/* ------------------------------------------------------------------ */

function CampusMap({ onHome, onAccount, onRequestAuth, user }) {
  const initialPlaces = window.MOUAU_PLACES ?? [];
  const [places, setPlaces] = useState(initialPlaces);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState('');
  const [satellite, setSatellite] = useState(false);
  const [picker, setPicker] = useState(false);
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const layerInstance = useRef(null);
  const streetLayers = useRef([]);
  const satelliteLayers = useRef([]);
  const categoryDialog = useRef(null);
  const posterDialog = useRef(null);
  const posterMap = useRef(null);

  useEffect(() => {
    if (!window.L || mapInstance.current) return;
    const map = window.L.map('map', { maxZoom: 20, zoomControl: false, attributionControl: false })
      .setView(centre, 16);
    const street = window.L.tileLayer(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      { maxNativeZoom: 19, maxZoom: 20, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }
    ).addTo(map);
    window.L.control.zoom({ position: 'topleft' }).addTo(map);
    window.L.control.attribution({ prefix: false }).addAttribution('&copy; OpenStreetMap contributors').addTo(map);
    mapInstance.current = map;
    streetLayers.current = [street];
    satelliteLayers.current = [
      window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxNativeZoom: 19, maxZoom: 20,
        attribution: 'Tiles &copy; Esri'
      })
    ];
    layerInstance.current = window.L.layerGroup().addTo(map);
  }, []);

  useEffect(() => {
    if (!mapInstance.current || !layerInstance.current) return;
    layerInstance.current.clearLayers();
    const visible = places.filter(place => {
      const matchesCategory = category === 'All' || place.category === category;
      const haystack = [place.name, place.alias, place.category].join(' ').toLowerCase();
      return matchesCategory && haystack.includes(search.trim().toLowerCase());
    });
    const seen = new Set();
    visible.forEach(place => {
      if (!place.point) return;
      const key = place.point.map(value => value.toFixed(5)).join(',');
      if (seen.has(key) && selected !== place) return;
      seen.add(key);
      const icon = window.L.divIcon({
        className: 'map-pin',
        html: '<span class="map-dot"></span>',
        iconSize: [18, 18]
      });
      window.L.marker(place.point, { icon, title: place.name }).addTo(layerInstance.current)
        .on('click', () => choosePlace(place));
    });
  });

  useEffect(() => {
    if (!window.MOUAU_API_BASE) return;
    fetch(window.MOUAU_API_BASE.replace(/\/$/, '') + '/api/places')
      .then(response => {
        if (!response.ok) throw new Error(`Campus directory request failed (${response.status}).`);
        return response.json();
      })
      .then(directory => {
        if (!Array.isArray(directory)) throw new Error('Campus directory response is invalid.');
        setPlaces(directory);
      })
      .catch(error => {
        console.warn('Using the bundled campus directory because MongoDB could not be reached.', error);
      });
  }, []);

  useEffect(() => {
    if (!picker || !mapInstance.current) return;
    setStatus('Tap the map to choose a walking destination.');
    const handlePick = event => {
      setPicker(false);
      setStatus('');
      document.dispatchEvent(new CustomEvent('walk:open', {
        detail: { name: 'Selected map pin', point: [event.latlng.lng, event.latlng.lat] }
      }));
    };
    mapInstance.current.once('click', handlePick);
    return () => mapInstance.current?.off('click', handlePick);
  }, [picker]);

  useEffect(() => {
    let walkingPath;
    const handlePath = event => {
      if (!mapInstance.current || !window.L) return;
      walkingPath?.remove();
      if (event.detail?.length) {
        walkingPath = window.L.polyline(
          event.detail.map(([lng, lat]) => [lat, lng]),
          { color: '#1a8f3c', weight: 6 }
        ).addTo(mapInstance.current);
        mapInstance.current.fitBounds(walkingPath.getBounds(), { padding: [32, 32], maxZoom: 18 });
      }
    };
    document.addEventListener('walk:path', handlePath);
    return () => document.removeEventListener('walk:path', handlePath);
  }, []);

  useEffect(() => {
    const handlePick = () => setPicker(true);
    document.addEventListener('walk:pick', handlePick);
    return () => document.removeEventListener('walk:pick', handlePick);
  }, []);

  // Respond to landing-page CTAs that jump into a specific map action.
  useEffect(() => {
    const handle = event => {
      const action = event.detail;
      if (action === 'walk') openWalking(places[0]);
      else if (action === 'categories') categoryDialog.current?.showModal();
      else if (action === 'poster') openPoster();
      else if (action === 'search') {
        const input = document.getElementById('search');
        input?.focus();
        input?.scrollIntoView({ block: 'nearest' });
      }
    };
    document.addEventListener('landing:action', handle);
    return () => document.removeEventListener('landing:action', handle);
  }, [places]);

  const categories = ['All', ...new Set(places.map(place => place.category))];
  const visible = places.filter(place => {
    const matchesCategory = category === 'All' || place.category === category;
    const haystack = [place.name, place.alias, place.category].join(' ').toLowerCase();
    return matchesCategory && haystack.includes(search.trim().toLowerCase());
  });

  function choosePlace(place) {
    setSelected(place);
    if (place.point && mapInstance.current) mapInstance.current.setView(place.point, 18);
  }

  function toggleSatellite() {
    if (!mapInstance.current) return;
    const next = !satellite;
    if (next) {
      streetLayers.current.forEach(layer => mapInstance.current.removeLayer(layer));
      satelliteLayers.current.forEach(layer => layer.addTo(mapInstance.current));
    } else {
      satelliteLayers.current.forEach(layer => mapInstance.current.removeLayer(layer));
      streetLayers.current.forEach(layer => layer.addTo(mapInstance.current));
    }
    setSatellite(next);
  }

  function resetMap() {
    setSelected(null);
    setStatus('');
    mapInstance.current?.setView(centre, 16);
  }

  function locate() {
    setStatus('Finding your location...');
    const showLocation = coords => {
      const point = [coords.latitude, coords.longitude];
      window.L.circleMarker(point, { radius: 8, color: '#1a8f3c', fillOpacity: .75 }).addTo(mapInstance.current);
      mapInstance.current.setView(point, 17);
      setStatus('Your location is shown on the map.');
    };

    if (Capacitor.isNativePlatform()) {
      Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 10000 })
        .then(({ coords }) => showLocation(coords))
        .catch(error => setStatus(error.message || 'Could not get your location.'));
      return;
    }
    if (!navigator.geolocation) {
      setStatus('Location is unavailable in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => showLocation(coords),
      () => setStatus('Could not get your location. Check browser permissions.'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function openWalking(place = places[0]) {
    document.dispatchEvent(new CustomEvent('walk:open', {
      detail: place?.point ? { name: place.name, point: [place.point[1], place.point[0]] }
        : { name: 'Umudike Main Campus', point: [centre[1], centre[0]] }
    }));
  }

  function openPoster() {
    posterDialog.current?.showModal();
    if (!window.L || posterMap.current) {
      posterMap.current?.invalidateSize();
      return;
    }
    posterMap.current = window.L.map('poster-map', {
      zoomControl: false, dragging: false, scrollWheelZoom: false,
      doubleClickZoom: false, boxZoom: false, keyboard: false, touchZoom: false
    }).setView(centre, 16);
    window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(posterMap.current);
  }

  const categoryNames = {
    Campus: 'Campus Access and Core Landmarks',
    Academics: 'Academic Units',
    Libraries: 'Library System',
    Hostels: 'Student Accommodation',
    Venues: 'Shared Event and Lecture Spaces',
    Services: 'Administrative and Operational Services',
    Health: 'Health and Clinical Support',
    'Research & Innovation': 'Research and Innovation Facilities'
  };

  return (
    <>
      {/* Header */}
      <header className="h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4 px-4 sm:px-[26px] text-white bg-[#111111] border-b border-white/10">
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={onHome} aria-label="Back to home"
            className="grid place-items-center flex-none w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 border-0 text-white">
            ←
          </button>
          <img className="flex-none w-10 h-10 sm:w-11 sm:h-11 object-contain p-1 rounded-xl bg-white shadow-[0_5px_18px_rgba(0,0,0,.18)]"
            src="logos/crest.png" alt="MOUAU crest" width="44" height="44" />
          <div className="min-w-0">
            <strong className="block font-['Manrope'] text-[1.02rem] tracking-tight truncate">MOUAU Campus Map</strong>
            <small className="block mt-0.5 text-[#d3e6d8] text-[.76rem] truncate">Michael Okpara University of Agriculture</small>
          </div>
        </div>
        <div className="flex flex-none items-center gap-2">
          <button type="button" onClick={onAccount}
            className="inline-flex max-w-[145px] items-center gap-1.5 rounded-full border border-white/25 bg-white/5 px-2.5 py-2 text-[.75rem] font-bold text-white hover:bg-white/10">
            <FiUser aria-hidden="true" size={15} />
            <span className="max-w-[92px] truncate">{user?.displayName || user?.email || 'Sign in'}</span>
          </button>
          <a className="inline-flex items-center gap-2 flex-none text-white no-underline text-[.82rem] font-bold border border-white/25 rounded-full py-[9px] pl-[13px] pr-[11px] bg-white/5 hover:bg-white/10 transition-colors"
            href="https://mouau.edu.ng/" target="_blank" rel="noopener">
            <span className="max-[400px]:hidden">Visit university</span>
            <b className="grid place-items-center w-6 h-6 rounded-full text-[#111111] bg-[#26bc29] text-[.85rem] not-italic" aria-hidden="true">↗</b>
          </a>
        </div>
      </header>

      {/* Main */}
      <main className="grid grid-cols-[390px_minmax(0,1fr)] h-[calc(100dvh-72px)] min-h-[560px] max-[820px]:flex max-[820px]:flex-col max-[820px]:h-[calc(100dvh-64px)] max-[820px]:min-h-[520px]">
        {/* Aside */}
        <aside className="min-h-0 flex flex-col p-[28px_24px_18px] bg-white border-r border-[#e0e9e2] z-[2] max-[820px]:flex-none max-[820px]:max-h-[56%] max-[820px]:p-[16px_14px_10px] max-[820px]:border-r-0 max-[820px]:border-b border-[#e0e9e2]">
          <div className="flex-shrink-0">
            <p className="m-0 mb-2 text-[#1a8f3c] text-[.7rem] leading-none font-extrabold tracking-[.16em]">CAMPUS DIRECTORY</p>
            <h1 className="m-0 text-[#111111] font-['Manrope'] text-[1.75rem] sm:text-[clamp(2.25rem,3.4vw,3.15rem)] leading-[.98] tracking-[-0.055em]">
              Explore<br /><span className="text-[#1a8f3c]">MOUAU</span>
            </h1>
            <p className="max-w-[310px] my-[14px_18px] text-[#68786d] text-[.9rem] leading-[1.55] max-[820px]:hidden">
              Discover places, buildings and services across Umudike campus.
            </p>
          </div>

          <section className="flex-shrink-0 my-[0_14px] p-3 border border-[#d6ead9] rounded-2xl bg-gradient-to-br from-[#f5faf6] to-[#eaf6ed]" id="explore-campus" aria-labelledby="explore-title">
            <h2 id="explore-title" className="m-0 mb-2 text-[#111111] text-[.78rem]">Map tools</h2>
            <div className="grid grid-cols-2 gap-[7px]">
              <button type="button" aria-haspopup="dialog" onClick={() => openWalking()}
                className="min-h-[38px] border border-[#26bc29] rounded-[10px] px-[9px] py-2 text-[#111111] bg-[#26bc29] shadow-[0_2px_8px_rgba(0,0,0,.12)] text-[.74rem] font-extrabold leading-[1.15] text-left hover:-translate-y-px hover:border-[#1a8f3c] hover:bg-[#1a8f3c]">
                Walk with directions
              </button>
              <button type="button" onClick={() => choosePlace(places[0])}
                className="min-h-[38px] border border-transparent rounded-[10px] px-[9px] py-2 text-[#111111] bg-white shadow-[0_2px_8px_rgba(0,0,0,.07)] text-[.74rem] font-extrabold leading-[1.15] text-left hover:-translate-y-px hover:border-[#a9d8b4]">
                Campus overview
              </button>
              <button type="button" aria-haspopup="dialog" onClick={() => categoryDialog.current?.showModal()}
                className="min-h-[38px] border border-transparent rounded-[10px] px-[9px] py-2 text-[#111111] bg-white shadow-[0_2px_8px_rgba(0,0,0,.07)] text-[.74rem] font-extrabold leading-[1.15] text-left hover:-translate-y-px hover:border-[#a9d8b4]">
                Browse by category
              </button>
              <button type="button" aria-haspopup="dialog" onClick={openPoster}
                className="min-h-[38px] border border-transparent rounded-[10px] px-[9px] py-2 text-[#111111] bg-white shadow-[0_2px_8px_rgba(0,0,0,.07)] text-[.74rem] font-extrabold leading-[1.15] text-left hover:-translate-y-px hover:border-[#a9d8b4]">
                Campus poster
              </button>
            </div>
          </section>

          <div className="flex-shrink-0">
            <label htmlFor="search" className="block mb-[7px] text-[#111111] text-[.76rem] font-extrabold">Find a campus place</label>
            <div className="relative">
              <span className="absolute left-[13px] top-1/2 -translate-y-[56%] text-[#8b9a8f] text-[1.2rem] pointer-events-none" aria-hidden="true">⌕</span>
              <input id="search" type="search" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Try library or UniPod" autoComplete="off"
                className="w-full h-11 border border-[#d5e0d7] rounded-xl px-3 pl-10 text-[#111111] bg-[#f8faf8] outline-none transition-[border-color,box-shadow,background] duration-150 placeholder:text-[#9ca89e] focus:border-[#72c389] focus:bg-white focus:shadow-[0_0_0_4px_#eaf6ed]" />
            </div>
          </div>

          <div className="my-[10px_7px] flex-shrink-0">
            <label htmlFor="category-filter" className="mb-1.5 block text-[.68rem] font-bold text-[#78877b]">
              Filter by category
            </label>
            <div className="relative">
              <MdCategory aria-hidden="true" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#1a8f3c]" />
              <select id="category-filter" value={category} onChange={event => setCategory(event.target.value)}
                className="h-11 w-full appearance-none rounded-xl border border-[#d5e0d7] bg-white pl-10 pr-10 text-[.82rem] font-bold text-[#24352a] shadow-sm outline-none transition-[border-color,box-shadow] focus:border-[#72c389] focus:shadow-[0_0_0_4px_#eaf6ed]">
                {categories.map(name => <option key={name} value={name}>{name === 'All' ? 'All campus places' : name}</option>)}
              </select>
              <MdKeyboardArrowDown aria-hidden="true" size={21} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#68786d]" />
            </div>
          </div>

          <p id="count" aria-live="polite" className="flex-shrink-0 my-[4px_8px] text-[#879588] text-[.72rem] font-bold uppercase tracking-[.08em]">
            {visible.length} {visible.length === 1 ? 'place' : 'places'}
          </p>

          <div id="places" className="min-h-0 overflow-y-auto my-0 -mx-[7px] px-[7px] pb-3 [scrollbar-width:thin] [scrollbar-color:#c9ddcd_transparent]">
            {visible.map(place => (
              <button key={`${place.name}-${place.category}`} type="button"
                aria-pressed={selected === place} onClick={() => choosePlace(place)}
                className={'w-full flex items-center gap-[11px] mb-[7px] border border-transparent rounded-xl p-[9px_10px] text-[#111111] bg-[#f8faf8] text-left transition-[background,border-color,transform] duration-150 hover:border-[#cee3d2] hover:bg-[#f1f8f2] hover:translate-x-0.5 ' +
                  (selected === place ? 'border-[#a9d8b4] bg-[#eaf6ed]' : '')}>
                <img className="w-10 h-10 grid place-items-center flex-none overflow-hidden border border-[#dce7de] rounded-[10px] p-[5px] bg-white object-contain"
                  src="logos/crest.png" alt="" loading="lazy" />
                <span className="min-w-0 flex-1 text-[.82rem] font-extrabold">
                  {place.name}
                  <small className="block mt-[3px] text-[#78877b] text-[.68rem] font-semibold overflow-hidden text-ellipsis whitespace-nowrap">
                    {place.category}{place.approximate ? ' · Approximate pin' : place.point ? '' : ' · Directory only'}
                  </small>
                </span>
              </button>
            ))}
          </div>
        </aside>

        {/* Map panel */}
        <section className="relative min-h-0 flex-1 min-h-[220px] overflow-hidden bg-[#eef5ef]" aria-label="Campus map">
          <div id="map" ref={mapRef} className="absolute inset-0 z-0"></div>
          <div className="absolute z-[500] top-3 right-3 sm:top-4 sm:right-4 flex flex-wrap justify-end gap-1.5 sm:gap-[7px] p-1.5 max-w-[calc(100%-24px)] border border-white/80 rounded-[14px] bg-white/90 shadow-[0_8px_30px_rgba(0,0,0,.14)] backdrop-blur">
            <button type="button" aria-pressed={satellite} onClick={toggleSatellite}
              className="h-9 border-0 rounded-[9px] px-2.5 text-[#46564a] bg-transparent text-[.72rem] font-extrabold hover:text-[#1a8f3c] hover:bg-[#eaf6ed]">
              {satellite ? 'Map view' : 'Satellite view'}
            </button>
            <button type="button" onClick={resetMap}
              className="h-9 border-0 rounded-[9px] px-2.5 text-[#46564a] bg-transparent text-[.72rem] font-extrabold hover:text-[#1a8f3c] hover:bg-[#eaf6ed]">
              Reset map
            </button>
            <button type="button" onClick={locate}
              className="h-9 border-0 rounded-[9px] px-2.5 text-[#46564a] bg-transparent text-[.72rem] font-extrabold hover:text-[#1a8f3c] hover:bg-[#eaf6ed]">
              My location
            </button>
          </div>

          {status && (
            <p id="status" role="status"
              className="absolute z-[500] top-[68px] right-4 max-w-[330px] border border-[#e0e9e2] rounded-xl p-[10px_12px] text-[#46564a] bg-white/95 shadow-[0_8px_24px_rgba(0,0,0,.12)] text-[.76rem]">
              {status}
            </p>
          )}

          {selected && (
            <article id="details"
              className="absolute z-[500] bottom-7 left-4 w-[min(380px,calc(100%-32px))] border border-[#e0e9e2]/90 rounded-[18px] p-[18px] bg-white/95 shadow-[0_16px_44px_rgba(0,0,0,.18)] backdrop-blur">
              <button className="absolute right-2.5 top-2.5 border border-[#e0e9e2] rounded-full px-2 py-[5px] text-[#68786d] bg-white text-[.68rem] font-extrabold"
                type="button" onClick={() => setSelected(null)}>Close</button>
              <h2 className="m-0 mr-11 mb-[5px] font-['Manrope'] text-[1.12rem]">{selected.name}</h2>
              <p className="m-0 mb-[13px] text-[#68786d] text-[.8rem] leading-[1.5]">{selected.info}</p>
              {selected.point && !selected.approximate
                ? <a className="inline-block mr-[14px] text-[#1a8f3c] text-[.78rem] font-extrabold"
                    href={`https://www.google.com/maps/dir/?api=1&destination=${selected.point.join(',')}`} target="_blank" rel="noopener">Get directions</a>
                : <a className="inline-block mr-[14px] text-[#1a8f3c] text-[.78rem] font-extrabold"
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selected.name + ', MOUAU, Umudike, Nigeria')}`} target="_blank" rel="noopener">Search Google Maps</a>}
              {selected.source && <a className="inline-block mr-[14px] text-[#1a8f3c] text-[.78rem] font-extrabold"
                href={selected.source} target="_blank" rel="noopener">Source</a>}
              {selected.point && <button type="button"
                className="border-0 rounded-[9px] px-[11px] py-2 text-[#111111] bg-[#1a8f3c] text-[.78rem] font-extrabold"
                onClick={() => openWalking(selected)}>Walk here</button>}
            </article>
          )}
        </section>
      </main>

      {/* Category dialog */}
      <dialog ref={categoryDialog} id="map-tools" aria-labelledby="tools-title"
        className="w-[min(580px,calc(100%-28px))] max-h-[calc(100dvh-32px)] border border-[#e0e9e2] rounded-[20px] text-[#111111] bg-white shadow-[0_22px_70px_rgba(0,0,0,.28)] p-6 [&::backdrop]:bg-[rgba(0,0,0,.68)] [&::backdrop]:backdrop-blur-sm">
        <form method="dialog"><button className="float-right border border-[#e0e9e2] rounded-[9px] px-[9px] py-[7px] text-[#1a8f3c] bg-white text-[.75rem] font-extrabold">Close</button></form>
        <h2 id="tools-title" className="m-0 mr-[55px] mb-4 font-['Manrope'] text-[1.55rem]">Explore the campus</h2>
        <div className="grid grid-cols-2 gap-2 max-[820px]:grid-cols-1">
          {Object.entries(categoryNames).map(([name, label]) => (
            <button key={name} type="button"
              onClick={() => { setCategory(name); categoryDialog.current?.close(); }}
              className="min-h-[58px] border border-[#e0e9e2] rounded-xl p-[11px] text-[#111111] bg-[#f8faf8] text-left text-[.78rem] font-extrabold hover:border-[#a9d8b4] hover:bg-[#eaf6ed]">
              {label}
            </button>
          ))}
        </div>
      </dialog>

      {/* Poster dialog */}
      <dialog ref={posterDialog} id="poster-preview" aria-labelledby="poster-title"
        className="w-[min(580px,calc(100%-28px))] max-h-[calc(100dvh-32px)] border border-[#e0e9e2] rounded-[20px] text-[#111111] bg-white shadow-[0_22px_70px_rgba(0,0,0,.28)] p-3.5 [&::backdrop]:bg-[rgba(0,0,0,.68)] [&::backdrop]:backdrop-blur-sm">
        <div className="flex items-center justify-between gap-2 flex-wrap mb-2.5">
          <button type="button" onClick={() => window.print()}
            className="border border-[#e0e9e2] rounded-[9px] px-[9px] py-[7px] text-[#1a8f3c] bg-white text-[.75rem] font-extrabold">Print or save PDF</button>
          <form method="dialog"><button className="border border-[#e0e9e2] rounded-[9px] px-[9px] py-[7px] text-[#1a8f3c] bg-white text-[.75rem] font-extrabold">Close</button></form>
        </div>
        <article className="border-2 border-[#1a8f3c] rounded-[14px] bg-[#f4f9f5] text-center p-[18px]">
          <img src="logos/crest.png" alt="" width="66" height="66" />
          <h2 id="poster-title" className="my-[5px_0] text-5xl leading-none">MOUAU</h2>
          <p className="my-[7px_12px]">Michael Okpara University of Agriculture</p>
          <div id="poster-map" aria-label="Map of Umudike Main Campus"
            className="h-[clamp(210px,43dvh,360px)] border border-[#c9ddcd] bg-[#eef5ef]"></div>
          <p className="my-[14px_0_0]">Umudike, Abia State · Nigeria</p>
        </article>
      </dialog>

      <CampusAssistant places={places} user={user} onRequestAuth={onRequestAuth} />

      {/* Inline styles for Leaflet overrides that are hard to express in Tailwind */}
      <style>{`
        .leaflet-control-zoom { margin: 82px 0 0 16px !important; border: 1px solid rgba(255,255,255,.8) !important; border-radius: 12px !important; box-shadow: 0 8px 24px rgba(0,0,0,.14) !important; overflow: hidden; }
        .leaflet-control-zoom a { width: 38px !important; height: 38px !important; line-height: 38px !important; color: #1a8f3c !important; border: 0 !important; border-bottom: 1px solid #ebe8f1 !important; }
        .leaflet-control-attribution { font-size: .65rem !important; background: rgba(255,255,255,.82) !important; }
        .map-pin { width: 20px !important; height: 20px !important; border: 0; background: transparent; }
        .map-dot { display: block; width: 18px; height: 18px; border: 3px solid #fff; border-radius: 50%; background: #1a8f3c; box-shadow: 0 3px 12px rgba(0,0,0,.38); }
        @media (max-width: 820px) {
          .leaflet-control-zoom { margin-top: 70px !important; }
        }
        @media print {
          body:has(#poster-preview[open]) > header,
          body:has(#poster-preview[open]) > main,
          .poster-actions { display: none; }
          #poster-preview[open] { position: static; width: 100%; max-width: none; max-height: none; overflow: visible; border: 0; padding: 0; }
          #poster-preview::backdrop { background: transparent; }
          .poster-sheet, #poster-preview article { break-inside: avoid; print-color-adjust: exact; }
        }
      `}</style>
    </>
  );
}

function CampusAssistant({ places, user, onRequestAuth }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function sendMessage(event) {
    event.preventDefault();
    const message = input.trim();
    if (!message || loading) return;
    if (!user) {
      onRequestAuth();
      return;
    }

    const nextMessages = [...messages, { role: 'user', content: message }];
    setMessages(nextMessages);
    setInput('');
    setError('');
    setLoading(true);
    try {
      const history = messages.slice(-8).map(({ role, content }) => ({ role, content }));
      const result = await askCampusAssistant(message, history, places);
      setMessages(current => [...current, { role: 'assistant', content: result.answer }]);
      void logAppEvent('campus_assistant_message');
    } catch (requestError) {
      setError(requestError.message || 'The campus assistant could not answer right now.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-[40] inline-flex min-h-12 items-center gap-2 rounded-full bg-[#1a8f3c] px-4 text-sm font-extrabold text-white shadow-[0_8px_28px_rgba(0,0,0,.25)] hover:bg-[#12331e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
        <FiMessageCircle aria-hidden="true" size={18} />
        <span>{user ? 'Ask campus AI' : 'Sign in for campus AI'}</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/55 p-3 backdrop-blur-sm"
          onMouseDown={event => { if (event.target === event.currentTarget) setOpen(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="campus-assistant-title"
            className="flex max-h-[min(720px,90dvh)] w-full max-w-[480px] flex-col overflow-hidden rounded-[24px] border border-[#dce7de] bg-white shadow-[0_24px_80px_rgba(0,0,0,.3)]">
            <header className="flex items-center justify-between gap-3 bg-[#12331e] px-5 py-4 text-white">
              <div>
                <p className="m-0 text-[.65rem] font-extrabold uppercase tracking-[.15em] text-[#a2e8ad]">MOUAU Campus Map</p>
                <h2 id="campus-assistant-title" className="mb-0 mt-1 font-['Manrope'] text-lg font-extrabold">Campus assistant</h2>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close campus assistant"
                className="grid h-10 w-10 place-items-center rounded-full text-white hover:bg-white/10">
                <FiX aria-hidden="true" size={20} />
              </button>
            </header>
            <div className="min-h-[180px] flex-1 space-y-3 overflow-y-auto bg-[#f7faf7] p-4" aria-live="polite">
              {!messages.length && (
                <p className="m-0 rounded-2xl bg-white p-4 text-sm leading-relaxed text-[#526258] shadow-sm">
                  Ask about MOUAU places, campus facilities, navigation, or using the map. Sign in to chat.
                </p>
              )}
              {messages.map((item, index) => (
                <p key={`${item.role}-${index}`}
                  className={'m-0 max-w-[90%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ' +
                    (item.role === 'user' ? 'ml-auto bg-[#1a8f3c] text-white' : 'bg-white text-[#24342a] shadow-sm')}>
                  {item.content}
                </p>
              ))}
              {loading && <p className="m-0 text-sm text-[#68786d]">Checking campus information…</p>}
              {error && <p role="alert" className="m-0 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
            </div>
            {!user ? (
              <div className="border-t border-[#e2e8e3] p-4">
                <button type="button" onClick={onRequestAuth} className={buttonPrimary + ' w-full'}>
                  Sign in to continue
                </button>
              </div>
            ) : (
              <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-[#e2e8e3] p-3">
                <input value={input} onChange={event => setInput(event.target.value)} maxLength={1000}
                  aria-label="Ask about MOUAU campus" placeholder="Ask a campus question…"
                  className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#d5e0d7] bg-[#f8faf8] px-3 text-sm outline-none focus:border-[#72c389]" />
                <button type="submit" disabled={!input.trim() || loading} aria-label="Send question"
                  className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-[#1a8f3c] text-white disabled:cursor-not-allowed disabled:opacity-50">
                  <FiSend aria-hidden="true" size={17} />
                </button>
              </form>
            )}
          </section>
        </div>
      )}
    </>
  );
}

function FirebaseAccountDialog({ open, onClose, user, authError }) {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (open) {
      setError('');
      setNotice('');
    }
  }, [open]);

  if (!open) return null;

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (mode === 'signup') {
        await createEmailAccount(email.trim(), password);
        void logAppEvent('sign_up', { method: 'password' });
      } else {
        await signInWithEmail(email.trim(), password);
        void logAppEvent('login', { method: 'password' });
      }
      setNotice('You are signed in.');
    } catch (authRequestError) {
      setError(authRequestError.message || 'Firebase authentication failed.');
    } finally {
      setBusy(false);
    }
  }

  async function googleSignIn() {
    setBusy(true);
    setError('');
    try {
      await signInWithGoogle();
      void logAppEvent('login', { method: 'google' });
      setNotice('You are signed in with Google.');
    } catch (authRequestError) {
      setError(authRequestError.message || 'Google sign-in failed.');
    } finally {
      setBusy(false);
    }
  }

  async function enableNotifications() {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await enablePushNotifications();
      setNotice('Campus notifications are enabled on this device.');
    } catch (pushError) {
      setError(pushError.message || 'Could not enable notifications.');
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    setError('');
    try {
      await unregisterPushNotifications();
      await signOut();
      setNotice('You are signed out.');
    } catch (signOutError) {
      setError(signOutError.message || 'Could not sign out.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/55 p-3 backdrop-blur-sm"
      onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="account-title"
        className="w-full max-w-[440px] rounded-[24px] border border-[#dce7de] bg-white p-5 shadow-[0_24px_80px_rgba(0,0,0,.3)] sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <p className="m-0 text-[.66rem] font-extrabold uppercase tracking-[.15em] text-[#1a8f3c]">MOUAU Campus Map</p>
            <h2 id="account-title" className="mb-0 mt-1 font-['Manrope'] text-2xl font-extrabold text-[#162018]">
              {user ? 'Your account' : 'Sign in or create an account'}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close account dialog"
            className="grid h-10 w-10 flex-none place-items-center rounded-full text-[#526258] hover:bg-[#f1f5f1]">
            <FiX aria-hidden="true" size={20} />
          </button>
        </div>

        {!isFirebaseConfigured() ? (
          <p className="rounded-xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
            Firebase is not configured yet. Add the public web configuration in <code>dist/index.html</code> and follow the Firebase setup guide.
          </p>
        ) : user ? (
          <div className="space-y-4">
            <p className="break-all rounded-xl bg-[#f5f8f5] p-4 text-sm text-[#526258]">
              Signed in as <strong className="text-[#162018]">{user.displayName || user.email || 'MOUAU user'}</strong>
            </p>
            {authError && <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{authError}</p>}
            {notice && <p role="status" className="rounded-xl bg-[#eaf6ed] p-3 text-sm text-[#1b5b2c]">{notice}</p>}
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
            <button type="button" onClick={enableNotifications} disabled={busy}
              className={buttonPrimary + ' w-full disabled:opacity-60'}>
              <FiBell aria-hidden="true" size={17} /> Enable campus notifications
            </button>
            <button type="button" onClick={logout} disabled={busy}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#dce7de] px-4 text-sm font-bold text-[#526258] hover:bg-[#f5f8f5] disabled:opacity-60">
              <FiLogOut aria-hidden="true" size={17} /> Sign out
            </button>
          </div>
        ) : (
          <div>
            {authError && <p role="alert" className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{authError}</p>}
            {notice && <p role="status" className="mb-3 rounded-xl bg-[#eaf6ed] p-3 text-sm text-[#1b5b2c]">{notice}</p>}
            {error && <p role="alert" className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
            <form onSubmit={submit} className="space-y-3">
              <label className="block text-sm font-bold text-[#28382d]">
                Email
                <input type="email" required autoComplete="email" value={email} onChange={event => setEmail(event.target.value)}
                  className="mt-1.5 min-h-12 w-full rounded-xl border border-[#d5e0d7] bg-[#f8faf8] px-3 font-normal outline-none focus:border-[#72c389]" />
              </label>
              <label className="block text-sm font-bold text-[#28382d]">
                Password
                <input type="password" required minLength={6} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password} onChange={event => setPassword(event.target.value)}
                  className="mt-1.5 min-h-12 w-full rounded-xl border border-[#d5e0d7] bg-[#f8faf8] px-3 font-normal outline-none focus:border-[#72c389]" />
              </label>
              <button type="submit" disabled={busy} className={buttonPrimary + ' w-full disabled:opacity-60'}>
                {busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in with email'}
              </button>
            </form>
            <button type="button" onClick={googleSignIn} disabled={busy}
              className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#dce7de] px-4 text-sm font-bold text-[#28382d] hover:bg-[#f5f8f5] disabled:opacity-60">
              Continue with Google
            </button>
            <button type="button" onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setError(''); }}
              className="mt-4 w-full text-center text-sm font-bold text-[#1a8f3c]">
              {mode === 'signup' ? 'Already have an account? Sign in' : 'New here? Create an account'}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  App shell                                                          */
/* ------------------------------------------------------------------ */

function App() {
  const viewFromHash = () => {
    if (window.location.hash === '#downloads') return 'downloads';
    if (window.location.hash === '#map') return 'map';
    return 'landing';
  };
  const [view, setView] = useState(viewFromHash);
  const [pendingAction, setPendingAction] = useState(null);
  const [user, setUser] = useState(null);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeToAuth(
      nextUser => { if (active) setUser(nextUser); },
      error => { if (active) setAuthError(error.message || 'Could not read Firebase authentication state.'); }
    );
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    void watchNativePushTokenRefresh().catch(error => {
      if (active) setAuthError(error.message || 'Could not watch for push token changes.');
    });
    return () => { active = false; };
  }, [user]);

  function navigate(nextView) {
    const hash = nextView === 'downloads' ? '#downloads' : nextView === 'map' ? '#map' : '';
    if (window.location.hash !== hash) window.location.hash = hash;
    setView(nextView);
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    const syncView = () => setView(viewFromHash());
    window.addEventListener('hashchange', syncView);
    return () => window.removeEventListener('hashchange', syncView);
  }, []);

  function handleAction(action) {
    setPendingAction(action);
    navigate('map');
  }

  // When entering the map view with a pending action, trigger it after mount.
  useEffect(() => {
    if (view !== 'map' || !pendingAction) return;
    const id = setTimeout(() => {
      const event = new CustomEvent('landing:action', { detail: pendingAction });
      document.dispatchEvent(event);
      setPendingAction(null);
    }, 100);
    return () => clearTimeout(id);
  }, [view, pendingAction]);

  if (view === 'downloads') {
    return (
      <>
        <DownloadsPage onHome={() => navigate('landing')} onExplore={() => navigate('map')} />
        <FirebaseAccountDialog open={authDialogOpen} onClose={() => setAuthDialogOpen(false)} user={user} authError={authError} />
      </>
    );
  }
  return (
    <>
      {view === 'landing'
        ? <LandingPage onExplore={() => navigate('map')} onDownloads={() => navigate('downloads')} onAction={handleAction}
            onAccount={() => setAuthDialogOpen(true)} user={user} />
        : <CampusMap onHome={() => navigate('landing')} user={user} onAccount={() => setAuthDialogOpen(true)}
            onRequestAuth={() => setAuthDialogOpen(true)} />}
      <FirebaseAccountDialog open={authDialogOpen} onClose={() => setAuthDialogOpen(false)} user={user} authError={authError} />
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
