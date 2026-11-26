import axios from 'axios';
import config from '../config';

export const generateMoleculeExplanation = async (moleculeName) => {
  try {
    const response = await axios.post(
      `${config.backendUrl}/api/explain-molecule`,
      {
        moleculeName: moleculeName,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data.explanation;
  } catch (error) {
    return error.response?.data?.error || 'Unable to generate an explanation right now. Please try again shortly.';
  }
};
