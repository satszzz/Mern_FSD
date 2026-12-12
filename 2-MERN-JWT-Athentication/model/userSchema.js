const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const ALLOWED_ROLES = ['USER', 'ADMIN'];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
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
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [18, 'Age must be 18 or above'],
    },
    role: {
      type: String,
      enum: {
        values: ALLOWED_ROLES,
        message: '{VALUE} is not a valid role',
      },
      default: 'USER',
    },
  },
  {
    collection: 'users',
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
