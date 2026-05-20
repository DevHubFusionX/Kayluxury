export const sanitizeInput = (input: string): string => {
  return input.replace(/[<>\"'&]/g, '').trim();
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
  return phoneRegex.test(phone);
};

export const validateForm = (form: {
  name: string;
  email: string;
  phone: string;
  address: string;
}): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!form.name.trim()) {
    errors.push('Name is required');
  } else if (form.name.trim().length < 2) {
    errors.push('Name must be at least 2 characters');
  }

  if (!form.email.trim()) {
    errors.push('Email is required');
  } else if (!validateEmail(form.email)) {
    errors.push('Please enter a valid email address');
  }

  if (!form.phone.trim()) {
    errors.push('Phone number is required');
  } else if (!validatePhone(form.phone)) {
    errors.push('Please enter a valid phone number');
  }

  if (!form.address.trim()) {
    errors.push('Address is required');
  } else if (form.address.trim().length < 10) {
    errors.push('Please provide a complete address');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};