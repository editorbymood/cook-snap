import axios from 'axios';

const API_BASE_URL = '/api'; // Using a relative path for proxying

// This would be the client for your backend service, which in turn calls the ML API.
const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

export const foodRecognitionService = {
  recognize: async (imageData: string): Promise<string[]> => {
    try {
      // The backend expects a base64 string, so we strip the prefix
      const base64Image = imageData.split(',')[1];

      const response = await apiClient.post('/recognize', {
        image: base64Image,
      });

      // The backend should return a list of labels/predictions
      return response.data.labels;
    } catch (error) {
      console.error('Error during food recognition:', error);
      // Re-throw the error to be handled by the component
      throw new Error('Failed to recognize food. Please check the server.');
    }
  },

  // You might have another endpoint to get details like recipes or nutrition
  getDetails: async (foodName: string): Promise<any> => {
    try {
      const response = await apiClient.get(`/details/${foodName}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching details for ${foodName}:`, error);
      throw new Error('Failed to fetch details.');
    }
  },
};
