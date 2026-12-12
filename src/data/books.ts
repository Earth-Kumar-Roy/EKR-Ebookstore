export type BookCategory = 'JEE/NEET' | 'Engineering' | 'Trading' | 'Test';

export interface Book {
  id: string;
  category: BookCategory;
  title: string;
  marketPrice: number;
  sellingPrice: number;
  coverImage: string;
}

export const BOOKS: Book[] = [
  // ==========================================
  // JEE/NEET
  // ==========================================
  {
    id: 'jee-1',
    category: 'JEE/NEET',
    title: 'DC Pandey - Physics',
    marketPrice: 2016,
    sellingPrice: 250,
    coverImage: '/covers/DC Pandey.png',
  },
  {
    id: 'jee-2',
    category: 'JEE/NEET',
    title: 'HC Verma - Physics',
    marketPrice: 1410,
    sellingPrice: 199,
    coverImage: '/covers/HC Verma.png',
  },
  {
    id: 'jee-3',
    category: 'JEE/NEET',
    title: 'N. Avasthi - Physical Chemistry',
    marketPrice: 658,
    sellingPrice: 100,
    coverImage: '/covers/N. Avasthi - Phy. Chemistry.png',
  },
  {
    id: 'jee-4',
    category: 'JEE/NEET',
    title: 'MS Chauhan - Organic Chemistry',
    marketPrice: 692,
    sellingPrice: 100,
    coverImage: '/covers/MS Chauhan  - Organic Chemistry.png',
  },
  {
    id: 'jee-5',
    category: 'JEE/NEET',
    title: 'SL Arora - Lab Manual - 12',
    marketPrice: 298,
    sellingPrice: 100,
    coverImage: '/covers/SL Arora lab manual - 12.png',
  },
  {
    id: 'jee-6',
    category: 'JEE/NEET',
    title: 'Maths for JEE Mains & Advanced',
    marketPrice: 2920,
    sellingPrice: 200,
    coverImage: '/covers/Maths for JEE mains and  adv..png',
  },
  {
    id: 'jee-7',
    category: 'JEE/NEET',
    title: 'I.E. Irodov - Physics',
    marketPrice: 182,
    sellingPrice: 50,
    coverImage: '/covers/IE  Irodov - Physics.png',
  },
  {
    id: 'jee-8',
    category: 'JEE/NEET',
    title: 'JD Lee - Inorganic Chemistry',
    marketPrice: 790,
    sellingPrice: 150,
    coverImage: '/covers/JD Lee - Inorganic Chemistry.png',
  },

  // ==========================================
  // Engineering
  // ==========================================
  {
    id: 'eng-1',
    category: 'Engineering',
    title: 'Basic Electrical Engineering - Oxford',
    marketPrice: 575,
    sellingPrice: 100,
    coverImage: '/covers/Basic Electrical Engineering.png',
  },
  {
    id: 'eng-2',
    category: 'Engineering',
    title: 'Basic Electrical & Electronic Engineering - RK Rajput',
    marketPrice: 996,
    sellingPrice: 199,
    coverImage: '/covers/Electrical engineering - RK Rajput.png',
  },
  {
    id: 'eng-3',
    category: 'Engineering',
    title: 'Dictionary of Electrical Engineering - Oxford',
    marketPrice: 1963,
    sellingPrice: 450,
    coverImage: '/covers/Dictionary of electrical Engineering - Oxford.png',
  },
  {
    id: 'eng-4',
    category: 'Engineering',
    title: 'Advanced Computer Architecture - Smruti R. Sarangi',
    marketPrice: 935,
    sellingPrice: 250,
    coverImage: '/covers/Basic Computer architecture - Smruti R. Sarangi.png',
  },
  {
    id: 'eng-5',
    category: 'Engineering',
    title: 'Electronic Devices and Circuit Design',
    marketPrice: 10515,
    sellingPrice: 599,
    coverImage: '/covers/Electronic Devices and Circuit Design.png',
  },
  {
    id: 'eng-6',
    category: 'Engineering',
    title: 'Foundations of Mechanical Engineering',
    marketPrice: 7488,
    sellingPrice: 599,
    coverImage: '/covers/Foundation of Mechanical Engineering.png',
  },
  {
    id: 'eng-7',
    category: 'Engineering',
    title: 'Mechanical Engineering Design - Richard G. Budynas',
    marketPrice: 836,
    sellingPrice: 199,
    coverImage: '/covers/Mechanical engineering designs - Lichard G. Budinas.png',
  },
  {
    id: 'eng-8',
    category: 'Engineering',
    title: 'Engineering Mechanics - Oxford',
    marketPrice: 545,
    sellingPrice: 100,
    coverImage: '/covers/Engineering  Mechanics - RK Rajput.png',
  },

  // ==========================================
  // Trading
  // ==========================================
  {
    id: 'trd-1',
    category: 'Trading',
    title: 'Encyclopedia of Chart Patterns',
    marketPrice: 3553,
    sellingPrice: 599,
    coverImage: '/covers/Encyclopedia of charts patterns.png',
  },
  {
    id: 'trd-2',
    category: 'Trading',
    title: 'How to Make Money in Stocks',
    marketPrice: 729,
    sellingPrice: 150,
    coverImage: '/covers/How to make Money in Stocks.png',
  },
  {
    id: 'trd-3',
    category: 'Trading',
    title: 'The Intelligent Investor',
    marketPrice: 454,
    sellingPrice: 100,
    coverImage: '/covers/The Intelligent Investor.png',
  },
  {
    id: 'trd-4',
    category: 'Trading',
    title: 'Trend Following - Michael W. Covel',
    marketPrice: 2763,
    sellingPrice: 450,
    coverImage: '/covers/Trend Following - Michael W. Covel.png',
  },
  {
    id: 'trd-5',
    category: 'Trading',
    title: 'Technical Analysis of the Financial Markets',
    marketPrice: 2978,
    sellingPrice: 499,
    coverImage: '/covers/Technical Analysis in the Financial Market.png',
  },
  {
    id: 'trd-6',
    category: 'Trading',
    title: 'NSE NISM Course',
    marketPrice: 3500,
    sellingPrice: 499,
    coverImage: '/covers/NSE  NISM  Course.png',
  },

  // ==========================================
  // Test
  // ==========================================
  {
    id: 'tst-1',
    category: 'Test',
    title: 'NTA CSIR Life Sciences',
    marketPrice: 1098,
    sellingPrice: 1,
    coverImage: '/covers/NTA CSIR Life Sciences.png',
  },
  {
    id: 'tst-2',
    category: 'Test',
    title: 'Tactics time  1001 - Chess',
    marketPrice: 1326,
    sellingPrice: 1,
    coverImage: '/covers/Tactics time  1001 - Chess.png',
  },
  {
    id: 'tst-3',
    category: 'Test',
    title: 'The Game of Growth Sample Reading Page',
    marketPrice: 50,
    sellingPrice: 1,
    coverImage: '/covers/The Game of Growth.png',
  },
];