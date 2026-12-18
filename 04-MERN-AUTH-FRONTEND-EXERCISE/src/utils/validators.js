const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateEmail = (email) => {
  const value = String(email ?? '').trim();
  if (!value) return 'Email is required';
  if (!EMAIL_REGEX.test(value)) return 'Please enter a valid email address';
  return '';
};

export const validatePassword = (password) => {
  const value = String(password ?? '');
  const errors = [];
  if (!value) {
    return ['Password is required'];
  }
  if (value.length < 8) errors.push('Password must be at least 8 characters');
  if (!/[A-Z]/.test(value)) errors.push('Password must contain an uppercase letter');
  if (!/[a-z]/.test(value)) errors.push('Password must contain a lowercase letter');
  if (!/[^A-Za-z0-9]/.test(value)) errors.push('Password must contain a special character');
  return errors;
};

export const validateRegister = ({ name, email, password, age }) => {
  const errors = [];

  if (!String(name ?? '').trim()) {
    errors.push('Name is required');
  }

  const emailError = validateEmail(email);
  if (emailError) errors.push(emailError);

  errors.push(...validatePassword(password));

  const rawAge = String(age ?? '').trim();
  if (!rawAge) {
    errors.push('Age is required');
  } else {
    const parsedAge = Number(rawAge);
    if (!Number.isInteger(parsedAge) || parsedAge < 18) {
      errors.push('Age must be a whole number 18 or above');
    }
  }

  return errors;
};

export const validateLogin = ({ email, password }) => {
  const errors = [];
  const emailError = validateEmail(email);
  if (emailError) errors.push(emailError);

  if (!String(password ?? '')) {
    errors.push('Password is required');
  }
  return errors;
};
