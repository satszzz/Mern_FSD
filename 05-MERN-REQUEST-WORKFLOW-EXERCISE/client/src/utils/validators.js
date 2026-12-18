const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const LOAN_TYPES = ['HOME', 'PERSONAL', 'EDUCATION', 'VEHICLE'];

export const validateEmail = (email) => {
  const value = String(email ?? '').trim();
  if (!value) return 'Email is required';
  if (!EMAIL_REGEX.test(value)) return 'Please enter a valid email address';
  return '';
};

export const validatePassword = (password) => {
  const value = String(password ?? '');
  if (!value) return ['Password is required'];
  const errors = [];
  if (value.length < 8) errors.push('Password must be at least 8 characters');
  if (!/[A-Z]/.test(value)) errors.push('Password must contain an uppercase letter');
  if (!/[a-z]/.test(value)) errors.push('Password must contain a lowercase letter');
  if (!/[^A-Za-z0-9]/.test(value)) errors.push('Password must contain a special character');
  return errors;
};

export const validateRegister = ({ name, email, password, age }) => {
  const errors = [];
  if (!String(name ?? '').trim()) errors.push('Name is required');

  const emailErr = validateEmail(email);
  if (emailErr) errors.push(emailErr);

  errors.push(...validatePassword(password));

  const rawAge = String(age ?? '').trim();
  if (!rawAge) {
    errors.push('Age is required');
  } else {
    const numAge = Number(rawAge);
    if (!Number.isInteger(numAge) || numAge < 18) {
      errors.push('Age must be a whole number 18 or above');
    }
  }

  return errors;
};

export const validateLogin = ({ email, password }) => {
  const errors = [];
  const emailErr = validateEmail(email);
  if (emailErr) errors.push(emailErr);
  if (!String(password ?? '')) errors.push('Password is required');
  return errors;
};

export const validateRequestForm = ({ loanType, amount, tenureMonths, purpose }) => {
  const errors = [];

  if (!LOAN_TYPES.includes(String(loanType ?? '').trim().toUpperCase())) {
    errors.push('Loan type must be HOME, PERSONAL, EDUCATION or VEHICLE');
  }

  const rawAmount = String(amount ?? '').trim();
  if (!rawAmount) {
    errors.push('Loan amount is required');
  } else {
    const numAmount = Number(rawAmount);
    if (Number.isNaN(numAmount) || numAmount < 10000 || numAmount > 10000000) {
      errors.push('Loan amount must be between 10,000 and 10,000,000');
    }
  }

  const rawTenure = String(tenureMonths ?? '').trim();
  if (!rawTenure) {
    errors.push('Tenure in months is required');
  } else {
    const numTenure = Number(rawTenure);
    if (!Number.isInteger(numTenure) || numTenure < 6 || numTenure > 360) {
      errors.push('Tenure must be a whole number from 6 to 360');
    }
  }

  const trimmedPurpose = String(purpose ?? '').trim();
  if (!trimmedPurpose) {
    errors.push('Loan purpose is required');
  } else if (trimmedPurpose.length < 10 || trimmedPurpose.length > 200) {
    errors.push('Purpose must be 10 to 200 characters');
  }

  return errors;
};

export const validateDecisionRemarks = (decision, remarks) => {
  const trimmed = String(remarks ?? '').trim();
  if (decision === 'REJECTED' && !trimmed) {
    return ['Remarks are required when rejecting a request'];
  }
  if (trimmed.length > 300) {
    return ['Remarks must not exceed 300 characters'];
  }
  return [];
};
