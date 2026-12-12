export interface ServerBookMeta {
  id: string;
  title: string;
  sellingPrice: number;
  driveEnvKey: string;
}

export const SERVER_BOOK_CATALOG: Record<string, ServerBookMeta> = {
  // JEE/NEET
  'jee-1': {
    id: 'jee-1',
    title: 'DC Pandey - Physics',
    sellingPrice: 250,
    driveEnvKey: 'DRIVE_LINK_JEE_1',
  },
  'jee-2': {
    id: 'jee-2',
    title: 'HC Verma - Physics',
    sellingPrice: 199,
    driveEnvKey: 'DRIVE_LINK_JEE_2',
  },
  'jee-3': {
    id: 'jee-3',
    title: 'N. Avasthi - Physical Chemistry',
    sellingPrice: 100,
    driveEnvKey: 'DRIVE_LINK_JEE_3',
  },
  'jee-4': {
    id: 'jee-4',
    title: 'MS Chauhan - Organic Chemistry',
    sellingPrice: 100,
    driveEnvKey: 'DRIVE_LINK_JEE_4',
  },
  'jee-5': {
    id: 'jee-5',
    title: 'SL Arora - Lab Manual - 12',
    sellingPrice: 100,
    driveEnvKey: 'DRIVE_LINK_JEE_5',
  },
  'jee-6': {
    id: 'jee-6',
    title: 'Maths for JEE Mains & Advanced',
    sellingPrice: 200,
    driveEnvKey: 'DRIVE_LINK_JEE_6',
  },
  'jee-7': {
    id: 'jee-7',
    title: 'I.E. Irodov - Physics',
    sellingPrice: 50,
    driveEnvKey: 'DRIVE_LINK_JEE_7',
  },
  'jee-8': {
    id: 'jee-8',
    title: 'JD Lee - Inorganic Chemistry',
    sellingPrice: 150,
    driveEnvKey: 'DRIVE_LINK_JEE_8',
  },

  // Engineering
  'eng-1': {
    id: 'eng-1',
    title: 'Basic Electrical Engineering - Oxford',
    sellingPrice: 100,
    driveEnvKey: 'DRIVE_LINK_ENG_1',
  },
  'eng-2': {
    id: 'eng-2',
    title: 'Basic Electrical & Electronic Engineering - RK Rajput',
    sellingPrice: 199,
    driveEnvKey: 'DRIVE_LINK_ENG_2',
  },
  'eng-3': {
    id: 'eng-3',
    title: 'Dictionary of Electrical Engineering - Oxford',
    sellingPrice: 450,
    driveEnvKey: 'DRIVE_LINK_ENG_3',
  },
  'eng-4': {
    id: 'eng-4',
    title: 'Advanced Computer Architecture - Smruti R. Sarangi',
    sellingPrice: 250,
    driveEnvKey: 'DRIVE_LINK_ENG_4',
  },
  'eng-5': {
    id: 'eng-5',
    title: 'Electronic Devices and Circuit Design',
    sellingPrice: 599,
    driveEnvKey: 'DRIVE_LINK_ENG_5',
  },
  'eng-6': {
    id: 'eng-6',
    title: 'Foundations of Mechanical Engineering',
    sellingPrice: 599,
    driveEnvKey: 'DRIVE_LINK_ENG_6',
  },
  'eng-7': {
    id: 'eng-7',
    title: 'Mechanical Engineering Design - Richard G. Budynas',
    sellingPrice: 199,
    driveEnvKey: 'DRIVE_LINK_ENG_7',
  },
  'eng-8': {
    id: 'eng-8',
    title: 'Engineering Mechanics - Oxford',
    sellingPrice: 100,
    driveEnvKey: 'DRIVE_LINK_ENG_8',
  },

  // Trading
  'trd-1': {
    id: 'trd-1',
    title: 'Encyclopedia of Chart Patterns',
    sellingPrice: 599,
    driveEnvKey: 'DRIVE_LINK_TRD_1',
  },
  'trd-2': {
    id: 'trd-2',
    title: 'How to Make Money in Stocks',
    sellingPrice: 150,
    driveEnvKey: 'DRIVE_LINK_TRD_2',
  },
  'trd-3': {
    id: 'trd-3',
    title: 'The Intelligent Investor',
    sellingPrice: 100,
    driveEnvKey: 'DRIVE_LINK_TRD_3',
  },
  'trd-4': {
    id: 'trd-4',
    title: 'Trend Following - Michael W. Covel',
    sellingPrice: 450,
    driveEnvKey: 'DRIVE_LINK_TRD_4',
  },
  'trd-5': {
    id: 'trd-5',
    title: 'Technical Analysis of the Financial Markets',
    sellingPrice: 499,
    driveEnvKey: 'DRIVE_LINK_TRD_5',
  },
  'trd-6': {
    id: 'trd-6',
    title: 'NSE NISM Course',
    sellingPrice: 499,
    driveEnvKey: 'DRIVE_LINK_TRD_6',
  },

  // Test
  'tst-1': {
    id: 'tst-1',
    title: 'NTA CSIR Life Sciences',
    sellingPrice: 1,
    driveEnvKey: 'DRIVE_LINK_TST_1',
  },
  'tst-2': {
    id: 'tst-2',
    title: 'Tactics time  1001 - Chess',
    sellingPrice: 1,
    driveEnvKey: 'DRIVE_LINK_TST_2',
  },
  'tst-3': {
    id: 'tst-3',
    title: 'The Game of Growth Sample Reading Page',
    sellingPrice: 1,
    driveEnvKey: 'DRIVE_LINK_TST_3',
  },
};

export interface FulfilledBookItem {
  id: string;
  title: string;
  price: number;
  driveLink: string;
}

/**
 * Validates requested book IDs, computes authoritative server-side INR total,
 * and attaches the private Google Drive links from environment variables.
 */
export function resolveOrderBooks(bookIds: string[]): {
  items: FulfilledBookItem[];
  totalInr: number;
  invalidIds: string[];
} {
  const uniqueIds = Array.from(new Set(bookIds));
  const items: FulfilledBookItem[] = [];
  const invalidIds: string[] = [];
  let totalInr = 0;

  for (const id of uniqueIds) {
    const meta = SERVER_BOOK_CATALOG[id];
    if (!meta) {
      invalidIds.push(id);
      continue;
    }

    const driveLink = process.env[meta.driveEnvKey] || '';
    totalInr += meta.sellingPrice;

    items.push({
      id: meta.id,
      title: meta.title,
      price: meta.sellingPrice,
      driveLink,
    });
  }

  return { items, totalInr, invalidIds };
}