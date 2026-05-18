import { apiFetch } from "./api";

export const fetchDonors = async () => apiFetch("/api/donors");

/**
 * Search for donors by blood group
 * @param {string} bloodGroup - The blood group to search for (e.g., "A+", "O-")
 * @returns {Promise} - Response with donor list
 */
export const searchDonors = async (bloodGroup) => {
  if (!bloodGroup || bloodGroup.trim() === "") {
    throw new Error("Blood group is required");
  }

  const encodedBloodGroup = encodeURIComponent(bloodGroup.trim());
  console.log(`[API] Searching for blood group: ${bloodGroup}`);
  
  try {
    const response = await apiFetch(`/api/donors/search/${encodedBloodGroup}`);
    console.log(`[API] Search response:`, response);
    return response;
  } catch (error) {
    console.error(`[API] Search failed for blood group ${bloodGroup}:`, error);
    throw error;
  }
};

export const addDonor = async (payload) => apiFetch("/api/donors", {
  method: "POST",
  body: payload,
});
