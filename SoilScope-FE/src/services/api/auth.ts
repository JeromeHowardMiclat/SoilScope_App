const BASE_URL = 'http://192.168.100.4:5000';

export const loginUser = async (email: string, password: string) => {
  const response = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch {
      throw new Error('Unexpected server response');
    }
    throw new Error(errorData.error || 'Login failed');
  }

  return response.json();
};

export const registerUser = async (username: string, email: string, password: string) => {
  const response = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password }),
  });

  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch {
      throw new Error('Unexpected server response');
    }
    throw new Error(errorData.error || 'Registration failed');
  }

  return response.json();
};

// ⬅️ NEW: Update user profile (username + email)
export const updateUserProfile = async (uid: string, username: string, email: string) => {
  const response = await fetch(`${BASE_URL}/api/auth/update-profile`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid, username, email }),
  });

  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch {
      throw new Error('Unexpected server response');
    }
    throw new Error(errorData.error || 'Profile update failed');
  }

  return response.json();
};
