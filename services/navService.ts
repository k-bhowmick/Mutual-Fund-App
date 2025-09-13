import type { FundInfo, NavHistoryPoint, MutualFund } from '../types';

const API_BASE_URL = 'https://api.mfapi.in/mf';

/**
 * Fetches the list of all available mutual funds for the search functionality.
 * @throws Will throw an error if the API call fails.
 */
export const fetchAllFunds = async (): Promise<FundInfo[]> => {
  try {
    const response = await fetch(API_BASE_URL);
    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }
    const data: FundInfo[] = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching all funds:", error);
    throw new Error('Could not load the list of mutual funds. Please check your network and try again.');
  }
};

/**
 * Fetches detailed data for a single fund, including its name and full NAV history.
 * @throws Will throw an error if the API call fails or returns invalid data.
 */
export const fetchFundDetails = async (fundCode: number): Promise<MutualFund> => {
    try {
        const response = await fetch(`${API_BASE_URL}/${fundCode}`);
        if (!response.ok) {
            throw new Error(`API returned status ${response.status} for fund ${fundCode}`);
        }
        const data = await response.json();
        
        if (data.status !== 'SUCCESS' || !data.data || data.data.length === 0) {
            throw new Error(`No valid NAV data received for fund ${fundCode}. It may be a new or unsupported fund.`);
        }

        const history: NavHistoryPoint[] = data.data.map((d: { date: string; nav: string }) => ({
            date: d.date,
            nav: parseFloat(d.nav),
        }));

        return {
            code: data.meta.scheme_code,
            name: data.meta.scheme_name,
            history: history,
        };
    } catch (error) {
        console.error(`Error fetching fund details for ${fundCode}:`, error);
        // Re-throw a more user-friendly error
        throw new Error(error instanceof Error ? error.message : `Failed to fetch details for fund ${fundCode}.`);
    }
};

/**
 * Fetches the latest NAV for a given list of fund codes.
 * Individual failures are logged, but if all fail, an error is thrown.
 */
export const fetchLatestNavs = async (fundCodes: number[]): Promise<Record<number, number>> => {
  const navs: Record<number, number> = {};
  let successfulFetches = 0;

  const promises = fundCodes.map(code => 
    fetch(`${API_BASE_URL}/${code}`)
      .then(res => {
        if (!res.ok) {
           console.error(`Could not fetch latest NAV for ${code}: Status ${res.status}`);
           return null;
        }
        return res.json();
      })
      .then(data => {
        if (data && data.status === 'SUCCESS' && data.data && data.data.length > 0) {
          navs[code] = parseFloat(data.data[0].nav);
          successfulFetches++;
        } else {
          console.error(`Received no valid NAV data for ${code} during update.`);
        }
      })
      .catch(err => console.error(`Network error fetching latest NAV for ${code}`, err))
  );

  await Promise.all(promises);
  
  if (successfulFetches === 0 && fundCodes.length > 0) {
      throw new Error("Could not update NAVs for any of your funds. Please check your network connection.");
  }
  
  return navs;
};
