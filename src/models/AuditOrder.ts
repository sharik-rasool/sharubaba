import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAuditOrder extends Document {
  website: string;
  name: string;
  email: string;
  competitors?: string;
  targetKeywords?: string;
  notes?: string;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  paymentProvider?: 'razorpay' | 'manual';
  paymentStatus?: 'pending' | 'paid' | 'failed';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  paidAmount?: number;
  paidCurrency?: string;
  price: number;
  currency: string;
  ipAddress?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AuditOrderSchema = new Schema<IAuditOrder>(
  {
    website: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    competitors: { type: String, default: '', trim: true },
    targetKeywords: { type: String, default: '', trim: true },
    notes: { type: String, default: '', trim: true },
    status: { type: String, enum: ['pending', 'processing', 'completed', 'cancelled'], default: 'pending' },
    paymentProvider: { type: String, enum: ['razorpay', 'manual'], default: 'manual' },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    razorpayOrderId: { type: String, default: '', index: true },
    razorpayPaymentId: { type: String, default: '' },
    razorpaySignature: { type: String, default: '' },
    paidAmount: { type: Number, default: 0 },
    paidCurrency: { type: String, default: '' },
    price: { type: Number, default: 15 },
    currency: { type: String, default: 'USD' },
    ipAddress: { type: String, default: '' },
  },
  { timestamps: true }
);

const AuditOrder: Model<IAuditOrder> =
  (mongoose.models.AuditOrder as Model<IAuditOrder>) ||
  mongoose.model<IAuditOrder>("AuditOrder", AuditOrderSchema);

export default AuditOrder;
