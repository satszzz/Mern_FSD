const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [18, 'Age must be 18 or above'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
      validate: [
        {
          validator(value) {
            if (!this.isModified('password')) return true;
            return typeof value === 'string' && value.length >= 8;
          },
          message: 'Password must be at least 8 characters',
        },
        {
          validator(value) {
            if (!this.isModified('password')) return true;
            return /[A-Z]/.test(value);
          },
          message: 'Password must contain an uppercase letter',
        },
        {
          validator(value) {
            if (!this.isModified('password')) return true;
            return /[a-z]/.test(value);
          },
          message: 'Password must contain a lowercase letter',
        },
        {
          validator(value) {
            if (!this.isModified('password')) return true;
            return /[^A-Za-z0-9]/.test(value);
          },
          message: 'Password must contain a special character',
        },
      ],
    },
    mobileNumber: {
      type: String,
      trim: true,
      match: [/^\+?[1-9]\d{1,14}$/, 'Please enter a valid mobile number'],
    },
    role: {
      type: String,
      enum: {
        values: ['USER', 'ADMIN'],
        message: '{VALUE} is not a valid role',
      },
      default: 'USER',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      transform: (doc, ret) => {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Hash password automatically before saving when modified
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

/**
 * Compare a plaintext password against the stored bcrypt hash.
 */
userSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
