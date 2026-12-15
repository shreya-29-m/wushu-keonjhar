import { apiRequest, isApiConfigured } from '../lib/api';

export async function submitDojoFeatureRequest(payload, options = {}) {
  if (!isApiConfigured(options.baseUrl) && !options.fetchImpl) {
    return {
      submitted: false,
      error: 'Backend API is not configured. Start the Express server with VITE_API_URL to submit dojo enquiries.',
    };
  }

  try {
    const response = await apiRequest('/dojo-requests', {
      method: 'POST',
      body: payload,
      ...options,
    });
    return {
      submitted: Boolean(response?.submitted),
      id: response?.id,
      status: response?.status || 'pending',
      submittedAt: response?.submittedAt,
      message: response?.message || 'Thank you! Your dojo enquiry has been submitted for KDWA admin review.',
    };
  } catch (err) {
    return {
      submitted: false,
      error: err instanceof Error ? err.message : 'Unable to submit dojo enquiry right now.',
    };
  }
}
