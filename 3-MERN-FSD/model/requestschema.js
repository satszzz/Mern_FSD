const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    loanType: {
      type: String,
      enum: {
        values: ['HOME', 'PERSONAL', 'EDUCATION', 'VEHICLE'],
        message: '{VALUE} is not a supported loan type',
      },
      uppercase: true,
      trim: true,
      required: [true, 'Loan type is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Loan amount is required'],
      min: [10000, 'Minimum loan amount is 10000'],
      max: [10000000, 'Maximum loan amount is 10000000'],
    },
    tenureMonths: {
      type: Number,
      required: [true, 'Tenure in months is required'],
      min: [6, 'Minimum tenure is 6 months'],
      max: [360, 'Maximum tenure is 360 months'],
      validate: {
        validator: Number.isInteger,
        message: 'Tenure must be a whole number',
      },
    },
    purpose: {
      type: String,
      required: [true, 'Loan purpose is required'],
      trim: true,
      minlength: [10, 'Purpose must be at least 10 characters'],
      maxlength: [200, 'Purpose must not exceed 200 characters'],
    },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'],
      default: 'PENDING',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: [300, 'Remarks must not exceed 300 characters'],
      required: function () {
        return this.status === 'REJECTED';
      },
    },
    reviewedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

requestSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Request', requestSchema);
