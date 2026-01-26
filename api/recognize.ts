import { google } from 'googleapis';
import { NextApiRequest, NextApiResponse } from 'next';

// Initialize the Google Vision API client
const vision = google.vision('v1');

// This endpoint handles the image recognition
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: 'No image data provided' });
    }

    // Your Google Cloud credentials
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\n/g, '\n'),
      },
      scopes: ['https://www.googleapis.com/auth/cloud-vision'],
    });

    const client = await auth.getClient();
    google.options({ auth: client });

    // Perform label detection on the image
    const request = {
      image: {
        content: image,
      },
      features: [{ type: 'LABEL_DETECTION', maxResults: 10 }],
    };

    const [response] = await vision.images.annotate({ requestBody: { requests: [request] } });
    const labels = response.responses?.[0]?.labelAnnotations?.map((label) => label.description || '') || [];

    return res.status(200).json({ labels });

  } catch (error) {
    console.error('Error in Google Vision API call:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
